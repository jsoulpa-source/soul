/* =========================================================================
   연호 스튜디오 v9.43 — 🥁 랩 박자 훈련소 «연호 그루브 바운스» (본 앱 이식)
   -------------------------------------------------------------------------
   · work/rhythm-lab(미니앱 «연호 그루브 바운스»)의 검증된 엔진을 vocal-player 로 옮겼다.
     - 카운트인 4박(우드블록·서브틱) → 시범 2마디(A→B줄) → 내 차례 2마디(A→B줄)
       → 자동 정지 + PASS / ALL PERFECT / RETRY (PERFECT · GOOD · MISS)
     - 원버튼 BOUNCE(정지 중 ▶ START) + 스테이지 탭 + 스페이스바
     - 힙합·네오소울 사운드: 테이프 세츄레이션 + 컴프레서 + 룸 리버브 + Rhodes +
       m9/13 코드 + 808 서브베이스 + 민트/골드 타격음
     - 봉우리 위 1음절 한국어 가사 + 골드 강박 라임(가사 ON/OFF)
   · 기존 리듬 데이터 그대로 변환 — VP.rap.data().patterns(랩 박자 훈련소 94개) +
     data/rhythm-advanced-patterns.json(심화 8개) = 102개 패턴 전부.
       박자 위치(b) · 민트/골드 강약(acc) · 스타일별 코드 진행(m9/13) · 가사(1음절/타점)
   · PASS/ALL PERFECT 하면 기존 저장(yhFlowV80.st)에 클리어·별·최고기록을 남겨
     기존 진행·XP·코인(earnedCoins)·프로필에 그대로 반영된다.
   · 다른 기능(장르별 리듬 듣기·보컬 연습·캐릭터/포인트)은 건드리지 않는다.
   ========================================================================= */
(function () {
  'use strict';
  if (window.YHGB) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function mixCol(a, b, t) {
    t = clamp(t, 0, 1);
    return Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t);
  }

  /* ═══════════════ state ═══════════════ */
  var BPM_MIN = 50, BPM_MAX = 150, BPM_STEP = 5;
  var PREFS_KEY = 'yhGbV943';
  var PREFS = { bpm: {}, bgOn: true, lyrics: true };
  (function loadPrefs() {
    try {
      var o = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {};
      if (o.bpm && typeof o.bpm === 'object') PREFS.bpm = o.bpm;
      if (o.bgOn === false) PREFS.bgOn = false;
      if (o.lyrics === false) PREFS.lyrics = false;
    } catch (e) { /* noop */ }
  })();
  function savePrefs() { try { localStorage.setItem(PREFS_KEY, JSON.stringify(PREFS)); } catch (e) { /* noop */ } }

  var S = {
    open: false, from: 'rap', pat: '',
    bpm: {}, playing: false, t0: 0, ciStart: 0, bd: 0.6667,
    loopBeats: 4, targets: [],
    demoLoops: 2, turnLoops: 2, totalLoops: 4,
    loopIdx: -1, judged: [],
    ciIdx: 0, nextLoop: 0,
    bgOn: PREFS.bgOn, lyricsOn: PREFS.lyrics,
    attempts: 0, sumPts: 0, loopPts: 0, loopN: 0,
    counts: { perfect: 0, good: 0, miss: 0, stray: 0 },
    tapLog: [],
    best: {}, ended: false,
    xp0: 0, coin0: 0, rafOn: false, ticker: 0, patDef: null
  };
  var hitFlashes = [];
  var judgeTimer = 0, readyTxt = '', phaseNow = '';

  /* ═══════════════ audio — 스튜디오급 힙합·네오소울 엔진 (rhythm-lab 그대로) ═══════════════ */
  /* 신호 흐름: [busMusic(배경음)/busLead(가이드·타격음)] → masterGain(0.82)
     → tapeShaper(WaveShaper: 테이프 세츄레이션) → comp(DynamicsCompressor) → destination
     masterGain → revIn → convolver(짧은 스튜디오 룸 IR) → revGain → comp   (병렬 리버브) */
  var AC = null, master = null, shaper = null, comp = null, conv = null, revIn = null, revGain = null;
  var busMusic = null, busLead = null, noiseBuf = null, muted = false, audioUnavailable = false;
  var driveMusic = null, driveLead = null;
  var AUDIO_GRAPH = null;
  var liveNodes = [];

  var NOTE = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };

  function reg(node, endT) {
    liveNodes.push({ node: node, endT: endT });
    if (liveNodes.length > 1800 && AC) { var cut = AC.currentTime - 0.3; liveNodes = liveNodes.filter(function (x) { return x.endT > cut; }); }
  }
  function silenceAll() {
    var now = AC ? AC.currentTime : 0;
    liveNodes.forEach(function (x) { try { x.node.stop(now); } catch (e) {} });
    liveNodes = [];
  }
  /* 따뜻한 테이프 세츄레이션 곡선 (살짝 비대칭으로 짝수 배음까지) */
  function makeTapeCurve(drive, n) {
    var N = n || 2048, c = new Float32Array(N), k = drive || 1.9, off = 0.045, norm = Math.tanh(k);
    for (var i = 0; i < N; i++) {
      var x = (i / (N - 1)) * 2 - 1;
      c[i] = (Math.tanh(k * (x + off)) - Math.tanh(k * off)) / norm;
    }
    return c;
  }
  /* 짧은 스튜디오 룸 임펄스 리스폰스 (어두운 노이즈 감쇠 + 초기 반사) */
  function makeRoomIR(ctx, dur, decay) {
    var sr = ctx.sampleRate, len = Math.max(1, Math.floor(sr * dur));
    var ir = ctx.createBuffer(2, len, sr);
    var refl = [0.011, 0.019, 0.029, 0.043];
    for (var ch = 0; ch < 2; ch++) {
      var d = ir.getChannelData(ch), lp = 0;
      for (var i = 0; i < len; i++) {
        var tt = i / len;
        var env = Math.pow(1 - tt, decay) * (tt < 0.004 ? tt / 0.004 : 1);
        lp += ((Math.random() * 2 - 1) - lp) * 0.42;
        d[i] = lp * env * 0.7;
      }
      refl.forEach(function (s, k) {
        var idx = Math.floor(s * sr * (1 + ch * 0.13));
        if (idx < len) d[idx] += (k % 2 ? -1 : 1) * 0.45 * (1 - k * 0.18);
      });
    }
    return ir;
  }
  function initAudio() {
    var Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) { audioUnavailable = true; return false; }
    try {
      AC = new Ctor();
      master = AC.createGain(); master.gain.value = 0.82;
      shaper = AC.createWaveShaper(); shaper.curve = makeTapeCurve(1.9, 2048); shaper.oversample = '2x';
      comp = AC.createDynamicsCompressor();
      comp.threshold.value = -13; comp.knee.value = 14; comp.ratio.value = 3.6; comp.attack.value = 0.004; comp.release.value = 0.17;
      conv = AC.createConvolver(); conv.buffer = makeRoomIR(AC, 1.15, 2.6);
      revIn = AC.createGain(); revIn.gain.value = 0.9;
      revGain = AC.createGain(); revGain.gain.value = 0.17;
      master.connect(shaper); shaper.connect(comp); comp.connect(AC.destination);
      master.connect(revIn); revIn.connect(conv); conv.connect(revGain); revGain.connect(comp);
      busMusic = AC.createGain(); busMusic.gain.value = S.bgOn ? 1 : 0; busMusic.connect(master);
      busLead = AC.createGain(); busLead.gain.value = 1; busLead.connect(master);
      driveMusic = null; driveLead = null;
      AUDIO_GRAPH = {
        chain: 'busMusic|busLead → masterGain → tapeShaper(WaveShaper 2048) → comp(DynamicsCompressor) → destination ; masterGain → revIn → convolver(IR 1.15s) → revGain → comp',
        curveLen: shaper.curve ? shaper.curve.length : 0, irSec: 1.15, sampleRate: AC.sampleRate,
        convolver: !!conv, compressor: !!comp, shaper: !!shaper
      };
      /* v9.43 — iOS 사파리 언락: 첫 터치에서 suspend 상태면 즉시 resume */
      try {
        AC.onstatechange = function () { /* noop */ };
        var unlock = function () { if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (e) {} } };
        document.addEventListener('pointerdown', unlock, true);
        document.addEventListener('touchend', unlock, true);
      } catch (e) { /* noop */ }
      return true;
    } catch (e) { AC = null; audioUnavailable = true; return false; }
  }
  function ensureAudio() {
    if (!AC && !audioUnavailable) initAudio();
    if (AC && AC.state === 'suspended') { try { var p = AC.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  }
  function audioNow() { return AC ? AC.currentTime : performance.now() / 1000; }
  function audioLat() {
    if (!AC) return 0;
    var l = (Number(AC.outputLatency) || 0) + (Number(AC.baseLatency) || 0);
    return clamp(l, 0, 0.15);
  }
  function getNoise() {
    if (!noiseBuf) {
      var len = Math.floor(AC.sampleRate * 0.5); noiseBuf = AC.createBuffer(1, len, AC.sampleRate);
      var d = noiseBuf.getChannelData(0); for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return noiseBuf;
  }
  function driveFor(bus) {
    if (!AC) return null;
    var isLead = bus === busLead;
    var d = isLead ? driveLead : driveMusic;
    if (!d) {
      d = AC.createWaveShaper(); d.curve = makeTapeCurve(isLead ? 2.2 : 2.7, 1024); d.oversample = '2x';
      d.connect(bus);
      if (isLead) driveLead = d; else driveMusic = d;
    }
    return d;
  }
  function oTone(t, type, f0, f1, dur, peak, dest, attack) {
    if (!AC || muted) return;
    var o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(Math.max(20, f0), t);
    if (f1 != null && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + Math.max(0.01, Math.min(dur, 0.14)));
    var atk = attack == null ? 0.004 : attack;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0003, peak), t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || busLead);
    o.start(t); o.stop(t + dur + 0.03);
    reg(o, t + dur + 0.03);
  }
  function nBurst(t, dur, peak, type, freq, q, dest, attack) {
    if (!AC || muted) return;
    var buf = getNoise();
    var s = AC.createBufferSource(); s.buffer = buf;
    var f = AC.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (q != null) f.Q.value = q;
    var g = AC.createGain();
    var atk = attack == null ? 0.002 : attack;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0003, peak), t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || busMusic);
    var off = buf.duration > dur + 0.08 ? Math.random() * (buf.duration - dur - 0.07) : 0;
    s.start(t, off); s.stop(t + dur + 0.03);
    reg(s, t + dur + 0.03);
  }

  /* ── 카운트인: 묵직한 드럼 스틱/우드블록 + 서브 틱 ── */
  function sWood(t, accent, gain) {
    if (!AC || muted) return;
    var g = gain == null ? (accent ? 0.62 : 0.46) : gain;
    var f = accent ? 540 : 400;
    oTone(t, 'triangle', f, f * 0.85, 0.08, g * 0.52, busLead, 0.0012);
    oTone(t, 'sine', f * 2.02, f * 1.86, 0.032, g * 0.28, busLead, 0.001);
    oTone(t, 'sine', f * 0.5, f * 0.44, 0.09, g * 0.3, busLead, 0.002);
    nBurst(t, 0.016, g * 0.5, 'bandpass', accent ? 3100 : 2500, 1.1, busLead, 0.0008);
    oTone(t, 'sine', 98, 50, 0.12, g * 0.34, busLead, 0.002);
  }

  /* ── 로즈 일렉트릭 피아노 ── */
  function rhodes(t, midi, dur, gain, opts) {
    if (!AC || muted) return;
    opts = opts || {};
    var f = NOTE(midi), dest = opts.dest || busLead;
    var g0 = gain == null ? 0.2 : gain, d = Math.max(0.1, dur);
    var bright = opts.bright == null ? 1 : opts.bright;
    var out = AC.createGain();
    var lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.7;
    lp.frequency.setValueAtTime(Math.min(5600, f * 8.5 * bright + 800), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(420, f * 2.2 * bright + 320), t + Math.min(0.5, d * 0.9));
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(Math.max(0.0004, g0), t + 0.008);
    out.gain.exponentialRampToValueAtTime(Math.max(0.0003, g0 * 0.45), t + Math.min(0.34, d * 0.65));
    out.gain.setTargetAtTime(0.0001, t + Math.max(0.04, d * 0.72), 0.085);
    var o1 = AC.createOscillator(); o1.type = 'sine'; o1.frequency.value = f;
    var g1 = AC.createGain(); g1.gain.value = 0.72; o1.connect(g1); g1.connect(lp);
    var o2 = AC.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f; o2.detune.value = opts.detune == null ? 6 : opts.detune;
    var g2 = AC.createGain(); g2.gain.value = 0.36; o2.connect(g2); g2.connect(lp);
    var o3 = AC.createOscillator(); o3.type = 'sine'; o3.frequency.value = f * 2.002;
    var g3 = AC.createGain();
    g3.gain.setValueAtTime(0.0001, t);
    g3.gain.exponentialRampToValueAtTime(Math.max(0.0004, g0 * 0.55 * bright), t + 0.004);
    g3.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(0.24, Math.max(0.06, d * 0.55)));
    o3.connect(g3); g3.connect(lp);
    var mod = AC.createOscillator(); mod.type = 'sine'; mod.frequency.value = f * 7.01;
    var mg = AC.createGain();
    mg.gain.setValueAtTime(Math.max(0.01, f * 1.15 * bright), t);
    mg.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    mod.connect(mg); mg.connect(o1.frequency);
    if (opts.pan && AC.createStereoPanner) {
      var sp = AC.createStereoPanner(); sp.pan.value = clamp(opts.pan, -1, 1);
      lp.connect(out); out.connect(sp); sp.connect(dest);
    } else {
      lp.connect(out); out.connect(dest);
    }
    var stop = t + d + 0.42;
    [o1, o2, o3, mod].forEach(function (o) { o.start(t); o.stop(stop); reg(o, stop); });
  }
  function mRhodesChord(t, midis, dur, gain, spread, opts) {
    if (!AC || muted || !midis.length) return;
    opts = opts || {};
    var n = midis.length;
    midis.forEach(function (m, i) {
      rhodes(t + i * (opts.roll == null ? 0.005 : opts.roll), m, dur, gain * (i === 0 ? 1.15 : 0.9), {
        bright: opts.bright == null ? 1 : opts.bright, dest: opts.dest || busMusic,
        pan: ((i / Math.max(1, n - 1)) - 0.5) * 0.55 + (spread || 0) * 0.02
      });
    });
  }
  function synthPad(t, midis, dur, gain, opts) {
    if (!AC || muted || !midis.length) return;
    opts = opts || {};
    var dest = opts.dest || busMusic;
    var g0 = gain == null ? 0.05 : gain, d = Math.max(0.3, dur);
    var out = AC.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(g0, t + Math.min(0.26, d * 0.35));
    out.gain.setValueAtTime(g0, t + Math.max(0.08, d * 0.72));
    out.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.28);
    var lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1150; lp.Q.value = 0.5;
    midis.forEach(function (m) {
      var f = NOTE(m);
      [-7, 0, 7].forEach(function (det, i) {
        var o = AC.createOscillator();
        o.type = i === 1 ? 'triangle' : 'sawtooth';
        o.frequency.value = f; o.detune.value = det;
        var g = AC.createGain(); g.gain.value = i === 1 ? 0.55 : 0.22;
        o.connect(g); g.connect(lp);
        o.start(t); o.stop(t + d + 0.32); reg(o, t + d + 0.32);
      });
    });
    lp.connect(out); out.connect(dest);
  }
  function synthStab(t, midis, gain, opts) {
    if (!AC || muted || !midis.length) return;
    opts = opts || {};
    var dest = opts.dest || busLead;
    var g0 = gain == null ? 0.085 : gain, dur = opts.dur || 0.36;
    var out = AC.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(Math.max(0.0004, g0), t + 0.006);
    out.gain.exponentialRampToValueAtTime(Math.max(0.0003, g0 * 0.5), t + Math.min(0.14, dur * 0.5));
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    var lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.3;
    lp.frequency.setValueAtTime(Math.min(6800, 4400 * (opts.bright == null ? 1 : opts.bright)), t);
    lp.frequency.exponentialRampToValueAtTime(650, t + Math.min(0.32, dur));
    midis.forEach(function (m) {
      var f = NOTE(m);
      [-9, 0, 9].forEach(function (det, i) {
        var o = AC.createOscillator(); o.type = i === 1 ? 'sawtooth' : 'triangle';
        o.frequency.value = f; o.detune.value = det;
        var g = AC.createGain(); g.gain.value = i === 1 ? 0.5 : 0.28;
        o.connect(g); g.connect(lp);
        o.start(t); o.stop(t + dur + 0.12); reg(o, t + dur + 0.12);
      });
    });
    lp.connect(out); out.connect(dest);
  }
  /* ── 드럼 & 808 ── */
  function subPunch(t, g, dest) {
    if (!AC || muted) return;
    var o = AC.createOscillator(), gn = AC.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(132, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 0.055);
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(Math.max(0.0005, g), t + 0.004);
    gn.gain.exponentialRampToValueAtTime(Math.max(0.0004, g * 0.5), t + 0.09);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(gn); gn.connect(driveFor(dest || busLead));
    o.start(t); o.stop(t + 0.34); reg(o, t + 0.34);
  }
  function mKick(t, g) {
    if (!AC || muted) return;
    g = g == null ? 0.9 : g;
    var o = AC.createOscillator(), gn = AC.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(54, t + 0.045);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.24);
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(g, t + 0.004);
    gn.gain.exponentialRampToValueAtTime(g * 0.55, t + 0.1);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
    var lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100;
    o.connect(gn); gn.connect(lp); lp.connect(driveFor(busMusic));
    nBurst(t, 0.006, g * 0.2, 'highpass', 1900, null, busMusic, 0.0005);
    o.start(t); o.stop(t + 0.38); reg(o, t + 0.38);
  }
  function mClap(t, g, opts) {
    if (!AC || muted) return;
    opts = opts || {};
    var dest = opts.dest || busMusic, gg = g == null ? 0.4 : g;
    var n = opts.single ? 1 : 3;
    for (var k = 0; k < n; k++) {
      var tt = t + k * 0.011;
      nBurst(tt, k === n - 1 ? 0.16 : 0.026, gg * (k === n - 1 ? 1 : 0.6), 'bandpass', 1850, 0.9, dest, 0.001);
    }
    nBurst(t, 0.075, gg * 0.42, 'highpass', 5600, null, dest, 0.002);
    if (!opts.noBody) oTone(t, 'triangle', 185, 148, 0.075, gg * 0.55, dest, 0.0015);
  }
  function mSnare(t, g, opts) {
    if (!AC || muted) return;
    opts = opts || {};
    var dest = opts.dest || busMusic, gg = g == null ? 0.3 : g;
    nBurst(t, 0.13, gg, 'bandpass', 1800, 0.7, dest, 0.001);
    nBurst(t, 0.05, gg * 0.5, 'highpass', 5000, null, dest, 0.001);
    oTone(t, 'triangle', 200, 145, 0.075, gg * 0.65, dest, 0.002);
  }
  function mHat(t, g, open) {
    if (!AC || muted) return;
    var d = open ? 0.22 : 0.032;
    g = g == null ? 0.16 : g;
    nBurst(t, d, g, 'highpass', 8200, null, busMusic, 0.0006);
    nBurst(t, d * 0.65, g * 0.55, 'bandpass', 10400, 2.2, busMusic, 0.0006);
  }
  function mRide(t, g) {
    if (!AC || muted) return;
    g = g == null ? 0.11 : g;
    nBurst(t, 0.2, g, 'highpass', 6800, null, busMusic, 0.002);
    [4200, 5400, 6800].forEach(function (f) { oTone(t, 'square', f, f, 0.09, g * 0.14, busMusic, 0.002); });
  }
  function mRim(t, g) {
    if (!AC || muted) return;
    g = g == null ? 0.16 : g;
    oTone(t, 'triangle', 1750, 1420, 0.03, g, busMusic, 0.0008);
    nBurst(t, 0.014, g * 0.8, 'bandpass', 2900, 1.4, busMusic, 0.0008);
    oTone(t, 'sine', 440, 380, 0.035, g * 0.5, busMusic, 0.001);
  }
  function mShaker(t, g) {
    if (!AC || muted) return;
    nBurst(t, 0.036, g == null ? 0.07 : g, 'highpass', 6200, null, busMusic, 0.003);
  }
  function mConga(t, hi, g) {
    if (!AC || muted) return;
    g = g == null ? (hi ? 0.15 : 0.2) : g;
    oTone(t, 'sine', hi ? 315 : 198, hi ? 258 : 150, 0.12, g, busMusic, 0.003);
    nBurst(t, 0.02, g * 0.18, 'bandpass', hi ? 1300 : 650, 1, busMusic, 0.001);
  }
  function mBongo(t, hi, g) {
    if (!AC || muted) return;
    g = g == null ? 0.075 : g;
    oTone(t, 'sine', hi ? 470 : 360, hi ? 410 : 325, 0.06, g, busMusic, 0.002);
    nBurst(t, 0.012, g * 0.2, 'bandpass', hi ? 2000 : 1500, 1.2, busMusic, 0.001);
  }
  function m808(t, midi, dur, gain, opts) {
    if (!AC || muted) return;
    opts = opts || {};
    var f = NOTE(midi), g0 = gain == null ? 0.45 : gain, d = Math.max(0.09, dur);
    var dest = opts.dest || busMusic;
    var o = AC.createOscillator(), o2 = AC.createOscillator();
    o.type = 'sine'; o2.type = 'triangle';
    [o, o2].forEach(function (x) {
      x.frequency.setValueAtTime(f * 2.0, t);
      x.frequency.exponentialRampToValueAtTime(f, t + 0.05);
    });
    var g = AC.createGain(), g2 = AC.createGain(); g2.gain.value = 0.16;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0005, g0), t + 0.006);
    g.gain.setValueAtTime(Math.max(0.0005, g0 * 0.86), t + d * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); o2.connect(g2); g2.connect(g);
    var lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 640;
    g.connect(lp); lp.connect(driveFor(dest));
    o.start(t); o.stop(t + d + 0.04); o2.start(t); o2.stop(t + d + 0.04);
    reg(o, t + d + 0.04); reg(o2, t + d + 0.04);
  }
  /* ── BOUNCE 타격음 ── 민트(약): 림샷/스틱 클릭 + 로즈 단음/2화음 · 골드(강): 808 펀치 + 크런치 클랩 + 7th/9th 신스 스탭 + 로즈 벨 */
  function sHit(t, midi, gold, vol, chord, opts) {
    if (!AC || muted) return;
    var v = (vol == null ? 1 : vol) * (gold ? 1.0 : 0.9);
    var ch = chord && chord.length ? chord : [midi];
    if (gold) {
      subPunch(t, 0.6 * v, busLead);
      mClap(t, 0.28 * v, { dest: busLead, noBody: true });
      nBurst(t, 0.03, 0.11 * v, 'highpass', 6400, null, busLead, 0.0005);
      var stabNotes = ch.slice(0, 4).concat([midi]);
      synthStab(t, stabNotes, 0.08 * v, { dur: 0.42, bright: 1.25, dest: busLead });
      rhodes(t, midi, 0.52, 0.2 * v, { bright: 1.5, gold: true, dest: busLead });
      rhodes(t, midi + 12, 0.3, 0.05 * v, { bright: 1.8, detune: -4, dest: busLead });
    } else {
      nBurst(t, 0.012, 0.2 * v, 'bandpass', 3100, 1.6, busLead, 0.0006);
      oTone(t, 'triangle', 1900, 1500, 0.026, 0.14 * v, busLead, 0.0008);
      oTone(t, 'sine', 520, 430, 0.03, 0.1 * v, busLead, 0.001);
      rhodes(t, midi, 0.26, 0.2 * v, { bright: 1.05, dest: busLead });
      rhodes(t, midi + 7, 0.2, 0.05 * v, { bright: 0.9, detune: 4, dest: busLead });
    }
  }
  function sMelody(t, midi, gold, vol, chord, opts) {
    if (!AC || muted) return;
    opts = opts || {};
    var v = vol == null ? 1 : vol;
    rhodes(t, midi, gold ? 0.62 : 0.42, (gold ? 0.24 : 0.19) * v, { bright: gold ? 1.4 : 1.0, gold: !!gold, dest: busLead });
    if (gold) {
      var ch = chord && chord.length ? chord.slice(0, 3) : [midi - 12, midi - 5];
      synthStab(t, ch.concat([midi]), 0.045 * v, { dur: 0.4, bright: 1.1, dest: busLead });
    } else {
      rhodes(t, midi + 12, 0.22, 0.03 * v, { bright: 1.6, detune: 4, dest: busLead });
    }
  }
  function sMute(t) {
    if (!AC || muted) return;
    oTone(t, 'sine', 120, 62, 0.11, 0.2, busLead, 0.004);
    oTone(t, 'triangle', 160, 90, 0.06, 0.08, busLead, 0.003);
    nBurst(t, 0.035, 0.12, 'lowpass', 420, 0.8, busLead, 0.002);
  }
  function sPluck(t, freq, dur, gain, bright) {
    if (!AC || muted) return;
    dur = dur || 0.16; gain = gain == null ? 0.22 : gain; bright = bright == null ? 0.28 : bright;
    var o = AC.createOscillator(), g = AC.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(busLead); o.start(t); o.stop(t + dur + 0.03); reg(o, t + dur + 0.03);
    var o2 = AC.createOscillator(), g2 = AC.createGain();
    o2.type = 'sine'; o2.frequency.value = freq * 2.004;
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.exponentialRampToValueAtTime(gain * bright, t + 0.003);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.05, dur * 0.45));
    o2.connect(g2); g2.connect(busLead); o2.start(t); o2.stop(t + Math.max(0.05, dur * 0.45) + 0.03); reg(o2, t + dur + 0.05);
  }
  function sTick(t) { if (AC && !muted) sPluck(t, 880, 0.05, 0.05, 0.15); }
  function sResultSound(status) {
    if (!AC || muted) return;
    var t = AC.currentTime + 0.04;
    if (status === 'retry') {
      [64, 67].forEach(function (m, i) { rhodes(t + i * 0.18, m, 0.5, 0.2, { bright: 0.9, dest: busLead, pan: i ? 0.15 : -0.15 }); });
      return;
    }
    var allP = status === 'allperfect';
    var notes = allP ? [65, 68, 72, 75, 79] : [65, 68, 72, 75];
    notes.forEach(function (m, i) { rhodes(t + i * 0.07, m, 0.65, 0.21, { bright: 1.4, dest: busLead, pan: (i - 1.5) * 0.12 }); });
    synthStab(t, notes.concat([84]), 0.065, { dur: 0.7, bright: 1.2, dest: busLead });
    if (allP) [91, 96, 100].forEach(function (m, i) { rhodes(t + 0.42 + i * 0.055, m, 0.28, 0.06, { bright: 1.8, dest: busLead }); });
  }

  /* ═══════════════ 네오소울·힙합 코드 보이싱 (스타일 6종 × 4코드 순환: m9 / 13 / maj9 / maj7 / #9) ═══════════════ */
  var CHORDS = {
    1: [ /* Fm9 – Bb13 – Ebmaj9 – Abmaj7 : 네오소울 바운스 */
      { name: 'Fm9', root: 41, voicing: [53, 56, 60, 63, 67] },
      { name: 'Bb13', root: 46, voicing: [50, 56, 60, 65, 67] },
      { name: 'Ebmaj9', root: 39, voicing: [51, 55, 58, 62, 65] },
      { name: 'Abmaj7', root: 44, voicing: [56, 60, 63, 67, 70] }
    ],
    2: [ /* Dm9 – G13 – Cmaj9 – Am9 : 재즈 붐뱁 */
      { name: 'Dm9', root: 38, voicing: [50, 53, 57, 60, 64], walk: [38, 41, 45, 48] },
      { name: 'G13', root: 43, voicing: [53, 59, 62, 64, 69], walk: [43, 47, 48, 46] },
      { name: 'Cmaj9', root: 36, voicing: [52, 55, 59, 62, 67], walk: [36, 40, 43, 44] },
      { name: 'Am9', root: 45, voicing: [55, 60, 64, 67, 71], walk: [45, 43, 41, 40] }
    ],
    3: [ /* Em9 – A13 – Dmaj9 – B7#9 : 펑키 Dilla 도미넌트 */
      { name: 'Em9', root: 40, voicing: [52, 55, 59, 62, 66] },
      { name: 'A13', root: 45, voicing: [55, 61, 64, 66, 71] },
      { name: 'Dmaj9', root: 38, voicing: [54, 57, 61, 64, 69] },
      { name: 'B7#9', root: 47, voicing: [57, 63, 66, 69, 74] }
    ],
    4: [ /* Gm9 – C13 – Fmaj9 – Dm9 : 16비트 네오소울 */
      { name: 'Gm9', root: 43, voicing: [50, 53, 58, 62, 69] },
      { name: 'C13', root: 36, voicing: [52, 58, 62, 69, 72] },
      { name: 'Fmaj9', root: 41, voicing: [52, 57, 60, 67, 72] },
      { name: 'Dm9', root: 38, voicing: [50, 53, 57, 60, 64] }
    ],
    5: [ /* Bbmaj9 – Gm9 – Cm9 – F13 : R&B 스무스 */
      { name: 'Bbmaj9', root: 46, voicing: [50, 53, 57, 60, 65] },
      { name: 'Gm9', root: 43, voicing: [53, 58, 62, 65, 69] },
      { name: 'Cm9', root: 36, voicing: [51, 55, 58, 62, 67] },
      { name: 'F13', root: 41, voicing: [57, 62, 63, 67, 72] }
    ],
    6: [ /* Dm9 – Gm9 – A13(b9) – Dm9 : 라틴 힙합 */
      { name: 'Dm9', root: 38, voicing: [50, 53, 57, 60, 64] },
      { name: 'Gm9', root: 43, voicing: [53, 58, 62, 65, 69] },
      { name: 'A13(b9)', root: 45, voicing: [55, 61, 64, 66, 70] },
      { name: 'Dm9', root: 38, voicing: [50, 53, 57, 60, 64] }
    ]
  };
  function chordOf(style, idx) { var a = CHORDS[style] || CHORDS[1]; return a[((idx % a.length) + a.length) % a.length]; }

  /* ── 스타일별 편곡: t0(루프 시작 시각), bd(1박 초), idx(코드 번호) ── */
  var MUSIC = {
    1: function (t0, bd, idx) { /* 팝 8비트 — Fm9–Bb13–Ebmaj9–Abmaj7 : 네오소울 붐뱁 */
      var c = chordOf(1, idx), v = c.voicing;
      for (var s = 0; s < 16; s++) {
        var b = s * 0.25;
        var g = s % 4 === 0 ? 0.135 : (s % 2 === 0 ? 0.085 : 0.04);
        mHat(t0 + b * bd, g, false);
      }
      mKick(t0 + 0 * bd, 0.95); mKick(t0 + 1.75 * bd, 0.52); mKick(t0 + 2.5 * bd, 0.82);
      mClap(t0 + 1 * bd, 0.32); mClap(t0 + 3 * bd, 0.35);
      mSnare(t0 + 1 * bd, 0.11); mSnare(t0 + 3 * bd, 0.12);
      m808(t0 + 0 * bd, c.root, 0.95 * bd, 0.5);
      m808(t0 + 1.75 * bd, c.root, 0.3 * bd, 0.34);
      m808(t0 + 2.5 * bd, c.root + 7, 0.65 * bd, 0.44);
      m808(t0 + 3.5 * bd, c.root + 12, 0.4 * bd, 0.36);
      mRhodesChord(t0 + 0 * bd, v.slice(0, 4), 1.25 * bd, 0.088, 0);
      mRhodesChord(t0 + 1.5 * bd, v.slice(0, 4), 0.45 * bd, 0.07, 3);
      mRhodesChord(t0 + 2.75 * bd, v.slice(1, 5), 0.85 * bd, 0.082, -2);
      synthPad(t0 + 0 * bd, v.slice(1, 5), 4 * bd, 0.048);
    },
    2: function (t0, bd, idx) { /* 스윙 58% — Dm9–G13–Cmaj9–Am9 : 재즈 붐뱁 */
      var c = chordOf(2, idx), v = c.voicing, walk = c.walk || [c.root, c.root + 7, c.root + 12, c.root + 7];
      for (var b = 0; b < 4; b++) {
        mRide(t0 + b * bd, b % 2 ? 0.16 : 0.115);
        mRide(t0 + (b + 0.58) * bd, b % 2 ? 0.12 : 0.085);
      }
      mHat(t0 + 1 * bd, 0.11); mHat(t0 + 3 * bd, 0.11);
      mKick(t0 + 0 * bd, 0.74); mKick(t0 + 2.58 * bd, 0.5);
      mSnare(t0 + 1 * bd, 0.16); mSnare(t0 + 3 * bd, 0.17);
      mRim(t0 + 2 * bd, 0.12);
      for (var i = 0; i < 4; i++) m808(t0 + i * bd, walk[i], 0.86 * bd, 0.42);
      mRhodesChord(t0 + 0.58 * bd, v.slice(0, 4), 0.4 * bd, 0.08, 2);
      mRhodesChord(t0 + 1.58 * bd, v.slice(1, 5), 0.34 * bd, 0.072, -2);
      mRhodesChord(t0 + 2.58 * bd, v.slice(0, 4), 0.62 * bd, 0.086, 1);
      synthPad(t0 + 0 * bd, v.slice(1, 4), 4 * bd, 0.04);
    },
    3: function (t0, bd, idx) { /* 당김음 펑크 — Em9–A13–Dmaj9–B7#9 : Dilla 펑크 */
      var c = chordOf(3, idx), v = c.voicing;
      for (var s = 0; s < 16; s++) {
        var b = s * 0.25 + (s % 2 ? 0.018 : 0);
        mHat(t0 + b * bd, s % 4 === 0 ? 0.12 : (s % 2 === 0 ? 0.075 : 0.036), false);
      }
      [0, 3, 6, 10].forEach(function (s) { mKick(t0 + s * 0.25 * bd, s === 0 ? 0.9 : 0.68); });
      [4, 12].forEach(function (s) { mClap(t0 + s * 0.25 * bd, 0.32); mSnare(t0 + s * 0.25 * bd, 0.13); });
      [7, 15].forEach(function (s) { mSnare(t0 + s * 0.25 * bd, 0.055); });
      var bp = [[0, 0, 0.26, 0], [0.75, 0, 0.2, 0], [1.5, 12, 0.22, 1], [2, 0, 0.2, 0], [2.25, 0, 0.14, 0], [2.5, 12, 0.22, 1], [3.25, 7, 0.18, 0], [3.5, 12, 0.22, 1]];
      bp.forEach(function (it) { m808(t0 + it[0] * bd, c.root + it[1], it[2] * bd, it[3] ? 0.48 : 0.42); });
      [[1.25, 0.22], [1.75, 0.18], [2.5, 0.24], [3.75, 0.2]].forEach(function (it) {
        mRhodesChord(t0 + it[0] * bd, v.slice(1, 5), it[1] * bd + 0.12, 0.075, -1, { bright: 1.35 });
      });
      synthStab(t0 + 0.5 * bd, v.slice(0, 4), 0.045, { dur: 0.3, bright: 1.1, dest: busMusic });
      synthStab(t0 + 3.0 * bd, v.slice(0, 4), 0.04, { dur: 0.26, bright: 1.1, dest: busMusic });
    },
    4: function (t0, bd, idx) { /* 16비트 쫀득 — Gm9–C13–Fmaj9–Dm9 : 네오소울/트랩 */
      var c = chordOf(4, idx), v = c.voicing;
      for (var s = 0; s < 16; s++) {
        if (s === 14) { mHat(t0 + s * 0.25 * bd, 0.12, true); continue; }
        mHat(t0 + s * 0.25 * bd, s % 4 === 0 ? 0.125 : (s % 4 === 2 ? 0.082 : 0.038), false);
      }
      [3.625, 3.75, 3.875].forEach(function (b, k) { mHat(t0 + b * bd, 0.048 + k * 0.014, false); });
      [0, 6, 10].forEach(function (s) { mKick(t0 + s * 0.25 * bd, s === 0 ? 0.95 : 0.76); });
      [4, 12].forEach(function (s) { mClap(t0 + s * 0.25 * bd, 0.33); mSnare(t0 + s * 0.25 * bd, 0.12); });
      mSnare(t0 + 15 * 0.25 * bd, 0.05);
      m808(t0 + 0 * bd, c.root, 0.85 * bd, 0.5);
      m808(t0 + 1.5 * bd, c.root, 0.42 * bd, 0.4);
      m808(t0 + 2.5 * bd, c.root + 12, 0.55 * bd, 0.42);
      m808(t0 + 3.5 * bd, c.root + 7, 0.36 * bd, 0.36);
      [[0, 0.42], [3, 0.26], [6, 0.32], [8, 0.36], [11, 0.26], [14, 0.42]].forEach(function (it) {
        mRhodesChord(t0 + it[0] * 0.25 * bd, v.slice(0, 4), it[1] * bd + 0.14, 0.068, -1, { bright: 1.05 });
      });
      synthPad(t0 + 0 * bd, v.slice(1, 5), 4 * bd, 0.052);
    },
    5: function (t0, bd, idx) { /* R&B 셋잇단 — Bbmaj9–Gm9–Cm9–F13 : 네오소울 R&B */
      var c = chordOf(5, idx), v = c.voicing;
      for (var s = 0; s < 12; s++) {
        var b = s / 3;
        mHat(t0 + b * bd, s % 3 === 0 ? (s % 6 === 0 ? 0.115 : 0.08) : 0.034, false);
      }
      mKick(t0 + 0 * bd, 0.82); mKick(t0 + (2 + 2 / 3) * bd, 0.58);
      mClap(t0 + 1 * bd, 0.3); mClap(t0 + 3 * bd, 0.32);
      mSnare(t0 + (1 + 2 / 3) * bd, 0.06); mSnare(t0 + (2 + 2 / 3) * bd, 0.05);
      mRim(t0 + 2 * bd, 0.14);
      m808(t0 + 0 * bd, c.root, 1.35 * bd, 0.5);
      m808(t0 + 1.5 * bd, c.root + 7, 0.5 * bd, 0.36);
      m808(t0 + 2.5 * bd, c.root, 1.05 * bd, 0.46);
      mRhodesChord(t0 + 0 * bd, v.slice(0, 5), 1.55 * bd, 0.082, 0, { bright: 0.95 });
      mRhodesChord(t0 + (1 + 2 / 3) * bd, v.slice(1, 5), 0.55 * bd, 0.068, 2, { bright: 0.95 });
      mRhodesChord(t0 + 2.5 * bd, v.slice(0, 4), 1.15 * bd, 0.078, -2, { bright: 0.95 });
      synthPad(t0 + 0 * bd, v.slice(0, 4), 4 * bd, 0.055);
    },
    6: function (t0, bd, idx) { /* 라틴 클라베 (8박 2마디) — Dm9–Gm9–A13(b9)–Dm9 : 라틴 힙합 */
      var c = chordOf(6, idx), v = c.voicing;
      for (var i = 0; i < 16; i++) mShaker(t0 + i * 0.5 * bd, i % 2 === 0 ? 0.1 : 0.062);
      var conga = [[0, 0], [0.75, 1], [1.5, 0], [2.0, 1], [2.5, 0], [3.0, 1], [3.5, 0]];
      for (var bar = 0; bar < 2; bar++) {
        conga.forEach(function (it) { mConga(t0 + (bar * 4 + it[0]) * bd, !!it[1]); });
        [0.5, 1, 1.5, 2.5, 3, 3.5].forEach(function (b, k) { mBongo(t0 + (bar * 4 + b) * bd, k % 2 === 0); });
        [0, 1.5, 2.0, 3.5].forEach(function (b, k) { m808(t0 + (bar * 4 + b) * bd, c.root + (k % 2 ? 7 : 0), (k === 2 ? 0.85 : 0.5) * bd, k === 2 ? 0.46 : 0.4); });
        mClap(t0 + (bar * 4 + 1) * bd, 0.2);
        mKick(t0 + (bar * 4 + 0) * bd, 0.5);
      }
      var seq = [0, 2, 1, 3, 2, 1];
      var mon = [[0, 0.5, 1.5, 2.0, 2.5, 3.0], [0, 0.5, 1.5, 2.0, 2.5, 3.5]];
      mon.forEach(function (barr, bi) {
        barr.forEach(function (b, k) {
          rhodes(t0 + (bi * 4 + b) * bd, v[seq[k]] + 12, 0.24 * bd + 0.1, 0.085, { bright: 1.3, pan: (k % 2 ? 0.22 : -0.18), dest: busMusic });
        });
      });
      synthPad(t0 + 0 * bd, v.slice(1, 4), 8 * bd, 0.045);
    }
  };
  /* 타점별 코드 맞춤 멜로디 (스타일 6종 × 4코드 순환) */
  var MELODY = {
    1: [
      [72, 75, 79, 75, 72, 75, 79, 77],
      [74, 79, 77, 74, 72, 74, 77, 79],
      [75, 79, 82, 77, 74, 75, 79, 77],
      [72, 75, 80, 79, 75, 72, 75, 79]
    ],
    2: [
      [74, 77, 81, 77, 76, 74, 72, 74],
      [71, 74, 76, 74, 71, 69, 71, 74],
      [76, 79, 74, 71, 67, 71, 74, 76],
      [76, 79, 81, 79, 76, 74, 72, 71]
    ],
    3: [
      [76, 71, 74, 76, 67, 71, 74],
      [73, 76, 78, 76, 73, 69, 71],
      [78, 76, 73, 76, 78, 81, 78],
      [75, 74, 75, 71, 66, 69, 75]
    ],
    4: [
      [74, 77, 81, 77, 74, 70, 74, 77],
      [76, 72, 76, 79, 76, 74, 72, 69],
      [72, 76, 79, 77, 76, 72, 69, 72],
      [74, 77, 76, 74, 72, 69, 72, 74]
    ],
    5: [
      [74, 77, 81, 79, 77, 74, 72, 74, 77],
      [74, 70, 74, 77, 74, 70, 69, 70, 74],
      [75, 74, 70, 74, 75, 79, 75, 74, 70],
      [72, 69, 72, 74, 77, 74, 72, 75, 74]
    ],
    6: [
      [74, 77, 81, 76, 74],
      [70, 74, 77, 69, 70],
      [73, 76, 79, 70, 66],
      [74, 77, 81, 76, 74]
    ]
  };
  function melodyMidi(style, chordIdx, ti) {
    var seqs = MELODY[style]; if (!seqs) return 72;
    var seq = seqs[((chordIdx % seqs.length) + seqs.length) % seqs.length];
    return seq[((ti % seq.length) + seq.length) % seq.length];
  }

  /* ═══════════════ 그루브 바운스 카탈로그 — 기존 패턴 → 그래프 데이터 변환 ═══════════════ */
  var GOLD_ACC = 0.85;
  var FAM = [
    ['밤', '함', '맘', '담', '잠', '삼', '캄', '암'],   /* -am */
    ['춤', '꿈', '틈', '숨', '품', '붐', '눔', '움'],   /* -um */
    ['하', '가', '자', '다', '나', '라', '마', '사'],   /* -a */
    ['오', '노', '도', '고', '소', '모', '보', '초'],   /* -o */
    ['이', '리', '미', '시', '지', '치', '비', '키'],   /* -i */
    ['우', '수', '루', '두', '부', '무', '주', '추'],   /* -u */
    ['해', '대', '새', '배', '재', '태', '캐', '패'],   /* -ae */
    ['딱', '탁', '박', '싹', '각', '착', '막', '깍'],   /* -ak */
    ['톡', '복', '속', '꼭', '독', '촉', '록', '쏙'],   /* -ok */
    ['방', '당', '장', '빵', '탕', '강', '항', '상'],   /* -ang */
    ['길', '힐', '밀', '실', '필', '칠', '일', '빌'],   /* -il */
    ['한', '단', '잔', '반', '산', '찬', '탄', '판'],   /* -an */
    ['천', '던', '선', '턴', '번', '런', '컨', '펀'],   /* -eon */
    ['말', '달', '살', '잘', '갈', '칼', '팔', '탈'],   /* -al */
    ['굴', '줄', '풀', '술', '불', '울', '출', '쿨'],   /* -ul */
    ['더', '서', '너', '저', '허', '커', '터', '퍼'],   /* -eo */
    ['팅', '링', '킹', '딩', '빙', '싱', '칭', '핑'],   /* -ing */
    ['팽', '뱅', '생', '랭', '탱', '쟁', '캥', '댕'],   /* -aeng */
    ['덕', '벅', '석', '적', '컥', '퍽', '헉', '턱'],   /* -eok */
    ['늘', '글', '들', '틀', '클', '플', '블', '흘'],   /* -eul */
    ['에', '게', '세', '네', '데', '베', '제', '체'],   /* -e */
    ['팝', '탑', '갑', '옵', '콥', '홉', '롭', '솝'],   /* -op */
    ['백', '택', '책', '맥', '색', '팩', '객', '핵'],   /* -aek */
    ['톤', '본', '손', '돈', '존', '론', '콘', '곤']    /* -on */
  ];
  var STYLE_BPM = { 1: 90, 2: 90, 3: 95, 4: 85, 5: 80, 6: 100 };
  var STYLE_NAME = {
    1: '네오소울 바운스', 2: '재즈 붐뱁 스윙', 3: 'Dilla 펑크',
    4: '16비트 네오소울', 5: 'R&B 셋잇단', 6: '라틴 힙합'
  };
  var STYLE_CHORDS = {
    1: 'Fm9–Bb13–Ebmaj9–Abmaj7', 2: 'Dm9–G13–Cmaj9–Am9', 3: 'Em9–A13–Dmaj9–B7#9',
    4: 'Gm9–C13–Fmaj9–Dm9', 5: 'Bbmaj9–Gm9–Cm9–F13', 6: 'Dm9–Gm9–A13(b9)–Dm9'
  };

  /* 기본 22개(p01~p22)의 스타일(코드 진행·편곡) — chall/feel 에 맞춰 */
  var BASE_STYLE = {
    p01: 1, p02: 1, p03: 3, p04: 4, p05: 4, p06: 3, p07: 4, p08: 1,
    p09: 5, p10: 5, p11: 5, p12: 2, p13: 3, p14: 2, p15: 5, p16: 1,
    p17: 4, p18: 2, p19: 3, p20: 3, p21: 4, p22: 4
  };
  /* 기본 22개 손글 가사 — 1음절 = 1타점, 골드 타점은 가족(FAM) 안에서 각운
     A = 1마디째 줄, B = 2마디째 줄(1마디 패턴은 B가 두 번째 바퀴 줄) */
  var BASE_LYR = {
    p01: { A: ['하', '나', '가', '셋'], B: ['가', '나', '다', '넷'] },
    p02: { A: ['밤', '타', '함', '타', '맘', '타', '담', '타'], B: ['춤', '타', '꿈', '타', '틈', '타', '숨', '타'] },
    p03: { A: ['가', '박', '자', '박'], B: ['나', '박', '다', '박'] },
    p04: {
      A: ['밤', '타', '카', '타', '함', '타', '카', '타', '맘', '타', '카', '타', '담', '타', '카', '타'],
      B: ['춤', '타', '카', '타', '꿈', '타', '카', '타', '틈', '타', '카', '타', '숨', '타', '카', '타']
    },
    p05: {
      A: ['밤', '타', '타', '타', '타', '함', '타', '타', '타', '타', '맘', '타', '타', '타', '타', '담'],
      B: ['춤', '타', '타', '타', '타', '꿈', '타', '타', '타', '타', '틈', '타', '타', '타', '타', '숨']
    },
    p06: { A: ['밤', '자', '함', '밀', '어', '담'], B: ['춤', '자', '꿈', '밀', '어', '숨'] },
    p07: { A: ['밤', '밀', '함', '밀', '맘'], B: ['춤', '밀', '꿈', '밀', '틈'] },
    p08: { A: ['밤', '뱁', '바', '함', '스', '맘', '타', '고', '담', '자'], B: ['춤', '뱁', '바', '꿈', '스', '틈', '타', '고', '숨', '자'] },
    p09: { A: ['밤', '듬', '을', '함', '으', '로', '맘', '눠', '서', '담', '천', '히'], B: ['춤', '듬', '을', '꿈', '으', '로', '틈', '눠', '서', '숨', '천', '히'] },
    p10: { A: ['밤', '킵', '함', '면', '맘', '가', '담', '잠'], B: ['춤', '킵', '꿈', '면', '틈', '가', '숨', '품'] },
    p11: { A: ['밤', '은', '십', '육', '함', '뒤', '는', '셋', '맘', '단', '으', '담', '가', '자'], B: ['춤', '은', '십', '육', '꿈', '뒤', '는', '셋', '틈', '단', '으', '숨', '가', '자'] },
    p12: { A: ['밤', '윙', '함', '타', '맘', '가', '담', '요'], B: ['춤', '윙', '꿈', '타', '틈', '가', '숨', '요'] },
    p13: { A: ['밤', '칸', '함', '맘', '두', '담'], B: ['춤', '칸', '꿈', '틈', '두', '숨'] },
    p14: { A: ['셋', '이', '넷'], B: ['하', '나', '가'] },
    p15: { A: ['밤', '섯', '씩', '나', '눠', '함', '굴', '려', '가', '자', '맘', '금', '부', '터', '끝', '담', '지', '가', '자', '요'], B: ['춤', '섯', '씩', '나', '눠', '꿈', '굴', '려', '가', '자', '틈', '금', '부', '터', '끝', '숨', '지', '가', '자', '요'] },
    p16: { A: ['밤', '타', '함', '타', '맘', '타'], B: ['춤', '타', '꿈', '타', '틈', '타'] },
    p17: { A: ['밤', '음', '함', '느', '맘', '게', '담', '음'], B: ['춤', '두', '카', '타', '꿈', '타', '카', '타', '틈', '타', '카', '타', '숨', '타', '카', '타'] },
    p18: { A: ['천', '천', '히'], B: ['천', '천', '히'] },
    p19: { A: ['밤', '추', '함', '다', '맘', '몰', '아', '담'], B: ['춤', '추', '꿈', '다', '틈', '몰', '아', '숨'] },
    p20: { A: ['밤', '뱁', '함', '에', '서', '맘', '담', '을', '타', '고'], B: ['춤', '잇', '단', '으', '꿈', '넘', '틈'] },
    p21: { A: ['밤', '덟', '함', '에', '서', '십', '맘', '담', '으', '로'], B: ['춤', '덟', '꿈', '에', '서', '십', '틈', '숨', '으', '로'] },
    p22: { A: ['밤', '랩', '함', '럼', '맘', '려', '가', '담', '요', '요'], B: ['춤', '랩', '꿈', '럼', '틈', '려', '가', '숨', '요', '요'] }
  };
  /* 심화 8패턴 — 스타일(편곡·코드) · 가사(bar1=A / bar2=B, 골드 타점 각운) */
  var ADV_STYLE = {
    'hiphop-boom-bap': 1, 'hiphop-old-school': 3, 'hiphop-trap': 4, 'house-four-on-floor': 4,
    'dance-edm': 4, 'pop-syncopated': 3, 'ballad-half-time': 2, 'house-deep-swing': 2
  };
  var ADV_LYR = {
    'hiphop-boom-bap': { A: ['쿵', '밤', '타', '함', '타'], B: ['쿵', '춤', '타', '쿵', '꿈', '타'] },
    'hiphop-trap': { A: ['쿵', '타', '밤', '타'], B: ['쿵', '타', '춤', '타', '타'] },
    'hiphop-old-school': { A: ['쿵', '타', '밤', '타', '타', '함'], B: ['쿵', '타', '춤', '타', '타', '꿈', '타'] },
    'house-four-on-floor': { A: ['쿵', '밤', '타', '함'], B: ['쿵', '춤', '타', '꿈'] },
    'dance-edm': { A: ['쿵', '밤', '타', '함'], B: ['쿵', '춤', '타', '꿈', '타'] },
    'pop-syncopated': { A: ['쿵', '밤', '타', '타', '함'], B: ['쿵', '춤', '타', '타', '꿈', '타'] },
    'ballad-half-time': { A: ['쿵', '밤'], B: ['쿵', '춤', '타'] },
    'house-deep-swing': { A: ['쿵', '밤', '타', '함'], B: ['쿵', '춤', '타', '꿈', '타'] }
  };
  var ADV_ORDER = ['hiphop-boom-bap', 'hiphop-old-school', 'hiphop-trap', 'house-four-on-floor',
    'dance-edm', 'pop-syncopated', 'ballad-half-time', 'house-deep-swing'];

  var CATALOG = [], BY_ID = {};

  function goldFlagsForBar(barItems) {
    var fl = barItems.map(function (it) { return (it.note ? it.note.acc : 0.7) >= GOLD_ACC; });
    var all = fl.length > 0;
    for (var i = 0; i < fl.length; i++) if (!fl[i]) { all = false; break; }
    /* p03·p07·p14 처럼 전부 강세인 패턴은 한 칸 걸러 골드 — 민트/골드 대비를 남긴다 */
    if (all) fl = fl.map(function (_, i) { return i % 2 === 0; });
    return fl;
  }
  function applyGold(tokens, flags, fam) {
    var k = 0, out = [];
    for (var i = 0; i < tokens.length; i++) {
      if (flags[i]) out.push(fam[k++ % fam.length]);
      else out.push(tokens[i] || '타');
    }
    return out;
  }
  function styleForRap(p) {
    if (BASE_STYLE[p.id]) return BASE_STYLE[p.id];
    var g = p.grp || '';
    if (g.indexOf('셔플') >= 0) return 2;
    if (g.indexOf('3연음') >= 0) return 5;
    if (g.indexOf('16분') >= 0) return 4;
    if (g.indexOf('8분') >= 0) return (p.no % 2 === 1) ? 1 : 3;
    if (g.indexOf('실전') >= 0) return (p.no % 2 === 1) ? 3 : 4;
    return 1;
  }
  function convertRap(p) {
    var nb = Math.max(1, p.bars || p.byBar.length);
    var targets = [], barFl = [];
    for (var bi = 0; bi < nb; bi++) {
      var items = p.byBar[bi] || [];
      var fl = goldFlagsForBar(items);
      barFl.push(fl);
      for (var k = 0; k < items.length; k++) {
        targets.push({ b: bi * 4 + items[k].pInBar, s: !!fl[k] });
      }
    }
    targets.sort(function (a, b) { return a.b - b.b; });
    var style = styleForRap(p);
    var A, B;
    var base = BASE_LYR[p.id];
    if (base) {
      A = base.A.slice(); B = base.B.slice();
    } else {
      var famA = FAM[(p.no * 3) % FAM.length], famB = FAM[(p.no * 3 + 1) % FAM.length];
      var tok0 = (p.lyricByBar && p.lyricByBar.ko && p.lyricByBar.ko[0]) || [];
      var tok1 = (nb > 1 && p.lyricByBar.ko[1]) ? p.lyricByBar.ko[1] : tok0;
      A = applyGold(tok0, barFl[0], famA);
      B = applyGold(tok1, barFl[nb > 1 ? 1 : 0], famB);
    }
    /* 방어: 길이가 타점 수와 다르면 자동 가사로 채운다 */
    var n0 = (p.byBar[0] || []).length, n1 = (nb > 1 ? (p.byBar[1] || []).length : n0);
    if (A.length !== n0) A = applyGold(new Array(n0).fill('타'), barFl[0], FAM[(p.no * 3) % FAM.length]);
    if (B.length !== n1) B = applyGold(new Array(n1).fill('타'), barFl[nb > 1 ? 1 : 0], FAM[(p.no * 3 + 1) % FAM.length]);
    return {
      id: p.id, src: 'rap', no: p.no, lv: p.lv, ko: p.ko, en: p.en || '', tip: p.tip || '',
      grp: p.grp || '', lvLabel: p.lvLabel || ('Lv' + p.lv),
      style: style, bpm: STYLE_BPM[style] || 90,
      bars: nb, loopBeats: nb * 4, count: targets.length, targets: targets,
      lines: { A: A, B: B },
      desc: p.ko + ' · ' + STYLE_NAME[style] + ' · ' + targets.length + '타'
    };
  }
  function convertAdv(p) {
    var bars = p.bars || [];
    var nb = Math.max(1, bars.length);
    var targets = [], barCounts = [];
    for (var bi = 0; bi < nb; bi++) {
      var b = bars[bi] || {};
      var cnt = 0;
      for (var s = 0; s < 16; s++) {
        var k = (b.kick || '').charAt(s), sn = (b.snare || '').charAt(s), cl = (b.clap || '').charAt(s);
        var kick = !!k && k !== '-', snare = !!sn && sn !== '-', clap = !!cl && cl !== '-';
        if (!kick && !snare && !clap) continue;
        targets.push({ b: bi * 4 + s / 4, s: !!(snare || clap) }); /* 스네어·클랩 = 골드, 킥 = 민트 */
        cnt++;
      }
      barCounts.push(cnt);
    }
    targets.sort(function (a, b) { return a.b - b.b; });
    var style = ADV_STYLE[p.id] || 1;
    var lyr = ADV_LYR[p.id] || null;
    var A, B;
    if (lyr && lyr.A.length === barCounts[0] && lyr.B.length === barCounts[nb > 1 ? 1 : 0]) { A = lyr.A.slice(); B = lyr.B.slice(); }
    else {
      var famA = FAM[0], famB = FAM[1];
      var fl0 = [], fl1 = [];
      targets.forEach(function (t) { if (t.b < 4) fl0.push(t.s); else fl1.push(t.s); });
      A = applyGold(new Array(barCounts[0]).fill('타'), fl0, famA);
      B = applyGold(new Array(barCounts[nb > 1 ? 1 : 0]).fill('타'), nb > 1 ? fl1 : fl0, famB);
    }
    return {
      id: 'adv:' + p.id, src: 'adv', advId: p.id, no: 0, lv: 4, ko: p.label_ko, en: p.label_en || '', tip: p.tagline_ko || p.feel_ko || '',
      grp: '🔥 심화 — 장르별 그루브 8패턴', lvLabel: '심화',
      style: style, bpm: (p.bpm && p.bpm.default) || 90, bpmMin: (p.bpm && p.bpm.min) || BPM_MIN, bpmMax: (p.bpm && p.bpm.max) || BPM_MAX,
      bars: nb, loopBeats: nb * 4, count: targets.length, targets: targets,
      lines: { A: A, B: B },
      desc: p.label_ko + ' · ' + (p.label_en || '심화') + ' · ' + ((p.bpm && p.bpm.default) || 90) + ' BPM'
    };
  }
  function addDef(def) { CATALOG.push(def); BY_ID[def.id] = def; }
  function buildRapCatalog() {
    var rap = null;
    try { rap = (window.VP && VP.rap && VP.rap.data) ? VP.rap.data().patterns : null; } catch (e) { rap = null; }
    if (!rap) return 0;
    rap.forEach(function (p) { if (!BY_ID[p.id]) addDef(convertRap(p)); });
    return rap.length;
  }
  function buildAdvCatalog(json) {
    if (!json || !json.patterns) return 0;
    var list = ADV_ORDER.map(function (id) { for (var i = 0; i < json.patterns.length; i++) if (json.patterns[i].id === id) return json.patterns[i]; return null; })
      .filter(Boolean);
    json.patterns.forEach(function (p) { if (list.indexOf(p) < 0) list.push(p); });
    var n = 0;
    list.forEach(function (p) { if (!BY_ID['adv:' + p.id]) { addDef(convertAdv(p)); n++; } });
    return n;
  }
  function advList() {
    return CATALOG.filter(function (d) { return d.src === 'adv'; }).map(function (d) {
      return { id: d.id, ko: d.ko, en: d.en, count: d.count, tip: d.tip, bpm: d.bpm };
    });
  }

  /* ═══════════════ 판정·라운드 (rhythm-lab 그대로) ═══════════════ */
  function bestKey() { return S.pat; }
  function beatDur() { return 60 / (S.bpm[S.pat] || 90); }

  function lyricLine() {
    var P = S.patDef; if (!P || !P.lines) return null;
    if (S.loopBeats > 4) return P.lines.A.concat(P.lines.B);      /* 2마디 루프: A줄 → B줄 */
    var useB = (S.loopIdx >= 0) && (S.loopIdx % 2 === 1);
    return useB ? P.lines.B : P.lines.A;
  }

  function buildPattern() {
    var P = S.patDef;
    if (!P) return;
    S.targets = P.targets.map(function (t) { return { b: t.b, s: !!t.s }; }).sort(function (a, b) { return a.b - b.b; });
    S.loopBeats = P.loopBeats;
    var barsPerLoop = Math.max(1, Math.round(P.loopBeats / 4));
    S.demoLoops = Math.round(2 / barsPerLoop);
    S.turnLoops = Math.round(2 / barsPerLoop);
    S.totalLoops = S.demoLoops + S.turnLoops;
    computeWindows();
  }
  /* 판정창: 이웃 타점 간격(gap)의 절반을 넘지 않게 — 16비트·셋잇단에서도 겹치지 않는다 */
  function computeWindows() {
    var bd = beatDur(), T = S.targets, L = S.loopBeats, n = T.length;
    T.forEach(function (tg, i) {
      var gap = L;
      if (n > 1) {
        var prev = T[(i - 1 + n) % n].b, next = T[(i + 1) % n].b;
        var dp = tg.b - prev; if (dp <= 0) dp += L;
        var dn = next - tg.b; if (dn <= 0) dn += L;
        gap = Math.min(dp, dn);
      }
      var half = gap * bd * 0.5;
      tg.gapBeats = gap; tg.gapSec = gap * bd;
      tg.onWin = Math.min(0.055, half * 0.72);
      tg.win = Math.min(0.22, half * 0.9);
    });
    S.bd = bd;
  }

  /* ═══════════════ transport ═══════════════ */
  function startPlay() {
    ensureAudio();
    silenceAll();
    hideResult();
    computeWindows();
    S.bd = beatDur();
    S.playing = true; S.ended = false;
    S.ciStart = audioNow() + 0.22;
    S.t0 = S.ciStart + 4 * S.bd;
    S.ciIdx = 0; S.nextLoop = 0; S.loopIdx = -1;
    S.judged = new Array(S.targets.length).fill(false);
    S.attempts = 0; S.sumPts = 0; S.loopPts = 0; S.loopN = 0;
    S.counts = { perfect: 0, good: 0, miss: 0, stray: 0 };
    S.tapLog = [];
    /* 보상(XP·코인) 차이 측정용 스냅샷 */
    try { S.xp0 = (window.VP && VP.rap && VP.rap.state) ? (VP.rap.state().xp || 0) : 0; } catch (e) { S.xp0 = 0; }
    try { S.coin0 = (window.YHShop && YHShop.total) ? YHShop.total() : 0; } catch (e) { S.coin0 = 0; }
    clearTicks(); syncScoreUI(); popJudge(''); syncPlayBtn();
  }
  function stopPlay() {
    if (!S.playing) return;
    S.playing = false; S.loopIdx = -1;
    silenceAll();
    clearTicks(); hideReady();
    syncPlayBtn();
  }
  function handleLoop(li) {
    if (li === S.loopIdx) return;
    S.loopIdx = li;
    S.judged = new Array(S.targets.length).fill(false);
    clearTicks();
  }

  /* ═══════════════ 라운드 판정 (내 차례 2마디 합산 → PASS / ALL PERFECT / RETRY) ═══════════════ */
  function endRound() {
    if (!S.playing || S.ended) return;
    S.ended = true;
    for (var i = 0; i < S.targets.length; i++) {
      if (!S.judged[i]) { S.judged[i] = true; recordAttempt('miss', 0); addTick(S.targets[i].b, 'miss'); }
    }
    var acc = S.loopN ? Math.round(S.loopPts / S.loopN) : 0;
    if (acc > 0 && (S.best[bestKey()] == null || acc > S.best[bestKey()])) S.best[bestKey()] = acc;
    var totalNotes = S.targets.length * S.turnLoops;
    var perfect = S.counts.perfect, good = S.counts.good, miss = S.counts.miss;
    var status = miss > 0 ? 'retry' : ((good === 0 && perfect === totalNotes) ? 'allperfect' : 'pass');
    S.playing = false; S.loopIdx = -1;
    hideReady(); syncPlayBtn(); syncScoreUI();
    var result = { status: status, acc: acc, perfect: perfect, good: good, miss: miss, total: totalNotes, pat: S.pat, xp: 0, coin: 0 };
    /* 기존 진행/포인트 연동 — PASS/ALL PERFECT 면 yhFlowV80.st 에 클리어 저장 */
    try {
      if (window.VP && VP.rap && VP.rap.recordGroove) VP.rap.recordGroove(S.pat, result);
      if (window.VP && VP.rap && VP.rap.state) result.xp = Math.max(0, (VP.rap.state().xp || 0) - (S.xp0 || 0));
      if (window.YHShop && YHShop.total) result.coin = Math.max(0, YHShop.total() - (S.coin0 || 0));
      if (window.YHProfile && YHProfile.refresh) { try { YHProfile.refresh(); } catch (e2) {} }
    } catch (e) { /* noop */ }
    showResult(result);
    sResultSound(status);
    return result;
  }

  /* ═══════════════ loop scheduling (Web Audio clock) ═══════════════ */
  function chordIdxFor(P, loopIdx, beatInLoop) {
    if (P.style === 6) return loopIdx;                       /* 라틴: 루프가 곧 2마디 코드 */
    if (S.loopBeats > 4) return loopIdx * 2 + (beatInLoop >= 4 ? 1 : 0);
    return loopIdx;
  }
  function scheduleLoop(t0, idx) {
    var bd = S.bd, P = S.patDef;
    if (S.bgOn && P) {
      var m = MUSIC[P.style] || MUSIC[1];
      if (S.loopBeats > 4 && P.style !== 6) {
        m(t0, bd, idx * 2);
        m(t0 + 4 * bd, bd, idx * 2 + 1);
      } else {
        m(t0, bd, idx);
      }
    }
    if (idx < S.demoLoops && P) {
      /* 시범 가이드: 타점마다 그 루프 코드에 맞는 멜로디 음 */
      S.targets.forEach(function (tg, i) {
        var ci = chordIdxFor(P, idx, tg.b);
        sMelody(t0 + tg.b * bd, melodyMidi(P.style, ci, i), tg.s, 1, chordOf(P.style, ci).voicing);
      });
    }
  }
  function scheduleTick() {
    if (!S.open || !S.playing || !AC) return;
    var now = AC.currentTime, bd = S.bd;
    while (S.ciIdx < 4 && S.ciStart + S.ciIdx * bd < now + 0.25) {
      var ct = S.ciStart + S.ciIdx * bd;
      if (ct >= now - 0.03) sWood(ct, S.ciIdx === 0);
      S.ciIdx++;
    }
    var loopDur = S.loopBeats * bd;
    var guard = 0;
    while (S.nextLoop < S.totalLoops && S.t0 + S.nextLoop * loopDur < now + 0.35 && guard++ < 40) {
      var lt = S.t0 + S.nextLoop * loopDur;
      if (lt >= now - 0.03) scheduleLoop(lt, S.nextLoop);
      S.nextLoop++;
    }
  }

  /* ═══════════════ judging ═══════════════ */
  function recordAttempt(kind, pts) {
    S.attempts++; S.sumPts += pts; S.loopN++; S.loopPts += pts;
    if (kind === 'perfect') S.counts.perfect++;
    else if (kind === 'good') S.counts.good++;
    else if (kind === 'miss') S.counts.miss++;
    else if (kind === 'stray') { S.counts.miss++; S.counts.stray++; }
  }
  function judgeTap(tAud) {
    if (!S.playing) return { kind: null, lb: null, tg: null, free: true };
    var beat = (tAud - S.t0) / S.bd;
    if (beat < 0) return { kind: null, lb: null, tg: null, countin: true };
    var li = Math.floor(beat / S.loopBeats);
    var lb = beat - li * S.loopBeats;
    /* v9.43 — 루프 경계에서 살짝 빠른 탭(루프 끝 0.08박 이내)은 다음 루프의 0박 타격으로 본다.
       (몇 ms 차이로 시범 루프·이전 루프로 잘못 들어가 조용히 무시되고 MISS가 나던 경계 문제) */
    if (lb >= S.loopBeats - 0.08 && li + 1 < S.totalLoops && (li + 1) >= S.demoLoops) { li += 1; lb -= S.loopBeats; }
    if (li < S.demoLoops) return { kind: null, lb: lb, tg: null, demo: true, li: li };
    if (li >= S.totalLoops) { endRound(); return { kind: null, lb: lb, tg: null, ended: true }; }
    if (li !== S.loopIdx) {
      if (li > S.loopIdx) handleLoop(li);
      if (li !== S.loopIdx) return { kind: null, lb: lb, tg: null };
    }
    var best = -1, bestD = 0, bestAbs = Infinity;
    for (var i = 0; i < S.targets.length; i++) {
      if (S.judged[i]) continue;
      var tg = S.targets[i];
      var d = lb - tg.b;
      if (d > S.loopBeats / 2) d -= S.loopBeats;
      if (d < -S.loopBeats / 2) d += S.loopBeats;
      var dt = d * S.bd;
      if (Math.abs(dt) <= tg.win && Math.abs(dt) < bestAbs) { bestAbs = Math.abs(dt); best = i; bestD = dt; }
    }
    if (best < 0) {
      recordAttempt('stray', 0);
      addTick(lb, 'miss');
      S.tapLog.push({ beat: +beat.toFixed(3), lb: +lb.toFixed(3), ti: -1, kind: 'stray', ms: 0 });
      return { kind: 'miss', stray: true, lb: lb, tg: null, ms: 0, pts: 0 };
    }
    var tg2 = S.targets[best];
    S.judged[best] = true;
    var ms = bestD * 1000;
    var kind = Math.abs(bestD) <= tg2.onWin ? 'perfect' : 'good';
    var base = kind === 'perfect' ? 100 : 80 - 5 * clamp((Math.abs(bestD) - tg2.onWin) / Math.max(0.001, tg2.win - tg2.onWin), 0, 1);
    recordAttempt(kind, base);
    addTick(lb, kind);
    S.tapLog.push({ beat: +beat.toFixed(3), lb: +lb.toFixed(3), ti: best, kind: kind, ms: Math.round(ms) });
    if (S.tapLog.length > 60) S.tapLog.shift();
    return { kind: kind, lb: lb, tg: tg2, ms: ms, pts: base, base: base, ti: best };
  }
  function checkMisses(lb) {
    for (var i = 0; i < S.targets.length; i++) {
      if (S.judged[i]) continue;
      var tg = S.targets[i];
      var d = lb - tg.b;
      if (d < 0) continue;
      if (d * S.bd > tg.win) {
        S.judged[i] = true;
        recordAttempt('miss', 0);
        addTick(tg.b, 'miss');
        syncScoreUI();
        popJudge('<b>MISS</b><span>박을 놓쳤어요</span>', 'miss');
      }
    }
  }
  function playHitSound(ti, loopIdx, vol, on) {
    if (!AC || muted || !S.patDef) return;
    var tg = S.targets[ti]; if (!tg) return;
    var P = S.patDef;
    var ci = chordIdxFor(P, loopIdx, tg.b);
    sHit(AC.currentTime + 0.001, melodyMidi(P.style, ci, ti), tg.s, vol, chordOf(P.style, ci).voicing, { on: !!on, loop: loopIdx });
  }
  function playMuteSound() { if (!AC || muted) return; sMute(AC.currentTime + 0.001); }
  function pulseBounce(cls) {
    var el = $('#gbGrooveMain'); if (!el) return;
    el.classList.remove('ok', 'bad');
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el._pt);
    el._pt = setTimeout(function () { el.classList.remove('ok', 'bad'); }, 230);
  }
  function demoNearest(lb) {
    var best = -1, bn = 9;
    for (var i = 0; i < S.targets.length; i++) {
      var d = Math.abs(lb - S.targets[i].b);
      if (d > S.loopBeats / 2) d = S.loopBeats - d;
      if (d < bn) { bn = d; best = i; }
    }
    return bn < 0.24 ? best : -1;
  }
  function handleTap() {
    ensureAudio();
    var tAud = audioNow() - audioLat();
    var res = judgeTap(tAud);
    if (res && res.ended) return res;
    if (res && res.demo) {
      var li = res.lb != null ? demoNearest(res.lb) : -1;
      if (li >= 0) { pulseBounce('ok'); playHitSound(li, res.li != null ? res.li : 0, 0.62, false); }
      else { playMuteSound(); }
      return res;
    }
    if (res && res.tg && (res.kind === 'perfect' || res.kind === 'good')) {
      hitFlash(res.ti, res.kind);
      pulseBounce('ok');
      playHitSound(res.ti, S.loopIdx, res.kind === 'perfect' ? 1 : 0.86, res.kind === 'perfect');
    } else {
      pulseBounce('bad');
      playMuteSound();
    }
    if (res && res.kind) showJudge(res);
    syncScoreUI();
    return res;
  }
  function showJudge(res) {
    if (res.stray) { popJudge('<b>MISS</b><span>박 밖 · 빗나갔어요</span>', 'miss'); return; }
    var msTxt = (res.ms >= 0 ? '+' : '−') + Math.abs(Math.round(res.ms)) + 'ms';
    if (res.kind === 'perfect') popJudge('<b>PERFECT</b><span>' + msTxt + (res.tg && res.tg.s ? ' · 골드 강박' : '') + '</span>', 'perfect');
    else popJudge('<b>GOOD</b><span>' + msTxt + (res.ms < 0 ? ' 빠름' : ' 늦음') + '</span>', 'good');
  }
  function popJudge(html, kind) {
    var el = $('#gbJudgePop'); if (!el) return;
    clearTimeout(judgeTimer);
    if (!html) { el.className = 'judgePop'; el.innerHTML = ''; return; }
    el.className = 'judgePop show ' + (kind || '');
    el.innerHTML = html;
    void el.offsetWidth;
    el.classList.add('pop');
    judgeTimer = setTimeout(function () { el.classList.remove('show'); }, 1500);
  }
  function addTick(beat, kind) {
    var ticksEl = $('#gbTicks'); if (!ticksEl) return;
    var el = document.createElement('span');
    el.className = 'tick ' + kind;
    el.style.left = (clamp(beat / S.loopBeats, 0, 1) * 100) + '%';
    ticksEl.appendChild(el);
    if (ticksEl.children.length > 120) ticksEl.removeChild(ticksEl.firstChild);
  }
  function clearTicks() { var el = $('#gbTicks'); if (el) el.innerHTML = ''; hitFlashes.length = 0; }
  function hitFlash(ti, kind) {
    if (ti == null || ti < 0) return;
    hitFlashes.push({ ti: ti, kind: kind, at: performance.now() });
    if (hitFlashes.length > 24) hitFlashes.shift();
  }
  function renderRailMarks() {
    var railEl = $('#gbRail'); if (!railEl) return;
    $$('.rmark', railEl).forEach(function (e) { e.remove(); });
    S.targets.forEach(function (tg) {
      var m = document.createElement('i');
      m.className = 'rmark' + (tg.s ? '' : ' minor');
      m.style.left = (tg.b / S.loopBeats * 100) + '%';
      railEl.appendChild(m);
    });
  }
  function syncScoreUI() {
    var accVal = $('#gbAcc'), bestVal = $('#gbBest');
    var acc = S.attempts ? Math.round(S.sumPts / S.attempts) : null;
    if (accVal) {
      accVal.textContent = acc === null ? '–' : acc + '%';
      accVal.className = acc === null ? '' : (acc >= 90 ? 'good' : acc >= 75 ? 'mid' : 'low');
    }
    var a = $('#gbPerfect'), b = $('#gbGood'), c = $('#gbMiss');
    if (a) a.textContent = S.counts.perfect;
    if (b) b.textContent = S.counts.good;
    if (c) c.textContent = S.counts.miss;
    var best = S.best[bestKey()];
    if (bestVal) bestVal.textContent = best != null ? '최고 ' + Math.round(best) + '%' : '';
  }
  function resetScore() {
    S.attempts = 0; S.sumPts = 0; S.loopPts = 0; S.loopN = 0;
    S.counts = { perfect: 0, good: 0, miss: 0, stray: 0 };
    S.loopIdx = -1; S.judged = []; S.ended = false;
    clearTicks(); popJudge(''); hideReady(); hideResult(); syncScoreUI();
  }

  /* ═══════════════ 결과 카드 (PASS / ALL PERFECT / RETRY) ═══════════════ */
  function hideResult() { var r = $('#gbResultCard'); if (r) r.className = 'result'; }
  function showResult(r) {
    var P = S.patDef, pat = r.pat;
    var resultCard = $('#gbResultCard');
    if (!P || !resultCard) return;
    resultCard.className = 'result show ' + r.status;
    $('#gbResPat').textContent = (P.no ? P.no + '. ' : '') + P.ko + ' · ' + (P.lvLabel || '') + ' · 내 차례 2마디';
    $('#gbResBadge').textContent = r.status === 'allperfect' ? '👑 ALL PERFECT!'
      : r.status === 'pass' ? '🎉 PASS!'
        : '😅 MISS ' + r.miss + '개 · 다시 도전!';
    $('#gbResAcc').textContent = r.acc;
    $('#gbResSum').innerHTML =
      '<span class="rs-perfect">PERFECT<b>' + r.perfect + '</b></span>' +
      '<span class="rs-good">GOOD<b>' + r.good + '</b></span>' +
      '<span class="rs-miss">MISS<b>' + r.miss + '</b></span>';
    var rw = $('#gbResReward');
    if (rw) {
      var bits = [];
      if (r.status !== 'retry') {
        bits.push('✓ 클리어 저장');
        if (r.xp > 0) bits.push('⭐ XP +' + r.xp);
        if (r.coin > 0) bits.push('🎵 코인 +' + r.coin);
      } else {
        bits.push('MISS 0이면 PASS — 한 번 더!');
      }
      rw.textContent = bits.join(' · ');
    }
    var resBtns = $('#gbResBtns');
    if (r.status === 'retry') {
      resBtns.innerHTML = '<button class="resBtn primary" id="gbResRetry" type="button">▶ 바로 다시 도전</button>';
      $('#gbResRetry').addEventListener('click', function () { ensureAudio(); startPlay(); });
    } else {
      var nxt = nextDefId(pat);
      resBtns.innerHTML =
        '<button class="resBtn ghost" id="gbResAgain" type="button">↺ 한 번 더</button>' +
        '<button class="resBtn primary" id="gbResNext" type="button">' + (nxt ? '▶ 다음 패턴' : '↩ 목록으로') + '</button>';
      $('#gbResAgain').addEventListener('click', function () { ensureAudio(); startPlay(); });
      $('#gbResNext').addEventListener('click', function () {
        ensureAudio();
        if (nxt) gotoPattern(nxt, true); else back();
      });
    }
    syncPatBar();
  }
  function nextDefId(id) {
    for (var i = 0; i < CATALOG.length; i++) if (CATALOG[i].id === id && i + 1 < CATALOG.length) return CATALOG[i + 1].id;
    return '';
  }
  function prevDefId(id) {
    for (var i = 0; i < CATALOG.length; i++) if (CATALOG[i].id === id && i > 0) return CATALOG[i - 1].id;
    return '';
  }

  /* ═══════════════ canvas ═══════════════ */
  function fitCanvas(cv) {
    var r = cv.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return { ctx: null, w: 0, h: 0 };
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    var W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: r.width, h: r.height };
  }
  function peakOf(tg) { return tg.s ? 1 : 0.55; }
  function waveAt(b) {
    var T = S.targets, L = S.loopBeats, n = T.length;
    if (!n) return 0;
    var i = n - 1;
    for (var k = 0; k < n; k++) { if (b >= T[k].b) i = k; else break; }
    var a = T[i], c = T[(i + 1) % n];
    var x0 = a.b, x1 = c.b;
    if (i === n - 1) x1 += L;
    var bb = b; if (bb < x0) bb += L;
    var d = Math.max(1e-4, x1 - x0);
    var u = clamp((bb - x0) / d, 0, 1);
    var pa = peakOf(a), pc = peakOf(c);
    var valley = 0.14 + 0.08 * clamp(d / 1.5, 0, 1);
    var D = Math.max(0, (pa + pc) / 2 - valley);
    return pa + (pc - pa) * u - D * 4 * u * (1 - u);
  }
  function drawGroove(lb, playing) {
    var cv = $('#gbGrooveCv'); if (!cv) return;
    var f = fitCanvas(cv); if (!f.ctx) return;
    var ctx = f.ctx, w = f.w, h = f.h;
    ctx.clearRect(0, 0, w, h);
    var L = S.loopBeats, padX = 22, padR = 22;
    var xOf = function (b) { return padX + (b / L) * (w - padX - padR); };
    var showLy = S.lyricsOn;
    var baseY = h - 12, maxA = Math.max(40, (h - (showLy ? 88 : 58)) * 0.92);
    var many = L > 4;
    ctx.textAlign = 'center';
    for (var k = 0; k < L; k++) {
      var gx = xOf(k), strong = k % 2 === 1;
      ctx.strokeStyle = (many && k === L / 2) ? 'rgba(255,255,255,.13)' : 'rgba(255,255,255,.05)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(gx, many ? 26 : 28); ctx.lineTo(gx, baseY); ctx.stroke();
      ctx.fillStyle = strong ? '#facc15' : '#34d399';
      ctx.font = (many ? (strong ? '700 19px ' : '700 16px ') : (strong ? '700 23px ' : '700 19px ')) + '"Barlow Condensed", Pretendard, sans-serif';
      ctx.fillText(String(k + 1), gx, many ? 20 : 22);
    }
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padX, baseY); ctx.lineTo(w - padR, baseY); ctx.stroke();
    var N = 280, prev = null;
    for (var i = 0; i <= N; i++) {
      var b = (i / N) * L, x = xOf(b), A = waveAt(b), y = baseY - A * maxA;
      if (prev) {
        var t = clamp((A - 0.45) / 0.3, 0, 1);
        var col = mixCol([52, 211, 153], [250, 204, 21], t);
        ctx.strokeStyle = 'rgba(' + col + ',' + (0.55 + 0.45 * Math.min(1, A * 1.3)) + ')';
        ctx.lineWidth = 3.2 + 2.8 * A; ctx.lineCap = 'round';
        ctx.shadowColor = t > 0.5 ? 'rgba(250,204,21,.8)' : 'rgba(34,211,238,.55)'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(x, y); ctx.stroke();
      }
      prev = { x: x, y: y };
    }
    ctx.shadowBlur = 0;
    /* 봉우리 꼭대기 타점 */
    for (var ti = 0; ti < S.targets.length; ti++) {
      var tg = S.targets[ti], tx = xOf(tg.b), ty = baseY - peakOf(tg) * maxA;
      var judged = playing && S.judged[ti];
      var c2 = tg.s ? '250,204,21' : '52,211,153';
      var core = tg.s ? 5.6 : 4.8;
      if (judged) {
        ctx.beginPath(); ctx.arc(tx, ty, core + 1.2, 0, 7); ctx.fillStyle = 'rgba(' + c2 + ',.28)'; ctx.fill();
        ctx.beginPath(); ctx.arc(tx, ty, core - 1.2, 0, 7); ctx.fillStyle = 'rgba(' + c2 + ',.85)'; ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(tx, ty, core + (tg.s ? 6 : 5.5), 0, 7);
        ctx.strokeStyle = 'rgba(' + c2 + ',.55)'; ctx.lineWidth = 1.7; ctx.stroke();
        ctx.beginPath(); ctx.arc(tx, ty, core, 0, 7);
        ctx.fillStyle = 'rgba(' + c2 + ',.96)';
        ctx.shadowColor = 'rgba(' + c2 + ',.9)'; ctx.shadowBlur = 11; ctx.fill(); ctx.shadowBlur = 0;
      }
    }
    /* 시범: 공이 타점 봉우리에 닿을 때 확산 링 */
    if (playing && S.loopIdx >= 0 && S.loopIdx < S.demoLoops && lb != null) {
      for (var i2 = 0; i2 < S.targets.length; i2++) {
        var tg2 = S.targets[i2], tx2 = xOf(tg2.b), ty2 = baseY - peakOf(tg2) * maxA;
        var p = 1 - Math.min(1, Math.abs(lb - tg2.b) / 0.32);
        if (p > 0.02) {
          var c3 = tg2.s ? '250,204,21' : '52,211,153';
          var rr = (tg2.s ? 9 : 8) + (1 - p) * (tg2.s ? 24 : 20);
          ctx.beginPath(); ctx.arc(tx2, ty2, rr, 0, 7);
          ctx.strokeStyle = 'rgba(' + c3 + ',' + (0.95 * p).toFixed(3) + ')';
          ctx.lineWidth = 2.2 + p * 2.2;
          ctx.shadowColor = 'rgba(' + c3 + ',.8)'; ctx.shadowBlur = 12 * p; ctx.stroke(); ctx.shadowBlur = 0;
          ctx.beginPath(); ctx.arc(tx2, ty2, rr * 0.45, 0, 7);
          ctx.fillStyle = 'rgba(' + c3 + ',' + (0.28 * p).toFixed(3) + ')'; ctx.fill();
        }
      }
    }
    /* 내 차례: 민트=민트 확산 링 · 골드=골드 폭발 링(이중 링 + 방사형 광선 + 심광) · GOOD=파랑 */
    if (playing && S.loopIdx >= S.demoLoops && hitFlashes.length) {
      var nowP = performance.now();
      hitFlashes = hitFlashes.filter(function (fl) { return nowP - fl.at < 540; });
      hitFlashes.forEach(function (fl) {
        var tgf = S.targets[fl.ti]; if (!tgf) return;
        var txf = xOf(tgf.b), tyf = baseY - peakOf(tgf) * maxA;
        var life = tgf.s ? 520 : 430;
        var u = clamp((nowP - fl.at) / life, 0, 1);
        var good = fl.kind === 'good';
        var cf = good ? '56,189,248' : (tgf.s ? '250,204,21' : '52,211,153');
        var r0 = tgf.s ? 6.5 : 5.5, spread = tgf.s ? (good ? 32 : 46) : 28;
        ctx.beginPath(); ctx.arc(txf, tyf, r0 + u * spread, 0, 7);
        ctx.strokeStyle = 'rgba(' + cf + ',' + (0.95 * (1 - u)).toFixed(3) + ')';
        ctx.lineWidth = 1.6 + 3.2 * (1 - u);
        ctx.shadowColor = 'rgba(' + cf + ',.85)'; ctx.shadowBlur = 16 * (1 - u); ctx.stroke(); ctx.shadowBlur = 0;
        if (tgf.s && !good) {
          var u2 = Math.min(1, u * 1.15);
          ctx.beginPath(); ctx.arc(txf, tyf, r0 + u2 * spread * 0.62, 0, 7);
          ctx.strokeStyle = 'rgba(254,240,138,' + (0.8 * (1 - u2)).toFixed(3) + ')';
          ctx.lineWidth = 1.2 + 1.8 * (1 - u2); ctx.stroke();
          for (var r = 0; r < 8; r++) {
            var ang = (r / 8) * Math.PI * 2 + 0.35;
            var ra = r0 + 5 + u * spread * 0.5, rb = r0 + 12 + u * spread;
            ctx.beginPath(); ctx.moveTo(txf + Math.cos(ang) * ra, tyf + Math.sin(ang) * ra);
            ctx.lineTo(txf + Math.cos(ang) * rb, tyf + Math.sin(ang) * rb);
            ctx.strokeStyle = 'rgba(254,240,138,' + (0.85 * (1 - u)).toFixed(3) + ')';
            ctx.lineWidth = 0.6 + 1.9 * (1 - u); ctx.lineCap = 'round'; ctx.stroke();
          }
          var gr = ctx.createRadialGradient(txf, tyf, 0, txf, tyf, r0 + 20 * (1 - u) + 6);
          gr.addColorStop(0, 'rgba(255,251,235,' + (0.75 * (1 - u)).toFixed(3) + ')');
          gr.addColorStop(1, 'rgba(250,204,21,0)');
          ctx.beginPath(); ctx.arc(txf, tyf, r0 + 20 * (1 - u) + 6, 0, 7); ctx.fillStyle = gr; ctx.fill();
        }
        ctx.beginPath(); ctx.arc(txf, tyf, r0 * (1 - 0.45 * u), 0, 7);
        ctx.fillStyle = 'rgba(' + cf + ',' + (0.45 * (1 - u)).toFixed(3) + ')'; ctx.fill();
      });
    }
    /* 봉우리 꼭대기 위 가사: 한 음절씩 · 골드 강박 음절은 골드로, 맞추면 번쩍 */
    if (showLy) {
      var line = lyricLine();
      if (line && line.length === S.targets.length) {
        var minGap = L;
        for (var q = 0; q < S.targets.length; q++) {
          var a2 = S.targets[q], b2 = S.targets[(q + 1) % S.targets.length];
          var dd = b2.b - a2.b; if (dd <= 0) dd += L;
          if (dd < minGap) minGap = dd;
        }
        var gapPx = (minGap / L) * (w - padX - padR);
        var fsBase = clamp(gapPx * 0.66, 10.5, 17);
        var nextIdx = 0;
        if (playing && lb != null) {
          nextIdx = -1;
          for (var z = 0; z < S.targets.length; z++) { if (S.targets[z].b >= lb - 0.001) { nextIdx = z; break; } }
        }
        var nowP2 = performance.now();
        var flashAt = function (ti2) {
          if (!playing || S.loopIdx < S.demoLoops) return 0;
          for (var k2 = hitFlashes.length - 1; k2 >= 0; k2--) {
            var fx = hitFlashes[k2]; if (fx.ti !== ti2) continue;
            var tg0 = S.targets[ti2]; if (!tg0) continue;
            var life2 = tg0.s ? 520 : 400;
            var age = nowP2 - fx.at;
            if (age >= 0 && age < life2) return (1 - age / life2) * (fx.kind === 'good' ? 0.5 : 1);
          }
          return 0;
        };
        ctx.lineJoin = 'round';
        for (var ly = 0; ly < S.targets.length; ly++) {
          var tgl = S.targets[ly], txl = xOf(tgl.b), tyl = baseY - peakOf(tgl) * maxA;
          var ch = line[ly]; if (!ch) continue;
          var passed = playing && lb != null && (tgl.b < lb - 0.01);
          var alpha = 1;
          if (passed) alpha = 0.26;
          else if (nextIdx >= 0 && ly !== nextIdx) alpha = 0.72;
          var fl2 = flashAt(ly);
          if (fl2 > 0.02) alpha = Math.max(alpha, Math.min(1, 0.55 + fl2));
          var fs = fsBase * (tgl.s ? 1.1 : 1) * (1 + (tgl.s ? 0.42 : 0.16) * fl2);
          ctx.font = (tgl.s ? '900 ' : '800 ') + fs.toFixed(1) + 'px Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
          var lyy = tyl - (tgl.s ? 28 : 24) - fs * 0.12;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(8,5,16,.92)';
          ctx.strokeText(ch, txl, lyy);
          if (tgl.s) {
            ctx.fillStyle = fl2 > 0.02 ? '#fffbe6' : '#fde047';
            if (!passed || fl2 > 0.02) { ctx.shadowColor = 'rgba(250,204,21,' + (0.75 + 0.25 * fl2).toFixed(2) + ')'; ctx.shadowBlur = 8 + 18 * fl2; }
            ctx.fillText(ch, txl, lyy);
            ctx.shadowBlur = 0;
          } else {
            ctx.fillStyle = fl2 > 0.02 ? '#f2fffb' : '#c7fff1';
            if (fl2 > 0.02) { ctx.shadowColor = 'rgba(52,211,153,.85)'; ctx.shadowBlur = 13 * fl2; }
            ctx.fillText(ch, txl, lyy);
            ctx.shadowBlur = 0;
          }
          ctx.globalAlpha = 1;
        }
      }
    }
    var bb2 = (playing && lb != null) ? lb : 0;
    var A2 = waveAt(bb2), bx = xOf(bb2), by = baseY - A2 * maxA - 9 - A2 * 6, gold = A2 > 0.78;
    ctx.beginPath(); ctx.arc(bx, by, 8, 0, 7); ctx.fillStyle = gold ? '#facc15' : '#34d399';
    ctx.shadowColor = gold ? 'rgba(250,204,21,.95)' : 'rgba(52,211,153,.95)'; ctx.shadowBlur = 16; ctx.fill(); ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(bx - 2.5, by - 2.6, 2.6, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
  }

  /* ═══════════════ ready (count-in) ═══════════════ */
  function updateReady(beat, playing) {
    var readyEl = $('#gbReady'); if (!readyEl) return;
    if (!playing || beat == null || beat >= 0) {
      if (readyEl.classList.contains('show')) { readyEl.classList.remove('show'); readyEl.textContent = ''; readyTxt = ''; }
      return;
    }
    var rem = Math.ceil(-beat);
    var txt = (rem >= 1 && rem <= 4) ? String(rem) : '';
    if (txt === readyTxt && readyEl.classList.contains('show')) return;
    readyTxt = txt;
    readyEl.textContent = txt;
    if (!readyEl.classList.contains('show')) readyEl.classList.add('show');
    readyEl.style.animation = 'none'; void readyEl.offsetWidth; readyEl.style.animation = '';
  }
  function hideReady() {
    var readyEl = $('#gbReady'); if (!readyEl) return;
    readyEl.classList.remove('show'); readyEl.textContent = ''; readyTxt = '';
  }

  /* ═══════════════ frame loop ═══════════════ */
  function frame() {
    if (!S.open) { S.rafOn = false; return; }
    requestAnimationFrame(frame);
    var playing = S.playing;
    var beat = null, lb = null;
    if (playing) {
      var tAud = audioNow() - audioLat();
      beat = (tAud - S.t0) / S.bd;
      if (beat >= S.totalLoops * S.loopBeats) {
        endRound();
        playing = false; beat = null; lb = null;
      } else if (beat >= 0) {
        var li = Math.floor(beat / S.loopBeats);
        lb = beat - li * S.loopBeats;
        if (li !== S.loopIdx) handleLoop(li);
        if (S.loopIdx === li && li >= S.demoLoops) checkMisses(lb);
      }
    }
    updateReady(beat, playing);
    syncPhase(playing, beat);
    drawGroove(lb, playing);
  }

  /* ═══════════════ phase (카운트인 4박 → 시범 2마디 → 내 차례 2마디) ═══════════════ */
  function syncPhase(playing, beat) {
    var ph, txt, cls;
    if (playing && beat != null && beat < 0) { ph = 'prep'; txt = '준비 — 4·3·2·1 카운트인'; cls = 'prep'; }
    else if (playing && beat != null) {
      var bar = Math.floor(beat / 4);
      if (bar < 2) { ph = 'demo' + (bar + 1); txt = '먼저 들어보세요 (' + (bar + 1) + '/2 마디)'; cls = 'demo'; }
      else if (bar < 4) { ph = 'turn' + (bar - 1); txt = '내 차례 (' + (bar - 1) + '/2 마디)'; cls = 'turn'; }
      else { ph = 'turn2'; txt = '내 차례 (2/2 마디)'; cls = 'turn'; }
    } else { ph = 'idle'; txt = '시범 2마디 → 내 차례 2마디'; cls = 'prep'; }
    if (ph === phaseNow) return;
    phaseNow = ph;
    var phasePill = $('#gbPhasePill'), padCap = $('#gbPadCap'), padEl = $('#gbPad');
    if (phasePill) { phasePill.textContent = txt; phasePill.className = 'pill phase ' + cls; }
    var isTurn = ph === 'turn1' || ph === 'turn2';
    var isDemo = ph === 'demo1' || ph === 'demo2';
    if (padCap) padCap.textContent = isTurn ? '민트·골드 봉우리마다 BOUNCE!'
      : isDemo ? '먼저 들어보세요 — 2마디 뒤 내 차례'
        : ph === 'prep' ? '카운트인 4·3·2·1 후 시범 2마디 시작'
          : '누르면 카운트인 시작';
    if (padEl) padEl.classList.toggle('turn', isTurn);
  }
  function setBg(on, save) {
    S.bgOn = !!on;
    if (busMusic) {
      var v = S.bgOn ? 1 : 0;
      if (AC && AC.state === 'running') busMusic.gain.setTargetAtTime(v, AC.currentTime, 0.02);
      else busMusic.gain.value = v;
    }
    var bt = $('#gbBgToggle'), bl = $('#gbBgLbl');
    if (bt) {
      bt.classList.toggle('bgoff', !S.bgOn);
      bt.setAttribute('aria-pressed', S.bgOn ? 'true' : 'false');
      bt.setAttribute('aria-label', S.bgOn ? '배경음 끄기' : '배경음 켜기');
    }
    if (bl) bl.textContent = S.bgOn ? 'ON' : 'OFF';
    if (save) { PREFS.bgOn = S.bgOn; savePrefs(); }
  }
  function setLyrics(on, save) {
    S.lyricsOn = !!on;
    var bt = $('#gbLyricsBtn'), bl = $('#gbLyricsLbl');
    if (bt) {
      bt.classList.toggle('on', S.lyricsOn);
      bt.setAttribute('aria-pressed', S.lyricsOn ? 'true' : 'false');
    }
    if (bl) bl.textContent = S.lyricsOn ? '가사 ON' : '가사 OFF';
    if (save) { PREFS.lyrics = S.lyricsOn; savePrefs(); }
  }

  /* ═══════════════ UI sync ═══════════════ */
  function optText() {
    var P = S.patDef; if (!P) return '그루브 바운스';
    return P.desc + (audioUnavailable ? ' · 소리 미지원 기기' : '');
  }
  function syncPlayBtn() {
    var playBtn = $('#gbPlayBtn'), playLbl = $('#gbPlayLbl'), playIcon = $('#gbPlayIcon');
    var padEl = $('#gbPad'), grooveMain = $('#gbGrooveMain'), mainIco = $('#gbMainIco'), mainLbl = $('#gbMainLbl');
    if (playBtn) playBtn.classList.toggle('show', S.playing);
    if (playLbl) playLbl.textContent = 'STOP';
    if (playIcon) playIcon.textContent = '■';
    if (padEl) {
      padEl.classList.toggle('playing', S.playing);
      if (!S.playing) padEl.classList.remove('turn');
    }
    if (grooveMain) {
      grooveMain.classList.toggle('start', !S.playing);
      grooveMain.setAttribute('aria-label', S.playing ? 'BOUNCE — 봉우리 꼭대기마다 누르세요' : '시작 — 누르면 카운트인 시작');
    }
    if (mainIco) { mainIco.style.display = S.playing ? 'none' : ''; mainIco.textContent = S.playing ? '' : '▶'; }
    if (mainLbl) mainLbl.textContent = S.playing ? 'BOUNCE' : 'START';
  }
  function syncPatBar() {
    var P = S.patDef; if (!P) return;
    var nameEl = $('#gbPatName'), metaEl = $('#gbPatMeta'), clrEl = $('#gbPatClear');
    if (nameEl) nameEl.textContent = (P.no ? P.no + '. ' : '') + P.ko;
    if (metaEl) metaEl.textContent = (P.lvLabel || '') + ' · ' + P.bars + '마디 · ' + P.count + '타 · ' + STYLE_NAME[P.style];
    var rec = null;
    try { if (window.VP && VP.rap && VP.rap.rec) rec = VP.rap.rec(S.pat); } catch (e) { rec = null; }
    if (clrEl) clrEl.textContent = (rec && rec.stars > 0) ? ('✓ 클리어 ' + '★'.repeat(Math.min(3, rec.stars))) : '';
    var pb = $('#gbPrev'), nb = $('#gbNext');
    if (pb) pb.disabled = !prevDefId(S.pat);
    if (nb) nb.disabled = !nextDefId(S.pat);
  }
  function syncUI() {
    var P = S.patDef; if (!P) return;
    var bpmVal = $('#gbBpm');
    if (bpmVal) bpmVal.textContent = S.bpm[S.pat];
    var optPill = $('#gbOptPill');
    if (optPill) optPill.textContent = optText();
    /* 최고 기록 불러오기 */
    try {
      if (window.VP && VP.rap && VP.rap.rec) {
        var rec = VP.rap.rec(S.pat);
        if (rec && rec.best) S.best[S.pat] = Math.max(S.best[S.pat] || 0, Math.round(rec.best));
      }
    } catch (e) { /* noop */ }
    syncPlayBtn(); syncPatBar(); syncScoreUI();
  }

  /* ═══════════════ pattern / bpm ═══════════════ */
  function gotoPattern(id, autoStart) {
    var def = BY_ID[id]; if (!def) return;
    stopPlay();
    S.pat = id; S.patDef = def;
    if (S.bpm[id] == null) S.bpm[id] = (PREFS.bpm && +PREFS.bpm[id]) ? clamp(+PREFS.bpm[id], BPM_MIN, BPM_MAX) : def.bpm;
    buildPattern(); renderRailMarks(); resetScore(); syncUI(); syncPhase(false, null); phaseNow = '';
    if (autoStart) startPlay(); else sTick(audioNow());
  }
  function changeBpm(d) {
    var cur = S.bpm[S.pat];
    var v = clamp(cur + d, BPM_MIN, BPM_MAX);
    if (v === cur) return;
    S.bpm[S.pat] = v;
    PREFS.bpm[S.pat] = v; savePrefs();
    var bpmVal = $('#gbBpm'); if (bpmVal) bpmVal.textContent = v;
    sTick(audioNow());
    if (S.playing) startPlay();
    else computeWindows();
  }

  /* ═══════════════ pad binding ═══════════════ */
  function bindPad(el, down, up) {
    el.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      ensureAudio();
      try { if (e.pointerId != null) el.setPointerCapture(e.pointerId); } catch (_) {}
      el.classList.add('down');
      down(e);
    });
    var end = function (e) {
      if (!el.classList.contains('down')) return;
      el.classList.remove('down');
      if (up) up(e);
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    el.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'Enter') {
        if (e.repeat) return;
        e.preventDefault();
        ensureAudio(); el.classList.add('down'); down(e);
        setTimeout(function () { if (el.classList.contains('down')) { el.classList.remove('down'); if (up) up(e); } }, 120);
      }
    });
    el.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') { if (el.classList.contains('down')) { el.classList.remove('down'); if (up) up(e); } } });
  }

  /* ═══════════════ open / close / back ═══════════════ */
  function openPat(id, opts) {
    opts = opts || {};
    var def = BY_ID[id];
    if (!def) return false;
    if (!AC && !audioUnavailable) initAudio();
    ensureAudio();
    stopPlay();
    silenceAll();
    try { if (window.VP && VP.rap && VP.rap.stop) VP.rap.stop(); } catch (e) { /* noop */ }
    var rapRoot = document.getElementById('rapRoot');
    S.from = opts.from || ((rapRoot && !rapRoot.hidden) ? 'rap' : 'other');
    S.open = true;
    var root = $('#gbRoot');
    if (root) root.hidden = false;
    S.pat = id; S.patDef = def;
    if (S.bpm[id] == null) S.bpm[id] = (PREFS.bpm && +PREFS.bpm[id]) ? clamp(+PREFS.bpm[id], BPM_MIN, BPM_MAX) : def.bpm;
    buildPattern(); renderRailMarks(); resetScore(); syncUI(); syncPhase(false, null); phaseNow = '';
    setBg(S.bgOn, false); setLyrics(S.lyricsOn, false);
    if (!S.ticker) S.ticker = setInterval(scheduleTick, 25);
    if (!S.rafOn) { S.rafOn = true; requestAnimationFrame(frame); }
    return true;
  }
  function back() {
    if (!S.open) return;
    stopPlay();
    silenceAll();
    S.open = false;
    var root = $('#gbRoot'); if (root) root.hidden = true;
    if (S.ticker) { clearInterval(S.ticker); S.ticker = 0; }
    phaseNow = '';
    var from = S.from;
    if (from === 'rap') {
      try { if (window.VP && VP.rap && VP.rap.refresh) VP.rap.refresh(); } catch (e) { /* noop */ }
    }
  }

  /* ═══════════════ 검수용 자동 타격 (내 차례의 모든 타점을 오차 offset ms 로) ═══════════════ */
  function auto(offset) {
    if (!S.playing || !S.patDef) return 0;
    var n = 0, bd = S.bd, L = S.loopBeats;
    for (var li = S.demoLoops; li < S.totalLoops; li++) {
      for (var i = 0; i < S.targets.length; i++) {
        var tg = S.targets[i];
        var tTarget = S.t0 + (li * L + tg.b) * bd;
        var delay = (tTarget - (audioNow() - audioLat())) * 1000 - (offset || 0);
        if (delay < -150) continue;
        n++;
        (function (d2) {
          setTimeout(function () { if (S.open && S.playing) handleTap(); }, Math.max(0, d2));
        })(delay);
      }
    }
    return n;
  }

  /* ═══════════════ wire ═══════════════ */
  function wire() {
    var root = $('#gbRoot');
    if (!root) return;
    var backBtn = $('#gbBack');
    if (backBtn) backBtn.addEventListener('click', function () { ensureAudio(); back(); });
    var prev = $('#gbPrev'), next = $('#gbNext');
    if (prev) prev.addEventListener('click', function () { ensureAudio(); var id = prevDefId(S.pat); if (id) gotoPattern(id, false); });
    if (next) next.addEventListener('click', function () { ensureAudio(); var id = nextDefId(S.pat); if (id) gotoPattern(id, false); });
    var bd = $('#gbBpmDown'), bu = $('#gbBpmUp');
    if (bd) bd.addEventListener('click', function () { ensureAudio(); changeBpm(-BPM_STEP); });
    if (bu) bu.addEventListener('click', function () { ensureAudio(); changeBpm(BPM_STEP); });
    var ly = $('#gbLyricsBtn');
    if (ly) ly.addEventListener('click', function () { ensureAudio(); setLyrics(!S.lyricsOn, true); sTick(audioNow()); });
    var bg = $('#gbBgToggle');
    if (bg) bg.addEventListener('click', function () { ensureAudio(); setBg(!S.bgOn, true); sTick(audioNow()); });
    var playBtn = $('#gbPlayBtn');
    if (playBtn) playBtn.addEventListener('click', function () { ensureAudio(); if (S.playing) stopPlay(); else startPlay(); });
    var rst = $('#gbGrooveReset');
    if (rst) rst.addEventListener('click', function () { ensureAudio(); if (S.playing) startPlay(); else resetScore(); sTick(audioNow()); });
    var main = $('#gbGrooveMain');
    if (main) {
      bindPad(main, function () {
        if (!S.playing) startPlay(); else handleTap();
      }, null);
    }
    var vp = $('#gbViewport');
    if (vp) {
      vp.addEventListener('pointerdown', function (e) {
        if (!S.playing) return;
        if (e.button != null && e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        ensureAudio();
        if (main) main.classList.add('down');
        handleTap();
        clearTimeout(vp._bt);
        vp._bt = setTimeout(function () { if (main) main.classList.remove('down'); }, 90);
      });
    }
    /* 스페이스바 = BOUNCE(재생 중) / ▶ START(정지 중) — 그루브 바운스 화면이 열려 있을 때만 */
    window.addEventListener('keydown', function (e) {
      if (!S.open) return;
      if (e.code !== 'Space' && e.key !== ' ') return;
      if (e.repeat) return;
      var ae = document.activeElement;
      if (ae && (ae.id === 'gbGrooveMain' || ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) return;
      e.preventDefault();
      ensureAudio();
      if (S.playing) { if (main) main.classList.add('down'); handleTap(); setTimeout(function () { if (main) main.classList.remove('down'); }, 110); }
      else startPlay();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && S.open) stopPlay();
    });
    window.addEventListener('resize', function () {
      if (!S.open) return;
      var cv = $('#gbGrooveCv'); if (cv) fitCanvas(cv);
    });
  }

  /* ═══════════════ boot ═══════════════ */
  function boot() {
    buildRapCatalog();
    wire();
    /* 심화 8패턴(data/rhythm-advanced-patterns.json)은 비동기로 — 받는 대로 카탈로그에 더한다 */
    try {
      fetch('data/rhythm-advanced-patterns.json', { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      }).then(function (j) {
        var added = buildAdvCatalog(j);
        if (added && window.VP && VP.rap && VP.rap.refresh) { try { VP.rap.refresh(); } catch (e) { /* noop */ } }
      }).catch(function () { /* 오프라인: 심화 없이 */ });
    } catch (e) { /* noop */ }
  }

  window.YHGB = {
    open: function (id, opts) { return openPat(id, opts); },
    openAdv: function (advId, opts) {
      var id = 'adv:' + advId;
      if (!BY_ID[id]) return false;
      opts = opts || {};
      if (!opts.from) opts.from = (function () {
        var rr = document.getElementById('rapRoot');
        return (rr && !rr.hidden) ? 'rap' : 'other';
      })();
      return openPat(id, opts);
    },
    back: back,
    close: back,
    isOpen: function () { return S.open; },
    canPlay: function (id) { return !!BY_ID[id]; },
    advList: advList,
    advCount: function () { return advList().length; },
    count: function () { return CATALOG.length; },
    auto: auto,
    state: function () {
      return {
        open: S.open, pat: S.pat, playing: S.playing, acc: S.attempts ? Math.round(S.sumPts / S.attempts) : 0,
        counts: { perfect: S.counts.perfect, good: S.counts.good, miss: S.counts.miss },
        targets: S.targets.length, loopBeats: S.loopBeats, demoLoops: S.demoLoops, turnLoops: S.turnLoops,
        totalLoops: S.totalLoops, loopIdx: S.loopIdx, bpm: S.bpm[S.pat] || 0,
        phase: phaseNow, ended: S.ended, bgOn: S.bgOn, lyricsOn: S.lyricsOn,
        audio: AC ? AC.state : 'none', catalog: CATALOG.length, adv: advList().length, tapLog: S.tapLog.slice(-30),
        result: (function () {
          var r = $('#gbResultCard');
          if (!r || !r.classList.contains('show')) return null;
          return { status: (r.className.split(' ')[2] || ''), badge: ($('#gbResBadge') || {}).textContent || '', acc: ($('#gbResAcc') || {}).textContent || '' };
        })()
      };
    },
    debugPattern: function (id) {
      var d = BY_ID[id]; if (!d) return null;
      return { id: d.id, ko: d.ko, style: d.style, bpm: d.bpm, bars: d.bars, loopBeats: d.loopBeats, targets: d.targets, lines: d.lines, desc: d.desc };
    },
    audioGraph: function () { return AUDIO_GRAPH; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
