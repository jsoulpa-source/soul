#!/usr/bin/env python3
"""v8.58 — 데일리 발성 4번(전두동 원음 F♯4) '끊김' 수정
정현호 님 2026-12-08 전두동 원음(jeondoo_1208_v2.mp3) 22.55~23.25초 구간에서
  · 피치 동기 그레인(PSOLA)로 3.05초 한 음으로 늘리고
  · 그레인마다 로컬 피치를 361.5Hz(F♯4)로 정규화해 비브라토를 일직선으로 펴고
  · 음량을 평탄화하고 앞뒤 25ms 페이드 → audio/vib-jeondoo.mp3 교체
결과: 3.05초 · 361.5Hz 일직선 · RMS -14.5dB 근처
"""
import numpy as np, subprocess, os, sys

SR = 44100
SRC = '/workspace/downloads/drive1208/jeondoo_1208_v2.mp3'
OUT_WAV = '/tmp/v858_jeondoo_flat.wav'
# 원본 vib-jeondoo.mp3 은 비브라토 시범용(자연 비브라토)으로 그대로 두고,
# 데일리 발성 4번(전두동 원음)만 이 일직선 파일을 쓴다.
OUT_MP3 = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'jeondoo-flat.mp3')

subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', SRC, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '/tmp/jd2.raw'], check=True)
x = np.fromfile('/tmp/jd2.raw', dtype=np.float32)

def f0(seg, lo=180, hi=520):
    seg = seg - seg.mean()
    N = len(seg)
    ac = np.correlate(seg, seg, 'full')[N - 1:]
    mn, mx = int(SR / hi), min(int(SR / lo), N - 2)
    if mx <= mn + 2:
        return 0.0
    lag = mn + int(np.argmax(ac[mn:mx]))
    return SR / lag if lag else 0.0

A0, A1 = 22.55, 23.25
a = x[int(A0 * SR):int(A1 * SR)].astype(np.float64)
a = a - a.mean()

TARGET = 361.5
P = SR / TARGET                      # 합성 주기 (그레인 간격)
DUR = 3.05
N_OUT = int(DUR * SR)

# --- 분석 피치 마크 (로컬 주기마다) ---
marks = []
t = 0.0
win = int(0.045 * SR)
while t < len(a) - win:
    i = int(t)
    f = f0(a[i:i + win])
    if not (150 < f < 600):
        f = TARGET
    marks.append((i, f))
    t += SR / f
if not marks:
    print('no marks'); sys.exit(1)
print('analysis %.2fs  marks=%d  median f0=%.1f' % (len(a) / SR, len(marks), np.median([m[1] for m in marks])))

# --- 그레인 합성 ---
out = np.zeros(N_OUT + int(4 * P))
n_out = int(N_OUT / P)
for k in range(n_out):
    prog = k / max(1, n_out - 1)
    mi = prog * (len(marks) - 1)
    i0 = int(mi)
    frac = mi - i0
    i0 = min(i0, len(marks) - 2)
    pos, fa = marks[i0]
    pos2, fb = marks[i0 + 1]
    Pa = (SR / fa) * (1 - frac) + (SR / fb) * frac     # 그레인 원래 주기
    half = int(round(Pa))                              # 반 주기
    s = pos - half
    e = pos + half
    if s < 0 or e > len(a):
        continue
    g = a[s:e].copy()
    # Hann 창 (2주기)
    w = np.hanning(len(g) + 2)[1:-1]
    g *= w
    # 로컬 피치 → 목표 피치로 리샘플 (비브라토 제거)
    L = int(round(2 * P))
    src_x = np.linspace(0, len(g) - 1, L)
    gr = np.interp(src_x, np.arange(len(g)), g)
    o = int(round(k * P))
    if o + L > len(out):
        out = np.concatenate([out, np.zeros(o + L - len(out))])
    out[o:o + L] += gr

out = out[:N_OUT]

# --- 음량 평탄화 (40ms RMS → 부드럽게 나눠 주기) ---
hop = int(0.02 * SR)
env = []
for i in range(0, len(out), hop):
    seg = out[i:i + hop]
    env.append(np.sqrt((seg ** 2).mean()) + 1e-9)
env = np.array(env)
kern = np.ones(9) / 9.0
envs = np.convolve(env, kern, mode='same')
gain = np.zeros(len(out))
for i in range(len(env)):
    g = envs.max() / envs[i]
    gain[i * hop:(i + 1) * hop] = g
gain = np.clip(gain, 0.6, 2.2)
out = out * gain

# --- 정규화 · 페이드 ---
peak = np.max(np.abs(out)) or 1.0
out = out / peak * (10 ** (-3.0 / 20.0))
# 다른 실제 목소리 클립(mean -13.1 ~ -10.3dB)과 같은 세기로 — RMS 목표 -14.5dBFS 보정
_rms = np.sqrt((out ** 2).mean())
out = out * (10 ** ((-14.5 - 20 * np.log10(_rms + 1e-12)) / 20.0))
_pk = np.max(np.abs(out))
if _pk > 0.93:
    out = out / _pk * 0.93
fade = int(0.025 * SR)
out[:fade] *= np.linspace(0, 1, fade)
out[-fade:] *= np.linspace(1, 0, fade)

# --- 확인 ---
def rms_db(v):
    return 20 * np.log10(np.sqrt((v ** 2).mean()) + 1e-12)
def cents_at(v):
    f = f0(v[:int(0.06 * SR)])
    return f, 1200 * np.log2(f / TARGET) if f else 0
f_mid, c_mid = cents_at(out[int(1.0 * SR):int(1.1 * SR)])
print('out %.2fs  peak=%.3f  rms=%.1f dBFS  f0(mid)=%.1fHz (%+.0fc)' % (len(out) / SR, np.max(np.abs(out)), rms_db(out), f_mid, c_mid))
# 일직선 확인 — 1초 구간을 50ms 씩
for t in np.arange(0.4, 2.8, 0.2):
    f, c = cents_at(out[int(t * SR):int((t + 0.06) * SR)])
    print('   t=%.1f f0=%.1f (%+.0fc)' % (t, f, c))

pcm = (np.clip(out, -1, 1) * 32767).astype('<i2')
import wave
with wave.open(OUT_WAV, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', OUT_WAV, '-codec:a', 'libmp3lame', '-b:a', '96k', '-ar', str(SR), '-ac', '1', OUT_MP3], check=True)
print('wrote', OUT_MP3, os.path.getsize(OUT_MP3), 'bytes')
