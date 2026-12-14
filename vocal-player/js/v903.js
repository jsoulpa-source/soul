/* ==========================================================================
   연호 스튜디오 v9.03 · 📂 자유 연습실 — 「내 파일 6면체 분석기」
   --------------------------------------------------------------------------
   · 폰에 있는 보컬 녹음(mp3 · m4a · wav …)을 <input type=file> 로 골라
     이 기기 안에서만(AudioContext.decodeAudioData) 열고 분석한다. 서버로 안 올라간다.
   · 분석 엔진 = 비밀 발성 연구실(🎤 따라하기)과 같은 한 벌을 그대로 옮겨 왔다.
       voicedSpanOf  → 소리 낸 구간만 찾고
       detectPitchStable → 기본음(Hz) (반쪽·두 배·휘슬 봉우리 보정 포함)
       voicedFrameStats  → 발성 프레임만 4096 FFT → 4동굴 비중(%) · 성량(dBFS)
   · 결과 = 🧊 6면체 분석도(정면 4동굴 · 옆면 성량=깊이) + 기본음(Hz) + 4동굴 %
   · 앱 안의 목소리 샘플(추천 믹스보이스 22종 실측값) 중 4동굴·음역이 가장 가까운
     한 개를 찾아, 기존 발성 결과표처럼 두 목소리를 나란히 놓고
     종합 유사도(%) · 음높이(cent) 차이 · 동굴별 차이(%p)를 보여 준다.
   · 고른 파일 원음 재생/정지 · 닮은 샘플 음원 재생/정지
   ========================================================================== */
(function () {
  'use strict';
  if (window.YHFileCube) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ---------------- 4동굴 (연구실과 같은 순서: 상악 · 전두 · 나비 · 휘슬) ---------------- */
  var CAVE = [
    { n: '상악동', s: '상악', c: '#3B82F6', c2: '#60A5FA', soft: '#eaf2ff' },
    { n: '전두동', s: '전두', c: '#F97316', c2: '#FB923C', soft: '#fff1e6' },
    { n: '나비굴', s: '나비', c: '#EAB308', c2: '#FACC15', soft: '#fef9e0' },
    { n: '휘슬',   s: '휘슬', c: '#EF4444', c2: '#F87171', soft: '#ffeded' }
  ];
  /* 화면에 늘어놓는 순서 — 앱의 발성 결과표와 같게 (상악 · 나비 · 전두 · 휘슬) */
  var DSP = [0, 2, 1, 3];

  /* ---------------- 분석 상수 (연구실 엔진 그대로) ---------------- */
  var LAB_OCT0 = 131, ETH_FLOOR = 0.06, SPH_FLOOR = 0.16;
  var TOUCH = [392, 740, 932, 2000, 2637];
  var F0_MIN_HZ = 50, F0_MAX_HZ = 6500;   /* v9.03 — 앱 피치 모듈과 같은 50Hz 바닥(연구실은 65Hz) */
  var VF_FFT = 4096, VF_HOP = 1024;
  var VG_FRAME_S = 0.02, VG_MIN_DB = -45, VG_NOISE_DB = 12;
  var WLC_ON = -22, WLC_MAX_DB = 6.5, WLC_SLOPE = 0.75, WLC_HOLD = -47, WLC_OFF = -53;

  function lg01(z) { return 1 / (1 + Math.exp(-Math.max(-60, Math.min(60, z)))); }
  /* 그 주파수에서 네 동굴이 나눠 받는 몫 (합 1) */
  function caveWeightsAt(f) {
    var a = TOUCH[0], b = TOUCH[1], c = TOUCH[2], d = TOUCH[3];
    var u = Math.log2(Math.max(20, f) / LAB_OCT0);
    var uA = Math.log2(a / LAB_OCT0), uB = Math.log2(b / LAB_OCT0),
        uC = Math.log2(c / LAB_OCT0), uD = Math.log2(d / LAB_OCT0);
    var wMax = Math.pow(1 - lg01((u - (uA + 0.69)) / 0.39), 3.5);
    var wFront = lg01((u - (uA - 0.03)) / 0.30) *
                 (0.004 + 0.996 * (1 - lg01((u - (uC - 0.10)) / 0.215)));
    var wSphen = (SPH_FLOOR + (1 - SPH_FLOOR) * lg01((u - (uB + 0.80)) / 1.60)) *
                 (1 - lg01((u - (uD - 0.96)) / 0.256));
    var wEth = ETH_FLOOR + (1 - ETH_FLOOR) * Math.pow(lg01((u - uC) / 1.30), 1.8);
    var tot = wMax + wFront + wSphen + wEth;
    if (!(tot > 0)) return [0.25, 0.25, 0.25, 0.25];
    return [wMax / tot, wFront / tot, wSphen / tot, wEth / tot];
  }
  var _wtab = { key: '', tab: null };
  function weightTable(n, binHz) {
    var key = n + '|' + Math.round(binHz * 1000);
    if (_wtab.key === key) return _wtab.tab;
    var tab = new Float32Array(n * 4);
    for (var i = 1; i < n; i++) {
      var w = caveWeightsAt(i * binHz);
      tab[i * 4] = w[0]; tab[i * 4 + 1] = w[1]; tab[i * 4 + 2] = w[2]; tab[i * 4 + 3] = w[3];
    }
    _wtab.key = key; _wtab.tab = tab;
    return tab;
  }
  function weightedBands(freqDb, binHz) {
    var n = freqDb.length, tab = weightTable(n, binHz), out = [0, 0, 0, 0];
    var iLo = Math.max(1, Math.ceil(80 / binHz));
    var iHi = Math.min(n - 1, Math.floor(F0_MAX_HZ / binHz));
    for (var i = iLo; i <= iHi; i++) {
      var db = Math.max(-120, Math.min(0, freqDb[i]));
      var p = Math.pow(10, db / 10);
      var o = i * 4;
      out[0] += p * tab[o]; out[1] += p * tab[o + 1]; out[2] += p * tab[o + 2]; out[3] += p * tab[o + 3];
    }
    return out;
  }
  function bandPower(freqDb, lo, hi, binHz) {
    var n = freqDb.length;
    var a = clamp(Math.ceil(lo / binHz), 1, n - 1), b = clamp(Math.floor(hi / binHz), a, n - 1), s = 0;
    for (var i = a; i <= b; i++) s += Math.pow(10, Math.max(-120, Math.min(0, freqDb[i])) / 10);
    return s;
  }
  function corePeak(freqDb, lo, hi, binHz) {
    var n = freqDb.length;
    var a = clamp(Math.ceil(lo / binHz), 1, n - 1), b = clamp(Math.floor(hi / binHz), a, n - 1);
    var mx = 0, sum = 0, cnt = 0;
    for (var i = a; i <= b; i++) {
      var p = Math.pow(10, Math.max(-120, Math.min(0, freqDb[i])) / 10);
      if (p > mx) mx = p;
      sum += p; cnt++;
    }
    if (!cnt || !(sum > 0)) return 0;
    return mx / (sum / cnt);
  }
  function sm01(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function whistleLowLevel(dbfs, core3k) {
    if (!(dbfs < WLC_ON)) return { db: 0, lv: 0, gate: 0 };
    var lv = Math.min(1, (WLC_ON - dbfs) * WLC_SLOPE / WLC_MAX_DB);
    if (dbfs < WLC_HOLD) lv *= sm01((dbfs - WLC_OFF) / (WLC_HOLD - WLC_OFF));
    var gate = sm01((core3k - 6) / 8);
    return { db: WLC_MAX_DB * lv * gate, lv: lv, gate: gate };
  }
  function normalize(arr) {
    var s = arr.reduce(function (a, b) { return a + Math.max(0, b); }, 0);
    if (s <= 0) return arr.map(function () { return 100 / arr.length; });
    return arr.map(function (v) { return Math.max(0, v) / s * 100; });
  }
  /* ‘어/오’ 판별 보정 — 낮은 음의 순수 코어는 나비굴로, 배음 풍부한 소리는 상악동으로 */
  function vowelAdjust(sh, hfR, core) {
    var base = sh.slice(), out = base.map(function (v) { return Math.max(0, v); });
    var applied = 0, target = '', s = 0;
    if (out.reduce(function (a, b) { return a + b; }, 0) <= 0) {
      return { shares: base.slice(), applied: 0, target: '', s: 0, hf: hfR, core: core };
    }
    if (hfR <= 12 && core >= 15) {
      s = clamp((12 - hfR) / 10, 0.25, 1) * clamp((core - 22) / 35, 0.35, 1);
      if (core < 22) s = Math.max(s * 0.75, 0.15);
      var capR = clamp(hfR, 0, 12);
      var hfSum = out[1] + out[2] + out[3];
      if (hfSum > 0) {
        var want = out[0] * capR / Math.max(1, 100 - capR);
        if (hfSum > want) { var k = want / hfSum; out[1] *= k; out[2] *= k; out[3] *= k; }
      }
      var f = Math.min(0.78, 0.60 + 0.18 * s);
      var shift = out[0] * f;
      out[0] -= shift; out[2] += shift;
      applied = s; target = 'sphen';
    } else if (hfR >= 35 && out[0] >= 25) {
      s = clamp((hfR - 35) / 40, 0, 1) * clamp((out[0] - 24) / 30, 0.4, 1);
      out[0] += 10 * s; out[1] -= 3 * s; out[2] -= 5 * s; out[3] -= 2 * s;
      applied = s; target = 'max';
    }
    var shares = (applied > 0.01) ? normalize(out) : base.slice();
    return { shares: shares, applied: applied, target: target, s: s, hf: hfR, core: core };
  }

  /* ---------------- 오프라인 FFT (분석기 없이 같은 주파수 dB) ---------------- */
  var _bwin = {};
  function blackmanWin(N) {
    if (_bwin[N]) return _bwin[N];
    var w = new Float32Array(N), g = 0;
    for (var i = 0; i < N; i++) {
      var x = 2 * Math.PI * i / N;
      w[i] = 0.42 - 0.5 * Math.cos(x) + 0.08 * Math.cos(2 * x);
      g += w[i];
    }
    _bwin[N] = { w: w, gain: g / N };
    return _bwin[N];
  }
  function fftInPlace(re, im) {
    var n = re.length, i, j, bit, t;
    for (i = 1, j = 0; i < n; i++) {
      bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) {
        t = re[i]; re[i] = re[j]; re[j] = t;
        t = im[i]; im[i] = im[j]; im[j] = t;
      }
    }
    for (var len = 2; len <= n; len <<= 1) {
      var ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang), half = len >> 1;
      for (i = 0; i < n; i += len) {
        var cr = 1, ci = 0;
        for (var k = 0; k < half; k++) {
          var ar = re[i + k], ai = im[i + k];
          var br = re[i + k + half], bi = im[i + k + half];
          var tr = br * cr - bi * ci, ti = br * ci + bi * cr;
          re[i + k] = ar + tr; im[i + k] = ai + ti;
          re[i + k + half] = ar - tr; im[i + k + half] = ai - ti;
          var ncr = cr * wr - ci * wi;
          ci = cr * wi + ci * wr; cr = ncr;
        }
      }
    }
  }
  function frameFreqDbOffline(mono, off, N, win) {
    var re = new Float32Array(N), im = new Float32Array(N), i;
    for (i = 0; i < N; i++) re[i] = mono[off + i] * win.w[i];
    fftInPlace(re, im);
    var half = N >> 1, k = 2 / (N * win.gain), out = new Float32Array(half);
    for (i = 0; i < half; i++) {
      var mag = Math.sqrt(re[i] * re[i] + im[i] * im[i]) * k;
      out[i] = 20 * Math.log10(mag + 1e-9);
    }
    return out;
  }

  /* ---------------- 1) 소리 낸 구간 찾기 ---------------- */
  function voicedSpanOf(mono, sr) {
    var n = mono.length, fr = Math.max(1, Math.round(sr * VG_FRAME_S)), nf = Math.floor(n / fr);
    var none = { has: false, start: 0, end: n, startS: 0, endS: +(n / sr).toFixed(2),
                 dur: +(n / sr).toFixed(2), voiceDur: 0, gate: VG_MIN_DB, floor: -90 };
    if (nf < 2) return none;
    var lev = new Float32Array(nf), f, i;
    for (f = 0; f < nf; f++) {
      var o = f * fr, s = 0;
      for (i = 0; i < fr; i++) { var v = mono[o + i]; s += v * v; }
      lev[f] = 20 * Math.log10(Math.sqrt(s / fr) + 1e-9);
    }
    var sorted = Array.prototype.slice.call(lev).sort(function (a, b) { return a - b; });
    var floor = sorted[Math.floor((nf - 1) * 0.2)], peak = sorted[nf - 1];
    function scan(g) {
      var a = -1, b = -1, c = 0;
      for (var f2 = 0; f2 < nf; f2++) {
        if (lev[f2] >= g) { c++; if (a < 0) a = f2; b = f2; }
      }
      return { first: a, last: b, voiced: c };
    }
    var gate = Math.max(VG_MIN_DB, floor + VG_NOISE_DB), hit = scan(gate);
    if (hit.first < 0 && peak > -55) { gate = peak - 12; hit = scan(gate); }
    var first = hit.first, last = hit.last, voiced = hit.voiced;
    if (first < 0 || voiced * fr < sr * 0.05) return none;
    var start = Math.max(0, first * fr - fr), end = Math.min(n, (last + 1) * fr + fr);
    return { has: true, start: start, end: end,
             startS: +(start / sr).toFixed(2), endS: +(end / sr).toFixed(2),
             dur: +((end - start) / sr).toFixed(2), voiceDur: +(voiced * fr / sr).toFixed(2),
             gate: +gate.toFixed(1), floor: +floor.toFixed(1) };
  }

  /* ---------------- 2) 기본음 (자기상관 + 옥타브·휘슬 보정) ---------------- */
  function medianOf(a) {
    if (!a || !a.length) return 0;
    var v = Array.prototype.slice.call(a).sort(function (x, y) { return x - y; });
    return v[v.length >> 1];
  }
  function toneMagOf(arr, off, n, sr, f) {
    var w = 2 * Math.PI * f / sr, re = 0, im = 0;
    for (var i = 0; i < n; i++) {
      var win = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / Math.max(1, n - 1));
      var v = arr[off + i] * win;
      re += v * Math.cos(w * i); im -= v * Math.sin(w * i);
    }
    return Math.sqrt(re * re + im * im);
  }
  function subharmPick(corr, pick, sr, arr, off, n, lagMin, lagMax) {
    var best = corr[pick] || 0;
    if (!(best > 0) || !(pick > 0)) return pick;
    var out = pick;
    for (var k = 2; k <= 4; k++) {
      var L = Math.round(pick * k), cand = sr / L;
      if (cand < F0_MIN_HZ || L > lagMax - 1 || L >= corr.length) continue;
      var rk = corr[L] || 0;
      for (var d = -2; d <= 2; d++) { var v = corr[L + d] || 0; if (v > rk) rk = v; }
      if (rk < 0.55 * best) continue;
      var mHi = toneMagOf(arr, off, n, sr, sr / pick);
      var mLo = toneMagOf(arr, off, n, sr, cand);
      if (mLo >= 0.16 * Math.max(mHi, 1e-9)) out = L;
    }
    return out;
  }
  function detectPitchAt(x, sr, bestStart, N) {
    if (N < 256 || bestStart < 0 || bestStart + N > x.length) return 0;
    var minLag = Math.max(2, Math.floor(sr / F0_MAX_HZ)), maxLag = Math.floor(sr / F0_MIN_HZ);
    var best = 0, rs = new Float32Array(maxLag + 1), lag, i;
    for (lag = minLag; lag <= maxLag; lag++) {
      var c = 0, e1 = 0, e2 = 0;
      for (i = 0; i + lag < N; i += 2) {
        var a = x[bestStart + i], b = x[bestStart + i + lag];
        c += a * b; e1 += a * a; e2 += b * b;
      }
      var r = c / Math.sqrt(e1 * e2 + 1e-9);
      rs[lag] = r;
      if (r > best) best = r;
    }
    if (best < 0.35) return 0;
    var bestLag = 0;
    for (lag = minLag + 1; lag <= maxLag - 1; lag++) {
      if (rs[lag] >= best * 0.9 && rs[lag] >= rs[lag - 1] && rs[lag] >= rs[lag + 1]) { bestLag = lag; break; }
    }
    if (!bestLag) return 0;
    bestLag = subharmPick(rs, bestLag, sr, x, bestStart, N, minLag, maxLag);
    if (!bestLag) return 0;
    var pa = rs[bestLag - 1] || 0, pb = rs[bestLag] || 0, pc = rs[bestLag + 1] || 0;
    var pden = pa - 2 * pb + pc;
    var lagF = Math.abs(pden) > 1e-9 ? bestLag + 0.5 * (pa - pc) / pden : bestLag;
    return sr / lagF;
  }
  function harmonicSumOf(P, binHz, f) {
    var s = 0;
    for (var k = 1; k <= 5; k++) {
      var hz = f * k;
      if (hz > 5200) break;
      var c = Math.round(hz / binHz), a = Math.max(1, c - 2), b = Math.min(P.length - 1, c + 2), m = 0;
      for (var i = a; i <= b; i++) if (P[i] > m) m = P[i];
      s += m;
    }
    return s;
  }
  function refinePitchOctave(mono, sr, sp, f) {
    if (!(f >= F0_MIN_HZ && f <= F0_MAX_HZ)) return f;
    var N = VF_FFT, start = Math.max(0, sp.start), end = Math.min(mono.length, sp.end);
    if (end - start < N) return f;
    var win = blackmanWin(N), binHz = sr / N, P = new Float64Array(N >> 1);
    var span = end - start - N, n = 0, i;
    for (var s = start; s + N <= end && n < 6; s += Math.max(1, Math.round(span / 6))) {
      var fdb = frameFreqDbOffline(mono, s, N, win);
      for (i = 0; i < P.length; i++) P[i] += Math.pow(10, Math.max(-120, Math.min(0, fdb[i])) / 10);
      n++;
    }
    if (!n) return f;
    var cur = harmonicSumOf(P, binHz, f), best = f, bestS = cur;
    [0.5, 2].forEach(function (m) {
      var c = f * m;
      if (!(c >= F0_MIN_HZ && c <= F0_MAX_HZ)) return;
      var sc = harmonicSumOf(P, binHz, c);
      if (sc > bestS * 1.25) { bestS = sc; best = c; }
    });
    return best;
  }
  function whistlePeakFix(mono, sr, sp, f0) {
    if (!(f0 >= F0_MIN_HZ)) return f0;
    var N = VF_FFT, win = blackmanWin(N), binHz = sr / N;
    var start = Math.max(0, sp.start), end = Math.min(mono.length, sp.end);
    if (end - start < N) return f0;
    var P = new Float64Array(N >> 1), span = end - start - N, n = 0, i;
    for (var s = start; s + N <= end && n < 6; s += Math.max(1, Math.round(span / 6))) {
      var fdb = frameFreqDbOffline(mono, s, N, win);
      for (i = 0; i < P.length; i++) P[i] += Math.pow(10, Math.max(-120, Math.min(0, fdb[i])) / 10);
      n++;
    }
    if (!n) return f0;
    var lo = Math.max(2, Math.round(1000 / binHz)), hi = Math.min(P.length - 2, Math.round(F0_MAX_HZ / binHz));
    var bi = -1;
    for (i = lo; i <= hi; i++) {
      if (P[i] > P[i - 1] && P[i] >= P[i + 1] && (bi < 0 || P[i] > P[bi])) bi = i;
    }
    if (bi < 0 || !(P[bi] > 0)) return f0;
    var pa = Math.log(P[bi - 1] + 1e-30), pb = Math.log(P[bi] + 1e-30), pc = Math.log(P[bi + 1] + 1e-30);
    var den = pa - 2 * pb + pc, off = Math.abs(den) > 1e-12 ? 0.5 * (pa - pc) / den : 0;
    var peakHz = (bi + off) * binHz;
    var c = f0 / binHz, w = Math.max(2, Math.round(c * 0.03)), pm = 0;
    for (i = Math.max(1, Math.round(c) - w); i <= Math.min(P.length - 1, Math.round(c) + w); i++) {
      if (P[i] > pm) pm = P[i];
    }
    var diff = 10 * Math.log10(P[bi] / Math.max(pm, 1e-30));
    if (f0 >= 1000) {
      if (Math.abs(peakHz / f0 - 1) <= 0.04) return clamp(peakHz, F0_MIN_HZ, F0_MAX_HZ);
      var rh = peakHz / f0, kh = Math.round(rh);
      var harmonic = (kh >= 2 && Math.abs(rh - kh) < 0.06 && diff < 30);
      if (!harmonic && diff >= 18) return clamp(peakHz, F0_MIN_HZ, F0_MAX_HZ);
      return f0;
    }
    if (!(diff >= 18)) return f0;
    var ratio = peakHz / f0, k = Math.round(ratio);
    if (k >= 2 && Math.abs(ratio - k) < 0.06 && diff < 30) return f0;
    return clamp(peakHz, F0_MIN_HZ, F0_MAX_HZ);
  }
  function detectPitchStable(mono, sr, sp) {
    if (!sp || !sp.has) return 0;
    var N = Math.min(mono.length, Math.round(sr * 0.09));
    if (N < 256) return 0;
    var end = Math.min(mono.length, sp.end), hop = Math.max(1, Math.round(N * 0.5)), vals = [];
    for (var s = Math.max(0, sp.start); s + N <= end; s += hop) {
      var v = detectPitchAt(mono, sr, s, N);
      if (v >= F0_MIN_HZ && v <= F0_MAX_HZ) vals.push(v);
    }
    var med = 0;
    if (vals.length) {
      med = medianOf(vals);
      var keep = vals.filter(function (x) { return x >= med * 0.55 && x <= med * 1.8; });
      if (keep.length >= 3) med = medianOf(keep);
    } else {
      var s0 = clamp(Math.round(sp.start), 0, Math.max(0, mono.length - N));
      med = detectPitchAt(mono, sr, s0, N);
    }
    if (!(med >= F0_MIN_HZ && med <= F0_MAX_HZ)) return 0;
    med = refinePitchOctave(mono, sr, sp, med);
    med = whistlePeakFix(mono, sr, sp, med);
    return Math.round(med);
  }

  /* ---------------- 3) 발성 프레임만 훑어 4동굴 비중 · 성량 ----------------
     긴 파일도 화면이 멈추지 않게 프레임을 고르게 솎아 최대 MAXF 장만 잰다. */
  var MAXF = 520;
  function voicedFrameStats(mono, sr, sp, onProgress) {
    if (!sp || !sp.has) return null;
    var N = VF_FFT, win = blackmanWin(N), binHz = sr / N;
    var start = Math.max(0, sp.start), end = Math.min(mono.length, sp.end);
    var frames = Math.floor((end - start - N) / VF_HOP) + 1;
    if (frames < 1) return null;
    var stride = Math.max(1, Math.ceil(frames / MAXF));
    var acc = [0, 0, 0, 0], hfSum = 0, loSum = 0, coreSum = 0, cnt = 0, dbSum = 0, wlMax = 0, seen = 0;
    var fi = 0;
    for (var s = start; s + N <= end; s += VF_HOP) {
      fi++;
      if ((fi - 1) % stride) continue;
      var e = 0, i;
      for (i = 0; i < N; i++) { var v = mono[s + i]; e += v * v; }
      var dbfs = 20 * Math.log10(Math.sqrt(e / N) + 1e-9);
      if (dbfs < sp.gate) continue;
      var fdb = frameFreqDbOffline(mono, s, N, win);
      var en = weightedBands(fdb, binHz);
      var c3 = corePeak(fdb, 300, 3000, binHz);
      var wl = whistleLowLevel(dbfs, c3);
      if (wl.db > 0.01) en[3] *= Math.pow(10, wl.db / 10);
      acc[0] += en[0]; acc[1] += en[1]; acc[2] += en[2]; acc[3] += en[3];
      hfSum += bandPower(fdb, 600, 5000, binHz);
      loSum += bandPower(fdb, 120, 600, binHz);
      coreSum += corePeak(fdb, 100, 760, binHz);
      dbSum += dbfs;
      if (wl.db > wlMax) wlMax = wl.db;
      cnt++; seen++;
      if (onProgress && (seen & 31) === 0) onProgress(seen);
    }
    if (!cnt) return null;
    var tot = acc[0] + acc[1] + acc[2] + acc[3];
    if (!(tot > 0)) return null;
    var sh0 = acc.map(function (x) { return x / tot * 100; });
    var hfR = 100 * hfSum / (hfSum + loSum + 1e-12);
    var core = coreSum / cnt;
    var vadj = vowelAdjust(sh0, hfR, core);
    return { shares: vadj.shares.map(function (v) { return +(+v).toFixed(1); }),
             frames: cnt, dbfs: dbSum / cnt, hfR: hfR, core: core, wlMax: wlMax };
  }

  /* ======================================================================
     🧊 6면체 분석도 — 정면 4동굴 % · 옆면(깊이) = 성량(dBFS)
     ====================================================================== */
  function rlRR(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  function shade(hex, k) {
    var h = String(hex || '#888888').replace('#', '');
    var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    function m(v) { return Math.max(0, Math.min(255, Math.round(k <= 1 ? v * k : v + (255 - v) * (k - 1)))); }
    return 'rgb(' + m(r) + ',' + m(g) + ',' + m(b) + ')';
  }
  function loudFrac(db) { return isFinite(+db) ? clamp((clamp(+db, -60, -3) + 60) / 57, 0, 1) : 0; }
  function loudLevel(db) {
    var f = loudFrac(db);
    return f < 0.02 ? -1 : (f < 0.32 ? 0 : (f < 0.60 ? 1 : (f < 0.84 ? 2 : 3)));
  }
  var SANS = "-apple-system,'Apple SD Gothic Neo','Noto Sans KR',sans-serif";
  var LOUDWORDS = ['여린', '보통', '힘찬', '가득'];

  function drawCube(cv, sh, db, opt) {
    if (!cv) return 0;
    opt = opt || {};
    var dpr = Math.min(2.5, window.devicePixelRatio || 1);
    var W = cv.clientWidth || 168, H = cv.clientHeight || 168;
    if (!W || !H) return 0;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var ctx = cv.getContext('2d');
    if (!ctx) return 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    var lf = loudFrac(db), flat = lf < 0.02;
    var depthMax = Math.min(50, W * 0.33);
    var depth = flat ? 0 : 4 + lf * depthMax;
    var fw = Math.min(W * 0.60, 132), fh = Math.min(H * 0.58, 108), fx = 5;
    var fy = Math.max(depthMax * 0.5 + 4, H - fh - 54);
    var dx = depth * 0.55, dy = -depth * 0.5, bandH = fh / 4;

    ctx.beginPath();
    ctx.ellipse(fx + fw * 0.5 + dx * 0.55, fy + fh + 5 + dy * 0.55,
      fw * (0.40 + 0.16 * lf), 3 + 2.6 * lf, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(70,45,140,' + (0.06 + 0.10 * lf).toFixed(3) + ')';
    ctx.fill();

    if (opt.ghost != null) {
      var gd = 4 + loudFrac(opt.ghost) * depthMax;
      if (gd > 3) {
        var gdx = gd * 0.55, gdy = -gd * 0.5;
        ctx.save(); ctx.setLineDash([3.2, 2.6]);
        ctx.strokeStyle = 'rgba(139,92,246,.55)'; ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(fx + fw, fy); ctx.lineTo(fx + fw + gdx, fy + gdy);
        ctx.lineTo(fx + fw + gdx, fy + fh + gdy); ctx.lineTo(fx + fw, fy + fh);
        ctx.stroke(); ctx.restore();
      }
    }
    if (depth > 0.8) {
      ctx.beginPath();
      ctx.moveTo(fx, fy); ctx.lineTo(fx + fw, fy);
      ctx.lineTo(fx + fw + dx, fy + dy); ctx.lineTo(fx + dx, fy + dy);
      ctx.closePath();
      var tg = ctx.createLinearGradient(fx, fy + dy, fx + fw, fy);
      tg.addColorStop(0, '#ffffff'); tg.addColorStop(0.55, '#f8f3ff'); tg.addColorStop(1, '#ece2fb');
      ctx.fillStyle = tg; ctx.fill();
      ctx.strokeStyle = 'rgba(206,170,100,.42)'; ctx.lineWidth = 1; ctx.stroke();
      for (var k0 = 0; k0 < 4; k0++) {
        var ci0 = DSP[k0];
        var cy0 = fy + bandH * k0, cy1 = cy0 + bandH;
        ctx.beginPath();
        ctx.moveTo(fx + fw, cy0); ctx.lineTo(fx + fw + dx, cy0 + dy);
        ctx.lineTo(fx + fw + dx, cy1 + dy); ctx.lineTo(fx + fw, cy1);
        ctx.closePath();
        ctx.fillStyle = shade(CAVE[ci0].c, 0.62 + 0.30 * lf); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.20)'; ctx.lineWidth = 0.7; ctx.stroke();
      }
    }
    /* 정면 4줄 — 앱의 발성 결과표와 같은 순서(상악 · 나비 · 전두 · 휘슬) */
    for (var k = 0; k < 4; k++) {
      var i = DSP[k], c = CAVE[i], y0 = fy + bandH * k;
      var share = clamp(sh ? +sh[i] || 0 : 0, 0, 100);
      var fill = Math.max(2, fw * share / 100);
      ctx.fillStyle = flat ? '#fbf8ff' : c.soft;
      ctx.fillRect(fx, y0, fw, bandH);
      if (share > 0.6) {
        var g = ctx.createLinearGradient(fx, 0, fx + fill, 0);
        g.addColorStop(0, c.c2); g.addColorStop(1, c.c);
        ctx.fillStyle = g;
        ctx.fillRect(fx, y0 + 1.2, fill, bandH - 2.4);
      }
      if (bandH >= 16) {
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.font = '900 8.4px ' + SANS;
        ctx.fillStyle = (share > 0.6 && fill > 44) ? '#ffffff' : '#4a3d66';
        ctx.fillText(c.s, fx + 4, y0 + bandH / 2 + 0.5);
      }
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.font = '900 8.4px ' + SANS;
      ctx.fillStyle = (share > 0.6 && fill > fw - 24) ? '#ffffff' : (share > 0.6 ? shade(c.c, 0.62) : '#c3bad9');
      ctx.fillText(share > 0.6 ? Math.round(share) + '%' : '—', fx + fw - 4, y0 + bandH / 2 + 0.5);
    }
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.3;
    ctx.strokeRect(fx + 0.7, fy + 0.7, fw - 1.4, fh - 1.4);
    ctx.strokeStyle = 'rgba(70,45,140,.14)'; ctx.lineWidth = 1;
    for (var j = 1; j < 4; j++) {
      ctx.beginPath(); ctx.moveTo(fx, fy + bandH * j); ctx.lineTo(fx + fw, fy + bandH * j); ctx.stroke();
    }
    var sideX = fx + fw + (depth > 0.8 ? depth * 0.55 : 0), tagW = 19, tagH = 30;
    var tagX = Math.min(W - tagW - 1, sideX + 4), tagY = fy + fh / 2 - tagH / 2 + (depth > 0.8 ? dy * 0.5 : 0);
    ctx.save();
    ctx.setLineDash([2, 2]);
    ctx.strokeStyle = 'rgba(124,58,237,.40)'; ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(sideX, fy + fh / 2 + (depth > 0.8 ? dy * 0.5 : 0));
    ctx.lineTo(tagX, fy + fh / 2); ctx.stroke();
    ctx.setLineDash([]);
    rlRR(ctx, tagX, tagY, tagW, tagH, 6);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.strokeStyle = 'rgba(124,58,237,.38)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 8px ' + SANS; ctx.fillStyle = '#6d28d9';
    ctx.fillText('dB', tagX + tagW / 2, tagY + 10.5);
    ctx.font = '900 6.4px ' + SANS; ctx.fillStyle = '#8b7aa8';
    ctx.fillText('성량', tagX + tagW / 2, tagY + 20.5);
    ctx.restore();

    /* 성량 4칸 눈금 */
    var by = fy + fh + 12, lev = loudLevel(db), gap = 2.6, cw = Math.max(6, (fw - gap * 3) / 4);
    for (var k = 0; k < 4; k++) {
      var on = lev >= k;
      rlRR(ctx, fx + k * (cw + gap), by, cw, 9, 2.6);
      var lg = ctx.createLinearGradient(0, by, 0, by + 9);
      if (on) { lg.addColorStop(0, '#b794f6'); lg.addColorStop(1, '#6d28d9'); }
      else { lg.addColorStop(0, '#f7f3ff'); lg.addColorStop(1, '#ebe4fa'); }
      ctx.fillStyle = lg; ctx.fill();
      if (cw >= 19) {
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 7.2px ' + SANS;
        ctx.fillStyle = on ? '#ffffff' : '#b3a9cc';
        ctx.fillText(LOUDWORDS[k], fx + k * (cw + gap) + cw / 2, by + 4.8);
      }
    }
    if (isFinite(+db) && +db > -59) {
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.font = '800 7.5px ' + SANS; ctx.fillStyle = '#c3bad9';
      ctx.fillText('성량 ' + (Math.round(+db * 10) / 10).toFixed(1) + ' dBFS',
        fx + fw + Math.max(0, depthMax - 16), by + 16);
    }
    return depth;
  }

  /* ======================================================================
     🎛️ 앱 안의 목소리 샘플 — 추천 믹스보이스 22종 실측값
       (연구실 「실전 가수 믹스」의 같은 엔진 voicedFrameStats 로 잰 sh·f0·db)
       sh 는 연구실 순서 [상악 · 전두 · 나비 · 휘슬]. 음원은 ../yh-vocal-lab/audio/rec_mix/
     ====================================================================== */
  var SAMPLES = [
    { id: 'soft-whistle',   nm: '실키 휘슬',            sub: '휘슬 · 여린 저음', f0: 149,  db: -6.6,  sh: [33.7, 0.0, 66.3, 0.0] },
    { id: 'soft-sphenoid',  nm: '벨벳 나비',            sub: '나비굴 · 여린 저음', f0: 151,  db: -9.7,  sh: [33.7, 0.0, 66.3, 0.0] },
    { id: 'soft-frontal',   nm: '안개 전두',            sub: '전두동 · 여린 저음', f0: 151,  db: -6.6,  sh: [33.5, 0.0, 66.3, 0.2] },
    { id: 'soft-maxillary', nm: '코발트 상악',          sub: '상악동 · 여린 저음', f0: 148,  db: -6.3,  sh: [33.6, 0.0, 66.3, 0.1] },
    { id: 'soft-csharp',    nm: '땅울림 도♯',           sub: '저음 · 0옥 도♯',   f0: 69,   db: -21.2, sh: [55.1, 3.5, 16.9, 24.4] },
    { id: 'soft-asharp',    nm: '심연 라♯',             sub: '저음 · -1옥 라♯',  f0: 58,   db: -21.1, sh: [45.9, 7.2, 15.7, 31.2] },
    { id: 'mid-whistle',    nm: '한밤 휘슬',            sub: '휘슬 · 중간',      f0: 282,  db: -9.3,  sh: [34.7, 2.5, 60.3, 2.5] },
    { id: 'mid-sphenoid',   nm: '샴페인 나비',          sub: '나비굴 · 중간',    f0: 286,  db: -10.7, sh: [36.1, 21.0, 23.7, 19.2] },
    { id: 'mid-frontal',    nm: '금빛 전두',            sub: '전두동 · 중간',    f0: 286,  db: -13.5, sh: [19.6, 15.8, 16.6, 48.0] },
    { id: 'mid-maxillary',  nm: '쪽빛 상악',            sub: '상악동 · 중간',    f0: 285,  db: -12.4, sh: [14.7, 18.0, 15.3, 52.1] },
    { id: 'strong-whistle', nm: '크리스탈 휘슬',        sub: '휘슬 · 고음 강함', f0: 524,  db: -13.2, sh: [0.3, 4.7, 4.7, 90.3] },
    { id: 'strong-sphenoid', nm: '아이보리 나비',       sub: '나비굴 · 고음 강함', f0: 516, db: -13.0, sh: [5.6, 28.0, 21.1, 45.3] },
    { id: 'strong-frontal', nm: '불꽃 전두',            sub: '전두동 · 고음 강함', f0: 511, db: -12.4, sh: [1.2, 9.9, 7.1, 81.8] },
    { id: 'strong-maxillary', nm: '밤바다 상악',        sub: '상악동 · 고음 강함', f0: 508, db: -11.3, sh: [0.2, 4.9, 6.7, 88.2] },
    { id: 'strong-whistle-shout', nm: '폭풍 휘슬',      sub: '휘슬 · 고음 샤우팅', f0: 774, db: -13.1, sh: [0.1, 4.3, 6.0, 89.6] },
    { id: 'strong-frontal-shout', nm: '천둥 전두',      sub: '전두동 · 고음 샤우팅', f0: 786, db: -14.5, sh: [0.1, 4.9, 5.9, 89.1] },
    { id: 'strong-sphenoid-soft', nm: '보들 나비 하이', sub: '나비굴 · 고음 부드러움', f0: 778, db: -12.4, sh: [1.0, 37.2, 23.9, 37.9] },
    { id: 'app-whistle-single', nm: '휘슬 스파이어',    sub: '휘슬 단독 · 6옥 미', f0: 5309, db: -23.5, sh: [0.2, 0.5, 0.1, 99.3] },
    { id: 'app-whistle-sphenoid-4oct', nm: '휘슬→나비 브리지', sub: '휘슬+나비 · 4옥', f0: 1197, db: -25.4, sh: [0.0, 8.2, 12.5, 79.3] },
    { id: 'app-whistle-baritone', nm: '바리톤 휘슬 듀엣', sub: '바리톤+휘슬 · 2중 소리', f0: 110, db: -21.3, sh: [11.4, 15.3, 10.8, 62.5] },
    { id: 'app-whi-na-sang', nm: '휘→나→상 3단 아치',  sub: '휘슬·나비·상악 전환', f0: 516, db: -20.9, sh: [7.3, 31.3, 21.8, 39.6] },
    { id: 'app-whi-na-jeon-to-maxillary', nm: '휘→나→전→상 벨팅', sub: '네 동굴 벨팅 전환', f0: 599, db: -19.1, sh: [0.4, 10.2, 12.8, 76.6] },
    /* 앱 안의 실제 사람 목소리 4종 (audio/real-*.mp3 · jeondoo-flat.mp3)
       — 앱이 이미 재고 있던 4동굴 비중(YH_REAL_CLIPS.mix · 상악·나비·전두·휘슬 순서)을
         이 화면의 순서(상악·전두·나비·휘슬)로 옮겨 실었다. 같은 엔진으로 잰 값이다
         (검증: real-baritone.mp3 를 이 엔진으로 재니 상악 4.4 · 전두 37.6 · 나비 20.7 · 휘슬 37.3 —
           앱이 실어 둔 값과 0.2%p 안쪽으로 같았다). */
    { id: 'r-baritone', nm: '바리톤 아저씨', sub: '실제 목소리 · A3', f0: 220, db: -13.1, sh: [4.4, 37.5, 20.7, 37.4], url: 'audio/real-baritone.mp3' },
    { id: 'r-tenor', nm: '테너 스케일', sub: '실제 목소리 · F5', f0: 699, db: -12.3, sh: [0.4, 12.2, 12.8, 74.6], url: 'audio/real-tenor.mp3' },
    { id: 'r-soprano', nm: '하이퍼 소프라노', sub: '실제 목소리 · G♭6', f0: 1480, db: -10.3, sh: [0.0, 5.2, 11.2, 83.6], url: 'audio/real-soprano.mp3' },
    { id: 'r-jeondoo', nm: '전두동 원음', sub: '실제 목소리 · F♯4', f0: 362, db: -14.8, sh: [0.4, 12.9, 16.0, 70.8], url: 'audio/jeondoo-flat.mp3' }
  ];
  function sampleUrl(s) { return s.url || ('../yh-vocal-lab/audio/rec_mix/' + s.id + '.mp3'); }

  /* ---------------- 닮은 정도 — 4동굴 비중 + 음역 ---------------- */
  function shareSim(a, b) {
    if (!a || !b) return 0;
    var d = 0;
    for (var i = 0; i < 4; i++) d += Math.abs((+a[i] || 0) - (+b[i] || 0));
    return Math.max(0, Math.min(100, 100 - d * 0.5));
  }
  function cents(f, ref) {
    if (!(f > 0) || !(ref > 0)) return null;
    return 1200 * Math.log2(f / ref);
  }
  function pitchSim(c) {
    if (c == null) return 0;
    return Math.max(0, Math.min(100, 100 - Math.abs(c) / 12));
  }
  function findMatch(mine) {
    if (!mine || !mine.shares || !(mine.f0 > 0)) return null;
    var best = null, bestS = -1;
    SAMPLES.forEach(function (s) {
      var ss = shareSim(mine.shares, s.sh);
      var c = cents(mine.f0, s.f0);
      var ps = pitchSim(c);
      var score = ss * 0.72 + ps * 0.28;
      if (score > bestS) { bestS = score; best = { s: s, share: ss, cents: c, pitch: ps, score: score }; }
    });
    return best;
  }

  /* ======================================================================
     화면
     ====================================================================== */
  var S = {
    open: false, file: null, buf: null, dur: 0, mine: null, span: null, match: null,
    busy: false, prog: 0, decUrl: '', au: null, sAu: null, sPlaying: false, err: ''
  };

  function hzText(f0) { return f0 ? Math.round(f0).toLocaleString('en-US') + ' Hz' : '—'; }
  function koOfMidi(m) {
    var KO = ['도', '도♯', '레', '레♯', '미', '파', '파♯', '솔', '솔♯', '라', '라♯', '시'];
    var pc = ((Math.round(m) % 12) + 12) % 12;
    return (Math.floor(Math.round(m) / 12) - 3) + '옥 ' + KO[pc];
  }
  function noteName(f0) {
    if (!(f0 > 0)) return '';
    var m = 69 + 12 * Math.log2(f0 / 440);
    return koOfMidi(m);
  }
  function centsText(c) {
    if (c == null) return '—';
    var r = Math.round(c);
    return (r > 0 ? '+' : '') + r + ' cent';
  }
  function dbText(db) { return (db == null || !isFinite(db)) ? '—' : (db > 0 ? '+' : '') + (+db).toFixed(1) + ' dBFS'; }
  function esc(t) {
    return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function disp(arr) { return DSP.map(function (i) { return +(+arr[i]).toFixed(1); }); }

  function barsHTML(sh, cls) {
    return '<div class="fc-bars' + (cls ? ' ' + cls : '') + '">' + DSP.map(function (i) {
      var c = CAVE[i], v = clamp(+sh[i] || 0, 0, 100);
      return '<div class="fc-br"><i style="background:' + c.c + '"></i><span>' + c.s + '</span>' +
        '<b><u style="width:' + v.toFixed(1) + '%;background:linear-gradient(90deg,' + c.c2 + ',' + c.c + ')"></u></b>' +
        '<em>' + (v > 0.5 ? Math.round(v) + '%' : '—') + '</em></div>';
    }).join('') + '</div>';
  }

  function emptyHTML() {
    return '<div class="fc-empty">' + (S.err ? esc(S.err) : '아직 분석한 파일이 없어요.') + '</div>' +
      '<div class="fc-tips">' +
        '<p class="fc-tips-h"><b>이렇게 넣으면 잘 나와요</b></p>' +
        '<div class="fc-tip"><em>1</em><span>반주·코러스 없이 <b>목소리만</b> 있는 녹음</span></div>' +
        '<div class="fc-tip"><em>2</em><span><b>‘아—’</b> 처럼 한 음을 1초 이상 골게</span></div>' +
        '<div class="fc-tip"><em>3</em><span>핸드폰 기본 녹음 앱 파일(m4a) · mp3 · wav 그대로</span></div>' +
      '</div>';
  }

  function resultHTML() {
    var mine = S.mine, mt = S.match;
    if (!mine) return emptyHTML();
    var sp = S.span || {};
    var meSh = disp(mine.shares);
    var smSh = mt ? disp(mt.s.sh) : null;
    var h = '<div class="fc-res" id="fcRes">';

    /* 분석 구간 한 줄 */
    h += '<p class="fc-span">📍 분석 구간 ' + (sp.startS != null ? sp.startS.toFixed(1) : '0') + '~' +
      (sp.endS != null ? sp.endS.toFixed(1) : '0') + '초 · 소리 낸 ' + (sp.voiceDur != null ? sp.voiceDur.toFixed(1) : '0') +
      '초만 · ' + (mine.frames || 0) + '프레임</p>';

    /* 두 6면체 */
    h += '<div class="fc-duo">' +
      '<div class="fc-side me">' +
        '<div class="fc-sdh"><em>🎤</em><b>내 파일</b><span>' + esc(S.file ? S.file.name : '') + '</span></div>' +
        '<canvas class="fc-cube" id="fcCubeMe" aria-label="내 파일의 4동굴 비율과 성량 6면체 분석도"></canvas>' +
        '<div class="fc-kv"><span>기본음 <b>' + hzText(mine.f0) + '</b></span>' +
          '<span>' + (noteName(mine.f0) ? noteName(mine.f0) : '—') + '</span></div>' +
        barsHTML(mine.shares) +
      '</div>' +
      (mt ? '<div class="fc-side sg">' +
        '<div class="fc-sdh"><em>🎧</em><b>' + esc(mt.s.nm) + '</b><span>' + esc(mt.s.sub) + '</span></div>' +
        '<canvas class="fc-cube" id="fcCubeSg" aria-label="닮은 샘플의 4동굴 비율과 성량 6면체 분석도"></canvas>' +
        '<div class="fc-kv"><span>기본음 <b>' + hzText(mt.s.f0) + '</b></span>' +
          '<span>' + (noteName(mt.s.f0) ? noteName(mt.s.f0) : '—') + '</span></div>' +
        barsHTML(mt.s.sh) +
      '</div>' : '') +
      '</div>';

    /* 유사도 · 센트 */
    if (mt) {
      h += '<div class="fc-sim">' +
        '<div class="fc-sim-big"><b>' + Math.round(mt.score) + '%</b><span>종합 닮음</span></div>' +
        '<div class="fc-sim-cell"><span>4동굴 닮음</span><b>' + Math.round(mt.share) + '%</b></div>' +
        '<div class="fc-sim-cell"><span>음높이 차이</span><b>' + centsText(mt.cents) + '</b></div>' +
        '</div>';
      /* 표 — 기존 발성 결과표와 같은 결 */
      h += '<div class="fc-tbl"><div class="fc-tr hd"><span>동굴</span><span>내 파일</span><span>닮은 샘플</span><span>차이</span></div>' +
        DSP.map(function (i) {
          var c = CAVE[i], mv = Math.round(+mine.shares[i] || 0), tv = Math.round(+mt.s.sh[i] || 0);
          var d = mv - tv, cls = Math.abs(d) <= 5 ? 'ok' : (d > 0 ? 'up' : 'down');
          return '<div class="fc-tr"><span class="fc-cn"><i style="background:' + c.c + '"></i>' + c.s + '</span>' +
            '<span class="fc-num me"><b>' + mv + '%</b></span>' +
            '<span class="fc-num sg"><b>' + tv + '%</b></span>' +
            '<span class="fc-d ' + cls + '">' + (d > 0 ? '+' : '') + d + '%p</span></div>';
        }).join('') + '</div>';
      h += '<p class="fc-rx">' + rxText(mine.shares, mt.s, mt) + '</p>';
      h += '<div class="fc-splay"><button class="fc-btn sg" id="fcSPlay" type="button">▶ 닮은 샘플 듣기</button>' +
        '<button class="fc-btn" id="fcSStop" type="button" disabled>⏹ 정지</button></div>';
    }
    h += '<p class="fc-fine">🧊 6면체 = 정면 4동굴 비중 · 옆면 깊이 = 성량(dBFS) — 비밀 발성 연구실과 같은 엔진으로 쟀어요.</p>';
    h += '</div>';
    return h;
  }

  function rxText(sh, s, mt) {
    var worst = DSP.slice().sort(function (a, b) { return Math.abs(sh[b] - s.sh[b]) - Math.abs(sh[a] - s.sh[a]); })[0];
    var i = worst, mv = +sh[i] || 0, tv = +s.sh[i] || 0, d = mv - tv;
    if (Math.abs(d) <= 5) return '네 동굴 모두 5%p 안쪽 — ' + s.nm + '와 꽤 비슷한 결이에요.';
    var nm = CAVE[i].s;
    return '→ ' + nm + (d > 0 ? '이 ' + Math.round(Math.abs(d)) + '%p 더 많고' : '이 ' + Math.round(Math.abs(d)) + '%p 적어요') +
      ' — ' + s.nm + ' 쪽은 ' + CAVE[i].n + ' ' + Math.round(tv) + '% · 기본음 ' + hzText(s.f0) + ' 예요.' +
      (mt && mt.cents != null && Math.abs(mt.cents) > 60 ? ' 음높이도 ' + centsText(mt.cents) + ' 차이.' : '');
  }

  function paint() {
    var host = $('#fcBody');
    if (!host) return;
    host.innerHTML = resultHTML();
    var me = $('#fcCubeMe');
    if (me && S.mine) drawCube(me, S.mine.shares, S.mine.dbfs, {});
    var sg = $('#fcCubeSg');
    if (sg && S.match) drawCube(sg, S.match.s.sh, S.match.s.db, {});
    var p = $('#fcSPlay'), st = $('#fcSStop');
    [[p, 'click', playSample], [st, 'click', stopSample]].forEach(function (x) {
      if (x[0] && !x[0].__h) { x[0].__h = 1; x[0].addEventListener(x[1], x[2]); }
    });
    paintSampleBtns();
  }

  function paintSampleBtns() {
    var p = $('#fcSPlay'), st = $('#fcSStop');
    if (p) p.textContent = S.sPlaying ? '🔊 재생 중' : '▶ 닮은 샘플 듣기';
    if (st) st.disabled = !S.sPlaying;
  }

  function paintFileLine() {
    var box = $('#fcFileLine');
    if (!box) return;
    if (!S.file) { box.innerHTML = '<span class="fc-fnone">아직 고른 파일이 없어요 — mp3 · m4a · wav</span>'; return; }
    var mb = (S.file.size / 1048576);
    box.innerHTML = '<span class="fc-fname">🎵 <b>' + esc(S.file.name) + '</b></span>' +
      '<span class="fc-fmeta">' + (mb >= 0.1 ? mb.toFixed(1) + ' MB' : Math.max(1, Math.round(S.file.size / 1024)) + ' KB') +
      (S.buf ? ' · ' + S.buf.duration.toFixed(1) + '초' : '') + '</span>';
  }
  function paintProgress() {
    var box = $('#fcProg');
    if (!box) return;
    if (!S.busy && !S.prog) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = '<i style="width:' + Math.round(S.prog) + '%"></i>';
    box.setAttribute('aria-valuenow', String(Math.round(S.prog)));
  }
  function setStatus(t, kind) {
    var el = $('#fcHint');
    if (!el) return;
    el.innerHTML = t || '';
    el.className = 'fc-hint' + (kind ? ' ' + kind : '');
  }
  function toast(msg) {
    var t = $('#yhToast');
    if (!t) {
      t = document.createElement('div'); t.id = 'yhToast'; t.className = 'yh-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(function () { t.classList.add('on'); });
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove('on'); }, 2400);
  }

  /* ---------------- 오디오 ---------------- */
  var AC = null;
  function actx() {
    if (AC) { if (AC.state === 'suspended') { try { AC.resume(); } catch (e) { /* noop */ } } return AC; }
    var Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    try { AC = new Ctor(); } catch (e) { return null; }
    return AC;
  }
  function stopFile() {
    if (S.au) {
      try { S.au.pause(); } catch (e) { /* noop */ }
      try { S.au.removeAttribute('src'); S.au.load(); } catch (e) { /* noop */ }
      S.au = null;
    }
    paintFileBtns();
  }
  function paintFileBtns() {
    var p = $('#fcPlay'), st = $('#fcStop');
    var on = !!(S.au && !S.au.paused);
    if (p) { p.disabled = !S.decUrl; p.textContent = on ? '🔊 재생 중' : '▶ 원음 재생'; }
    if (st) st.disabled = !on;
  }
  function playFile() {
    if (!S.decUrl) { toast('먼저 오디오 파일을 골라 주세요'); return; }
    stopSample();
    if (S.au && !S.au.paused) { stopFile(); return; }
    stopFile();
    var a = new Audio(S.decUrl);
    a.preload = 'auto';
    a.setAttribute('playsinline', '');
    a.volume = 0.95;
    S.au = a;
    a.onended = function () { if (S.au === a) { S.au = null; paintFileBtns(); } };
    a.onerror = function () { if (S.au === a) { S.au = null; paintFileBtns(); } toast('이 브라우저에서 이 형식을 재생하지 못했어요'); };
    a.play().then(paintFileBtns).catch(function () { toast('재생을 시작하지 못했어요 — 한 번 더 눌러 주세요'); paintFileBtns(); });
    paintFileBtns();
  }
  function playSample() {
    if (!S.match) return;
    stopFile();
    if (S.sPlaying) { stopSample(); return; }
    stopSample();
    var a = new Audio(sampleUrl(S.match.s));
    a.preload = 'auto';
    a.setAttribute('playsinline', '');
    a.volume = 0.9;
    S.sAu = a; S.sPlaying = true;
    a.onended = function () { if (S.sAu === a) { S.sAu = null; S.sPlaying = false; paintSampleBtns(); } };
    a.onerror = function () {
      if (S.sAu === a) { S.sAu = null; S.sPlaying = false; paintSampleBtns(); }
      toast('샘플 음원을 불러오지 못했어요');
    };
    a.play().catch(function () { S.sPlaying = false; paintSampleBtns(); toast('샘플 재생을 시작하지 못했어요'); });
    paintSampleBtns();
  }
  function stopSample() {
    if (S.sAu) {
      try { S.sAu.pause(); } catch (e) { /* noop */ }
      try { S.sAu.removeAttribute('src'); S.sAu.load(); } catch (e) { /* noop */ }
      S.sAu = null;
    }
    S.sPlaying = false;
    paintSampleBtns();
  }

  /* ---------------- 파일 → 분석 ---------------- */
  function monoOf(buf) {
    var n = buf.length, chs = buf.numberOfChannels, out = new Float32Array(n);
    for (var c = 0; c < chs; c++) {
      var d = buf.getChannelData(c);
      for (var i = 0; i < n; i++) out[i] += d[i] / chs;
    }
    return out;
  }
  function nextTick() { return new Promise(function (r) { setTimeout(r, 0); }); }

  function onPick(ev) {
    var f = ev.target && ev.target.files && ev.target.files[0];
    if (!f) return;
    if (S.busy) { toast('아직 분석 중이에요 — 잠시만요'); return; }
    stopFile(); stopSample();
    S.file = f;
    S.buf = null; S.mine = null; S.match = null; S.span = null; S.err = '';
    S.prog = 0;
    if (S.decUrl) { try { URL.revokeObjectURL(S.decUrl); } catch (e) { /* noop */ } }
    S.decUrl = '';
    paintFileLine(); paintFileBtns(); paint();
    $('#fcBody').innerHTML = '<div class="fc-empty">🎧 파일을 여는 중…</div>';    var c = actx();
    if (!c) { S.err = '이 브라우저에서는 오디오를 열 수 없어요'; paint(); return; }
    S.busy = true; S.prog = 4; paintProgress();
    setStatus('🎧 파일을 열고 있어요…');
    var rd = new FileReader();
    rd.onerror = function () { S.busy = false; S.err = '파일을 읽지 못했어요'; setStatus('파일을 읽지 못했어요', 'warn'); paint(); paintProgress(); };
    rd.onload = function () {
      var ab = rd.result;
      S.decUrl = URL.createObjectURL(new Blob([ab], { type: f.type || 'audio/mpeg' }));
      var done = false;
      function ok(buf) {
        if (done) return; done = true;
        S.buf = buf;
        S.busy = false; S.prog = 100; paintFileLine(); paintFileBtns(); paintProgress();
        analyze();
      }
      function fail() {
        if (done) return; done = true;
        S.busy = false; S.prog = 0; paintProgress();
        S.err = '이 파일은 브라우저가 열지 못했어요 — mp3 · m4a · wav 로 다시 시도해 주세요.';
        setStatus('파일을 열지 못했어요 — 다른 형식으로 다시 시도해 주세요.', 'warn');
        paint();
      }
      try {
        var pr = c.decodeAudioData(ab.slice(0), ok, fail);
        if (pr && pr.then) pr.then(ok).catch(fail);
      } catch (e) { fail(); }
    };
    rd.readAsArrayBuffer(f);
  }

  function analyze() {
    var buf = S.buf;
    if (!buf) return;
    S.busy = true; S.prog = 12; paintProgress();
    setStatus('🔍 소리 낸 구간을 찾고 있어요…');
    setTimeout(function () {
      try {
        var sr = buf.sampleRate, mono = monoOf(buf);
        var sp = voicedSpanOf(mono, sr);
        S.span = sp;
        if (!sp.has) {
          S.busy = false; S.prog = 0; paintProgress();
          S.err = '소리가 잡히지 않았어요 — 목소리가 들어간 파일인지 확인해 주세요.';
          setStatus('🔇 소리가 잡히지 않았어요 — 다른 파일로 한 번 더', 'warn');
          paint();
          return;
        }
        S.prog = 30; paintProgress();
        setStatus('🎯 기본음(Hz)을 재고 있어요…');
        var f0 = detectPitchStable(mono, sr, sp);
        S.prog = 45; paintProgress();
        setStatus('🧊 4동굴 비중을 재는 중…');
        setTimeout(function () {
          var stats = null;
          try {
            stats = voicedFrameStats(mono, sr, sp, function (seen) {
              S.prog = 45 + Math.min(50, seen * 1.6);
              paintProgress();
            });
          } catch (e) { stats = null; }
          if (!stats) {
            S.busy = false; S.prog = 0; paintProgress();
            S.err = '분석할 소리가 모자랐어요 — ‘아—’ 같은 소리가 1초 이상 있어야 해요.';
            setStatus('분석할 소리가 모자랐어요 — 더 길게 소리 난 파일로', 'warn');
            paint();
            return;
          }
          S.mine = { f0: f0 || 0, shares: stats.shares, dbfs: stats.dbfs, frames: stats.frames, hfR: stats.hfR, core: stats.core };
          S.match = findMatch(S.mine);
          S.busy = false; S.prog = 100; paintProgress();
          paint();
          setTimeout(function () { S.prog = 0; paintProgress(); }, 700);
          if (!f0) {
            setStatus('기본음은 잡지 못했지만 4동굴 비중은 쟀어요 — 소리가 조금 더 길면 기본음도 나와요.', 'warn');
          } else if (S.match) {
            setStatus('✅ 분석 끝 — 4동굴·음역이 가장 가까운 샘플 <b>' + esc(S.match.s.nm) + '</b>(' +
              Math.round(S.match.score) + '%)와 나란히 놓았어요.');
          } else {
            setStatus('✅ 분석 끝');
          }
        }, 40);
      } catch (e) {
        S.busy = false; S.prog = 0; paintProgress();
        S.err = '분석 중 문제가 생겼어요 — 다른 파일로 다시 시도해 주세요.';
        setStatus('분석 중 문제가 생겼어요', 'warn');
        paint();
      }
    }, 30);
  }

  /* ---------------- 열기 · 닫기 ---------------- */
  function open() {
    if (S.open) return;
    S.open = true;
    ['#rhythmRoot', '#harmonyRoot', '#produceRoot', '#dailyRoot', '#rapRoot'].forEach(function (s) {
      var el = $(s); if (el) el.hidden = true;
    });
    var h = $('#homeScreen'); if (h) h.hidden = true;
    var st = $('#studioView'); if (st) st.hidden = true;
    var r = $('#fileCubeRoot'); if (r) { r.hidden = false; }
    paintFileLine(); paintFileBtns(); paint(); paintProgress();
    if (!S.file) setStatus('📂 위에서 오디오 파일을 고르면 바로 분석해 드려요.');
    window.scrollTo(0, 0);
  }
  function close() {
    if (!S.open) return;
    S.open = false;
    stopFile(); stopSample();
    var r = $('#fileCubeRoot'); if (r) r.hidden = true;
    var h = $('#homeScreen'); if (h) h.hidden = false;
    var st = $('#studioView'); if (st) st.hidden = false;
    var hero = $('#hmHero'); if (hero) hero.hidden = true;
    var main = $('#homeMain'); if (main) main.hidden = true;
    if (h) h.classList.add('studio-open');
  }

  var HTML =
    '<section id="fileCubeRoot" hidden aria-label="내 파일 6면체 분석기">' +
      '<div class="fc-shell">' +
        '<div class="fc-top">' +
          '<button class="fc-pill" id="fcBack" type="button">← 자유 연습실</button>' +
          '<div class="fc-ttl"><b>📂 내 파일 6면체 분석기</b><span>내 녹음 · 4동굴 · 기본음 · 닮은 샘플</span></div>' +
          '<span class="fc-badge" aria-hidden="true">이 기기 안에서만</span>' +
        '</div>' +
        '<div class="fc-scroll">' +
          '<div class="fc-note" role="note">' +
            '<b>반주나 코러스가 섞이지 않은 순수 목소리만 넣으셔야 분석 정확도가 올라가요.</b>' +
          '</div>' +
          '<div class="fc-pick">' +
            '<label class="fc-file" for="fcInput">' +
              '<span class="fc-fem" aria-hidden="true">📂</span>' +
              '<span class="fc-fx"><b>오디오 파일 고르기</b><span>mp3 · m4a · wav · 폰에 있는 녹음 그대로</span></span>' +
              '<span class="fc-fgo">파일 선택 →</span>' +
            '</label>' +
            '<input type="file" id="fcInput" accept="audio/*,.mp3,.m4a,.wav,.aac,.ogg,.flac" hidden>' +
            '<div class="fc-fline" id="fcFileLine"></div>' +
            '<div class="fc-prow">' +
              '<button class="fc-btn go" id="fcPlay" type="button" disabled>▶ 원음 재생</button>' +
              '<button class="fc-btn" id="fcStop" type="button" disabled>⏹ 정지</button>' +
            '</div>' +
            '<div class="fc-prog" id="fcProg" hidden role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div>' +
            '<p class="fc-hint" id="fcHint" aria-live="polite"></p>' +
          '</div>' +
          '<div class="fc-body" id="fcBody"><div class="fc-empty">아직 분석한 파일이 없어요.</div></div>' +
          '<p class="fc-priv">🔒 파일은 이 기기 안에서만 열려요 — 어디로도 올라가지 않아요.</p>' +
        '</div>' +
      '</div>' +
    '</section>';

  function boot() {
    if ($('#fileCubeRoot')) return;
    var box = document.createElement('div');
    box.innerHTML = HTML;
    document.body.appendChild(box.firstChild);
    var inp = $('#fcInput');
    if (inp) inp.addEventListener('change', onPick);
    var b = $('#fcBack');
    if (b) b.addEventListener('click', close);
    var p = $('#fcPlay');
    if (p) p.addEventListener('click', playFile);
    var s = $('#fcStop');
    if (s) s.addEventListener('click', stopFile);
    /* 자유 연습실 카드 → 이 화면 */
    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('#modeFileCube') : null;
      if (!el) return;
      e.preventDefault();
      open();
    }, true);
    /* 홈으로 나갈 때 남은 소리까지 끊기게 */
    var prev = window.YH_HUSH;
    window.YH_HUSH = function () {
      try { stopFile(); stopSample(); } catch (e) { /* noop */ }
      if (typeof prev === 'function') { try { return prev.apply(this, arguments); } catch (e) { /* noop */ } }
    };
    var ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () {
        if (!S.open || !S.mine) return;
        var me = $('#fcCubeMe'); if (me) drawCube(me, S.mine.shares, S.mine.dbfs, {});
        var sg = $('#fcCubeSg'); if (sg && S.match) drawCube(sg, S.match.s.sh, S.match.s.db, {});
      });
      ro.observe($('.fc-shell'));
    }
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState !== 'visible') { stopFile(); stopSample(); }
    });
  }

  window.YHFileCube = {
    open: open, close: close,
    /* 검증용 — 같은 엔진을 밖에서도 부를 수 있게 */
    engine: {
      voicedSpanOf: voicedSpanOf, detectPitchStable: detectPitchStable,
      voicedFrameStats: voicedFrameStats, caveWeightsAt: caveWeightsAt, monoOf: monoOf
    },
    samples: SAMPLES, findMatch: findMatch,
    state: function () { return { open: S.open, file: S.file ? S.file.name : '', mine: S.mine, match: S.match && { id: S.match.s.id, nm: S.match.s.nm, score: S.match.score, share: S.match.share, cents: S.match.cents } }; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
