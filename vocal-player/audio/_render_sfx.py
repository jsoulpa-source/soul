#!/usr/bin/env python3
"""
v8.28 · UI 효과음 원샷 렌더러 (실시간 합성 → 미리 렌더링한 샘플)

  python3 audio/_render_sfx.py            # WAV/MP3 + 검증 PNG + audio/ui-sfx.js 생성
  python3 audio/_render_sfx.py --report   # 수치 표만 다시 출력

원칙(사용자 지시):
  · 44.1kHz 모노 · 어택 부드럽게 · 4kHz 위 성분은 사실상 0 · 피크 -18dBFS 이하
  · 샘플 사이 라우드니스는 A가중 RMS 기준 ±1dB 이내
  · 작은 연습실 잔향(합성 IR 0.35s, 초기반사 4개) wet 12%를 '렌더 단계'에서 입힌다
  · 앱 런타임은 리버브 없이 샘플만 재생한다

  ※ "또 찌르면 더 내린다" — 아래 PARAMS 표의 값만 바꾸고 다시 돌리면 된다.
"""
import base64, json, os, subprocess, sys, wave
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
SHOT = os.path.join(os.path.dirname(HERE), "..", "shots")
os.makedirs(SHOT, exist_ok=True)

# ── 조정 파라미터(여기만 고치면 된다) ───────────────────────────────────────
PARAMS = {
    "tap":      dict(desc="마림바/우드 한 음", f0=261.63, partials=[1.0, 3.93, 9.24],
                     amps=[1.0, 0.42, 0.12], dec=[0.170, 0.060, 0.030], attack=0.004, dur=0.30,
                     wet=0.08, trim=-44, fade=120),
    "confirm":  dict(desc="펠트 피아노 장3도 상행(도4→미4)", notes=[261.63, 329.63], gap=0.030,
                     B=0.0004, npartial=8, hammer=0.06, hammer_ms=20, dec=0.400, dur=0.70,
                     wet=0.12, trim=-56, fade=200),
    "wrong":    dict(desc="낮은 목재음(솔3) 둥글게", f0=196.00, partials=[1.0, 2.32, 4.25],
                     amps=[1.0, 0.26, 0.07], dec=[0.230, 0.075, 0.035], attack=0.006, dur=0.40,
                     wet=0.08, trim=-46, fade=140),
    "complete": dict(desc="골드 벨 3음(솔4·도5·미5)", notes=[392.00, 523.25, 659.25], gap=0.030,
                     fm_ratio=2.76, fm_index=2.20, fm_dec=0.120, dec=0.130, dur=0.42,
                     wet=0.13, trim=-56, fade=340),
    "modal":    dict(desc="모달이 올라올 때 낮은 톤", f0=146.83, attack=0.008, dec=0.110, dur=0.26,
                     wet=0.06, trim=-42, fade=70),
    "whoosh":   dict(desc="화면 전환 스윕(밴드패스 노이즈)", f_lo=300, f_hi=800, dur=0.34, attack=0.020,
                     wet=0.10, trim=-45, fade=80),
}
GLOBAL = dict(lp_hz=3800, ir_sec=0.35, ir_dec=0.090, wet=0.12, peak_db=-22.0, trim_db=-60.0,
              crest_db=-21.0)   # v8.29 · 피크 -22dBFS ±1 · 샘플끼리 라우드니스 ±1dB (crest 를 같게 맞춘다)
RNG = np.random.default_rng(20261206)


def fade_out(x, ms):
    """끝을 부드럽게 닫는다 — 잘린 끝(클릭·광대역 튐)이 리버브에 실려 들리지 않게."""
    n = min(len(x), int(SR * ms / 1000))
    if n <= 1:
        return x
    w = 0.5 * (1 + np.cos(np.pi * np.arange(n) / (n - 1)))     # 1 → 0
    y = x.copy()
    y[-n:] *= w
    return y


def t_axis(dur):
    return np.arange(int(SR * dur)) / SR


def attack_env(t, a):
    return np.minimum(1.0, t / max(a, 1e-4))


def butt_lp(x, fc, order=8):
    """영위상 FFT 로우패스(버터워스 크기) — 스펙트럼을 직접 깎는다."""
    n = len(x)
    pad = 1 << int(np.ceil(np.log2(n + 2048)))
    X = np.fft.rfft(x, pad)
    f = np.fft.rfftfreq(pad, 1 / SR)
    H = 1.0 / np.sqrt(1.0 + (f / fc) ** (2 * order))
    y = np.fft.irfft(X * H, pad)[:n]
    return y


def band_noise_sweep(lo, hi, dur, attack):
    t = t_axis(dur)
    n = len(t)
    x = RNG.standard_normal(n)
    # 시간에 따라 중심주파수가 올라가는 밴드패스: STFT 영역에서 대역만 남긴다
    win, hop = 1024, 256
    out = np.zeros(n + win)
    w = np.hanning(win)
    for i in range(0, n - win, hop):
        seg = x[i:i + win] * w
        X = np.fft.rfft(seg)
        f = np.fft.rfftfreq(win, 1 / SR)
        fc = lo + (hi - lo) * (i / max(1, n - win))
        H = np.exp(-0.5 * ((f - fc) / (fc * 0.45 + 90)) ** 2)
        out[i:i + win] += np.fft.irfft(X * H, win) * w
    out = out[:n]
    env = attack_env(t, attack) * np.exp(-t / (dur * 0.55))
    out = out * env
    return out / (np.max(np.abs(out)) + 1e-9)


def ir_small_room(sec, dec, wet_reflections=((0.011, 0.55), (0.019, 0.36), (0.027, 0.27), (0.034, 0.19))):
    n = int(SR * sec)
    t = np.arange(n) / SR
    x = RNG.standard_normal(n) * np.exp(-t / dec)
    for d, g in wet_reflections:
        i = int(d * SR)
        if i < n:
            x[i] += g * 4.0
    x = butt_lp(x, 3000, 4)          # 잔향도 고역을 깎는다
    return x / (np.max(np.abs(x)) + 1e-9)


def convolve(x, ir):
    n = len(x) + len(ir) - 1
    pad = 1 << int(np.ceil(np.log2(n)))
    y = np.fft.irfft(np.fft.rfft(x, pad) * np.fft.rfft(ir, pad), pad)[:n]
    return y


def trim(x, trim_db=None):
    thr = 10 ** ((trim_db if trim_db is not None else GLOBAL["trim_db"]) / 20)
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx):
        return x
    a = max(0, idx[0] - int(0.004 * SR))
    b = min(len(x), idx[-1] + int(0.020 * SR))
    return x[a:b]


# ── 악기별 합성 ─────────────────────────────────────────────────────────────
def v_tap(p):
    t = t_axis(p["dur"])
    out = np.zeros_like(t)
    for r, a, d in zip(p["partials"], p["amps"], p["dec"]):
        f = p["f0"] * r
        if f > 3900:
            continue
        out += a * np.sin(2 * np.pi * f * t) * np.exp(-t / d)
    out *= attack_env(t, p["attack"])
    return out


def piano_note(f0, dur, p, vel=1.0):
    t = t_axis(dur)
    out = np.zeros_like(t)
    for n in range(1, p["npartial"] + 1):
        fn = f0 * n * np.sqrt(1 + p["B"] * n * n)
        if fn > 3900:
            break
        out += (vel / n ** 1.25) * np.sin(2 * np.pi * fn * t + 0.35 * n) * np.exp(-t / (p["dec"] / n ** 0.65))
    ham = RNG.standard_normal(len(t)) * np.exp(-t / (p["hammer_ms"] / 1000)) * p["hammer"]
    ham = butt_lp(ham, 2000, 4)
    out = (out + ham) * attack_env(t, 0.005)
    return out


def v_confirm(p):
    n = int(SR * p["dur"]) + int(SR * 0.05)
    out = np.zeros(n)
    for i, f in enumerate(p["notes"]):
        s = piano_note(f, p["dur"], p, vel=1.0 if i == 0 else 0.92)
        o = int(i * p["gap"] * SR)
        out[o:o + len(s)] += s[:max(0, n - o)]
    return out


def v_wrong(p):
    t = t_axis(p["dur"])
    out = np.zeros_like(t)
    for r, a, d in zip(p["partials"], p["amps"], p["dec"]):
        f = p["f0"] * r
        out += a * np.sin(2 * np.pi * f * t) * np.exp(-t / d)
    out *= attack_env(t, p["attack"])
    return out


def v_complete(p):
    n = int(SR * (p["dur"] + 0.05))
    out = np.zeros(n)
    for i, f in enumerate(p["notes"]):
        t = t_axis(p["dur"])
        mod = np.sin(2 * np.pi * f * p["fm_ratio"] * t) * p["fm_index"] * np.exp(-t / p["fm_dec"])
        bell = np.sin(2 * np.pi * f * t + mod) + 0.18 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / 0.4)
        bell *= np.exp(-t / p["dec"]) * attack_env(t, 0.006)
        o = int(i * p["gap"] * SR)
        out[o:o + len(bell)] += bell[:max(0, n - o)] * (1.0 - 0.12 * i)
    return out


def v_modal(p):
    t = t_axis(p["dur"])
    out = np.sin(2 * np.pi * p["f0"] * t) + 0.22 * np.sin(2 * np.pi * p["f0"] * 2 * t)
    out *= np.exp(-t / p["dec"]) * attack_env(t, p["attack"])
    return out


def v_whoosh(p):
    return band_noise_sweep(p["f_lo"], p["f_hi"], p["dur"], p["attack"])


VOICES = {"tap": v_tap, "confirm": v_confirm, "wrong": v_wrong,
          "complete": v_complete, "modal": v_modal, "whoosh": v_whoosh}


def crest_db(x):
    """A가중 RMS 가 피크보다 얼마나 아래인지(dB). 이 값이 같으면 피크를 맞출 때 라우드니스도 같아진다."""
    return db(a_weight(x) / (np.max(np.abs(x)) + 1e-12))


def match_crest(x, target_db):
    """피크 대비 라우드니스를 target_db 로 맞춘다.
       · 너무 솟구치는 소리(crest < target) → tanh 소프트 컴프레션
       · 너무 길게 붙는 소리(crest > target) → 꼬리 지수 감쇠
       어느 쪽이든 마지막에 피크를 1.0 으로 정규화한다."""
    c = crest_db(x)
    n = len(x)
    if c < target_db:                                   # 압축
        lo, hi = 0.0, 40.0
        for _ in range(44):
            k = (lo + hi) / 2
            y = np.tanh(k * x) / np.tanh(k) if k > 1e-6 else x.copy()
            y = y / (np.max(np.abs(y)) + 1e-12)
            if crest_db(y) < target_db:
                lo = k
            else:
                hi = k
        k = (lo + hi) / 2
        y = np.tanh(k * x) / np.tanh(k) if k > 1e-6 else x.copy()
        mode = ("compress", round(k, 3))
    else:                                               # 꼬리 감쇠
        t = np.arange(n) / SR
        lo, hi = 0.002, 20.0
        for _ in range(44):
            tau = (lo + hi) / 2
            y = x * np.exp(-t / tau)
            y = y / (np.max(np.abs(y)) + 1e-12)
            if crest_db(y) > target_db:      # 아직 길게 붙는다 → 꼬리를 더 짧게(작은 tau)
                hi = tau
            else:
                lo = tau
        tau = (lo + hi) / 2
        y = x * np.exp(-t / tau)
        mode = ("tail", round(tau, 3))
    return y / (np.max(np.abs(y)) + 1e-12), mode


def a_weight(x):
    """A가중(대략) — 체감 크기 비교용. FFT 영역에서 가중 후 RMS."""
    n = len(x)
    pad = 1 << int(np.ceil(np.log2(n + 2048)))
    X = np.fft.rfft(x, pad)
    f = np.fft.rfftfreq(pad, 1 / SR)
    f = np.where(f < 20, 20.0, f)
    ra = (12194 ** 2 * f ** 4) / ((f ** 2 + 20.6 ** 2) * np.sqrt((f ** 2 + 107.7 ** 2) * (f ** 2 + 737.9 ** 2)) * (f ** 2 + 12194 ** 2))
    y = np.fft.irfft(X * ra / np.max(ra), pad)[:n]
    return float(np.sqrt(np.mean(y ** 2)) + 1e-12)


def hf_share(x, fc=4000):
    n = len(x)
    pad = 1 << int(np.ceil(np.log2(n + 2048)))
    X = np.fft.rfft(x, pad)
    f = np.fft.rfftfreq(pad, 1 / SR)
    p = np.abs(X) ** 2
    return float(p[f >= fc].sum() / (p.sum() + 1e-20))


def db(v):
    return 20 * np.log10(max(v, 1e-9))


def write_wav(path, x):
    y = np.int16(np.clip(x, -1, 1) * 32767)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(y.tobytes())
    return y


def shot_png(name, x):
    p = os.path.join(SHOT, name)
    fig, ax = plt.subplots(2, 1, figsize=(7, 3.4), gridspec_kw={"height_ratios": [1, 1.6]})
    t = np.arange(len(x)) / SR
    ax[0].plot(t * 1000, x, lw=.6, color="#8a5a12"); ax[0].set_ylabel("wave"); ax[0].set_xlabel("ms")
    win, hop = 512, 128
    frames = max(0, (len(x) - win) // hop)
    S = np.array([np.abs(np.fft.rfft(x[i * hop:i * hop + win] * np.hanning(win))) ** 2 for i in range(frames)]).T
    S = 10 * np.log10(S + 1e-12)
    f = np.fft.rfftfreq(win, 1 / SR)
    ax[1].pcolormesh(np.arange(frames) * hop / SR * 1000, f / 1000, S, shading="auto", cmap="magma",
                     vmin=S.max() - 78, vmax=S.max())
    ax[1].set_ylim(0, 8); ax[1].set_ylabel("kHz"); ax[1].set_xlabel("ms")
    ax[1].axhline(4, color="#5fe3a1", lw=.8, ls="--")
    fig.suptitle("%s · peak %.1f dBFS · 4k+ %.3f%%" % (name, db(np.max(np.abs(x))) if len(x) else -99,
                                                       hf_share(x) * 100), fontsize=8)
    fig.tight_layout()
    fig.savefig(p, dpi=110)
    plt.close(fig)
    return p


def main():
    ir = ir_small_room(GLOBAL["ir_sec"], GLOBAL["ir_dec"])
    raw, prev = {}, {}
    for k, p in PARAMS.items():
        dry = VOICES[k](p)
        dry = fade_out(dry, p.get("fade", 160))
        dry = dry / (np.max(np.abs(dry)) + 1e-9)
        prev[k] = dry                                  # 리버브·필터 전(참고용)
        wet = convolve(dry, ir)
        wet = wet / (np.max(np.abs(wet)) + 1e-9)
        n = max(len(dry), len(wet))
        y = np.zeros(n)
        wv = p.get("wet", GLOBAL["wet"])
        y[:len(dry)] += (1 - wv) * dry
        y[:len(wet)] += wv * wet
        y = butt_lp(y, GLOBAL["lp_hz"], 8)
        raw[k] = trim(y, p.get("trim"))

    # v8.29 — 목표: 피크 -22dBFS(±1) · A가중 RMS 는 샘플끼리 ±1dB.
    #   crest(A-RMS/peak)를 모두 같게 만든 뒤 피크를 -22 에 맞추면 두 조건이 동시에 성립한다.
    old_peak = {k: float(np.max(np.abs(v))) for k, v in raw.items()}
    old_arms = {k: a_weight(v) for k, v in raw.items()}
    target = float(GLOBAL["crest_db"])
    pk = 10 ** (GLOBAL["peak_db"] / 20)
    shaped, scaled, modes, rows = {}, {}, {}, []
    for k, v in raw.items():
        y, mode = match_crest(v, target)
        modes[k] = mode
        shaped[k] = y
        scaled[k] = y * pk
        rows.append(dict(kind=k, desc=PARAMS[k]["desc"], ms=round(len(scaled[k]) / SR * 1000, 1),
                         peak_db=round(db(np.max(np.abs(scaled[k]))), 2),
                         rms_db=round(db(np.sqrt(np.mean(scaled[k] ** 2))), 2),
                         arms_db=round(db(a_weight(scaled[k])), 2),
                         crest_db=round(crest_db(scaled[k]), 2),
                         hf4k_pct=round(hf_share(scaled[k]) * 100, 3),
                         peak_before_db=round(db(old_peak[k]), 2), arms_before_db=round(db(old_arms[k]), 2),
                         shape="%s %s" % mode, lp=GLOBAL["lp_hz"]))
    spread = max(r["arms_db"] for r in rows) - min(r["arms_db"] for r in rows)
    peak_spread = max(r["peak_db"] for r in rows) - min(r["peak_db"] for r in rows)
    print("A-RMS spread %.2f dB · peak spread %.2f dB" % (spread, peak_spread))

    # 파일 산출
    wavs, mp3s, b64 = {}, {}, {}
    for k, y in scaled.items():
        w = os.path.join(HERE, "_%s.wav" % k)
        m = os.path.join(HERE, "_%s.mp3" % k)
        write_wav(w, y)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", w, "-codec:a", "libmp3lame",
                        "-b:a", "128k", "-ar", str(SR), "-ac", "1", m], check=True)
        wavs[k] = w
        mp3s[k] = m
        b64[k] = base64.b64encode(open(m, "rb").read()).decode("ascii")
        shot_png("sfx2-%s.png" % k, y)

    total_b64 = sum(len(v) for v in b64.values())
    js = os.path.join(HERE, "ui-sfx.js")
    with open(js, "w", encoding="utf-8") as f:
        f.write("/* v8.29 · 미리 렌더링한 UI 효과음 (44.1kHz 모노 · 피크 %.1f dBFS 이하 · 4kHz 위 사실상 0)\n"
                "   · audio/_render_sfx.py 로 생성. 고칠 때는 그 스크립트의 PARAMS 만 만지고 다시 돌린다.\n"
                "   · 런타임: base64 → decodeAudioData → AudioBuffer 재생(리버브 없음, 좌우 동일). */\n"
                "window.YH_UI_SFX = { sr: %d, ver: 'v8.28', peakDb: %.1f, totalB64: %d, data: {\n" %
                (GLOBAL["peak_db"], SR, GLOBAL["peak_db"], total_b64))
        for i, (k, v) in enumerate(b64.items()):
            f.write("  %s: \"%s\"%s\n" % (k, v, "," if i < len(b64) - 1 else ""))
        f.write("}};\n")

    report = dict(params={k: dict(desc=v["desc"], **{kk: vv for kk, vv in v.items()
                                                     if kk in ("f0", "notes", "partials", "dec", "attack", "gap", "dur", "fm_ratio", "dec")})
                          for k, v in PARAMS.items()},
                  global_=GLOBAL, rows=rows, js_bytes=os.path.getsize(js), b64_bytes=total_b64,
                  wavs={k: os.path.getsize(v) for k, v in wavs.items()})
    with open(os.path.join(HERE, "sfx_report.json"), "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=1)
    print(json.dumps(report, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
