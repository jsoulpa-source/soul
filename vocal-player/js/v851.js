/* ==========================================================================
   v8.51 · 🎹 자유 연습실 — 「피치 노트 & 건반」
   --------------------------------------------------------------------------
   · 위 : 실시간 피치 노트 모니터 — 마이크 F0(기존 리듬·화음 화면과 같은 MPM/NSDF 엔진)를
          시간이 오른쪽에서 왼쪽으로 흐르는 캔버스에 궤적·노트 블록·피아노롤 가이드로 그린다.
          내는 동안 「2옥 라 · A4」 + 센트 편차(+4¢)를 크게 보여 준다.
   · 아래 : 좌우로 스와이프하는 피아노 건반(C2~C6) — 누르는 동안 계속 울리고(hold),
          손을 떼면 부드럽게 잦아든다. 마이크로 낸 음·타임라인에서 고른 음이 건반에 불이 들어온다.
   · 10초 오디오 버퍼 — 마이크 소리를 최대 10초까지 함께 담아 두고,
          정지한 뒤 타임라인을 톡 누르면 그 순간(±0.3초 앞부터 1.2초)의 내 목소리가 바로 재생되며
          재생 커서가 그 자리로 이동하고 그 음의 건반이 눌린 듯 빛난다. ▶ 전체 듣기로 10초를 통째로.
   · 건반을 누르는 동안에는 피치 노트가 즉시 멈춘다(건반 소리가 마이크로 찍히지 않게).
          손을 뗀 뒤 「▶ 다시 시작」을 눌러야 이어서 기록된다.
   · v8.90.4 — 두 손가락 핀치로 1.2~30초 줌, 한 손가락 상하 드래그로 음높이 창을
          0옥 도(24)~6옥 도+(108) 전체에서 옮긴다(녹음 중에도). 짧은 한 손가락 탭만 재생,
          두 손가락·더블탭은 재생되지 않는다. 더블탭/dblclick 은 30초 · 2옥 라~4옥 미로 초기화.
   ========================================================================== */
(function () {
  'use strict';
  if (window.YHPitch) return;

  var MAXSEC = 30;                 /* v8.85 — 10초 → 30초 */
  /* v8.85 — 보이는 구간(줌). 두 손가락 핀치로 3~30초 사이를 오간다 */
  var VISZ = { span: 30, start: 0, pinch: false };
  /* v8.55 — 인식 음역대 50Hz ~ 6,500Hz.
     · 66~93Hz 초저음(다양한소리.m4a)과 5,600Hz 초고음까지 잡는다.
     · 낮은 음은 4분의 1로 줄인 신호에서, 높은 음은 원래 속도에서 잰다(두 번 잼). */
  var MINHZ = 50, MAXHZ = 6500;
  var LOW_CUT = 300;               /* 이 아래는 저음용(다운샘플) 패스가 맡는다 */
  var DECIM = 4;
  var GUT = 54;                    /* v8.55 — 왼쪽 음이름 여백(옥 이름 + Hz까지) */
  var KO = ['도', '도♯', '레', '레♯', '미', '파', '파♯', '솔', '솔♯', '라', '라♯', '시'];
  var EN = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  var BLACK = { 1: 1, 3: 1, 6: 1, 8: 1, 10: 1 };
  /* v8.55 — 인식이 50Hz~6,500Hz 로 넓어져 건반도 C1~C8 (24~108) */
  var LO = 24, HI = 108;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  function pc(m) { return ((m % 12) + 12) % 12; }
  function octKo(m) { return Math.floor(m / 12) - 3; }   /* 48 = 1옥 도 · 60 = 2옥 도 · 69 = 2옥 라 */
  function koName(m) { return octKo(m) + '옥 ' + KO[pc(m)]; }
  function enName(m) { return EN[pc(m)] + (Math.floor(m / 12) - 1); }
  function freqOf(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function midiOf(f) { return 69 + 12 * Math.log2(f / 440); }
  function centsOf(f, m) { return 1200 * Math.log2(f / freqOf(m)); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ---------------- 상태 ---------------- */
  var S = {
    st: 'idle',        /* idle | rec | paused | review */
    rec: null,         /* 녹음 중 : { chunks, len, frames, sr, maxLen } */
    take: null,        /* 끝난 테이크 : { pcm, sr, dur, frames, segs, peak } */
    cursor: 0,         /* 다시보기 재생 커서(초) */
    range: { lo: 52, hi: 76 },
    rangeHold: 0,      /* v8.90.4 — 손으로 옮긴 음높이 창은 이 시각까지 자동 맞춤을 하지 않는다 */
    lastMid: 0,
    lastFrameT: -9,
    base: 48,          /* 건반 왼쪽 첫 흰건반 midi */
    kw: 48,
    notes: 0,          /* 울린 건반 수(검증용) */
    selSeg: null       /* v8.62 — 눌러서 들은 음 블록 */
  };
  var VIS = { open: false };
  var W = 0, H = 0, CTX = null, KW = 48;
  var PAL = null, PALAT = 0;

  /* ---------------- 오디오 ---------------- */
  var AC = null, MASTER = null, COMP = null, WET = null, CONV = null;
  var PLAY = { on: false, at: 0, start: 0, dur: 0, src: null, n: 0 };
  var VOICES = new Map();   /* pointerId → note handle */

  function ensureCtx() {
    if (!AC) {
      var Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      try { AC = new Ctor(); } catch (e) { return null; }
      MASTER = AC.createGain();
      MASTER.gain.value = 0.85;
      COMP = AC.createDynamicsCompressor();
      COMP.threshold.value = -12; COMP.knee.value = 10; COMP.ratio.value = 3;
      COMP.attack.value = 0.005; COMP.release.value = 0.22;
      MASTER.connect(COMP); COMP.connect(AC.destination);
      /* 작은 연습실 잔향 — 건반이 부드럽게 번지도록 */
      try {
        CONV = AC.createConvolver();
        CONV.buffer = makeIR(AC);
        WET = AC.createGain(); WET.gain.value = 0.16;
        MASTER.connect(CONV); CONV.connect(WET); WET.connect(COMP);
      } catch (e) { /* noop */ }
    }
    if (AC.state === 'suspended') { try { AC.resume(); } catch (e) { /* noop */ } }
    return AC;
  }
  function makeIR(c) {
    var len = Math.floor(c.sampleRate * 1.05), buf = c.createBuffer(2, len, c.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = buf.getChannelData(ch);
      for (var i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.7);
      }
    }
    return buf;
  }

  /* 일렉트릭 피아노 — 사인 캐리어 + 살짝 띠는 트라이앵글 + 짧은 FM(금속 링) */
  function noteOn(midi) {
    var c = ensureCtx(); if (!c) return null;
    var t = c.currentTime + 0.008;
    var f = freqOf(midi);
    var out = c.createGain(); out.gain.value = 0.0001;
    var lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = clamp(1300 + midi * 95, 1800, 6400);
    lp.Q.value = 0.3;
    lp.connect(out); out.connect(MASTER);

    var car = c.createOscillator(); car.type = 'sine'; car.frequency.value = f;
    var body = c.createOscillator(); body.type = 'triangle'; body.frequency.value = f; body.detune.value = -4;
    var bodyG = c.createGain(); bodyG.gain.value = 0.28;
    var oct = c.createOscillator(); oct.type = 'sine'; oct.frequency.value = f * 2;
    var octG = c.createGain(); octG.gain.value = 0.09;
    var tine = c.createOscillator(); tine.type = 'sine'; tine.frequency.value = f * 4.02;
    var tineG = c.createGain();
    tineG.gain.setValueAtTime(0.045, t);
    tineG.gain.exponentialRampToValueAtTime(0.0006, t + 0.32);
    var mod = c.createOscillator(); mod.type = 'sine'; mod.frequency.value = f * 2;
    var modG = c.createGain();
    modG.gain.setValueAtTime(Math.min(240, f * 0.8), t);
    modG.gain.exponentialRampToValueAtTime(Math.max(0.6, f * 0.025), t + 0.42);
    mod.connect(modG); modG.connect(car.frequency);

    car.connect(lp); body.connect(bodyG); bodyG.connect(lp);
    oct.connect(octG); octG.connect(lp); tine.connect(tineG); tineG.connect(lp);

    /* 어택 → 살짝 감쇠 → 손을 뗄 때까지 지속(아주 천천히 잦아듦) */
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.20, t + 0.016);
    out.gain.exponentialRampToValueAtTime(0.115, t + 0.55);
    out.gain.linearRampToValueAtTime(0.062, t + 6.0);
    out.gain.linearRampToValueAtTime(0.0001, t + 11.0);

    S.notes++;
    var oscs = [car, body, oct, tine, mod];
    oscs.forEach(function (o) { try { o.start(t); o.stop(t + 11.4); } catch (e) { /* noop */ } });
    return { c: c, out: out, oscs: oscs, dead: false };
  }
  function noteOff(v) {
    if (!v || v.dead) return;
    v.dead = true;
    var c = v.c, now = c.currentTime;
    try {
      var cur = v.out.gain.value;
      v.out.gain.cancelScheduledValues(now);
      v.out.gain.setValueAtTime(Math.max(0.0001, cur), now);
      v.out.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    } catch (e) { /* noop */ }
    v.oscs.forEach(function (o) { try { o.stop(now + 0.34); } catch (e) { /* noop */ } });
  }
  function stopAllVoices() {
    VOICES.forEach(function (v, id) {
      noteOff(v);
      var el = keyEl(id);
      if (el) el.classList.remove('on');
    });
    VOICES.clear();
  }

  /* ---------------- 마이크 · 녹음 ---------------- */
  var MIC = { stream: null, src: null, an: null, buf: null, sp: null, sil: null, label: '' };

  function openMic() {
    if (MIC.stream) return Promise.resolve(true);
    var p;
    if (window.YH_MIC && YH_MIC.open) {
      p = YH_MIC.open({ echo: true, ns: false, agc: true }).then(function (got) {
        MIC.label = got.label || ''; return got.stream;
      });
    } else if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      p = navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true }, video: false
      });
    } else {
      return Promise.resolve(false);
    }
    return p.then(function (st) { MIC.stream = st; return true; }).catch(function () { return false; });
  }
  function closeMic() {
    if (MIC.stream) { MIC.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) { /* noop */ } }); }
    MIC.stream = null;
  }
  function startCapture() {
    var c = ensureCtx(); stopCapture();
    if (!c || !MIC.stream) return;
    MIC.src = c.createMediaStreamSource(MIC.stream);
    MIC.an = c.createAnalyser();
    MIC.an.fftSize = 4096;                    /* v8.55 — 50Hz 저음을 담으려면 창이 길어야 한다 */
    MIC.an.smoothingTimeConstant = 0;
    MIC.src.connect(MIC.an);
    MIC.buf = new Float32Array(MIC.an.fftSize);
    try {
      MIC.sp = c.createScriptProcessor(1024, 1, 1);
      MIC.sp.onaudioprocess = function (e) {
        if (S.st !== 'rec' || !S.rec) return;
        appendPCM(e.inputBuffer.getChannelData(0));
      };
      MIC.sil = c.createGain(); MIC.sil.gain.value = 0;
      MIC.src.connect(MIC.sp); MIC.sp.connect(MIC.sil); MIC.sil.connect(c.destination);
    } catch (err) { MIC.sp = null; }
  }
  function stopCapture() {
    try { if (MIC.sp) { MIC.sp.disconnect(); MIC.sp.onaudioprocess = null; } } catch (e) { /* noop */ }
    try { if (MIC.src) MIC.src.disconnect(); } catch (e) { /* noop */ }
    try { if (MIC.sil) MIC.sil.disconnect(); } catch (e) { /* noop */ }
    MIC.sp = null; MIC.src = null; MIC.an = null; MIC.sil = null;
  }
  function appendPCM(d) {
    var r = S.rec; if (!r) return;
    var room = r.maxLen - r.len;
    if (room <= 0) return;
    var n = Math.min(room, d.length);
    r.chunks.push(new Float32Array(d.subarray(0, n)));
    r.len += n;
    if (r.len >= r.maxLen) setTimeout(function () { if (S.st === 'rec') stopRec(true); }, 0);
  }

  /* ---------------- 피치 검출 (앱의 MPM/NSDF 엔진과 같은 식) ---------------- */
  /* NSDF 한 번 — 주어진 신호/지연 범위에서 첫 봉우리(가장 짧은 주기)를 고른다 */
  function nsdfPeak(x, sr, fmin, fmax, thrRatio) {
    var N = x.length;
    var minLag = Math.max(2, Math.floor(sr / fmax));
    var maxLag = Math.min(N - 3, Math.floor(sr / fmin));
    if (maxLag <= minLag + 2) return null;
    var nsdf = new Float32Array(maxLag + 3);
    for (var lag = minLag - 1; lag <= maxLag + 1; lag++) {
      var sum = 0, ac = 0;
      for (var i = 0; i < N - lag; i++) {
        var a = x[i], b = x[i + lag];
        ac += a * b; sum += a * a + b * b;
      }
      nsdf[lag] = sum > 0 ? (2 * ac / sum) : 0;
    }
    var maxV = 0, L;
    for (L = minLag; L <= maxLag; L++) if (nsdf[L] > maxV) maxV = nsdf[L];
    if (maxV < 0.62) return null;
    var thr = Math.max(0.76, maxV * (thrRatio == null ? 0.9 : thrRatio));
    var bestLag = -1;
    for (var k = minLag + 1; k < maxLag; k++) {
      if (nsdf[k] >= thr && nsdf[k] >= nsdf[k - 1] && nsdf[k] >= nsdf[k + 1]) { bestLag = k; break; }
    }
    if (bestLag < 0) return null;
    /* v8.55 — 초고음에서 한 옥타브(절반 주파수)로 떨어지는 오인식 방지:
       고른 지연의 2·3분의 1 지점에 봉우리가 엇비슷하게 있으면 그 짧은 주기를 쓴다. */
    for (var d = 2; d <= 3; d++) {
      var l2 = bestLag / d;
      if (l2 < minLag + 0.5) continue;
      var i0 = Math.floor(l2), fr = l2 - i0;
      var v = nsdf[i0] * (1 - fr) + nsdf[i0 + 1] * fr;
      var vmax = Math.max(nsdf[i0 - 1] || 0, nsdf[i0], nsdf[i0 + 1] || 0, v);
      if (vmax >= nsdf[Math.round(bestLag)] * 0.8) { bestLag = l2; break; }
    }
    var y1 = nsdf[Math.floor(bestLag) - 1] || 0, y2 = nsdf[Math.round(bestLag)] || 0, y3 = nsdf[Math.round(bestLag) + 1] || 0;
    var aa = (y1 + y3 - 2 * y2) / 2, bb = (y3 - y1) / 2;
    var shift = aa !== 0 ? -bb / (2 * aa) : 0;
    if (!isFinite(shift) || Math.abs(shift) > 0.5) shift = 0;
    var f = sr / (bestLag + shift);
    if (!isFinite(f) || f < fmin || f > fmax) return null;
    return f;
  }

  /* v8.55 — 두 번 재는 피치 검출
     ① 원래 속도: 300Hz 이상(최대 6,500Hz) — 짧은 창
     ② 1/4로 줄인 신호: 50~300Hz — 긴 창(85ms)으로 50Hz의 네 주기를 담는다 */
  function pitchOf(buf, sr) {
    var N = buf.length, i, rms = 0;
    for (i = 0; i < N; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / N);
    if (rms < 0.010) return { f: 0, rms: rms };

    /* ① 높은 음 — 최근 2048개 표본 */
    var hiN = Math.min(N, 2048);
    var hi = new Float32Array(hiN);
    var mean = 0;
    for (i = 0; i < hiN; i++) { hi[i] = buf[N - hiN + i]; mean += hi[i]; }
    mean /= hiN;
    for (i = 0; i < hiN; i++) hi[i] -= mean;
    var f1 = nsdfPeak(hi, sr, LOW_CUT, MAXHZ, 0.9);
    if (f1 && f1 >= LOW_CUT) return { f: f1, rms: rms };

    /* ② 낮은 음 — 4분의 1로 줄인 신호(평균 → 고역이 부드럽게 사라진다) */
    var n2 = Math.floor(N / DECIM);
    var lo = new Float32Array(n2), m2 = 0;
    for (i = 0; i < n2; i++) {
      var v = 0;
      for (var k = 0; k < DECIM; k++) v += buf[i * DECIM + k];
      lo[i] = v / DECIM; m2 += lo[i];
    }
    m2 /= n2;
    for (i = 0; i < n2; i++) lo[i] -= m2;
    var f2 = nsdfPeak(lo, sr / DECIM, MINHZ, 320, 0.85);
    if (f2) return { f: f2, rms: rms };
    return { f: f1 || 0, rms: rms };
  }

  function analyzeOnce() {
    var r = S.rec;
    if (!r || !MIC.an) return;
    MIC.an.getFloatTimeDomainData(MIC.buf);
    var res = pitchOf(MIC.buf, r.sr);
    var t = r.len / r.sr;
    if (res.f > 0) {
      var mf = midiOf(res.f);
      var mi = Math.round(mf);
      var cents = centsOf(res.f, mi);
      r.frames.push({ t: t, f: res.f, midi: mi, cents: cents });
      if (r.frames.length > 1600) r.frames.shift();
      S.lastFrameT = t;
      showNote(res.f);
      updateRange();
      if (mi !== S.lastMid) { S.lastMid = mi; follow(mi); }
    } else if (t - S.lastFrameT > 0.28) {
      idleReadout();
    }
  }

  /* ---------------- 테이크 ---------------- */
  function curDur() {
    if (S.rec) return S.rec.len / S.rec.sr;
    if (S.take) return S.take.dur;
    return 0;
  }
  function curFrames() {
    if (S.rec) return S.rec.frames;
    if (S.take) return S.take.frames;
    return [];
  }
  function stateNow() {
    if (S.rec) return S.rec.len / S.rec.sr;
    return 0;
  }
  function segsOf(frames) {
    var out = [], cur = null;
    for (var i = 0; i < frames.length; i++) {
      var fr = frames[i];
      if (cur && fr.midi === cur.midi && fr.t - cur.end < 0.18) {
        cur.end = fr.t; cur.sum += fr.cents; cur.n++;
      } else {
        cur = { midi: fr.midi, t0: fr.t, end: fr.t, sum: fr.cents, n: 1 };
        out.push(cur);
      }
    }
    out.forEach(function (s) {
      s.cents = s.n ? s.sum / s.n : 0;
      if (s.end - s.t0 < 0.09) s.end = s.t0 + 0.09;
    });
    return out;
  }
  function buildTake(rec) {
    var pcm = new Float32Array(rec.len), off = 0;
    rec.chunks.forEach(function (ch) { pcm.set(ch, off); off += ch.length; });
    var peak = 0;
    for (var i = 0; i < pcm.length; i += 4) {
      var a = Math.abs(pcm[i]); if (a > peak) peak = a;
    }
    return {
      pcm: pcm, sr: rec.sr, dur: rec.len / rec.sr,
      frames: rec.frames.slice(), segs: [], peak: peak, ab: null
    };
  }

  function makeAB(take, c) {
    var ab = c.createBuffer(1, take.pcm.length, take.sr);
    ab.getChannelData(0).set(take.pcm);
    take.ab = ab;
    return ab;
  }
  function playRange(start, dur) {
    var c = ensureCtx();
    var take = S.take;
    if (!c || !take || !take.pcm.length || !take.dur) return false;
    stopPlayback();
    start = clamp(start, 0, Math.max(0, take.dur - 0.03));
    dur = Math.min(dur, take.dur - start);
    if (dur <= 0.03) return false;
    var ab = take.ab || makeAB(take, c);
    var src = c.createBufferSource(); src.buffer = ab;
    var g = c.createGain();
    var boost = take.peak > 0.004 ? clamp(0.42 / take.peak, 1, 3.2) : 1;
    var lv = 0.85 * boost, t0 = c.currentTime + 0.004;
    /* v8.62 — 음 하나만 잘라 들을 때도 딱 끊기지 않게 8ms/14ms 페이드 */
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(lv, t0 + Math.min(0.008, dur / 4));
    g.gain.setValueAtTime(lv, t0 + Math.max(0.012, dur - 0.014));
    g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
    src.connect(g); g.connect(MASTER);
    try { src.start(t0, start, dur); } catch (e) { return false; }
    PLAY = { on: true, at: c.currentTime, start: start, dur: dur, src: src, n: PLAY.n + 1 };
    src.onended = function () { if (PLAY.src === src) { PLAY.on = false; S.cursor = start + dur; paintControls(); } };
    paintControls();
    return true;
  }
  function stopPlayback() {
    if (PLAY.src) { try { PLAY.src.stop(); } catch (e) { /* noop */ } try { PLAY.src.disconnect(); } catch (e) { /* noop */ } }
    PLAY.on = false; PLAY.src = null;
  }

  /* ---------------- 화면(캔버스) ---------------- */
  function fit() {
    var cv = $('#ptCv'); if (!cv) return;
    var r = cv.getBoundingClientRect();
    W = Math.max(120, Math.round(r.width));
    H = Math.max(90, Math.round(r.height));
    var d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    CTX = cv.getContext('2d');
    if (CTX) CTX.setTransform(d, 0, 0, d, 0, 0);
  }
  function isLight() {
    try { return document.documentElement.getAttribute('data-theme') === 'light'; } catch (e) { return false; }
  }
  function palette() {
    var now = Date.now();
    if (PAL && now - PALAT < 500) return PAL;
    PALAT = now;
    /* v8.58 — 노트가 찍히는 바탕은 어두운 남색 대신 '아이보리 크림'
       (정현호 님 QA — "노트 부분 컬러가 너무 어둡다, 아이보리 크림으로") */
    PAL = isLight() ? {
      bg: '#fbf7ec', band: '#f3ecd9', grid: '#e7dcc3', gridC: '#cdbb98',
      ink: '#3d3222', mut: '#857656', gold: '#9a6a12', green: '#0e7a4c',
      violet: '#6b3fc0', line: '#6b3fc0'
    } : {
      bg: '#f7f1e2', band: '#efe6d0', grid: '#e0d3b6', gridC: '#c3ae86',
      ink: '#3a2f1e', mut: '#7d6e52', gold: '#96650f', green: '#0b6f45',
      violet: '#5f36ab', line: '#5f36ab'
    };
    return PAL;
  }
  function roundRect(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y); g.arcTo(x + w, y, x + w, y + r, r);
    g.lineTo(x + w, y + h - r); g.arcTo(x + w, y + h, x + w - r, y + h, r);
    g.lineTo(x + r, y + h); g.arcTo(x, y + h, x, y + h - r, r);
    g.lineTo(x, y + r); g.arcTo(x, y, x + r, y, r);
    g.closePath();
  }
  function xOf(t, dur, now, live) {
    var plotW = W - GUT - 4;
    var span = Math.max(0.6, Math.min(VISZ.span, Math.max(0.6, (live ? MAXSEC : (dur || 1)))));
    if (!live) {
      var s0 = clamp(VISZ.start, 0, Math.max(0, (dur || 0) - span));
      return GUT + (span > 0 ? clamp((t - s0) / span, 0, 1) : 0) * plotW;
    }
    return GUT + (1 - clamp((now - t) / span, 0, 1)) * plotW;
  }
  /* v8.62 — 찍힌 음 하나를 집어 내는 계산 (그리기와 터치가 같은 값을 쓴다) */
  function plotGeo() {
    var top = 9, bot = 15, lo = S.range.lo, hi = S.range.hi;
    var span = Math.max(1, hi - lo + 1), rowH = (H - top - bot) / span;
    return {
      top: top, bot: bot, lo: lo, hi: hi, rowH: rowH,
      bh: Math.max(5, rowH * 0.62),
      yOf: function (m) { return top + (hi - m + 0.5) * rowH; }
    };
  }
  /* 터치 지점(x,y) → 그 자리에 찍힌 음 블록 (없으면 null) */
  function segAt(x, y, dur, now, live) {
    var take = S.take;
    if (!take || !take.frames || !take.frames.length) return null;
    var geo = plotGeo();
    var segs = segsOf(take.frames);
    var hit = null, slack = Math.max(7, geo.rowH * 0.55);
    for (var i = 0; i < segs.length; i++) {
      var sg = segs[i];
      var x1 = xOf(sg.t0, dur, now, live), x2 = xOf(sg.end, dur, now, live);
      if (x < x1 - 5 || x > x2 + 5) continue;
      if (Math.abs(y - geo.yOf(sg.midi)) > (geo.bh / 2 + slack)) continue;
      /* 겹치면 폭이 좁은(정확히 찍은) 음을 고른다 */
      if (!hit || (x2 - x1) < (hit.x2 - hit.x1)) hit = { sg: sg, x1: x1, x2: x2 };
    }
    return hit ? hit.sg : null;
  }

  function tOf(x, dur, now, live) {
    var plotW = Math.max(1, W - GUT - 4);
    var k = clamp((x - GUT) / plotW, 0, 1);
    var span = Math.max(0.6, Math.min(VISZ.span, Math.max(0.6, (live ? MAXSEC : (dur || 1)))));
    if (!live) {
      var s0 = clamp(VISZ.start, 0, Math.max(0, (dur || 0) - span));
      return clamp(s0 + k * span, 0, dur || 0);
    }
    return clamp(now - (1 - k) * span, 0, now);
  }

  function draw() {
    if (!VIS.open) return;
    var cv = $('#ptCv'); if (!cv) return;
    if (!CTX || !W || !H) fit();
    if (!CTX) return;
    var g = CTX, pal = palette();
    var live = (S.st === 'rec' || S.st === 'paused');
    var dur = curDur(), now = stateNow();
    var top = 9, bot = 15;
    var lo = S.range.lo, hi = S.range.hi;
    var span = Math.max(1, hi - lo + 1);
    var rowH = (H - top - bot) / span;

    function yOf(m) { return top + (hi - m + 0.5) * rowH; }

    g.clearRect(0, 0, W, H);
    g.fillStyle = pal.bg; g.fillRect(0, 0, W, H);

    /* 피아노롤 가이드 — 검은 건반 줄은 살짝 어둡게, 도(C)마다 또렷한 줄과 옥타브 이름 */
    for (var m = hi; m >= lo; m--) {
      var yy = yOf(m);
      if (BLACK[pc(m)]) { g.fillStyle = pal.band; g.fillRect(GUT, yy - rowH / 2, W - GUT, rowH); }
      g.strokeStyle = pc(m) === 0 ? pal.gridC : pal.grid;
      g.lineWidth = pc(m) === 0 ? 1.1 : 0.5;
      g.globalAlpha = pc(m) === 0 ? 0.95 : 0.5;
      g.beginPath(); g.moveTo(GUT, yy - rowH / 2); g.lineTo(W, yy - rowH / 2); g.stroke();
      g.globalAlpha = 1;
      if (pc(m) === 0 && rowH > 5.2) {
        /* v8.58 — '4옥 1047' 한 줄 → '4옥' / '1047Hz' 두 줄 (정현호 님 QA) */
        g.textAlign = 'right'; g.textBaseline = 'middle';
        g.fillStyle = pal.ink;
        g.font = '800 ' + (rowH > 9 ? '9' : '8') + 'px system-ui,-apple-system,Pretendard,sans-serif';
        g.fillText(octKo(m) + '옥', GUT - 5, yy - 5);
        g.fillStyle = pal.mut;
        g.font = '700 7.5px system-ui,-apple-system,Pretendard,sans-serif';
        g.fillText(Math.round(freqOf(m)) + 'Hz', GUT - 5, yy + 5.5);
      }
    }

    /* 시간 눈금 */
    g.textAlign = 'center'; g.textBaseline = 'top';
    g.font = '700 8px system-ui,-apple-system,Pretendard,sans-serif';
    var visSpan = Math.max(0.6, Math.min(VISZ.span, Math.max(0.6, (live ? MAXSEC : (dur || 1)))));
    var step = visSpan > 18 ? 5 : (visSpan > 8 ? 1 : (visSpan > 3.5 ? 0.5 : 0.25));
    var tA = live ? Math.max(0, now - visSpan) : clamp(VISZ.start, 0, Math.max(0, dur - visSpan));
    var tB = live ? now : Math.min(dur, tA + visSpan);
    for (var tt = Math.ceil(tA / step) * step; tt <= tB + 0.001; tt += step) {
      var xx = xOf(tt, dur, now, live);
      if (xx < GUT + 1 || xx > W - 1) continue;
      g.strokeStyle = pal.grid; g.globalAlpha = 0.45; g.lineWidth = 0.6;
      g.beginPath(); g.moveTo(xx, top); g.lineTo(xx, H - bot); g.stroke();
      g.globalAlpha = 1; g.fillStyle = pal.mut;
      if (xx < W - 9) g.fillText(step < 1 ? tt.toFixed(1) : String(Math.round(tt)), xx, H - bot + 2);
    }

    var frames = curFrames();
    var segs = segsOf(frames);
    var bh = Math.max(5, rowH * 0.62);

    /* 노트 블록 — 음마다 색(초록=정음·금색=가까움·보라=벗어남) */
    for (var i = 0; i < segs.length; i++) {
      var sg = segs[i];
      var x1 = xOf(sg.t0, dur, now, live), x2 = xOf(sg.end, dur, now, live);
      if (x2 < GUT || x1 > W) continue;
      var bw = Math.max(2.5, x2 - x1);
      var by = yOf(sg.midi);
      var acc = Math.abs(sg.cents);
      var col = acc <= 10 ? pal.green : (acc <= 25 ? pal.gold : pal.violet);
      g.globalAlpha = 0.28; g.fillStyle = col;
      roundRect(g, Math.max(GUT, x1), by - bh / 2, Math.min(bw, W - Math.max(GUT, x1)), bh, Math.min(5, bh / 2)); g.fill();
      g.globalAlpha = 0.85; g.strokeStyle = col; g.lineWidth = 0.9;
      roundRect(g, Math.max(GUT, x1) + 0.5, by - bh / 2 + 0.5, Math.min(bw, W - Math.max(GUT, x1)) - 1, bh - 1, 4); g.stroke();
      g.globalAlpha = 1;
      /* v8.62 — 방금 눌러 들은 음은 금색 테두리로 표시 */
      if (S.selSeg && Math.abs(S.selSeg.t0 - sg.t0) < 0.02 && S.selSeg.midi === sg.midi) {
        g.save();
        g.strokeStyle = '#b8860b'; g.lineWidth = 2.2; g.globalAlpha = 0.95;
        roundRect(g, Math.max(GUT, x1) - 1.5, by - bh / 2 - 1.5, Math.min(bw, W - Math.max(GUT, x1)) + 3, bh + 3, 5);
        g.stroke();
        g.restore();
      }
      if (bw >= 54 && rowH >= 12) {
        g.save();
        g.beginPath(); g.rect(x1 + 2, by - bh / 2, Math.max(2, x2 - x1 - 4), bh); g.clip();
        g.fillStyle = pal.ink;
        g.font = '800 8.5px system-ui,-apple-system,Pretendard,sans-serif';
        g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillText(koName(sg.midi) + ' · ' + enName(sg.midi), x1 + 5, by);
        g.restore();
      }
    }

    /* 음높이 궤적 */
    if (frames.length > 1) {
      g.strokeStyle = pal.line; g.lineWidth = 1.4; g.globalAlpha = 0.75;
      g.beginPath();
      var pen = false, lastT = -9;
      for (var k = 0; k < frames.length; k++) {
        var fr = frames[k];
        if (k && fr.t - lastT > 0.28) pen = false;
        lastT = fr.t;
        var px = xOf(fr.t, dur, now, live), py = yOf(midiOf(fr.f));
        if (!pen) { g.moveTo(px, py); pen = true; } else g.lineTo(px, py);
      }
      g.stroke(); g.globalAlpha = 1;
    }

    /* 재생 커서 · 지금 위치 */
    if (live || dur > 0) {
      var ph = live ? xOf(now, dur, now, live) : xOf(S.cursor, dur, now, live);
      g.strokeStyle = pal.gold;
      g.globalAlpha = 0.9; g.lineWidth = 1.3;
      g.beginPath(); g.moveTo(ph, top - 5); g.lineTo(ph, H - bot); g.stroke();
      g.globalAlpha = 1;
      g.fillStyle = pal.gold;
      g.beginPath(); g.arc(ph, top - 5, 2.6, 0, Math.PI * 2); g.fill();
    }

    /* 지금 내는 음 점 */
    if (live && frames.length && now - S.lastFrameT < 0.4) {
      var lf = frames[frames.length - 1];
      var lx = xOf(lf.t, dur, now, live), ly = yOf(midiOf(lf.f));
      g.fillStyle = pal.green;
      g.beginPath(); g.arc(lx, ly, 3.4, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 0.25;
      g.beginPath(); g.arc(lx, ly, 7.5, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 1;
    }

    /* 타임라인을 눌러 들은 자리 표시 */
    if (!live && S.pinT != null) {
      var pinx = xOf(S.pinT, dur, now, live);
      g.strokeStyle = pal.green; g.globalAlpha = 0.55; g.lineWidth = 1;
      g.beginPath(); g.moveTo(pinx, top); g.lineTo(pinx, H - bot); g.stroke();
      g.globalAlpha = 1;
    }
  }

  /* ---------------- 읽기 표시 ---------------- */
  function showNote(f) {
    var m = Math.round(midiOf(f));
    while (centsOf(f, m) > 50) m += 1;
    while (centsOf(f, m) < -50) m -= 1;
    var c = centsOf(f, m);
    var cr = Math.round(c) || 0;
    var elKo = $('#ptKo'), elEn = $('#ptEn'), elC = $('#ptCents'), dot = $('#ptCDot'), rd = $('#ptRead');
    if (elKo) { elKo.textContent = koName(m); elKo.classList.remove('idle'); }
    if (elEn) elEn.textContent = enName(m);
    var elHz = $('#ptHz');
    if (!elHz) {
      var host = elEn && elEn.parentNode;
      if (host) {
        elHz = document.createElement('span');
        elHz.id = 'ptHz';
        elHz.className = 'pt-hz';
        host.appendChild(elHz);
      }
    }
    if (elHz) elHz.textContent = (f >= 1000 ? Math.round(f).toLocaleString('en-US') : f.toFixed(1)) + ' Hz';
    if (elC) {
      elC.textContent = (cr > 0 ? '+' : '') + cr + '¢';
      elC.classList.toggle('perfect', Math.abs(c) <= 10);
      elC.classList.toggle('near', Math.abs(c) > 10 && Math.abs(c) <= 25);
      elC.classList.toggle('far', Math.abs(c) > 25);
    }
    if (dot) dot.style.left = (50 + clamp(c, -50, 50)) + '%';
    if (rd) rd.classList.toggle('perfect', Math.abs(c) <= 10);
    lit(m);
  }
  function idleReadout() {
    var elKo = $('#ptKo'), elEn = $('#ptEn'), elC = $('#ptCents'), dot = $('#ptCDot'), rd = $('#ptRead');
    if (elKo) {
      elKo.textContent = '—';
      elKo.classList.add('idle');
    }
    if (elEn) elEn.textContent = '';
    var elHz2 = $('#ptHz'); if (elHz2) elHz2.textContent = '';
    if (elC) { elC.textContent = '0¢'; elC.className = 'pt-cents'; }
    if (dot) dot.style.left = '50%';
    if (rd) rd.classList.remove('perfect');
    unlitAll();
  }

  function updateRange() {
    var frames = curFrames();
    if (!frames.length) { S.range = { lo: 52, hi: 76 }; return; }
    /* v8.90.4 — 녹음 중에도 손으로 위아래 옮긴 창을 잠시 그대로 둔다
       (0~1옥 · 4~5옥을 미리 보는 동안 찍히는 음에 창이 끌려가지 않게) */
    if (S.rangeHold && Date.now() < S.rangeHold) return;
    var lo = 200, hi = 0;
    for (var i = 0; i < frames.length; i++) {
      if (frames[i].midi < lo) lo = frames[i].midi;
      if (frames[i].midi > hi) hi = frames[i].midi;
    }
    lo -= 2; hi += 2;
    if (hi - lo < 15) { var mid = (lo + hi) / 2; lo = Math.round(mid - 8); hi = lo + 16; }
    /* v8.55 — 50Hz(1옥 솔 아래) ~ 6,500Hz(8옥)까지 그린다.
       한 화면에 너무 많은 음을 넣으면 글자가 사라지므로 30반음 창으로 자른다(가장 최근 음 중심). */
    if (hi - lo > 30) {
      var c0 = frames[frames.length - 1].midi;
      lo = Math.round(c0 - 12); hi = lo + 30;
    }
    lo = clamp(lo, 18, 116); hi = clamp(hi, lo + 10, 128);
    S.range = { lo: lo, hi: hi };
  }

  /* ---------------- 건반 ---------------- */
  var SCROLL = null;
  function keyWidth() {
    var vw = window.innerWidth;
    var shell = Math.min(vw, 760) - 26;
    var whiteCount = vw >= 600 ? 14.5 : 7.6;   /* 폰 1옥 · 폴드 펼침/태블릿 2옥 */
    return clamp(Math.floor(shell / whiteCount), 26, 78);
  }
  function buildKeyboard() {
    var host = $('#ptKeys'); if (!host) return;
    KW = keyWidth();
    S.kw = KW;
    var BW = Math.max(15, Math.round(KW * 0.58));
    var KH = 148, BH = 94;
    var whites = [], i, m;
    for (m = LO; m <= HI; m++) if (!BLACK[pc(m)]) whites.push(m);
    var total = whites.length * KW;
    host.style.width = total + 'px';
    host.style.height = KH + 'px';
    var html = '';
    for (i = 0; i < whites.length; i++) {
      m = whites[i];
      html += '<div class="pt-k w' + (pc(m) === 0 ? ' c' : '') + '" data-midi="' + m + '"' +
        ' style="left:' + (i * KW) + 'px;width:' + KW + 'px;height:' + KH + 'px">' +
        '<span class="pt-kl">' + (pc(m) === 0 ? '<b>' + octKo(m) + '옥</b>' : '') + KO[pc(m)] + '</span></div>';
    }
    for (i = 0; i < whites.length; i++) {
      var bm = whites[i] + 1;
      if (bm > HI || !BLACK[pc(bm)]) continue;
      html += '<div class="pt-k b" data-midi="' + bm + '"' +
        ' style="left:' + (i * KW + KW - Math.round(BW / 2)) + 'px;width:' + BW + 'px;height:' + BH + 'px"></div>';
    }
    host.innerHTML = html;
    SCROLL = $('#ptKScroll');
    /* 처음에는 1옥(C3) 근처가 보이게 */
    if (SCROLL) {
      var idx = 0;
      for (i = 0; i < whites.length; i++) if (whites[i] <= S.base) idx = i;
      SCROLL.scrollLeft = Math.max(0, idx * KW);   /* 1옥 도(C3)가 왼쪽 끝에 오게 */
    }
    syncOctBar();
  }
  function keyElOf(midi) {
    var host = $('#ptKeys'); if (!host) return null;
    return host.querySelector('.pt-k[data-midi="' + midi + '"]');
  }
  function keyEl(id) {
    var v = VOICES.get(id);
    return v && v.el ? v.el : null;
  }
  var LIT = new Map();
  function lit(midi, ms) {
    var el = keyElOf(midi); if (!el) return;
    el.classList.add('lit');
    clearTimeout(LIT.get(midi));
    LIT.set(midi, setTimeout(function () { el.classList.remove('lit'); }, ms || 420));
  }
  function unlitAll() {
    var host = $('#ptKeys'); if (!host) return;
    var on = host.querySelectorAll('.pt-k.lit');
    for (var i = 0; i < on.length; i++) on[i].classList.remove('lit');
  }
  function follow(midi) {
    var el = keyElOf(midi);
    if (!el || !SCROLL) return;
    var left = el.offsetLeft, w = el.offsetWidth;
    var c0 = SCROLL.scrollLeft, c1 = c0 + SCROLL.clientWidth;
    if (left < c0 + 8 || left + w > c1 - 8) {
      try { SCROLL.scrollTo({ left: Math.max(0, left - SCROLL.clientWidth / 2 + w / 2), behavior: 'smooth' }); }
      catch (e) { SCROLL.scrollLeft = Math.max(0, left - SCROLL.clientWidth / 2); }
    }
  }
  function syncOctBar() {
    var bar = $('#ptOctBar'), th = $('#ptOctThumb'), lbl = $('#ptOctLbl'), sc = SCROLL || $('#ptKScroll');
    if (!bar || !th || !sc) return;
    var max = Math.max(1, sc.scrollWidth - sc.clientWidth);
    var vis = clamp(sc.clientWidth / Math.max(1, sc.scrollWidth), 0.02, 1);
    var p = clamp(sc.scrollLeft / max, 0, 1);
    th.style.width = (vis * 100) + '%';
    th.style.left = (p * (100 - vis * 100)) + '%';
    if (lbl) {
      var whites = [];
      for (var m = LO; m <= HI; m++) if (!BLACK[pc(m)]) whites.push(m);
      var i0 = clamp(Math.floor(sc.scrollLeft / KW), 0, whites.length - 1);
      var i1 = clamp(Math.floor((sc.scrollLeft + sc.clientWidth) / KW), 0, whites.length - 1);
      lbl.textContent = enName(whites[i0]) + '~' + enName(whites[i1]);
    }
  }
  function buildOctTicks() {
    var host = $('#ptOctTicks'); if (!host) return;
    var whites = [], m;
    for (m = LO; m <= HI; m++) if (!BLACK[pc(m)]) whites.push(m);
    var html = '';
    for (m = LO; m <= HI; m++) {
      if (pc(m) !== 0) continue;
      var idx = whites.indexOf(m);
      if (idx < 0) continue;
      var pct = Math.min(97, Math.max(2.5, idx / whites.length * 100));
      html += '<i style="left:' + pct + '%">' + enName(m) + '</i>';
    }
    host.innerHTML = html;
  }
  function setFromBarX(clientX) {
    var bar = $('#ptOctBar'), sc = SCROLL; if (!bar || !sc) return;
    var r = bar.getBoundingClientRect();
    var k = clamp((clientX - r.left) / r.width, 0, 1);
    var max = Math.max(0, sc.scrollWidth - sc.clientWidth);
    sc.scrollLeft = k * max;
    syncOctBar();
  }

  /* ---------------- 이벤트 ---------------- */
  var TOUCH = new Map(), PAN = null;

  function pressStart(e) {
    if (!VIS.open) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    var host = $('#ptKeys'); if (!host) return;
    var k = e.target && e.target.closest ? e.target.closest('.pt-k') : null;
    if (!k) { PAN = { id: e.pointerId, x0: e.clientX, scroll: (SCROLL || {}).scrollLeft || 0 }; return; }
    try { e.preventDefault(); } catch (er) { /* noop */ }
    var midi = +k.dataset.midi;
    TOUCH.set(e.pointerId, { midi: midi, x0: e.clientX, scroll: (SCROLL || {}).scrollLeft || 0, moved: false, el: k });
    var v = noteOn(midi);
    if (v) { v.el = k; VOICES.set(e.pointerId, v); }
    k.classList.add('on');
    /* 건반을 누르는 동안에는 피치 노트를 멈춘다 — 건반 소리가 마이크로 찍히지 않게 */
    if (S.st === 'rec') pauseForKeys();
    try { host.setPointerCapture(e.pointerId); } catch (er) { /* noop */ }
  }
  function pressMove(e) {
    var t = TOUCH.get(e.pointerId);
    if (!t) {
      if (PAN && PAN.id === e.pointerId && SCROLL) {
        SCROLL.scrollLeft = PAN.scroll - (e.clientX - PAN.x0);
        syncOctBar();
      }
      return;
    }
    var dx = e.clientX - t.x0;
    if (!t.moved && Math.abs(dx) > 13) {
      t.moved = true;
      releaseVoice(e.pointerId);
      if (SCROLL) SCROLL.scrollLeft = t.scroll - dx;
      syncOctBar();
    } else if (t.moved && SCROLL) {
      SCROLL.scrollLeft = t.scroll - dx;
      syncOctBar();
    }
  }
  function pressEnd(e) {
    if (PAN && PAN.id === e.pointerId) { PAN = null; }
    var t = TOUCH.get(e.pointerId);
    if (!t) return;
    TOUCH.delete(e.pointerId);
    releaseVoice(e.pointerId);
  }
  function releaseVoice(id) {
    var v = VOICES.get(id);
    if (!v) return;
    noteOff(v);
    if (v.el) v.el.classList.remove('on');
    VOICES.delete(id);
  }

  function onCanvasTap(e) {
    if (S.st === 'rec') {
      toast('⏹ 정지한 뒤에 누르면 그 순간을 다시 들을 수 있어요');
      return;
    }
    var take = S.take;
    if (!take || !take.dur) return;
    var cv = $('#ptCv'), r = cv.getBoundingClientRect();
    var live = (S.st === 'paused');
    var x = (e.clientX != null ? e.clientX : (e.changedTouches && e.changedTouches[0].clientX)) - r.left;
    var y = (e.clientY != null ? e.clientY : (e.changedTouches && e.changedTouches[0].clientY)) - r.top;
    /* v8.62 — 그래프에 '딱딱' 찍힌 음 블록을 누르면 그 음만 잘라서 들려준다 */
    var seg = segAt(x, y, take.dur, stateNow(), live);
    if (seg) {
      var st0 = Math.max(0, seg.t0 - 0.015);
      var sd = Math.max(0.12, Math.min(take.dur - st0, (seg.end - seg.t0) + 0.035));
      S.selSeg = { t0: seg.t0, end: seg.end, midi: seg.midi };
      S.cursor = seg.t0;
      S.pinT = seg.t0;
      playRange(st0, sd);
      var near2 = null, best2 = 9;
      for (var k2 = 0; k2 < take.frames.length; k2++) {
        var d2 = Math.abs(take.frames[k2].t - (seg.t0 + seg.end) / 2);
        if (d2 < best2) { best2 = d2; near2 = take.frames[k2]; }
      }
      if (near2) { showNote(near2.f); follow(near2.midi); }
      setStatus('🎵 찍힌 음 하나 — ' + koName(seg.midi) + ' (' + enName(seg.midi) + ') ' +
        Math.round((seg.end - seg.t0) * 100) / 100 + '초만 다시 들려줬어요');
      paintControls();
      draw();
      return;
    }
    S.selSeg = null;
    var t = tOf(x, take.dur, take.dur, live);
    S.cursor = t;
    S.pinT = t;
    playRange(Math.max(0, t - 0.30), 1.25);
    /* 그 순간의 음을 크게 + 건반에 불빛 */
    var near = null, best = 9;
    for (var i = 0; i < take.frames.length; i++) {
      var d = Math.abs(take.frames[i].t - t);
      if (d < best) { best = d; near = take.frames[i]; }
    }
    if (near) { showNote(near.f); follow(near.midi); }
    paintControls();
  }

  /* ---------------- 상태 전환 ---------------- */
  function pauseForKeys() {
    if (S.st !== 'rec') return;
    S.st = 'paused';
    stopPlayback();
    idleReadout();
    paintControls();
    setStatus('⏸ 건반 연주 중 — 피치 노트를 멈췄어요 · ▶ 다시 시작을 누르면 이어서 들어요');
    draw();
  }
  function startRec() {
    ensureCtx();
    openMic().then(function (ok) {
      if (!ok) {
        setStatus('🎤 마이크 권한이 없어요 — 기기 설정에서 허용해 주세요');
        return;
      }
      stopPlayback();
      var c = ensureCtx();
      S.rec = { chunks: [], len: 0, frames: [], sr: c.sampleRate, maxLen: Math.round(c.sampleRate * MAXSEC) };
      S.take = null;
      S.cursor = 0; S.pinT = null; S.lastFrameT = -9; S.lastMid = 0; S.selSeg = null;
      S.st = 'rec';
      S.range = { lo: 52, hi: 76 };
      VISZ.span = MAXSEC; VISZ.start = 0;
      startCapture();
      paintControls();
      setStatus('🎤 듣는 중 — 소리를 내 보세요');
      draw();
    });
  }
  function resumeRec() {
    if (S.st !== 'paused') return;
    S.st = 'rec';
    paintControls();
    setStatus('🎤 듣는 중 — 소리를 내 보세요');
  }
  function stopRec(auto) {
    if (S.st !== 'rec' && S.st !== 'paused') return;
    var r = S.rec;
    stopCapture();
    closeMic();
    S.rec = null;
    if (r && r.len > 0) {
      var take = buildTake(r);
      take.segs = segsOf(take.frames);
      S.take = take;
      S.cursor = take.dur;
      S.pinT = null;
      S.range = { lo: 52, hi: 76 };
      updateRange();
    }
    S.st = S.take ? 'review' : 'idle';
    stopAllVoices();
    paintControls();
    if (S.st === 'review') {
      setStatus(auto ? '⏹ 30초 가득 — 이제 타임라인을 톡 누르면 그 순간이 다시 들려요'
        : '👆 타임라인을 톡 누르면 그 순간 내 목소리가 다시 들려요');
    } else {
      setStatus('▶ 시작을 누르면 내 소리가 흐르기 시작해요');
    }
    draw();
  }
  function toggleRec() {
    if (S.st === 'rec') { stopRec(false); return; }
    if (S.st === 'paused') { resumeRec(); return; }
    /* v8.85 — 이미 담아 둔 소리가 있으면 먼저 물어본다 (취소 / 확인) */
    if (S.take && curDur() > 0.15) { askNew(); return; }
    startRec();
  }
  function askNew() {
    var box = $('#ptAsk');
    if (!box) { startRec(); return; }
    box.hidden = false;
  }
  function closeAsk() { var b = $('#ptAsk'); if (b) b.hidden = true; }
  function toggleAllPlay() {
    if (PLAY.on) { stopPlayback(); paintControls(); draw(); return; }
    if (S.st === 'rec' || S.st === 'paused') return;
    var take = S.take;
    if (!take) return;
    S.cursor = 0; S.pinT = 0;
    playRange(0, take.dur);
    /* 커서는 재생하는 동안 tick()이 움직인다 */
  }
  function hardStop() {
    stopPlayback();
    stopAllVoices();
    stopCapture();
    closeMic();
    if (S.st === 'rec' || S.st === 'paused') {
      /* 남은 조각은 조용히 버린다(화면을 닫을 때) */
      S.rec = null;
      S.st = S.take ? 'review' : 'idle';
    }
  }

  /* ---------------- UI ---------------- */
  function setStatus(tx) {
    var el = $('#ptStatus'); if (el) el.textContent = tx;
  }
  function paintControls() {
    var b = $('#ptRec'), all = $('#ptAll'), tm = $('#ptTime'), hint = $('#ptCvHint');
    if (b) {
      b.classList.toggle('is-stop', S.st === 'rec');
      b.classList.toggle('is-resume', S.st === 'paused');
      b.textContent = S.st === 'rec' ? '⏹ 정지' : (S.st === 'paused' ? '▶ 다시 시작' : '🎤 ▶ 시작');
      b.setAttribute('aria-pressed', S.st === 'rec' ? 'true' : 'false');
    }
    var dur = curDur();
    if (tm) tm.textContent = dur > 0 ? dur.toFixed(1) + '초 / 30초' : '0.0초 / 30초';
    if (all) {
      var can = (S.st === 'review' || (S.st === 'paused' && !!S.take)) && dur > 0.2 && !!S.take;
      all.disabled = !can;
      all.textContent = PLAY.on ? '⏹ 듣기 정지' : '▶ 전체 듣기';
      all.classList.toggle('is-on', PLAY.on);
    }
    if (hint) hint.hidden = !(S.st === 'idle');
    try { paintZoom(VISZ.span); } catch (e) { /* noop */ }
  }

  /* ---------------- 그리기 루프 ---------------- */
  var RAF = 0, LASTAN = 0, LASTDRAW = 0, LASTTIME = 0;
  function tick(ts) {
    RAF = requestAnimationFrame(tick);
    if (!VIS.open) return;
    if (S.st === 'rec' && ts - LASTAN > 70) { LASTAN = ts; analyzeOnce(); }
    if (ts - LASTTIME > 180) {
      LASTTIME = ts;
      var tm = $('#ptTime');
      if (tm) {
        var dd = curDur();
        tm.textContent = dd > 0 ? dd.toFixed(1) + '초 / 30초' : '0.0초 / 30초';
      }
    }
    if (PLAY.on && AC) {
      var t = PLAY.start + (AC.currentTime - PLAY.at);
      S.cursor = clamp(t, 0, PLAY.start + PLAY.dur);
      if (S.cursor >= PLAY.start + PLAY.dur - 0.02) { /* onended 가 정리 */ }
    }
    if (ts - LASTDRAW > 33) { LASTDRAW = ts; draw(); }
  }

  /* ---------------- 열기 · 닫기 ---------------- */
  function open() {
    if (VIS.open) return;
    VIS.open = true;
    ['#rhythmRoot', '#harmonyRoot', '#produceRoot', '#dailyRoot', '#rapRoot'].forEach(function (s) {
      var el = $(s); if (el) el.hidden = true;
    });
    var h = $('#homeScreen'); if (h) h.hidden = true;
    var r = $('#pitchRoot'); if (r) { r.hidden = false; }
    ensureCtx();
    buildKeyboard();
    fit(); updateRange();
    paintControls();
    setStatus(S.take ? '👆 타임라인을 톡 누르면 그 순간 내 목소리가 다시 들려요'
      : '▶ 시작을 누르면 내 소리가 흐르기 시작해요');
    draw();
    if (!RAF) RAF = requestAnimationFrame(tick);
  }
  function close() {
    if (!VIS.open) return;
    VIS.open = false;
    hardStop();
    var r = $('#pitchRoot'); if (r) r.hidden = true;
    var h = $('#homeScreen'); if (h) h.hidden = false;
    if (RAF) { try { cancelAnimationFrame(RAF); } catch (e) { /* noop */ } RAF = 0; }
  }

  /* ---------------- DOM ---------------- */
  var HTML =
    '<section id="pitchRoot" hidden aria-label="피치 노트와 건반">' +
      '<div class="pt-shell">' +
        '<div class="pt-top">' +
          '<button class="pt-pill" id="ptBack" type="button">← 자유 연습실</button>' +
          '<div class="pt-ttl"><b>🎹 피치 노트 &amp; 건반</b><span>내 소리가 어느 음인지 — 흐르는 타임라인과 건반으로</span></div>' +
          '<span class="pt-badge" aria-hidden="true">30초</span>' +
        '</div>' +

        '<div class="pt-mon">' +
          '<div class="pt-read" id="ptRead">' +
            '<div class="pt-name"><span class="pt-ko idle" id="ptKo">—</span><span class="pt-en" id="ptEn"></span></div>' +
            '<div class="pt-cwrap"><span class="pt-flat" aria-hidden="true">−</span>' +
              '<div class="pt-cbar" aria-hidden="true"><i id="ptCDot"></i><b></b></div>' +
              '<span class="pt-flat" aria-hidden="true">＋</span>' +
              '<span class="pt-cents" id="ptCents">0¢</span>' +
            '</div>' +
          '</div>' +
          '<div class="pt-status" id="ptStatus">▶ 시작을 누르면 내 소리가 흐르기 시작해요</div>' +
          '<div class="pt-cvwrap"><canvas id="ptCv" aria-label="피치 타임라인"></canvas>' +
            '<div class="pt-cvhint" id="ptCvHint">🎤 눌러서 시작</div>' +
            '<span class="pt-zoom" id="ptZoom" aria-live="polite">🔍 30초 구간</span>' +
          '</div>' +
          '<div class="pt-ctl">' +
            '<button class="pt-main" id="ptRec" type="button">🎤 ▶ 시작</button>' +
            '<button class="pt-play" id="ptAll" type="button" disabled>▶ 전체 듣기</button>' +
            '<span class="pt-time" id="ptTime">0.0초 / 30초</span>' +
          '</div>' +
        '</div>' +

        '<div class="pt-kb">' +
          '<div class="pt-kbh">' +
            '<button class="pt-oct" id="ptOctL" type="button" aria-label="건반 왼쪽으로">◀</button>' +
            '<div class="pt-octbar" id="ptOctBar" role="slider" aria-label="건반 옥타브 이동" tabindex="0">' +
              '<div class="pt-oct-ticks" id="ptOctTicks"></div>' +
              '<div class="pt-oct-thumb" id="ptOctThumb"></div>' +
            '</div>' +
            '<button class="pt-oct" id="ptOctR" type="button" aria-label="건반 오른쪽으로">▶</button>' +
            '<span class="pt-octlbl" id="ptOctLbl">1옥~2옥</span>' +
          '</div>' +
          '<div class="pt-kscroll" id="ptKScroll"><div class="pt-keys" id="ptKeys"></div></div>' +
        '</div>' +
      '</div>' +
      '<div class="pt-ask" id="ptAsk" hidden>' +
        '<div class="pt-ask-card" role="dialog" aria-modal="true" aria-label="다시 시작 확인">' +
          '<b>다시 하시겠습니까?</b>' +
          '<p>지금 담아 둔 소리가 지워지고 <b>처음부터</b> 다시 시작해요.</p>' +
          '<div class="pt-ask-btns">' +
            '<button class="pt-ask-no" id="ptAskNo" type="button">취소</button>' +
            '<button class="pt-ask-yes" id="ptAskYes" type="button">확인</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>';

  function toast(msg) {
    var t = $('#yhToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'yhToast';
      t.className = 'yh-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(function () { t.classList.add('on'); });
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove('on'); }, 2300);
  }


  /* ---------------- v8.85 · 줌(두 손가락) · 구간 이동 ---------------- */
  function spanLabel(sp) {
    return sp >= 25 ? '30초 구간' : (sp >= 8 ? Math.round(sp) + '초 구간' : sp.toFixed(1) + '초 구간');
  }
  function paintZoom(sp) {
    var el = $('#ptZoom');
    if (!el) return;
    var z = MAXSEC / Math.max(0.6, sp);
    el.textContent = (z > 1.05 ? '🔍 ×' + z.toFixed(1) + ' · ' : '🔍 ') + spanLabel(sp);
    el.classList.toggle('on', z > 1.05);
  }
  function setSpan(sp, anchorT) {
    var dur = curDur();
    var maxS = Math.max(0.6, Math.min(MAXSEC, Math.max(MAXSEC, dur || MAXSEC)));
    sp = clamp(sp, 0.8, Math.max(0.8, dur > 0.8 ? Math.min(MAXSEC, dur) : MAXSEC));
    var live = (S.st === 'rec' || S.st === 'paused');
    if (!live) {
      var a = anchorT == null ? (VISZ.start + VISZ.span / 2) : anchorT;
      VISZ.span = sp;
      VISZ.start = clamp(a - sp / 2, 0, Math.max(0, (dur || 0) - sp));
    } else {
      VISZ.span = sp;
      VISZ.start = 0;
    }
    paintZoom(VISZ.span);
    draw();
  }
  /* v8.90.4 — 손으로 옮긴 음높이 창은 이만큼(ms) 자동 맞춤을 하지 않는다 */
  var RANGE_HOLD = 5000;
  /* v8.90.4 — 탭과 드래그를 가르는 이동 거리(px) · 탭으로 보는 최대 누름 시간(ms) */
  var TAP_PX = 8, TAP_MS = 620;

  /* 창 폭(반음)은 그대로 두고 상하로만 옮긴다 — LO(24 · 0옥 도) ~ HI(108 · 6옥 도) 전체 */
  function snapPan(o, x, y) {
    o.x0 = x; o.y0 = y;
    o.lo0 = S.range.lo; o.hi0 = S.range.hi;
    o.rw = clamp(S.range.hi - S.range.lo, 8, HI - LO);
    o.rowH = Math.max(1, ((H || 170) - 24) / (o.rw + 1));
    o.start0 = VISZ.start; o.span0 = VISZ.span;
  }
  function applyPan(o, x, y) {
    var dy = y - o.y0, dx = x - o.x0;
    /* 상하 = 음높이(옥타브) 이동 — 끌어내리면 위(높은 음)가 따라 내려온다 */
    if (Math.abs(dy) > 0.5) {
      var lo = clamp(Math.round(o.lo0 + dy / o.rowH), LO, HI - o.rw);
      S.range = { lo: lo, hi: lo + o.rw };
    }
    /* 좌우 = 시간 구간 이동 (줌인 상태에서만) */
    var dur = curDur();
    if (dur > 0 && VISZ.span < dur - 0.05) {
      var pw = Math.max(1, (W || 320) - GUT - 4);
      VISZ.start = clamp(o.start0 - dx / pw * o.span0, 0, Math.max(0, dur - o.span0));
    }
    S.rangeHold = Date.now() + RANGE_HOLD;
    draw();
  }
  /* 더블탭 · dblclick — 30초 전체 + 음높이 기본 창(2옥 라~4옥 미)으로 */
  function resetView() {
    VISZ.pinch = false;
    VISZ.span = MAXSEC;
    VISZ.start = 0;
    S.range = { lo: 52, hi: 76 };
    S.rangeHold = Date.now() + RANGE_HOLD;
    paintZoom(VISZ.span);
    draw();
  }

  function wireZoom(cv) {
    /* v8.90.4 — 모바일 크롬이 두 손가락 핀치를 페이지 확대로 가져가지 못하게 */
    try { cv.style.touchAction = 'none'; } catch (e0) { /* noop */ }
    var st = {          /* 손가락 제스처 */
      mode: '',         /* '' | 'tap' | 'drag' | 'hold' | 'pinch' */
      n: 0, pts: {},
      x0: 0, y0: 0, t0: 0, moved: 0,
      d0: 0, span0: 30, start0: 0,
      lo0: 52, hi0: 76, rw: 24, rowH: 6,
      tapT: 0, tapX: 0, tapY: 0
    };
    var md = {          /* 마우스 */
      down: false, moved: 0, t0: 0,
      x0: 0, y0: 0, lo0: 52, hi0: 76, rw: 24, rowH: 6, start0: 0, span0: 30
    };
    function read(list) {
      st.pts = {};
      for (var i = 0; i < list.length && i < 4; i++) {
        st.pts[i] = { x: list[i].clientX, y: list[i].clientY };
      }
      st.n = Math.min(4, list.length);
    }
    function dist() {
      var a = st.pts[0], b = st.pts[1];
      if (!a || !b) return 0;
      return Math.hypot(a.x - b.x, a.y - b.y);
    }
    function beginPinch() {
      st.d0 = Math.max(6, dist());
      st.span0 = VISZ.span;
      st.start0 = VISZ.start;
      VISZ.pinch = true;
    }
    function doPinch() {
      var d = dist();
      if (st.d0 < 6 || d < 6) return;
      var k = st.d0 / d;                       /* 벌리면 k<1 → 줌인(구간 축소) */
      var sp = clamp(st.span0 * k, 1.2, MAXSEC);
      var live = (S.st === 'rec' || S.st === 'paused');
      var dur = curDur();
      VISZ.span = sp;
      if (!live) VISZ.start = clamp(st.start0 + (st.span0 - sp) / 2, 0, Math.max(0, (dur || 0) - sp));
      paintZoom(sp); draw();
    }
    function fireTap(x, y, held) {
      if (!(held <= TAP_MS)) return;
      var now = Date.now();
      if (st.tapT && now - st.tapT < 340 && Math.hypot(x - st.tapX, y - st.tapY) < 46) {
        st.tapT = 0;                           /* 더블탭 → 기본 범위로 */
        resetView();
        return;
      }
      st.tapT = now; st.tapX = x; st.tapY = y;
      try { onCanvasTap({ clientX: x, clientY: y }); } catch (e2) { /* noop */ }
    }
    /* ---- 손가락 : 네이티브 touch (핀치를 브라우저에 뺏기지 않게) ---- */
    function onStart(e) {
      read(e.touches);
      if (st.n >= 2) {
        if (st.mode !== 'pinch') { st.mode = 'pinch'; beginPinch(); }
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (st.mode === 'pinch' || st.mode === 'hold') return;   /* 남은 손가락은 새 제스처가 아니다 */
      var t = e.touches[0];
      if (!t) return;
      st.mode = 'tap'; st.moved = 0; st.t0 = Date.now();
      st.x0 = t.clientX; st.y0 = t.clientY;
      snapPan(st, t.clientX, t.clientY);
    }
    function onMove(e) {
      if (!st.mode) return;
      read(e.touches);
      if (st.n >= 2) {
        if (st.mode !== 'pinch') { st.mode = 'pinch'; beginPinch(); }   /* 두 손가락이 되면 탭은 취소 */
        doPinch();
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (st.mode !== 'tap' && st.mode !== 'drag') return;
      var t = e.touches[0];
      if (!t) return;
      if (st.mode === 'tap') {
        st.moved = Math.max(st.moved, Math.hypot(t.clientX - st.x0, t.clientY - st.y0));
        if (st.moved <= TAP_PX) return;        /* 아직은 탭 후보 */
        st.mode = 'drag';
      }
      applyPan(st, t.clientX, t.clientY);
      if (e.cancelable) e.preventDefault();
    }
    function onEnd(e) {
      var was = st.mode;
      read(e.touches);
      if (st.n === 0) {
        st.mode = ''; VISZ.pinch = false;
        if (was === 'tap') fireTap(st.x0, st.y0, Date.now() - st.t0);
        return;
      }
      if (was === 'pinch' && st.n >= 2) { beginPinch(); return; }   /* 남은 두 손가락으로 이어서 */
      st.mode = 'hold'; VISZ.pinch = false;      /* 한 손가락만 남음 — 이어서 쓰지 않는다 */
    }
    cv.addEventListener('touchstart', onStart, { passive: false });
    cv.addEventListener('touchmove', onMove, { passive: false });
    cv.addEventListener('touchend', onEnd, { passive: false });
    cv.addEventListener('touchcancel', function () {
      st.mode = ''; st.pts = {}; st.n = 0; VISZ.pinch = false;
    }, { passive: false });

    /* ---- 마우스(데스크톱) : 같은 규칙을 pointer 로 ---- */
    cv.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      md.down = true; md.moved = 0; md.t0 = Date.now();
      snapPan(md, e.clientX, e.clientY);
      try { cv.setPointerCapture(e.pointerId); } catch (e3) { /* noop */ }
    });
    cv.addEventListener('pointermove', function (e) {
      if (!md.down || e.pointerType !== 'mouse') return;
      md.moved = Math.max(md.moved, Math.hypot(e.clientX - md.x0, e.clientY - md.y0));
      if (md.moved > 3) applyPan(md, e.clientX, e.clientY);
    });
    function mouseUp(e) {
      if (!md.down || e.pointerType !== 'mouse') return;
      md.down = false;
      if (md.moved <= TAP_PX) fireTap(md.x0, md.y0, Date.now() - md.t0);
    }
    cv.addEventListener('pointerup', mouseUp);
    cv.addEventListener('pointercancel', mouseUp);
    /* 휠 · 트랙패드 핀치 (ctrl+wheel) */
    cv.addEventListener('wheel', function (e) {
      if (!e.ctrlKey && Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      e.preventDefault();
      var k = e.ctrlKey ? Math.exp(e.deltaY / 180) : (e.deltaY > 0 ? 1.15 : 0.87);
      setSpan(VISZ.span * k);
    }, { passive: false });
    /* 두 번 톡 → 30초 전체 · 기본 음높이 창으로 */
    cv.addEventListener('dblclick', function (e) {
      if (e.cancelable) e.preventDefault();
      resetView();
    });
  }

  function wire() {
    var rec = $('#ptRec'), all = $('#ptAll'), back = $('#ptBack');
    if (rec) rec.addEventListener('click', toggleRec);
    var an = $('#ptAskNo'), ay = $('#ptAskYes'), ask = $('#ptAsk');
    if (an) an.addEventListener('click', closeAsk);
    if (ay) ay.addEventListener('click', function () { closeAsk(); startRec(); });
    if (ask) ask.addEventListener('click', function (e) { if (e.target === ask) closeAsk(); });
    if (all) all.addEventListener('click', toggleAllPlay);
    if (back) back.addEventListener('click', close);

    var cv = $('#ptCv');
    if (cv) {
      /* v8.90.4 — 탭 재생은 wireZoom 이 '짧은 한 손가락 탭'일 때만 부른다
         (두 손가락 핀치·드래그 중에는 절대 터지지 않게) */
      cv.style.touchAction = 'none';
      /* 두 손가락 핀치 줌(1.2~30초) · 한 손가락 상하 옥타브 이동 · 좌우 구간 이동 · 휠 줌 · 더블탭 초기화 */
      wireZoom(cv);
    }

    var host = $('#ptKeys');
    if (host) {
      host.addEventListener('pointerdown', pressStart);
      host.addEventListener('pointermove', pressMove);
      host.addEventListener('pointerup', pressEnd);
      host.addEventListener('pointercancel', pressEnd);
      host.addEventListener('lostpointercapture', pressEnd);
      host.addEventListener('wheel', function (e) {
        if (!SCROLL) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { SCROLL.scrollLeft += e.deltaX; syncOctBar(); }
      }, { passive: true });
    }
    if (window.addEventListener) {
      window.addEventListener('pointerup', function (e) { if (TOUCH.size) pressEnd(e); });
      window.addEventListener('blur', function () { stopAllVoices(); });
    }

    var sc = $('#ptKScroll');
    if (sc) {
      sc.addEventListener('scroll', syncOctBar, { passive: true });
      sc.addEventListener('touchstart', function () { /* 네이티브 스크롤 대신 직접 처리 */ }, { passive: true });
    }

    var bar = $('#ptOctBar');
    if (bar) {
      var drag = false;
      bar.addEventListener('pointerdown', function (e) {
        e.preventDefault(); drag = true;
        try { bar.setPointerCapture(e.pointerId); } catch (er) { /* noop */ }
        setFromBarX(e.clientX);
      });
      bar.addEventListener('pointermove', function (e) { if (drag) setFromBarX(e.clientX); });
      bar.addEventListener('pointerup', function () { drag = false; });
      bar.addEventListener('pointercancel', function () { drag = false; });
    }
    var ol = $('#ptOctL'), or = $('#ptOctR');
    if (ol) ol.addEventListener('click', function () { stepOct(-1); });
    if (or) or.addEventListener('click', function () { stepOct(1); });

    /* 자유 연습실 카드 → 이 화면 */
    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('#modePitch') : null;
      if (!el) return;
      e.preventDefault();
      open();
    }, true);

    /* 홈으로 나갈 때 남은 소리(마이크·건반·다시 듣기)까지 끊기게 */
    var prev = window.YH_HUSH;
    window.YH_HUSH = function () {
      try { hardStop(); } catch (e) { /* noop */ }
      if (typeof prev === 'function') { try { return prev.apply(this, arguments); } catch (e) { /* noop */ } }
    };

    var ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () {
        if (!VIS.open) return;
        fit(); draw();
      });
      var wrap = $('.pt-cvwrap'); if (wrap) ro.observe(wrap);
    }
    window.addEventListener('resize', function () {
      if (!VIS.open) return;
      var prevKw = KW;
      buildKeyboard(); fit(); draw();
      if (prevKw !== KW) syncOctBar();
    });
    window.addEventListener('orientationchange', function () {
      setTimeout(function () { if (VIS.open) { buildKeyboard(); fit(); draw(); } }, 220);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState !== 'visible') { stopAllVoices(); stopPlayback(); }
    });
  }

  function stepOct(dir) {
    var sc = SCROLL; if (!sc) return;
    var vis = Math.max(1, Math.round(sc.clientWidth / KW));
    sc.scrollBy({ left: dir * vis * KW, behavior: 'smooth' });
    setTimeout(syncOctBar, 320);
  }

  function boot() {
    if ($('#pitchRoot')) return;
    var host = document.body;
    var d = document.createElement('div');
    d.innerHTML = HTML;
    host.appendChild(d.firstChild);
    buildOctTicks();
    buildKeyboard();
    wire();
    if (!RAF) RAF = requestAnimationFrame(tick);
  }

  window.YHPitch = {
    open: open,
    close: close,
    pauseForKeys: pauseForKeys,
    /* v8.55 검증용 — 파형을 넣으면 피치를 그대로 돌려준다(50Hz~6,500Hz) */
    detect: function (arr, sr) {
      var buf = arr instanceof Float32Array ? arr : new Float32Array(arr);
      var r = pitchOf(buf, sr || 48000);
      return { f: Math.round(r.f * 100) / 100, rms: Math.round(r.rms * 10000) / 10000 };
    },
    /* 검증용 — 두 패스가 각각 무엇을 냈는지 */
    detect2: function (arr, sr) {
      var buf = arr instanceof Float32Array ? arr : new Float32Array(arr);
      var srr = sr || 48000, N = buf.length;
      var hiN = Math.min(N, 2048), hi = new Float32Array(hiN), i, m = 0;
      for (i = 0; i < hiN; i++) { hi[i] = buf[N - hiN + i]; m += hi[i]; }
      m /= hiN; for (i = 0; i < hiN; i++) hi[i] -= m;
      var f1 = nsdfPeak(hi, srr, LOW_CUT, MAXHZ, 0.9);
      return { f1: f1 };
    },
    /* v8.62 — 목소리 저장(YHVOICE)이 테이크를 가져간다 */
    takeWav: function () {
      if (!S.take || !S.take.pcm || !S.take.pcm.length) return null;
      return { pcm: S.take.pcm, sr: S.take.sr, dur: S.take.dur };
    },
    segCount: function () { return S.take ? segsOf(S.take.frames).length : 0; },
    tapSeg: function (i) {
      if (!S.take) return null;
      var segs = segsOf(S.take.frames), sg = segs[i || 0];
      if (!sg) return null;
      S.selSeg = { t0: sg.t0, end: sg.end, midi: sg.midi };
      var st0 = Math.max(0, sg.t0 - 0.015);
      var sd = Math.max(0.12, Math.min(S.take.dur - st0, (sg.end - sg.t0) + 0.035));
      playRange(st0, sd);
      setStatus('🎵 찍힌 음 하나 — ' + koName(sg.midi) + ' (' + enName(sg.midi) + ') ' +
        Math.round((sg.end - sg.t0) * 100) / 100 + '초만 다시 들려줬어요');
      draw();
      return { midi: sg.midi, t0: sg.t0, end: sg.end, played: sd };
    },
    debug: function () {
      return {
        st: S.st, open: VIS.open, dur: curDur(), frames: curFrames().length,
        segs: S.take ? segsOf(S.take.frames).length : 0,
        cursor: S.cursor, playing: PLAY.on, plays: PLAY.n, notes: S.notes,
        peak: S.take ? S.take.peak : 0,
        base: S.base, kw: KW, keys: document.querySelectorAll('#ptKeys .pt-k').length,
        visibleWhites: SCROLL ? Math.round(SCROLL.clientWidth / KW * 10) / 10 : 0,
        range: [S.range.lo, S.range.hi],
        /* v8.90.4 — 핀치 줌·옥타브 이동 검증용 */
        visz: [Math.round(VISZ.span * 100) / 100, Math.round(VISZ.start * 100) / 100],
        pinch: !!VISZ.pinch,
        rangeHold: S.rangeHold > Date.now(),
        touchAction: (function () {
          var c = document.getElementById('ptCv');
          return c ? (getComputedStyle(c).touchAction || '') : '';
        })()
      };
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
})();
