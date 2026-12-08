#!/usr/bin/env python3
"""v8.55 · 아날로그 감성 효과음 생성기 (종이 넘김 · 연필 사각거림)

  · 외부 샘플 없이 노이즈를 대역 필터·엔벨로프로 다듬어 만든다.
  · 결과: audio/paper1.mp3 · paper2.mp3 · page.mp3 · pencil.mp3 (44.1kHz 모노)
  · 피크 -12 dBFS 근처, 30~60ms 페이드로 클릭 없음. 너무 크지 않게(연습 방해 금지).
"""
import numpy as np, wave, subprocess, os, json

SR = 44100
rng = np.random.default_rng(8)

def band(x, lo, hi, tilt=0.0):
    n = len(x)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    m = np.zeros_like(f)
    m[(f >= lo) & (f <= hi)] = 1.0
    # 부드러운 경계
    w = np.maximum(1e-9, hi - lo)
    lo_e = np.clip((f - (lo - w * .25)) / (w * .25), 0, 1)
    hi_e = np.clip(((hi + w * .25) - f) / (w * .25), 0, 1)
    m = np.minimum(m + lo_e * 0, m)
    m = np.where((f >= lo) & (f <= hi), 1.0, 0.0)
    soft = np.minimum(lo_e, hi_e)
    m = np.maximum(m, soft * 0.6)
    if tilt:
        m = m * (1.0 - tilt * np.clip(f / (SR / 2), 0, 1))
    return np.fft.irfft(X * m, n)


def env(n, a=0.01, d=0.25, curve=2.2):
    t = np.linspace(0, 1, n)
    at = np.clip(t / max(a, 1e-4), 0, 1)
    dc = np.exp(-curve * (t - a) / max(d, 1e-4))
    return at * dc


def fade(x, ms=20):
    n = int(SR * ms / 1000)
    n = min(n, len(x) // 2)
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    return x


def norm(x, peak_db=-12.0):
    p = np.abs(x).max()
    if p <= 0:
        return x
    return x * (10 ** (peak_db / 20) / p)


def paper(dur=0.45, seed=0, hp=1200, lp=7200, n_crackle=7, gain=1.0):
    r = np.random.default_rng(seed)
    n = int(SR * dur)
    base = r.normal(0, 1, n)
    body = band(base, hp, lp)
    # 종이가 '사르르' 흔들리는 성분 — 저역 노이즈를 살짝
    low = band(r.normal(0, 1, n), 180, 900) * 0.28
    x = body + low
    x *= env(n, a=0.012, d=dur * 0.55, curve=2.6)
    # 접히는 순간의 탁 소리
    k = int(SR * 0.02)
    thump = band(r.normal(0, 1, k), 120, 420) * np.exp(-np.linspace(0, 7, k)) * 0.5
    off = int(n * 0.18)
    x[off:off + k] += thump[:len(x[off:off + k])]
    # 잔결 — 아주 짧은 크래클
    for _ in range(n_crackle):
        p = r.integers(int(n * .1), max(int(n * .1) + 1, int(n * .85)))
        ln = int(SR * r.uniform(0.003, 0.012))
        seg = band(r.normal(0, 1, ln), 2200, 9000) * r.uniform(0.15, 0.42)
        seg *= np.linspace(1, 0, ln)
        e = min(n, p + ln)
        x[p:e] += seg[:e - p]
    return norm(fade(x * gain, 18))


def pencil(dur=0.34, seed=3):
    r = np.random.default_rng(seed)
    n = int(SR * dur)
    base = band(r.normal(0, 1, n), 1800, 11000)
    # 사각사각 — 30~50Hz 로 잘게 끊기는 진폭 변조
    t = np.arange(n) / SR
    flutter = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * r.uniform(34, 46) * t + r.uniform(0, 6.28)))
    flutter *= 0.8 + 0.2 * r.random(n).round(0)
    x = base * flutter * env(n, a=0.02, d=dur * 0.7, curve=1.6)
    x += band(r.normal(0, 1, n), 300, 1200) * 0.10 * env(n, a=0.02, d=dur * 0.6)
    return norm(fade(x, 16), -13.0)


def page(dur=0.62, seed=11):
    """지면을 한 장 크게 넘길 때 — 종이 + 낮은 퍽"""
    x = paper(dur, seed=seed, hp=900, lp=6500, n_crackle=11, gain=1.0)
    r = np.random.default_rng(seed)
    n = int(SR * dur)
    low = band(r.normal(0, 1, n), 90, 380) * env(n, a=0.03, d=dur * .35, curve=3.0) * 0.55
    out = x / max(1e-9, np.abs(x).max()) * 0.8 + low / max(1e-9, np.abs(low).max()) * 0.35
    return norm(fade(out, 22))


def save(name, x):
    wav = f"/tmp/{name}.wav"
    w = wave.open(wav, 'wb')
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    w.close()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), name + '.mp3')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wav, '-codec:a', 'libmp3lame',
                    '-b:a', '96k', '-ac', '1', out], check=True)
    return out


if __name__ == '__main__':
    made = {}
    made['paper1'] = save('paper1', paper(0.42, seed=1, hp=1400, lp=7800))
    made['paper2'] = save('paper2', paper(0.55, seed=2, hp=1000, lp=6200, n_crackle=9))
    made['page'] = save('page', page())
    made['pencil'] = save('pencil', pencil())
    rep = {}
    for k, v in made.items():
        rep[k] = {'file': os.path.basename(v), 'bytes': os.path.getsize(v)}
    print(json.dumps(rep, ensure_ascii=False, indent=1))
