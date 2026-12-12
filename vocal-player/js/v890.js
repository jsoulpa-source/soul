/* =========================================================================
   연호 스튜디오 v8.90 — 🥁 랩 박자 훈련소 & 데일리 리듬 «그래피티 LP»
   -------------------------------------------------------------------------
   민정님이 베타 테스트한 「리듬 반복」 엔진(준비 카운트 → 👂 듣기 → 👆 따라 치기 →
   음표 밑 타임라인 마커 · 2연속 성공)을 훈련소 플레이 화면과 데일리 리듬 랩 문제에
   같은 모습으로 옮겼습니다.

   · 신문지 종이 악보 카드 + 4안 대놓고 그래피티 음표·쉼표(모두 정방향)
   · 가운데 카툰 그래피티 회전 LP판 + 톤암 바늘(터치하면 톡 내려찍기 · 파동/스파크)
   · 때릴 때마다 50~70ms 바이닐 스크래치 타격음 (WebAudio 합성)
   · BPM 연동 백그라운드 비트 ON/OFF + 장르(끄기·붐뱁·트랩·펑크·로파이)
   · 결과 카드에 평균 오차 기반 내 박자 성향 한 줄 진단
   ========================================================================= */
(function () {
  'use strict';
  if (window.YH890) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  var NS = 'http://www.w3.org/2000/svg';
  function E(n, a) { var e = document.createElementNS(NS, n); if (a) for (var k in a) e.setAttribute(k, a[k]); return e; }
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* noop */ } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ======================================================================
     0. 상태 · 설정
     ====================================================================== */
  var PKEY = 'yhG90';
  var CFG = (function () {
    /* v8.91 — grid: LP 회전 눈금선 (김민정 님 아이디어 · 켜고 끌 수 있다) */
    var d = { genre: 'none', lp: 'a', disc: '1', beatVol: 55, grid: true };
    var v = ls(PKEY, null);
    if (v && typeof v === 'object') {
      if (['none', 'boombap', 'trap', 'funk', 'lofi'].indexOf(v.genre) >= 0) d.genre = v.genre;
      if (['a', 'b', 'c', 'd', 'e'].indexOf(v.lp) >= 0) d.lp = v.lp;
      if (+v.beatVol >= 0 && +v.beatVol <= 100) d.beatVol = +v.beatVol;
      if (v.disc === '1' || v.disc === '2') d.disc = v.disc;
      if (v.grid === false) d.grid = false;
    }
    return d;
  })();
  function saveCfg() { put(PKEY, CFG); }

  var GENRES = [
    { id: 'none', em: '🔇', nm: '끄기', sub: '조용히' },
    { id: 'boombap', em: '🥁', nm: '붐뱁', sub: '90 BPM 감성' },
    { id: 'trap', em: '🔥', nm: '트랩', sub: '808 · 하이햇' },
    { id: 'funk', em: '🎸', nm: '펑크', sub: '16분 잔손' },
    { id: 'lofi', em: '🎹', nm: '로파이', sub: '빈티지 노이즈' }
  ];
  function genreName(id) { for (var i = 0; i < GENRES.length; i++) if (GENRES[i].id === id) return GENRES[i]; return GENRES[0]; }

  var G = {
    open: false, mode: 'train', show: null, phase: 'idle', bar: 0,
    spb: 0.6, bars: 1, onsets: [], marks: [], trial: { failed: false, streak: 0 },
    acc: 0, res: null, attempt: 0, done: null, raf: 0, timer: 0,
    t0: 0, countStart: 0, listenStart: 0, tapStart: 0, endTime: 0,
    judge: null, judgeT: 0, extra: 0, live: null, autoT: null,
    dailyQ: null, dailyDone: null,
    gridBar: -1, gridPhase: '', gridLast: 0
  };

  /* v8.91 — LP 회전 눈금선
     · 이번 마디 음표 타이밍 자리에 방사형 눈금선(금색=강박 · 초록=보통)을 그린다.
     · LP가 한 마디에 한 바퀴 시계 방향으로 도는 만큼, 눈금선이 바늘 끝(톤암 스타일러스)
       아래를 딱 지나는 순간이 그 음표를 칠 타이밍이다.
     · 회전각은 소리 시계(AudioContext)로 계산해 비트와 어긋나지 않는다. */
  var NEEDLE_DEG = 3.5;      /* 톤암 바늘 끝이 놓인 방향 (디스크 중심에서 오른쪽, 살짝 아래) */
  var GATE_R = 25;           /* 바늘 끝 반지름 (viewBox 200 기준 = 디스크 반지름의 약 25%) */

  /* ======================================================================
     1. 소리 — WebAudio 한 시계에 묶는다
     ====================================================================== */
  var A = { ctx: null, master: null, beat: null, guide: null, tap: null, ui: null, noise: null, nodes: [], on: false };

  function ensureAudio() {
    if (!A.ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      A.ctx = new AC();
      A.master = A.ctx.createGain(); A.master.gain.value = 1; A.master.connect(A.ctx.destination);
      A.beat = A.ctx.createGain(); A.beat.gain.value = 0; A.beat.connect(A.master);
      A.guide = A.ctx.createGain(); A.guide.gain.value = 0.92; A.guide.connect(A.master);
      A.tap = A.ctx.createGain(); A.tap.gain.value = 0.9; A.tap.connect(A.master);
      A.ui = A.ctx.createGain(); A.ui.gain.value = 0.6; A.ui.connect(A.master);
      A.noise = makeNoise(0.3);
    }
    if (A.ctx.state === 'suspended') { try { A.ctx.resume(); } catch (e) { /* noop */ } }
    return A.ctx;
  }
  function makeNoise(sec) {
    var len = Math.max(64, Math.floor(A.ctx.sampleRate * (sec || 0.2)));
    var b = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
    var d = b.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.0);
    return b;
  }
  function noiseSrc(t, dur) {
    var s = A.ctx.createBufferSource();
    s.buffer = A.noise;
    s.loop = true;
    try { s.start(t); s.stop(t + dur); } catch (e) { /* noop */ }
    A.nodes.push(s); if (A.nodes.length > 220) A.nodes.splice(0, 120);
    return s;
  }
  function osc(type, f0, t, dur, peak, dest, f1) {
    var o = A.ctx.createOscillator(), g = A.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur * 0.9);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, peak), t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || A.master);
    try { o.start(t); o.stop(t + dur + 0.03); } catch (e) { /* noop */ }
    A.nodes.push(o); if (A.nodes.length > 220) A.nodes.splice(0, 120);
    return o;
  }
  function noiseHit(t, dur, type, freq, q, peak, dest) {
    var s = noiseSrc(t, dur + 0.02);
    var f = A.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
    var g = A.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, peak), t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || A.master);
  }

  /* ---- 드럼 ---- */
  function kick(t, v, deep) {
    var o = A.ctx.createOscillator(), g = A.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(deep ? 138 : 118, t);
    o.frequency.exponentialRampToValueAtTime(deep ? 38 : 46, t + (deep ? 0.3 : 0.16));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.95 * (v || 1), t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (deep ? 0.42 : 0.24));
    o.connect(g); g.connect(A.beat);
    o.start(t); o.stop(t + 0.45);
    noiseHit(t, 0.012, 'highpass', 2600, 0.7, 0.1 * (v || 1), A.beat);
  }
  function snare(t, v) {
    noiseHit(t, 0.13, 'bandpass', 1900, 0.9, 0.42 * (v || 1), A.beat);
    osc('triangle', 190, t, 0.1, 0.22 * (v || 1), A.beat, 150);
  }
  function hat(t, v, open) {
    noiseHit(t, open ? 0.16 : 0.035, 'highpass', 8200, 0.8, 0.24 * (v || 1), A.beat);
  }
  function sub808(t, freq, dur, v) {
    var o = A.ctx.createOscillator(), g = A.ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.62 * (v || 1), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(A.beat);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function bass(t, freq, dur, v) {
    var o = A.ctx.createOscillator(), g = A.ctx.createGain(), f = A.ctx.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.value = freq;
    f.type = 'lowpass'; f.frequency.setValueAtTime(720, t); f.frequency.exponentialRampToValueAtTime(320, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.3 * (v || 1), t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(A.beat);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function chord(t, freqs, dur, v) {
    freqs.forEach(function (fr, i) {
      var o = A.ctx.createOscillator(), g = A.ctx.createGain();
      o.type = i === 0 ? 'triangle' : 'sine';
      o.frequency.value = fr;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.07 * (v || 1), t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(A.beat);
      o.start(t); o.stop(t + dur + 0.02);
    });
  }
  /* 펑크 기타 스트로크 */
  function stab(t, freqs, dur, v) {
    freqs.forEach(function (fr) {
      var o = A.ctx.createOscillator(), g = A.ctx.createGain(), f = A.ctx.createBiquadFilter();
      o.type = 'square'; o.frequency.value = fr;
      f.type = 'bandpass'; f.frequency.value = fr * 2.2; f.Q.value = 2.4;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09 * (v || 1), t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(f); f.connect(g); g.connect(A.beat);
      o.start(t); o.stop(t + dur + 0.02);
    });
  }

  var PROG = [
    { root: 55.00, notes: [220.00, 261.63, 329.63] },
    { root: 43.65, notes: [174.61, 220.00, 261.63] },
    { root: 65.41, notes: [261.63, 329.63, 392.00] },
    { root: 49.00, notes: [196.00, 246.94, 293.66] }
  ];

  /* ---- BGM 한 마디 (붐뱁 / 트랩 / 펑크 / 로파이) ---- */
  function beatBar(t, bar) {
    if (CFG.genre === 'none' || !A.ctx) return;
    var bs = G.spb;
    var at = function (b) { return t + b * bs; };
    var pr = PROG[bar % 4];
    if (CFG.genre === 'trap') {
      kick(at(0), 0.95, true); kick(at(0.75), 0.7, true); kick(at(2.5), 0.85, true);
      snare(at(2), 0.8);
      if (bar % 4 === 3) snare(at(3.5), 0.45);
      for (var b = 0; b < 4; b++) {
        for (var s = 0; s < 4; s++) {
          if (bar % 4 === 3 && b === 3) continue;
          hat(at(b + s / 4), s === 0 ? 0.9 : (s === 2 ? 0.55 : 0.26), false);
        }
      }
      sub808(at(0), pr.root, 1.7 * bs, 0.95);
      sub808(at(2.5), pr.root * 1.5, 1.1 * bs, 0.72);
      return;
    }
    if (CFG.genre === 'lofi') {
      kick(at(0), 0.85); kick(at(2.5), 0.62);
      snare(at(1), 0.44); snare(at(3), 0.46);
      for (var i = 0; i < 4; i++) { hat(at(i), 0.5); hat(at(i + 0.5), 0.3); }
      bass(at(0), pr.root * 2, 2 * bs, 0.6);
      bass(at(2.5), pr.root * 2, 1.2 * bs, 0.42);
      chord(at(0), pr.notes, 3.4 * bs, 0.9);
      return;
    }
    if (CFG.genre === 'funk') {
      /* 16분 잔손 + 엇박 킥 + 짧은 기타 스트로크 */
      kick(at(0), 0.9); kick(at(0.75), 0.66); kick(at(1.75), 0.6); kick(at(2.25), 0.7); kick(at(3.25), 0.56);
      snare(at(1), 0.78); snare(at(3), 0.8);
      snare(at(2.75), 0.16); snare(at(1.5), 0.12);
      for (var bf = 0; bf < 4; bf++) {
        for (var sf = 0; sf < 4; sf++) hat(at(bf + sf / 4), sf === 0 ? 0.72 : (sf === 2 ? 0.5 : 0.26), false);
      }
      bass(at(0), pr.root * 2, 0.42 * bs, 0.66);
      bass(at(0.75), pr.root * 2, 0.3 * bs, 0.5);
      bass(at(1.5), pr.root * 2.25, 0.3 * bs, 0.46);
      bass(at(2.25), pr.root * 2, 0.36 * bs, 0.54);
      stab(at(0.5), pr.notes, 0.13, 0.85);
      stab(at(1.75), pr.notes, 0.12, 0.7);
      stab(at(2.75), pr.notes, 0.13, 0.75);
      stab(at(3.5), pr.notes, 0.11, 0.6);
      return;
    }
    /* 붐뱁 (기본) */
    kick(at(0), 0.95); kick(at(1.75), 0.74); kick(at(2.5), 0.8);
    snare(at(1), 0.8); snare(at(3), 0.84);
    if (bar % 2 === 1) snare(at(2.75), 0.18);
    for (var b2 = 0; b2 < 4; b2++) { hat(at(b2), 0.8); hat(at(b2 + 0.5 + 0.05), 0.42); }
    if (bar % 2 === 1) hat(at(3.5), 0.36, true);
    bass(at(0), pr.root * 2, 1.6 * bs, 0.8);
    bass(at(2.5), pr.root * 2, 1.1 * bs, 0.55);
    chord(at(0), pr.notes, 3.5 * bs, bar % 2 === 0 ? 0.9 : 0.55);
  }

  /* ---- 듣기 가이드 (음표 자리마다 또렷한 '톡') ---- */
  function guide(t, acc) {
    osc('sine', acc ? 1240 : 940, t, acc ? 0.1 : 0.075, acc ? 0.62 : 0.44, A.guide, acc ? 620 : 760);
    osc('triangle', acc ? 3100 : 2350, t, acc ? 0.05 : 0.04, 0.12, A.guide);
    noiseHit(t, acc ? 0.032 : 0.022, 'bandpass', 2700, 1.3, 0.1, A.guide);
  }

  /* ---- v8.91 — 안드로이드 AudioContext 잠금 풀기 (첫 터치 즉시 resume) ---- */
  function unlockAudio() {
    var c = ensureAudio();
    if (!c) return false;
    try {
      if (c.state === 'suspended') {
        var p = c.resume();
        if (p && p.catch) p.catch(function () { /* noop */ });
      }
    } catch (e) { /* noop */ }
    /* 무음 1샘플 재생 — 잠금을 실제로 여는 신호 */
    try {
      var b = c.createBuffer(1, 1, c.sampleRate);
      var s = c.createBufferSource();
      s.buffer = b; s.connect(c.destination); s.start(0);
    } catch (e) { /* noop */ }
    return c.state === 'running';
  }

  /* ---- (v8.91 부터 호출하지 않음 — 터치 뿅뿅 소리 삭제. 되살릴 때는 judgeTap 에서 부른다) ---- */
  function scratch(v) {
    if (!A.ctx) return;
    var t = A.ctx.currentTime + 0.001, k = v || 1;
    var s = noiseSrc(t, 0.075);
    var bp = A.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.25;
    bp.frequency.setValueAtTime(1250, t);
    bp.frequency.exponentialRampToValueAtTime(5400, t + 0.016);
    bp.frequency.exponentialRampToValueAtTime(820, t + 0.062);
    var g = A.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.55 * k, t + 0.0035);
    g.gain.exponentialRampToValueAtTime(0.00015, t + 0.066);
    s.connect(bp); bp.connect(g); g.connect(A.tap);
    /* 바늘 콕 + 짧은 몸통 */
    osc('triangle', 2400, t, 0.012, 0.14 * k, A.tap, 1800);
    osc('sine', 168, t, 0.05, 0.2 * k, A.tap, 96);
  }

  /* ---- 준비 카운트 음성 cnt_1~4.mp3 (v8.88 그대로) ---- */
  var CNT = {};
  function cntAudio(n) {
    if (!CNT[n]) {
      try {
        var a = new Audio('audio/cnt_' + n + '.mp3');
        a.preload = 'auto';
        a.volume = 0.95;
        CNT[n] = a;
      } catch (e) { return null; }
    }
    return CNT[n];
  }
  function playCnt(n) {
    var a = cntAudio(n);
    if (!a) return;
    try {
      a.pause(); a.currentTime = 0;
      var p = a.play(); if (p && p.catch) p.catch(function () { /* noop */ });
    } catch (e) { /* noop */ }
  }
  function warmCnt() { for (var i = 1; i <= 4; i++) { var a = cntAudio(i); try { if (a) a.load(); } catch (e) { /* noop */ } } }

  /* ---- v8.92 — 시작 인트로 「Drop the beat!」
     민정 님이 직접 골라 녹음한 1번 베이비 스크래치(audio/rap_drop_beat.mp3)를
     준비 카운트(1·2·3·Come on!) 대신 먼저 틀고 바로 👂 듣기로 넘긴다. */
  var DROP = { buf: null, dur: 0, el: null, req: 0, at: -9 };
  function dropWarm() {
    if (!DROP.req) {
      DROP.req = 1;
      try {
        DROP.el = new Audio('audio/rap_drop_beat.mp3');
        DROP.el.preload = 'auto';
        DROP.el.load();
        DROP.el.addEventListener('loadedmetadata', function () {
          var d = DROP.el && DROP.el.duration;
          if (d && isFinite(d) && d > 0.3) DROP.dur = d;
        });
      } catch (e) { /* noop */ }
      /* AudioContext 로 한 번 풀어 두면 시작 시각에 정확히 맞춰 튼다 */
      try {
        var c = A.ctx || ensureAudio();
        if (c && c.decodeAudioData && window.fetch) {
          fetch('audio/rap_drop_beat.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (b) {
            return c.decodeAudioData(b);
          }).then(function (buf) {
            if (buf && buf.duration) { DROP.buf = buf; DROP.dur = buf.duration; }
          }).catch(function () { /* noop */ });
        }
      } catch (e) { /* noop */ }
    }
  }
  function dropDur() { return DROP.dur > 0.3 ? DROP.dur : 1.997; }
  function playDrop(at) {
    var now = A.ctx ? A.ctx.currentTime : 0;
    if (now - DROP.at < 0.6) return;      /* 같은 인트로가 두 번 겹치지 않게 */
    DROP.at = now;
    if (A.ctx && A.master && DROP.buf) {
      try {
        var t = Math.max(A.ctx.currentTime + 0.01, at || 0);
        var s = A.ctx.createBufferSource(); s.buffer = DROP.buf;
        var g = A.ctx.createGain(); g.gain.value = 1;
        s.connect(g); g.connect(A.master);
        s.start(t);
        return;
      } catch (e) { /* 아래 <audio> 로 */ }
    }
    try {
      if (!DROP.el) { DROP.el = new Audio('audio/rap_drop_beat.mp3'); DROP.el.preload = 'auto'; }
      DROP.el.pause(); DROP.el.currentTime = 0; DROP.el.volume = 1;
      var p = DROP.el.play(); if (p && p.catch) p.catch(function () { /* noop */ });
    } catch (e) { /* noop */ }
  }

  /* ---- 판정 소리 ---- */
  function verdictSound(pass) {
    if (!A.ctx) return;
    var t = A.ctx.currentTime + 0.01;
    if (pass) {
      sub808(t, 82.4, 0.32, 0.8);
      snare(t + 0.02, 0.4);
      osc('triangle', 660, t + 0.05, 0.2, 0.1, A.ui);
      osc('triangle', 990, t + 0.14, 0.26, 0.09, A.ui);
    } else {
      osc('sine', 190, t, 0.34, 0.34, A.tap, 52);
      noiseHit(t + 0.02, 0.14, 'lowpass', 640, 0.8, 0.1, A.tap);
    }
  }
  function stopAll() {
    try { A.nodes.forEach(function (n) { try { if (n.stop) n.stop(0); } catch (e) { /* noop */ } }); } catch (e) { /* noop */ }
    A.nodes = [];
    if (A.ctx && A.beat) { try { A.beat.gain.value = 0; } catch (e) { /* noop */ } }
  }

  /* ======================================================================
     2. 악보 — 신문지 카드 위 그래피티 음표·쉼표
     ====================================================================== */
  var V = { W: 360, H: 152, gap: 14, top: 46, cy: 74, laneY: 126, xL: 28, xR: 338, stem: 34 };

  /* SMuFL(Bravura) 쉼표 글리프 — 방향이 뒤집히지 않는 정본 좌표 */
  var REST = {
    4: { w: 271, d: 'M78 -38C94 -58 108 -77 121 -98C123 -102 127 -110 127 -112C127 -113 127 -115 126 -116C124 -120 120 -121 115 -121C111 -121 103 -119 99 -118C94 -118 88 -115 83 -115C40 -115 1 -158 1 -211C1 -261 44 -310 117 -366C125 -372 135 -375 143 -375C150 -375 157 -373 158 -369C159 -366 160 -364 160 -362C160 -353 152 -345 144 -338C131 -338 120 -311 118 -302C115 -294 114 -285 114 -276C114 -245 129 -210 161 -204C166 -203 171 -203 177 -203C206 -203 239 -214 255 -220C256 -220 257 -221 258 -221C261 -222 263 -222 265 -222C268 -222 270 -221 270 -218C270 -206 244 -173 233 -161C195 -115 164 -78 164 -22C164 -18 165 -13 165 -9C169 49 205 97 231 138C234 143 235 148 235 153C235 163 231 172 231 172C231 172 83 348 66 365C61 370 54 373 48 373C38 373 28 366 28 352C28 347 29 342 32 336C36 325 93 274 93 202C93 165 78 122 33 75C23 65 19 54 19 46C19 32 29 22 29 22Z' },
    2: { w: 248, d: 'M134 107C134 144 104 174 67 174C30 174 0 144 0 107C0 86 12 68 27 56C36 50 45 45 55 43C63 41 72 39 81 39C95 39 109 42 120 46C134 50 143 54 156 61C158 62 160 62 161 62C165 62 166 58 166 53C166 50 166 46 165 42C162 27 90 -172 72 -238C72 -250 95 -251 101 -251C112 -251 126 -249 136 -241C139 -239 237 112 237 112C241 130 246 146 247 151C247 161 237 166 235 167C233 167 230 167 224 163C217 157 167 97 134 97Z' },
    1: { w: 320, d: 'M208 111C208 149 178 179 140 179C103 179 72 149 72 111C72 91 84 72 100 60C108 54 118 49 128 46C135 44 143 43 152 43C166 43 182 46 194 50C208 54 217 58 230 65C233 66 235 67 237 67C240 67 242 65 242 60C242 57 241 52 239 45C237 37 193 -101 184 -120C176 -139 149 -151 135 -151C136 -147 136 -144 136 -141C136 -103 105 -73 68 -73C30 -73 0 -103 0 -141C0 -161 12 -180 28 -192C36 -198 45 -203 55 -206C63 -208 71 -209 80 -209C94 -209 110 -206 122 -202C136 -198 142 -195 155 -188C157 -188 159 -190 159 -193C159 -194 158 -195 158 -196L63 -479C63 -480 62 -481 62 -482C62 -490 71 -500 93 -500C122 -500 127 -488 131 -477L247 -96C273 -11 292 56 292 56C292 56 317 144 319 157C319 159 320 160 320 161C320 167 312 171 310 172C305 172 302 170 299 168C292 162 242 102 208 101Z' }
  };

  /* 그래피티 팔레트 — 1안 LP(청록·마젠타·골드·퍼플)와 같은 스프레이 색 */
  var PAINT = [
    { n: 'teal',    stops: ['#8bfff0', '#1fd9c4', '#ff4fa3', '#ffd24a'] },
    { n: 'magenta', stops: ['#ffc2e2', '#ff4fa3', '#a855f7', '#22d3ee'] },
    { n: 'gold',    stops: ['#fff6bf', '#ffd24a', '#f472b6', '#8b5cf6'] },
    { n: 'purple',  stops: ['#e9d5ff', '#b07cf7', '#22d3ee', '#ffd24a'] }
  ];
  var DEFS = null, UID = 0, GPFX = 'g0_';
  function rnd(seed) {
    var x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }
  function svgDefs(svg) {
    var defs = E('defs');
    GPFX = 'g' + (++UID) + '_';
    PAINT.forEach(function (p, i) {
      var lg = E('linearGradient', { id: GPFX + 'p' + i, x1: '6%', y1: '4%', x2: '94%', y2: '96%' });
      lg.appendChild(E('stop', { offset: '0%', 'stop-color': p.stops[0] }));
      lg.appendChild(E('stop', { offset: '34%', 'stop-color': p.stops[1] }));
      lg.appendChild(E('stop', { offset: '68%', 'stop-color': p.stops[2] }));
      lg.appendChild(E('stop', { offset: '100%', 'stop-color': p.stops[3] }));
      defs.appendChild(lg);
      /* 스프레이 질감 — 살짝 비스듬히 겹치는 반투명 얼룩 */
      var rg = E('radialGradient', { id: GPFX + 's' + i, cx: '32%', cy: '26%', r: '72%' });
      rg.appendChild(E('stop', { offset: '0%', 'stop-color': '#ffffff', 'stop-opacity': '.55' }));
      rg.appendChild(E('stop', { offset: '46%', 'stop-color': '#ffffff', 'stop-opacity': '.10' }));
      rg.appendChild(E('stop', { offset: '100%', 'stop-color': '#000000', 'stop-opacity': '.18' }));
      defs.appendChild(rg);
    });
    /* 스프레이 러프 — 끝을 흩날리게 (feTurbulence + feDisplacementMap) */
    var sp = E('filter', { id: GPFX + 'spray', x: '-22%', y: '-22%', width: '144%', height: '144%',
      'color-interpolation-filters': 'sRGB' });
    sp.appendChild(E('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.9 1.15', numOctaves: '2',
      seed: '7', result: 'noise' }));
    sp.appendChild(E('feDisplacementMap', { in: 'SourceGraphic', in2: 'noise', scale: '1.55',
      xChannelSelector: 'R', yChannelSelector: 'G', result: 'rough' }));
    sp.appendChild(E('feGaussianBlur', { in: 'rough', stdDeviation: '0.16', result: 'soft' }));
    sp.appendChild(E('feMerge')).appendChild(E('feMergeNode', { in: 'soft' }));
    defs.appendChild(sp);
    /* 더 거친 판 — 쉼표·깃발처럼 테두리가 넓은 것 */
    var sp2 = E('filter', { id: GPFX + 'spray2', x: '-24%', y: '-24%', width: '148%', height: '148%',
      'color-interpolation-filters': 'sRGB' });
    sp2.appendChild(E('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.7 0.9', numOctaves: '2',
      seed: '19', result: 'noise2' }));
    sp2.appendChild(E('feDisplacementMap', { in: 'SourceGraphic', in2: 'noise2', scale: '1.5',
      xChannelSelector: 'R', yChannelSelector: 'G', result: 'rough2' }));
    sp2.appendChild(E('feGaussianBlur', { in: 'rough2', stdDeviation: '0.2' }));
    defs.appendChild(sp2);
    svg.appendChild(defs);
    DEFS = defs;
    return defs;
  }
  function sprayF() { return 'url(#' + GPFX + 'spray)'; }
  function sprayF2() { return 'url(#' + GPFX + 'spray2)'; }
  function gradOf(i) { return 'url(#' + GPFX + 'p' + (i % PAINT.length) + ')'; }
  function shadeOf(i) { return 'url(#' + GPFX + 's' + (i % PAINT.length) + ')'; }
  function colorOf(i) { return PAINT[i % PAINT.length].stops[1]; }

  function xAt(beat) { return V.xL + (beat / 4) * (V.xR - V.xL); }

  /* 음표·쉼표 안쪽 질감 — 클리핑한 채로 스프레이 입자·붓질·흰 하이라이트 */
  function texture(parent, ci, seed, bx, by, bw, bh) {
    var g = E('g', { opacity: '.95' });
    var st = PAINT[ci % PAINT.length].stops;
    /* 흰 스프레이 하이라이트 */
    g.appendChild(E('ellipse', {
      cx: bx + bw * 0.30, cy: by + bh * 0.28, rx: bw * 0.20, ry: bh * 0.12,
      fill: '#ffffff', opacity: '.30', transform: 'rotate(-18 ' + (bx + bw * 0.30) + ' ' + (by + bh * 0.28) + ')'
    }));
    /* 붓질 두 줄 */
    g.appendChild(E('path', {
      d: 'M' + (bx + bw * 0.10) + ' ' + (by + bh * 0.74) + ' L' + (bx + bw * 0.92) + ' ' + (by + bh * 0.42),
      stroke: '#ffffff', 'stroke-width': Math.max(0.6, bh * 0.05), 'stroke-linecap': 'round', opacity: '.34'
    }));
    g.appendChild(E('path', {
      d: 'M' + (bx + bw * 0.16) + ' ' + (by + bh * 0.30) + ' L' + (bx + bw * 0.86) + ' ' + (by + bh * 0.66),
      stroke: st[3], 'stroke-width': Math.max(0.6, bh * 0.05), 'stroke-linecap': 'round', opacity: '.42'
    }));
    /* 스프레이 입자 */
    for (var i = 0; i < 5; i++) {
      var rr = rnd(seed + i * 3.1), r2 = rnd(seed + i * 7.7);
      g.appendChild(E('circle', {
        cx: bx + bw * (0.12 + rr * 0.76), cy: by + bh * (0.14 + r2 * 0.72),
        r: Math.max(0.42, bh * (0.045 + r2 * 0.075)),
        fill: i % 3 === 0 ? '#ffffff' : (i % 3 === 1 ? st[0] : st[3]),
        opacity: (0.28 + rr * 0.4).toFixed(2)
      }));
    }
    parent.appendChild(g);
  }

  /* 스프레이 미스트 — 도형 둘레에 흩날리는 아주 작은 물방울 점들 */
  function mist(parent, x, cy, seed, ci, spread, n, ry) {
    var st = PAINT[ci % PAINT.length].stops;
    var k = ry == null ? 0.72 : ry;
    for (var i = 0; i < n; i++) {
      var a = rnd(seed + i * 3.37) * Math.PI * 2;
      var d = spread * (0.34 + rnd(seed + i * 5.71) * 0.95);
      parent.appendChild(E('circle', {
        cx: (x + Math.cos(a) * d).toFixed(2),
        cy: (cy + Math.sin(a) * d * k).toFixed(2),
        r: (0.26 + rnd(seed + i * 9.13) * 0.68).toFixed(2),
        fill: i % 4 === 3 ? '#ffffff' : st[i % 4],
        opacity: (0.16 + rnd(seed + i * 2.91) * 0.34).toFixed(2)
      }));
    }
  }
  /* 손으로 뿌린 듯한 머리 모양 — 타원을 14점으로 흔들어 닫은 패스 (+Catmull-Rom) */
  function blobPath(x, cy, rx, ry, seed) {
    var N = 14, pts = [], i, a, r;
    for (i = 0; i < N; i++) {
      a = (i / N) * Math.PI * 2;
      r = 1 + (rnd(seed + i * 1.731) - 0.5) * 0.15;
      pts.push([x + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]);
    }
    function f(v) { return (Math.round(v * 100) / 100).toFixed(2); }
    var d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
    for (i = 0; i < N; i++) {
      var p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
      d += ' C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) +
           ' ' + f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) +
           ' ' + f(p2[0]) + ' ' + f(p2[1]);
    }
    return d + ' Z';
  }

  /* 음표 머리 — 스프레이로 뿌린 붓터치 (끝이 러프) + 다색 채움 + 내부 질감 + 주변 미스트 */
  function head(layer, x, cy, ci, seed, rx, ry, rot) {
    rx = rx || 9.5; ry = ry || 7.0;
    var d = blobPath(0, 0, rx, ry, seed);
    var tf = 'rotate(' + (rot == null ? -18 : rot) + ')';
    var id = 'hc' + (++UID);
    if (DEFS) {
      var cp = E('clipPath', { id: id });
      cp.appendChild(E('path', { d: d, transform: 'translate(' + x + ' ' + cy + ')' }));
      DEFS.appendChild(cp);
    }
    /* 주변 페인트 방울 + 미스트 */
    var splat = E('g');
    for (var i = 0; i < 4; i++) {
      var a = rnd(seed + i * 2.3) * Math.PI * 2, dd = 11 + rnd(seed + i * 5.1) * 8;
      splat.appendChild(E('circle', {
        cx: x + Math.cos(a) * dd, cy: cy + Math.sin(a) * dd * 0.8,
        r: (0.7 + rnd(seed + i * 9.3) * 1.3).toFixed(2),
        fill: PAINT[ci % PAINT.length].stops[(i % 4)],
        opacity: '.5'
      }));
    }
    mist(splat, x, cy, seed + 11, ci, Math.max(rx, ry) * 2.35, 9);
    layer.appendChild(splat);
    /* 러프한 테두리 — 스프레이 필터를 건 붓터치 패스 */
    var h = E('path', {
      d: d, fill: gradOf(ci), stroke: '#0c0810', 'stroke-width': 3.1,
      'stroke-linejoin': 'round', 'paint-order': 'stroke',
      transform: 'translate(' + x + ' ' + cy + ') ' + tf, filter: sprayF()
    });
    layer.appendChild(h);
    var tex = E('g', { 'clip-path': 'url(#' + id + ')', transform: tf });
    h.parentNode.insertBefore(tex, h.nextSibling);
    texture(tex, ci, seed, x - rx, cy - ry, rx * 2, ry * 2);
    /* 안쪽 얇은 먹선 — 인쇄된 스티커 느낌 */
    layer.appendChild(E('path', {
      d: d, fill: 'none',
      stroke: '#0c0810', 'stroke-width': 0.7, opacity: '.20',
      transform: 'translate(' + x + ' ' + cy + ') scale(.80 .74) ' + tf
    }));
    return h;
  }
  function stem(x, cy, h, layer) {
    var top = cy - (h || V.stem);
    var jx = (rnd(x * 0.37 + 3.1) - 0.5) * 1.5;      /* 살짝 손으로 그은 듯 */
    var mid = (cy + top) / 2;
    layer.appendChild(E('path', {
      d: 'M' + x.toFixed(2) + ' ' + (cy - 2).toFixed(2) + ' Q' + (x + jx * 0.6).toFixed(2) + ' ' + mid.toFixed(2) +
         ' ' + (x + jx).toFixed(2) + ' ' + top.toFixed(2),
      stroke: '#0c0810', 'stroke-width': 4.7, 'stroke-linecap': 'round', fill: 'none',
      filter: sprayF()
    }));
    layer.appendChild(E('path', {
      d: 'M' + (x - 0.9).toFixed(2) + ' ' + (cy - 4).toFixed(2) + ' L' + (x - 0.9 + jx).toFixed(2) + ' ' + (top + 3).toFixed(2),
      stroke: '#ffffff', 'stroke-width': 1.1, 'stroke-linecap': 'round', fill: 'none', opacity: '.28'
    }));
    /* 기둥 끝에 맺힌 물방울 */
    for (var i = 0; i < 3; i++) {
      layer.appendChild(E('circle', {
        cx: (x + jx + (rnd(x + i * 1.7) - 0.5) * 3.4).toFixed(2),
        cy: (top - 1.2 - i * 1.7).toFixed(2),
        r: (0.4 + rnd(x * 2 + i) * 0.5).toFixed(2),
        fill: '#0c0810', opacity: '.45'
      }));
    }
  }
  /* 기둥 꼬리(플래그) — 항상 오른쪽으로 내려오는 정방향 */
  function flag(layer, x, top, count, ci, seed) {
    for (var i = 0; i < count; i++) {
      var y = top + i * 9.5;
      var wob = (rnd(seed + i * 4.1) - 0.5) * 1.8;
      var d = 'M' + x + ' ' + y +
        ' c' + (9.4 + wob) + ' 4.5 ' + (13 + wob) + ' 13 ' + (7 + wob) + ' 24' +
        ' c2.5 -11 -3 -16.5 -7.5 -18.5 z';
      layer.appendChild(E('path', {
        d: d, fill: gradOf(ci), stroke: '#0c0810', 'stroke-width': 2.6,
        'stroke-linejoin': 'round', 'paint-order': 'stroke', filter: sprayF2(), 'data-fl': '1'
      }));
      layer.appendChild(E('path', {
        d: 'M' + (x + 1.4) + ' ' + (y + 2.4) + ' c6 3.4 8 8.4 5 15',
        fill: 'none', stroke: '#ffffff', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: '.42'
      }));
      /* 깃발 끝에서 한 방울 */
      layer.appendChild(E('circle', {
        cx: (x + 8.6 + wob).toFixed(2), cy: (y + 26.5).toFixed(2),
        r: (0.55 + rnd(seed + i * 6.3) * 0.5).toFixed(2), fill: gradOf(ci), opacity: '.75'
      }));
    }
    mist(layer, x + 6, top + 12, seed + 5, ci, 7, Math.max(2, count * 3));
  }

  /* 쉼표 글리프 — 정방향 고정 + 스프레이 채움 */
  function restGlyph(layer, x, value, ci, seed) {
    var gl = REST[value === 4 ? 4 : (value === 1 ? 1 : 2)];
    var k = V.gap / 250;
    var id = 'rc' + (++UID);
    if (DEFS) {
      var cp = E('clipPath', { id: id });
      cp.appendChild(E('path', { d: gl.d }));
      DEFS.appendChild(cp);
    }
    var g = E('g');
    var inner = E('g', {
      transform: 'translate(' + (x - gl.w * k / 2).toFixed(2) + ' ' + V.cy.toFixed(2) + ') scale(' + k.toFixed(5) + ' ' + (-k).toFixed(5) + ')' + ' scale(1,1)'
    });
    inner.appendChild(E('path', {
      d: gl.d, fill: gradOf(ci), stroke: '#0c0810', 'stroke-width': 62,
      'stroke-linejoin': 'round', 'paint-order': 'stroke'
    }));
    /* 스프레이 러프 — 쉼표 테두리도 손으로 뿌린 결 */
    inner.setAttribute('filter', sprayF2());
    g.appendChild(inner);
    /* 내부 질감 (경로 좌표계 안에서) */
    var tex = E('g', { 'clip-path': 'url(#' + id + ')' });
    var st = PAINT[ci % PAINT.length].stops;
    tex.appendChild(E('ellipse', { cx: gl.w * 0.42, cy: -60, rx: gl.w * 0.22, ry: 46, fill: '#ffffff', opacity: '.5', transform: 'rotate(-14 ' + gl.w * 0.42 + ' -60)' }));
    tex.appendChild(E('path', { d: 'M' + gl.w * 0.2 + ' -20 L' + gl.w * 0.8 + ' -150', stroke: '#ffffff', 'stroke-width': 16, 'stroke-linecap': 'round', opacity: '.4' }));
    for (var i = 0; i < 6; i++) {
      tex.appendChild(E('circle', {
        cx: gl.w * (0.2 + rnd(seed + i * 4.1) * 0.6),
        cy: -30 - rnd(seed + i * 6.3) * 260,
        r: 10 + rnd(seed + i * 8.7) * 16,
        fill: i % 2 ? st[0] : st[3], opacity: '.55'
      }));
    }
    tex.setAttribute('transform', inner.getAttribute('transform'));
    g.appendChild(tex);
    /* 주변 페인트 방울 */
    for (var j = 0; j < 3; j++) {
      var a = rnd(seed + j * 3.7) * Math.PI * 2;
      g.appendChild(E('circle', {
        cx: x + Math.cos(a) * (12 + j * 3), cy: V.cy + Math.sin(a) * (9 + j * 2),
        r: (0.7 + rnd(seed + j * 5.9) * 1.1).toFixed(2), fill: st[j % 4], opacity: '.45'
      }));
    }
    mist(g, x, V.cy, seed + 31, ci, 13, 4);
    layer.appendChild(g);
    return g;
  }

  function renderScore(svg, slots, barIdx, opts) {
    opts = opts || {};
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 ' + V.W + ' ' + V.H);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svgDefs(svg);
    var layer = E('g');
    svg.appendChild(layer);

    /* 오선 */
    for (var i = 0; i < 5; i++) {
      var y = V.top + i * V.gap;
      layer.appendChild(E('line', { x1: 14, y1: y, x2: 346, y2: y, class: 'g90-stf' }));
    }
    layer.appendChild(E('line', { x1: 14, y1: V.top, x2: 14, y2: V.top + 4 * V.gap, class: 'g90-stf-end' }));
    layer.appendChild(E('line', { x1: 346, y1: V.top, x2: 346, y2: V.top + 4 * V.gap, class: 'g90-stf-end' }));

    /* 박 눈금 */
    for (var b = 1; b < 4; b++) {
      var xb = xAt(b);
      layer.appendChild(E('line', { x1: xb, y1: V.top + 1, x2: xb, y2: V.top + 4 * V.gap - 1, class: 'g90-beatline' }));
    }

    /* 음표 · 쉼표 */
    var items = ((slots[barIdx] && slots[barIdx].pat && slots[barIdx].pat.byBar[slots[barIdx].idx]) || []).slice();
    items.sort(function (a, c) { return a.pInBar - c.pInBar; });
    G.view = { svg: svg, barIdx: barIdx, notes: [], heads: [], xAt: xAt, laneY: V.laneY };
    var colorOf = function (idx) { return (idx % PAINT.length); };

    /* 음표 값 계산 */
    var vals = [];
    items.forEach(function (it, k) {
      var dur = it.dur || 1;
      var v = durToValue(dur);
      vals.push(v);
    });

    var beamGroups = [];
    var cur = [];
    var lastEndBeat = 0;
    items.forEach(function (it, k) {
      var x = xAt(it.pInBar);
      var v = vals[k];
      var ci = colorOf(k);
      var g = E('g', { class: 'g90-nt', 'data-i': k });
      /* 하이라이트 링 (듣기에서 통통 튈 때) */
      g.appendChild(E('circle', { cx: x, cy: V.cy, r: 12.5, class: 'hl', fill: gradOf(ci), opacity: '0' }));
      var isSixteenth = v <= 0.25;
      var isEighth = v > 0.25 && v <= 0.5;
      head(g, x, V.cy, ci, k + 1, isSixteenth ? 8.8 : 9.5, isSixteenth ? 6.4 : 7.0);
      var sx = x + 6.8;
      stem(sx, V.cy, V.stem, g);
      if (isSixteenth) flag(g, sx, V.cy - V.stem, 2, ci, k);
      else if (isEighth) flag(g, sx, V.cy - V.stem, 1, ci, k);
      /* 점음표 */
      if (v === 0.75 || v === 1.5 || v === 3) {
        g.appendChild(E('circle', { cx: x + 15.5, cy: V.cy - 3, r: 2.6, fill: gradOf(ci + 1), stroke: '#0c0810', 'stroke-width': 1.8 }));
      }
      layer.appendChild(g);
      G.view.notes.push({ i: k, el: g, x: x, p: it.pInBar, beat: it.pInBar });
      lastEndBeat = it.pInBar + (v || 0.25);
      /* 가운데 빔 묶음 (같은 박 안의 8·16분) */
      if (v <= 0.5) {
        if (cur.length) {
          var prev = items[cur[cur.length - 1]];
          if (prev.pInBar + prev.dur >= it.pInBar - 1e-6 &&
              Math.floor(prev.pInBar) === Math.floor(it.pInBar)) {
            cur.push(k);
          } else { beamGroups.push(cur); cur = [k]; }
        } else cur = [k];
      } else {
        if (cur.length) { beamGroups.push(cur); cur = []; }
      }
    });
    if (cur.length) beamGroups.push(cur);

    /* 빔 */
    beamGroups.forEach(function (grp) {
      if (grp.length < 2) return;
      var firstIt = items[grp[0]], lastIt = items[grp[grp.length - 1]];
      var x1 = xAt(firstIt.pInBar) + 6.6, x2 = xAt(lastIt.pInBar) + 6.6;
      var topY = V.cy - V.stem;
      var ci = colorOf(grp[0]);
      layer.appendChild(E('path', {
        d: 'M' + x1 + ' ' + topY + ' H' + x2 + ' V' + (topY + 4.4) + ' H' + x1 + ' Z',
        fill: gradOf(ci), stroke: '#0c0810', 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'paint-order': 'stroke'
      }));
      var has16 = grp.some(function (k) { return vals[k] <= 0.25; });
      if (has16) {
        layer.appendChild(E('path', {
          d: 'M' + x1 + ' ' + (topY + 9.4) + ' H' + x2 + ' V' + (topY + 13.8) + ' H' + x1 + ' Z',
          fill: gradOf(ci + 1), stroke: '#0c0810', 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'paint-order': 'stroke'
        }));
      }
      /* 빔에 묶인 음표는 기둥만 남기고 꼬리 제거 */
      grp.forEach(function (k) {
        var g2 = G.view.notes[k] && G.view.notes[k].el;
        if (!g2) return;
        Array.prototype.forEach.call(g2.querySelectorAll('path[data-fl]'), function (p) { p.remove(); });
      });
    });

    /* 빈자리 쉼표 (음표 사이 · 마지막 뒤) */
    var cursorBeat = 0;
    items.forEach(function (it, k) {
      var v = vals[k];
      var start = it.pInBar, end = Math.min(4, it.pInBar + v);
      if (start - cursorBeat >= 0.5) restsFill(layer, cursorBeat, start, colorOf(k));
      cursorBeat = Math.max(cursorBeat, end);
    });
    if (4 - cursorBeat >= 0.5) restsFill(layer, cursorBeat, 4, colorOf(0));

    /* 마커 레인 */
    var laneG = E('g', { id: 'g90Lane' });
    laneG.appendChild(E('line', { x1: V.xL - 6, y1: V.laneY, x2: V.xR + 6, y2: V.laneY, class: 'g90-lane' }));
    for (var bb = 0; bb <= 4; bb++) {
      var xx = xAt(bb);
      laneG.appendChild(E('line', { x1: xx, y1: V.laneY - 5, x2: xx, y2: V.laneY + 5, class: 'g90-tick' }));
    }
    svg.appendChild(laneG);

    /* 진행 커서 */
    var curG = E('g', { id: 'g90Cursor', opacity: '0' });
    curG.appendChild(E('line', {
      x1: 0, y1: V.top - 8, x2: 0, y2: V.top + 4 * V.gap + 10, class: 'g90-cursor'
    }));
    curG.appendChild(E('circle', { cx: 0, cy: V.top - 8, r: 3.4, class: 'g90-cursor-dot' }));
    svg.appendChild(curG);
    G.view.cursor = curG;

    /* 이 마디의 마커 다시 그리기 */
    if (!opts.noMarks) drawMarks(barIdx);
    return G.view;
  }

  function durToValue(dur) {
    if (dur >= 2.1) return 3;          /* 온음표 자리 → 점2분처럼 길게 */
    if (dur >= 1.4) return 1.5;
    if (dur >= 0.9) return 1;
    if (dur >= 0.65) return 0.75;
    if (dur >= 0.4) return 0.5;
    return 0.25;
  }

  /* from~to 박 사이 빈자리를 쉼표로 채운다 */
  function restsFill(layer, from, to, ci) {
    var left = Math.round((to - from) * 100) / 100;
    var at = from;
    var guard = 0;
    while (left >= 0.49 && guard++ < 8) {
      var v = left >= 0.95 ? 1 : (left >= 0.45 ? 0.5 : 0.25);
      var cx = xAt(at + v / 2);
      restGlyph(layer, cx, v === 1 ? 4 : (v === 0.5 ? 2 : 1), ci, Math.round(at * 10) + 1);
      at += v; left = Math.round((left - v) * 100) / 100;
    }
  }

  /* ======================================================================
     3. 마커 · 커서 · 통통
     ====================================================================== */
  function drawMarks(barIdx) {
    if (!G.view || !G.view.svg) return;
    var old = G.view.marksEl;
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var g = E('g', { class: 'g90-mk-layer' });
    var list = G.marks[barIdx] || [];
    list.forEach(function (m) {
      var x = xAt(clamp(m.p, 0, 4));
      var col = { perfect: '#16a34a', good: '#0891b2', fast: '#ea580c', slow: '#4f46e5', miss: '#9ca3af' }[m.g] || '#7c3aed';
      if (m.g === 'perfect') {
        g.appendChild(E('circle', { cx: x, cy: V.laneY, r: 9.2, fill: 'none', stroke: '#f59e0b', 'stroke-width': 2.2, opacity: '.95' }));
      }
      g.appendChild(E('circle', { cx: x, cy: V.laneY, r: 5.8, fill: col, stroke: '#fffdf6', 'stroke-width': 1.8 }));
      g.appendChild(E('line', { x1: x, y1: V.laneY - 13, x2: x, y2: V.laneY - 6, stroke: col, 'stroke-width': 1.3, opacity: '.45' }));
    });
    G.view.svg.appendChild(g);
    G.view.marksEl = g;
  }

  function addMark(barIdx, beatInBar, grade) {
    if (!G.marks[barIdx]) G.marks[barIdx] = [];
    G.marks[barIdx].push({ p: beatInBar, g: grade });
    if (barIdx === G.bar) drawMarks(barIdx);
  }

  function setCursor(beatInBar) {
    if (!G.view || !G.view.cursor) return;
    var x = xAt(clamp(beatInBar, 0, 4));
    G.view.cursor.setAttribute('opacity', '1');
    G.view.cursor.setAttribute('transform', 'translate(' + x.toFixed(2) + ' 0)');
  }
  function hideCursor() { if (G.view && G.view.cursor) G.view.cursor.setAttribute('opacity', '0'); }

  function bounce(beatInBar) {
    if (!G.view) return;
    G.view.notes.forEach(function (n) {
      if (n.lit) return;
      if (n.p <= beatInBar + 0.03) {
        n.lit = 1;
        try {
          n.el.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-7px)' }, { transform: 'translateY(0)' }],
            { duration: 280, easing: 'cubic-bezier(.3,1.6,.5,1)' });
        } catch (e) { /* noop */ }
        n.el.classList.add('lit');
        setTimeout(function () { if (n.el) n.el.classList.remove('lit'); }, 380);
      }
    });
  }
  function relight() {
    if (!G.view) return;
    G.view.notes.forEach(function (n) { n.lit = 0; if (n.el) n.el.classList.remove('lit'); });
  }

  /* ======================================================================
     4. 무대 그리기 (한 번만)
     ====================================================================== */
  /* 그래피티 LP판 그림 — 민정님이 고르실 다섯 가지 (a~e) */
  var DISC = {
    a: { base: ['#31204a', '#191226', '#0b0713'], groove: 'rgba(255,255,255,.055)', arcs: ['#22d3ee', '#f472b6', '#facc15', '#a78bfa'], rim: '#08050d', label: 'pink' },
    b: { base: ['#0f2b38', '#08161f', '#030a10'], groove: 'rgba(34,211,238,.11)', arcs: ['#22d3ee', '#e879f9', '#4ade80', '#38bdf8'], rim: '#05121a', label: 'teal', glow: 1 },
    c: { base: ['#f6f8fc', '#c9d0dd', '#8d97a9'], groove: 'rgba(50,40,80,.14)', arcs: ['#7c3aed', '#ec4899', '#0ea5e9', '#fbbf24'], rim: '#241d33', label: 'holo', chrome: 1 },
    d: { base: ['#fde047', '#facc15', '#c99204'], groove: 'rgba(0,0,0,.30)', arcs: ['#111827', '#111827', '#111827', '#111827'], rim: '#0a0a0e', label: 'red', hazard: 1 },
    e: { base: ['#3a2458', '#20143a', '#0d0819'], groove: 'rgba(255,255,255,.05)', arcs: ['#a3e635', '#22c55e', '#38bdf8', '#f472b6'], rim: '#07040d', label: 'green', tag: 1 }
  };
  function pt(cx, cy, r, deg) {
    var a = (deg - 90) * Math.PI / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  }
  function arcPath(cx, cy, r, a0, a1) {
    var p0 = pt(cx, cy, r, a0), p1 = pt(cx, cy, r, a1);
    var big = (a1 - a0) > 180 ? 1 : 0;
    return 'M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) +
      ' A' + r + ' ' + r + ' 0 ' + big + ' 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1);
  }
  function discSvg(style) {
    var st = DISC[style] || DISC.a;
    var S = 400, c = 200, out = '';
    out += '<defs>';
    var rg = '<radialGradient id="g90base" cx="38%" cy="30%" r="78%">' +
      '<stop offset="0%" stop-color="' + st.base[0] + '"/>' +
      '<stop offset="58%" stop-color="' + st.base[1] + '"/>' +
      '<stop offset="100%" stop-color="' + st.base[2] + '"/></radialGradient>';
    out += rg;
    if (st.chrome) {
      out += '<linearGradient id="g90chrome" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#ffffff"/><stop offset="18%" stop-color="#9aa4b6"/>' +
        '<stop offset="36%" stop-color="#f2f5fa"/><stop offset="52%" stop-color="#8e97a8"/>' +
        '<stop offset="70%" stop-color="#eef2f8"/><stop offset="88%" stop-color="#98a1b2"/>' +
        '<stop offset="100%" stop-color="#ffffff"/></linearGradient>';
    }
    st.arcs.forEach(function (col, i) {
      out += '<linearGradient id="g90arc' + i + '" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="' + col + '" stop-opacity=".95"/>' +
        '<stop offset="100%" stop-color="' + col + '" stop-opacity=".55"/></linearGradient>';
    });
    out += '<radialGradient id="g90shine" cx="30%" cy="22%" r="52%">' +
      '<stop offset="0%" stop-color="#fff" stop-opacity=".34"/>' +
      '<stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient>';
    out += '</defs>';

    /* 판 */
    out += '<circle cx="' + c + '" cy="' + c + '" r="197" fill="url(#g90base)" stroke="' + st.rim + '" stroke-width="4"/>';
    if (st.chrome) out += '<circle cx="' + c + '" cy="' + c + '" r="195" fill="url(#g90chrome)" opacity=".92"/>';

    /* 홈(그루브) — 촘촘한 원 */
    for (var r = 86; r <= 191; r += 3.4) {
      out += '<circle cx="' + c + '" cy="' + c + '" r="' + r.toFixed(1) + '" fill="none" stroke="' + st.groove + '" stroke-width="1"/>';
    }
    /* 굵은 홈 3줄 — 판이 도는 게 보이게 */
    [178, 158, 118].forEach(function (rr, i) {
      out += '<circle cx="' + c + '" cy="' + c + '" r="' + rr + '" fill="none" stroke="' + st.arcs[i % st.arcs.length] + '" stroke-opacity=".16" stroke-width="2"/>';
    });

    /* 스프레이 아크 */
    var arcs = [
      { r: 168, a0: 8, a1: 62, w: 9, i: 0 },
      { r: 168, a0: 96, a1: 138, w: 9, i: 1 },
      { r: 146, a0: 196, a1: 246, w: 8, i: 2 },
      { r: 126, a0: 286, a1: 330, w: 8, i: 3 },
      { r: 104, a0: 40, a1: 74, w: 7, i: 2 },
      { r: 104, a0: 210, a1: 244, w: 7, i: 0 }
    ];
    if (st.hazard) {
      out += '<circle cx="' + c + '" cy="' + c + '" r="184" fill="none" stroke="#111827" stroke-width="14" stroke-dasharray="16 16" opacity=".85"/>';
    }
    arcs.forEach(function (a) {
      out += '<path d="' + arcPath(c, c, a.r, a.a0, a.a1) + '" fill="none" stroke="url(#g90arc' + a.i + ')" stroke-width="' + a.w + '" stroke-linecap="round"' + (st.glow ? ' style="filter:drop-shadow(0 0 5px ' + st.arcs[a.i] + ')"' : '') + '/>';
    });
    /* 스프레이 방울 */
    for (var i2 = 0; i2 < 18; i2++) {
      var ang = i2 * 47 % 360, rr2 = 100 + (i2 * 37 % 78);
      var pp = pt(c, c, rr2, ang);
      out += '<circle cx="' + pp[0].toFixed(1) + '" cy="' + pp[1].toFixed(1) + '" r="' + (1 + (i2 % 3) * 0.8).toFixed(1) + '" fill="' + st.arcs[i2 % st.arcs.length] + '" opacity=".55"/>';
    }
    /* 빛 */
    out += '<circle cx="' + c + '" cy="' + c + '" r="195" fill="url(#g90shine)"/>';
    out += '<circle cx="' + c + '" cy="' + c + '" r="196" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2"/>';
    return '<svg viewBox="0 0 ' + S + ' ' + S + '" xmlns="http://www.w3.org/2000/svg" class="g90-discsvg">' + out + '</svg>';
  }

  function stageHtml() {
    return '' +
      '<div class="g90-top">' +
        '<button class="g90-back" type="button" data-g90="back">← 훈련소</button>' +
        '<div class="g90-mid"><b id="g90Title">LV.1 · 90 BPM</b><span id="g90Sub">랩 박자 훈련소</span></div>' +
        '<button class="g90-beat" type="button" data-g90="beat" id="g90BeatBtn">' +
          '<span class="k">♪</span><span id="g90BeatTx">비트 OFF</span><span class="cv" data-g90="genres">▾</span></button>' +
      '</div>' +
      '<div class="g90-genres" id="g90Genres" hidden>' +
        '<div class="hd">BPM에 맞춰 깔리는 비트</div>' +
        GENRES.map(function (g) {
          return '<button type="button" data-g90="pick" data-g="' + g.id + '"><em>' + g.em + '</em>' +
            g.nm + '<i>✓</i></button>';
        }).join('') +
      '</div>' +
      '<div class="g90-row2">' +
        '<span class="g90-meta" id="g90Meta">4/4 <s>·</s> 1마디</span>' +
        '<button class="g90-gridbtn" type="button" data-g90="grid" id="g90GridBtn" aria-pressed="' + (CFG.grid ? 'true' : 'false') + '">' +
          '<i>⌖</i> 눈금선 <b id="g90GridTx">' + (CFG.grid ? 'ON' : 'OFF') + '</b></button>' +
        '<span class="g90-phase" id="g90Phase">준비</span>' +
      '</div>' +
      /* v8.93 — ⏭ 시범 스킵: 듣기 재생 중 바로 따라 치기로 넘어간다 */
      '<button class="g90-skip" type="button" data-g90="skip" id="g90Skip" hidden>' +
        '<b>⏭</b> 시범 스킵 <span>바로 따라 치기</span></button>' +
      '<div class="g90-paper" id="g90Paper">' +
        '<span class="g90-pin" id="g90Pin">YEONHO STUDIO · RHYTHM PAPER</span>' +
        '<span class="g90-barof" id="g90BarOf"></span>' +
        '<svg id="g90Score" xmlns="http://www.w3.org/2000/svg"></svg>' +
      '</div>' +
      /* v8.93 — 👀 다음 마디 미리보기 (지금 마디를 치는 동안 다음에 올 패턴을 위에 보여 준다) */
      '<div class="g90-prev" id="g90Prev" hidden><span class="lb" id="g90PrevLb">다음 마디</span>' +
        '<span class="nt" id="g90PrevNotes"></span></div>' +
      '<div class="g90-stage" id="g90Stage">' +
        '<div class="g90-streak" id="g90Streak" hidden></div>' +
        '<div class="g90-go" id="g90Go" hidden aria-live="assertive"><b>👆 GO!</b><span>지금 따라 치세요!</span></div>' +
        '<div class="g90-lp" id="g90LP" data-lp="' + CFG.lp + '" role="button" tabindex="0" aria-label="LP판 터치">' +
          '<div class="g90-vinyl"><div class="g90-spin" id="g90Spin">' +
            '<img class="g90-discimg" id="g90DiscImg" src="img/graffiti/lp-disc-' + CFG.disc + '.webp" alt="그래피티 LP판" draggable="false"></div></div>' +
          '<div class="g90-grid" id="g90Grid" aria-hidden="true"><svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">' +
            '<g id="g90GridG"></g></svg></div>' +
          '<div class="g90-gate" id="g90Gate" aria-hidden="true"><svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">' +
            '<g id="g90GateG"></g></svg></div>' +
          '<img class="g90-armimg" id="g90Arm" src="img/graffiti/tonearm.webp" alt="" draggable="false" aria-hidden="true">' +
          '<span class="g90-wave" id="g90Wave"></span>' +
          '<span class="g90-judge" id="g90Judge"></span>' +
        '</div>' +
        '<div class="g90-bars" id="g90Bars"></div>' +
        '<p class="g90-cap" id="g90Cap">LP판을 터치해서 바늘을 찍어 보세요!' +
          '<span>음표 아래에 내 타이밍이 바로 찍혀요</span></p>' +
      '</div>' +
      '<div class="g90-key">' +
        '<i><em style="background:#16a34a"></em>정확</i>' +
        '<i><em style="background:#0891b2"></em>살짝</i>' +
        '<i><em style="background:#ea580c"></em>빠름</i>' +
        '<i><em style="background:#4f46e5"></em>느림</i>' +
      '</div>' +
      '<div id="g90Res" hidden></div>';
  }

  function mount() {
    if ($('#g90Play')) return;
    var host = $('#rapRoot') || document.body;
    var d = document.createElement('div');
    d.id = 'g90Play';
    d.className = 'g90';
    d.hidden = true;
    d.innerHTML = stageHtml();
    host.appendChild(d);
    wire();
  }

  /* ======================================================================
     5. 진행
     ====================================================================== */
  function slotsOf(show) { return show.slots || []; }

  function buildOnsets() {
    var slots = slotsOf(G.show);
    var out = [];
    slots.forEach(function (sl, si) {
      var items = (sl.pat && sl.pat.byBar && sl.pat.byBar[sl.idx]) || [];
      items.forEach(function (it, k) {
        out.push({
          bar: si, i: k, p: it.pInBar, acc: it.note ? it.note.acc : 0.7,
          o: it.note ? (it.note.o || 0) : 0,
          t: G.tapStart + (si * 4 + it.pInBar) * G.spb + (it.note ? (it.note.o || 0) / 1000 : 0),
          grade: null, d: 0
        });
      });
    });
    G.onsets = out;
  }

  function setPhase(kind, label, cls) {
    G.phase = kind;
    var el = $('#g90Phase');
    if (el) { el.textContent = label; el.className = 'g90-phase ' + (cls || ''); }
  }

  /* 새 문제마다 1안·2안 LP판이 랜덤으로 바뀐다 (같은 리듬 재도전이면 그대로) */
  function pickDisc() {
    var n = Math.random() < 0.5 ? '1' : '2';
    CFG.disc = n;
    var img = $('#g90DiscImg');
    if (img) {
      var want = 'img/graffiti/lp-disc-' + n + '.webp';
      if (img.getAttribute('src') !== want) {
        img.src = want;
        var sp = $('#g90Spin');
        if (sp) {
          sp.classList.remove('swapping');
          void sp.offsetWidth;
          sp.classList.add('swapping');
        }
      }
    }
    saveCfg();
  }

  function startAttempt(keepTrial) {
    if (!G.show) return;
    ensureAudio();
    dropWarm();
    /* v8.91 — 안드로이드에서 AudioContext 가 잠겨 있으면(suspended) 시범 연주가 통째로 무음이 된다.
       잠금이 풀릴 때까지 최대 1.2초 기다렸다가 시작한다 (터치에서 반드시 resume). */
    if (A.ctx && A.ctx.state !== 'running') {
      unlockAudio();
      G.wakeN = (G.wakeN || 0) + 1;
      var phW = $('#g90Phase');
      if (phW) phW.textContent = '소리 켜는 중…';
      if (G.wakeN <= 14) {
        clearTimeout(G.wakeT);
        G.wakeT = setTimeout(function () { if (G.open) startAttempt(keepTrial); }, 85);
        return;
      }
    }
    G.wakeN = 0;
    clearTimeout(G.wakeT);
    if (!keepTrial) { G.trial = { failed: false, streak: 0 }; }
    G.marks = [];
    G.extra = 0;
    G.judge = null;
    G.res = null;
    G.attempt++;
    var slots = slotsOf(G.show);
    G.bars = slots.length || 1;
    G.spb = 60 / (G.show.bpm || 90);
    var ctx = A.ctx;
    var now = ctx ? ctx.currentTime : 0;
    G.t0 = now + 0.26;
    G.countStart = G.t0;
    /* v8.92 — 1·2·3·Come on! 카운트 음성 대신 「Drop the beat!」 인트로 → 바로 👂 듣기 */
    dropWarm();
    G.dropDone = false;
    G.listenStart = G.countStart + dropDur() + 0.10;
    G.tapStart = G.listenStart + G.bars * 4 * G.spb;
    G.endTime = G.tapStart + G.bars * 4 * G.spb;
    G.bar = 0;
    G.dispBar = 0;
    G.nextBar = 0;
    G.nextCount = 0;
    G.nextGuide = 0;
    G.goWarn = false;
    G.goNow = false;
    hideGo();
    showSkip(false);
    buildOnsets();
    G.judgeWin = null;
    relight();
    drawFor(0);
    barsUI();
    setPhase('count', '준비', 'count');
    streakUI();
    $('#g90Res').hidden = true;
    $('#g90Res').innerHTML = '';
    $('#g90Judge').className = 'g90-judge';
    if (A.beat) A.beat.gain.value = CFG.genre === 'none' ? 0 : (CFG.beatVol / 100) * 0.9;
    $('#g90LP').classList.remove('paused');
    spinSpeed();
    gridApply();
    clearInterval(G.timer);
    G.timer = setInterval(dispatch, 25);
    dispatch();
    cancelAnimationFrame(G.raf);
    G.raf = requestAnimationFrame(frame);
  }

  function spinSpeed() {
    var lp = $('#g90LP');
    if (!lp) return;
    /* 한 마디(4박)에 한 바퀴 — BPM에 딱 맞춰 도는 느낌 */
    lp.style.setProperty('--rev', (G.spb * 4).toFixed(3) + 's');
  }

  /* ======================================================================
     v8.91 — LP 회전 눈금선 (김민정 님 아이디어 · ON/OFF)
     ====================================================================== */
  function gridPolar(r, deg) {
    var a = deg * Math.PI / 180;
    return [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
  }
  function gridApply() {
    var lp = $('#g90LP');
    if (lp) lp.classList.toggle('grid-on', !!CFG.grid);
    var b = $('#g90GridBtn');
    if (b) { b.classList.toggle('off', !CFG.grid); b.setAttribute('aria-pressed', CFG.grid ? 'true' : 'false'); }
    var t = $('#g90GridTx');
    if (t) t.textContent = CFG.grid ? 'ON' : 'OFF';
    G.gridBar = -1;
    G.gridLast = -1;
    G.gridFracs = [];
    gridGate();
  }
  /* 바늘 끝 자리 — 눈금선이 여기를 지나는 순간이 그 음표의 타이밍 */
  function gridGate() {
    var g = $('#g90GateG');
    if (!g) return;
    var a1 = NEEDLE_DEG - 9, a2 = NEEDLE_DEG + 9;
    var p1 = gridPolar(GATE_R, a1), p2 = gridPolar(GATE_R, a2);
    var tip = gridPolar(GATE_R, NEEDLE_DEG);
    var o1 = gridPolar(93.5, NEEDLE_DEG), o2 = gridPolar(99, NEEDLE_DEG);
    g.innerHTML =
      '<path class="g90-gate-arc" d="M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) +
        ' A' + GATE_R + ' ' + GATE_R + ' 0 0 1 ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) + '"/>' +
      '<circle class="g90-gate-pin" cx="' + tip[0].toFixed(1) + '" cy="' + tip[1].toFixed(1) + '" r="2"/>' +
      '<line class="g90-gate-arc" x1="' + o1[0].toFixed(1) + '" y1="' + o1[1].toFixed(1) +
        '" x2="' + o2[0].toFixed(1) + '" y2="' + o2[1].toFixed(1) + '" stroke-width="1.2" opacity=".7"/>';
  }
  /* 이번 마디 음표 자리에 눈금선을 그린다 (ref = 이 마디가 시작하는 소리 시각) */
  function gridBuild(bi, ref) {
    var g = $('#g90GridG');
    if (!g) return;
    var barDur = G.spb * 4;
    var html = '';
    var fracs = [];
    G.onsets.forEach(function (o) {
      if (o.bar !== bi) return;
      var f = (o.t - ref) / barDur;
      if (!isFinite(f)) return;
      fracs.push(f);
      var ang = NEEDLE_DEG - 360 * f;
      var a = gridPolar(18, ang), b = gridPolar(94, ang);
      var cls = 'g90-gtick' + (o.p === 0 ? ' beat' : (o.acc >= 0.9 ? ' accent' : ' off'));
      var w = o.p === 0 ? 2.6 : 1.8;
      html += '<line class="' + cls + '" x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) +
        '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke-width="' + w + '"/>';
    });
    g.innerHTML = html;
    G.gridBar = bi;
    G.gridFracs = fracs;
    G.gridLast = -1;
  }
  function gridSpin(deg) {
    var g = $('#g90Grid');
    if (g) g.style.transform = 'rotate(' + deg.toFixed(2) + 'deg)';
  }
  /* 눈금선이 바늘 끝을 지나는 순간 바늘 자리를 반짝 */
  function gridFlash(frac) {
    var gate = $('#g90Gate');
    if (!gate) return;
    var pf = G.gridLast, nf = frac;
    G.gridLast = nf;
    if (pf < 0) return;
    var wrapped = nf < pf;
    var hit = false;
    (G.gridFracs || []).forEach(function (f) {
      if (wrapped ? (f > pf || f <= nf) : (f > pf && f <= nf)) hit = true;
    });
    if (!hit) return;
    gate.classList.remove('hit');
    void gate.offsetWidth;
    gate.classList.add('hit');
    clearTimeout(G.gridHitT);
    G.gridHitT = setTimeout(function () { gate.classList.remove('hit'); }, 150);
  }
  function gridTick(t, bi, base) {
    if (!CFG.grid) return;
    var barDur = G.spb * 4;
    var ref = base + bi * barDur;
    if (bi !== G.gridBar) gridBuild(bi, ref);
    var frac = (t - ref) / barDur;
    gridSpin(360 * (frac - Math.floor(frac)));
    gridFlash(frac);
  }
  function gridCount(t) {
    if (!CFG.grid) return;
    if (G.gridBar !== 0) gridBuild(0, G.listenStart);
    var barDur = G.spb * 4;
    var frac = (t - G.countStart) / barDur;
    gridSpin(360 * (frac - Math.floor(frac)));
    G.gridLast = frac;
  }
  function gridPhaseSet(ph) {
    if (G.gridPhase === ph) return;
    G.gridPhase = ph;
    G.gridBar = -1;
    G.gridLast = -1;
  }

  /* ======================================================================
     v8.91 — 👆 따라 치기 시작 배너 (김민정 님: "내가 언제 시작하는지를 모르겠고")
       · 듣기 마지막 1초: 어두운 판에 금색 글씨로 「곧 시작」
       · 전환 순간: 금색으로 색이 반전된 큰 「👆 GO! 지금 따라 치세요」
     ====================================================================== */
  function goBanner(kind) {
    var b = $('#g90Go');
    if (!b) return;
    b.hidden = false;
    b.className = 'g90-go ' + kind;
    b.innerHTML = kind === 'go'
      ? '<b>👆 GO!</b><span>지금 따라 치세요!</span>'
      : '<b>곧 시작</b><span>첫 박을 준비하세요</span>';
    void b.offsetWidth;
    b.classList.add('on');
    clearTimeout(G.goT);
    if (kind === 'go') G.goT = setTimeout(hideGo, 1050);
  }
  function hideGo() {
    var b = $('#g90Go');
    if (!b) return;
    b.classList.remove('on');
    clearTimeout(G.goT);
    G.goT = setTimeout(function () { var x = $('#g90Go'); if (x && !x.classList.contains('on')) x.hidden = true; }, 220);
  }

  function dispatch() {
    if (!G.open || !A.ctx) return;
    var now = A.ctx.currentTime;
    var horizon = now + 0.34;
    /* BGM — 4박마다 한 마디 */
    if (CFG.genre !== 'none') {
      if (G.nextBar == null) G.nextBar = 0;
      var guard = 0;
      while (guard++ < 24) {
        var tb = G.countStart + G.nextBar * 4 * G.spb;
        if (tb > horizon) break;
        if (tb > now - 0.05) beatBar(tb, G.nextBar);
        G.nextBar++;
      }
    } else { G.nextBar = 0; }
    /* v8.92 — 준비 카운트 음성(1~4) 대신 「Drop the beat!」 인트로 한 번 */
    if (!G.dropDone && now >= G.countStart - 0.12) {
      G.dropDone = true;
      try { playDrop(G.countStart); } catch (e) { /* noop */ }
    }
    /* 듣기 가이드 */
    guard = 0;
    while (guard++ < 64) {
      var on = G.onsets[G.nextGuide];
      if (!on) break;
      if (on.t > horizon) break;
      if (on.t > now - 0.04) guide(on.t, on.acc >= 0.8);
      G.nextGuide++;
    }
  }

  function frame() {
    if (!G.open || !A.ctx) return;
    if (G.phase === 'result' || G.phase === 'idle') return;
    var t = A.ctx.currentTime;
    var slots = slotsOf(G.show);
    if (t < G.listenStart) {
      gridPhaseSet('count');
      gridCount(t);
      setPhase('count', '🎤 Drop the beat!', 'count');
      capText('Drop the beat!', '이번에 칠 리듬을 미리 봐 두세요');
      hideCursor();
      G.dispBar = 0;
    } else if (t < G.tapStart) {
      var lp2 = (t - G.listenStart) / G.spb;
      setPhase('listen', '👂 듣기', 'listen');
      capText('잘 들어 보세요', '음표가 울릴 때마다 통통 튀어요');
      var bi = Math.min(G.bars - 1, Math.floor(lp2 / 4));
      if (bi !== G.dispBar) { G.dispBar = bi; drawFor(bi); }
      gridPhaseSet('listen');
      gridTick(t, bi, G.listenStart);
      if (!G.goWarn && (G.tapStart - t) <= 1.05) { G.goWarn = true; goBanner('warn'); }
      var inBar = lp2 - bi * 4;
      setCursor(inBar);
      bounce(inBar);
      markBars(bi);
    } else if (t < G.endTime) {
      var tp = (t - G.tapStart) / G.spb;
      setPhase('tap', '👆 따라 치기', '');
      capText('LP판을 터치해서 바늘을 찍어 보세요!', '음표 아래에 내 타이밍이 바로 찍혀요');
      var b2 = Math.min(G.bars - 1, Math.floor(tp / 4));
      if (b2 !== G.dispBar) { G.dispBar = b2; drawFor(b2); }
      gridPhaseSet('tap');
      gridTick(t, b2, G.tapStart);
      if (!G.goNow) { G.goNow = true; goBanner('go'); }
      setCursor(tp - b2 * 4);
      markBars(b2);
    } else {
      finish();
      return;
    }
    /* v8.93 — 듣기 중엔 ⏭ 시범 스킵, 칠 때는 👀 다음 마디 미리보기 */
    showSkip(G.phase === 'count' || G.phase === 'listen');
    paintPreview();
    G.raf = requestAnimationFrame(frame);
  }

  function markBars(bi) {
    var host = $('#g90Bars');
    if (!host) return;
    Array.prototype.forEach.call(host.children, function (el, i) {
      el.className = i === bi ? 'on' : (i < bi ? 'past' : '');
    });
  }
  function barsUI() {
    var host = $('#g90Bars');
    if (!host) return;
    host.innerHTML = '';
    host.hidden = G.bars <= 1;
    for (var i = 0; i < G.bars; i++) host.appendChild(document.createElement('i'));
  }

  /* ======================================================================
     v8.93 — ⏭ 시범 스킵 · 👀 다음 마디 미리보기 (정현호 님 요청)
       · 듣기(👂) 재생 중에 기다리지 않고 바로 따라 치기로 넘어간다
       · 지금 마디를 치는 동안 다음에 올 마디(또는 다음 리듬)의 음표를 위줄에 보여 준다
     ====================================================================== */
  function showSkip(on) {
    var b = $('#g90Skip');
    if (!b) return;
    if (on) {
      /* 매 프레임 다시 부르므로, 숨김→보임으로 바뀔 때만 등장 애니메이션을 튼다 */
      if (b.hidden) {
        b.hidden = false;
        b.classList.remove('on');
        void b.offsetWidth;
        b.classList.add('on');
      }
    } else if (!b.hidden) {
      b.classList.remove('on');
      b.hidden = true;
    }
  }

  function skipDemo() {
    if (!G.open || !A.ctx) return false;
    if (G.phase !== 'count' && G.phase !== 'listen') return false;
    var t = A.ctx.currentTime;
    /* 첫 박부터 바로 칠 수 있게 짧은 예비(0.55초)만 두고 시작 */
    G.tapStart = t + 0.55;
    G.endTime = G.tapStart + G.bars * 4 * G.spb;
    G.nextGuide = 1e9;              /* 남은 듣기 가이드는 예약하지 않는다 */
    G.dropDone = true;
    G.goWarn = true;
    G.goNow = true;
    G.dispBar = 0;
    buildOnsets();
    G.gridBar = -1; G.gridLast = -1; G.gridFracs = [];
    drawFor(0);
    barsUI();
    relight();
    showSkip(false);
    hideGo();
    setPhase('tap', '👆 따라 치기', '');
    capText('LP판을 터치해서 바늘을 찍어 보세요!', '음표 아래에 내 타이밍이 바로 찍혀요');
    goBanner('go');
    paintPreview();
    try { if (navigator.vibrate) navigator.vibrate(18); } catch (e) { /* noop */ }
    return true;
  }

  function nextBeatNotes() {
    if (!G.show) return null;
    var slots = slotsOf(G.show);
    if (!slots.length) return null;
    var bar = Math.max(0, G.dispBar | 0);
    if (bar + 1 < slots.length) {
      var sl = slots[bar + 1];
      return {
        label: '다음 ' + (bar + 2) + '/' + slots.length + '마디',
        items: (sl.pat && sl.pat.byBar && sl.pat.byBar[sl.idx]) || []
      };
    }
    if (G.mode === 'train' && G.show.kind === 'pattern') {
      var nx = nextPattern();
      if (nx && nx.byBar && nx.byBar[0]) {
        return { label: '다음 리듬 · ' + (nx.ko || ''), items: nx.byBar[0] };
      }
    }
    return null;
  }

  function miniRowHtml(items) {
    var W = 240, H = 26, pad = 9, mid = H / 2 + 2;
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">';
    s += '<line class="pv-rail" x1="' + pad + '" y1="' + mid + '" x2="' + (W - pad) + '" y2="' + mid + '"/>';
    for (var b = 0; b <= 4; b++) {
      var x = pad + (b / 4) * (W - pad * 2);
      s += '<line class="pv-tick' + (b % 2 ? ' half' : '') + '" x1="' + x.toFixed(1) + '" y1="' +
        (mid - (b % 2 ? 4 : 6)) + '" x2="' + x.toFixed(1) + '" y2="' + (mid + (b % 2 ? 4 : 6)) + '"/>';
    }
    (items || []).forEach(function (it) {
      var x = pad + ((it.pInBar || 0) / 4) * (W - pad * 2);
      var acc = (it.note && it.note.acc) || 0.7;
      var r = 2.6 + acc * 2.2;
      s += '<circle class="pv-dot' + (acc >= 0.8 ? ' acc' : '') + '" cx="' + x.toFixed(1) + '" cy="' + mid +
        '" r="' + r.toFixed(1) + '"/>';
    });
    s += '</svg>';
    return s;
  }

  function paintPreview() {
    var host = $('#g90Prev');
    if (!host) return;
    var live = !!G.open && (G.phase === 'count' || G.phase === 'listen' || G.phase === 'tap');
    if (!live) { host.hidden = true; return; }
    var nx = nextBeatNotes();
    if (!nx || !nx.items || !nx.items.length) { host.hidden = true; return; }
    var lb = $('#g90PrevLb');
    if (lb && lb.textContent !== nx.label) lb.textContent = nx.label;
    var nt = $('#g90PrevNotes');
    var html = miniRowHtml(nx.items);
    if (nt && nt.dataset.k !== nx.label + ':' + nx.items.length + ':' + nx.items.map(function (i) { return i.pInBar; }).join(',')) {
      nt.dataset.k = nx.label + ':' + nx.items.length + ':' + nx.items.map(function (i) { return i.pInBar; }).join(',');
      nt.innerHTML = html;
    }
    host.hidden = false;
  }
  function capText(big, sub) {
    var el = $('#g90Cap');
    if (!el) return;
    var key = big + '|' + sub;
    if (el.dataset.k === key) return;
    el.dataset.k = key;
    el.innerHTML = esc(big) + '<span>' + esc(sub) + '</span>';
  }

  function drawFor(barIdx) {
    var svg = $('#g90Score');
    if (!svg || !G.show) return;
    renderScore(svg, slotsOf(G.show), barIdx);
    G.bar = barIdx;
    var bo = $('#g90BarOf');
    if (bo) bo.textContent = G.bars > 1 ? (barIdx + 1) + ' / ' + G.bars + '마디' : '';
    /* 이전 마디 마커는 그 마디로 돌아올 때 다시 그린다 */
    drawMarks(barIdx);
    relight();
  }

  /* ---------------- 타격 ---------------- */
  /* v8.91 — 판정 창: 가장 촘촘한 음표 간격의 48%까지만 (기본 175ms 상한)
     16분음표(78 BPM · 192ms)면 ±92ms — 옆 음표로 새지 않고 순서대로 맞는다 */
  function judgeWin() {
    if (G.judgeWin != null) return G.judgeWin;
    var list = G.onsets.slice().sort(function (a, b) { return a.t - b.t; });
    var minGap = 1e9;
    for (var i = 1; i < list.length; i++) {
      var g = (list[i].t - list[i - 1].t) * 1000;
      if (g > 12 && g < minGap) minGap = g;
    }
    G.judgeWin = minGap < 1e8 ? Math.max(70, Math.min(175, minGap * 0.48)) : 175;
    return G.judgeWin;
  }
  function judgeTap(t) {
    var best = null, bd = 1e9;
    var win = judgeWin();
    for (var i = 0; i < G.onsets.length; i++) {
      var o = G.onsets[i];
      if (o.grade) continue;
      var d = (t - o.t) * 1000;
      if (Math.abs(d) <= win && Math.abs(d) < Math.abs(bd)) { bd = d; best = o; }
    }
    /* v8.91 — 김민정 님: "턴테이블 때릴 때마다 나는 뿅뿅 소리 없애줘"
       → 타격 순간의 합성 스크래치음(scratch)은 재생하지 않는다.
       (시범 연주 guide() · 메트로놈/비트 beatBar() · 준비 카운트 음성은 그대로) */
    if (!best) { G.extra++; showJudge('extra', 0); return; }
    var ad = Math.abs(bd);
    var grade = ad <= 35 ? 'perfect' : ad <= 70 ? 'good' : (bd < 0 ? 'fast' : 'slow');
    best.grade = grade; best.d = Math.round(bd);
    var barIdx = best.bar, inBar = best.p + (Math.round(bd) / 1000) / G.spb;
    addMark(barIdx, inBar, grade);
    showJudge(grade, bd);
  }

  function showJudge(grade, d) {
    var el = $('#g90Judge');
    if (!el) return;
    var KO = { perfect: 'PERFECT', good: 'GOOD', fast: '빠름', slow: '느림', extra: '여분 타격' };
    var ms = grade === 'extra' ? '' : '<small>' + (d > 0 ? '+' : '') + Math.round(d) + 'ms</small>';
    el.innerHTML = '<b>' + KO[grade] + '</b>' + ms;
    el.className = 'g90-judge g-' + grade + ' show';
    clearTimeout(G.judgeT);
    G.judgeT = setTimeout(function () { if (el) el.className = 'g90-judge g-' + grade; }, 620);
  }

  function needleStrike() {
    var lp0 = $('#g90LP'), wave = $('#g90Wave');
    if (lp0) {
      lp0.classList.remove('armdown');
      void lp0.offsetWidth;
      lp0.classList.add('armdown');
      clearTimeout(G.armT);
      G.armT = setTimeout(function () { if (lp0) lp0.classList.remove('armdown'); }, 190);
    }
    if (wave) {
      wave.classList.remove('go');
      void wave.offsetWidth;
      wave.classList.add('go');
    }
    var lp = $('#g90LP');
    if (lp) {
      for (var i = 0; i < 5; i++) {
        var s = document.createElement('span');
        s.className = 'g90-spark';
        var cx = 62 + Math.random() * 12, cy = 30 + Math.random() * 12;
        s.style.left = cx + '%'; s.style.top = cy + '%';
        s.style.setProperty('--sx', (Math.random() * 30 - 15) + 'px');
        s.style.setProperty('--sy', (-14 - Math.random() * 16) + 'px');
        lp.appendChild(s);
        (function (el) {
          setTimeout(function () { el.classList.add('go'); }, i * 16);
          setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 620);
        })(s);
      }
    }
  }

  /* ---------------- 채점 / 끝 ---------------- */
  var W = { perfect: 1, good: 0.72, fast: 0.3, slow: 0.3, miss: 0 };

  function scoreNow() {
    var c = { perfect: 0, good: 0, fast: 0, slow: 0, miss: 0 };
    var sum = 0, hits = 0, dsum = 0, ds = [];
    G.onsets.forEach(function (o) {
      var g = o.grade || 'miss';
      c[g]++;
      sum += W[g];
      if (o.grade) { hits++; dsum += o.d; ds.push(o.d); }
    });
    var acc = G.onsets.length ? (sum / G.onsets.length) * 100 : 0;
    var accR = Math.round(acc);
    var avg = hits ? dsum / hits : 0;
    var mad = 0;
    if (ds.length > 1) {
      var s = ds.slice().sort(function (a, b) { return a - b; });
      var n = 0;
      s.forEach(function (x) { n += Math.abs(x - avg); });
      mad = n / s.length;
    }
    return { acc: acc, accR: accR, avg: avg, mad: mad, hits: hits, counts: c, total: G.onsets.length, extra: G.extra, pass: accR >= 80 };
  }

  function finish() {
    if (G.phase === 'result') return;
    G.phase = 'result';
    clearInterval(G.timer); G.timer = 0;
    cancelAnimationFrame(G.raf);
    var r = scoreNow();
    /* 놓친 음표 회색 마커 */
    G.onsets.forEach(function (o) {
      if (!o.grade) {
        o.grade = 'miss';
        addMark(o.bar, o.p, 'miss');
      }
    });
    G.res = r;
    hideCursor();
    /* 2연속 성공 규칙 */
    var advance;
    if (!G.trial.failed) {
      if (r.pass) advance = true;
      else { G.trial.failed = true; G.trial.streak = 0; advance = false; }
    } else {
      G.trial.streak = r.pass ? Math.min(2, G.trial.streak + 1) : 0;
      advance = G.trial.streak >= 2;
    }
    r.advance = advance;
    r.streak = G.trial.streak;
    r.stars = r.accR >= 96 ? 3 : (r.accR >= 88 ? 2 : (r.accR >= 80 ? 1 : 0));
    if (!advance && r.pass) r.stars = 0;   /* 아직 통과 전 — 별은 2연속에 */
    if (advance && !r.stars) r.stars = 1;

    /* 훈련소 진도 저장 */
    if (G.mode === 'train' && G.show && G.show.kind === 'pattern' && r.stars > 0) {
      try { if (window.VP && VP.rap && VP.rap.markDone) VP.rap.markDone(G.show.id, r.stars); } catch (e) { /* noop */ }
    }
    if (A.beat) { try { A.beat.gain.value = 0; } catch (e) { /* noop */ } }
    verdictSound(r.pass);
    setTimeout(function () { stopAll(); }, 300);
    setPhase('result', '결과', 'result');
    showSkip(false);
    var pv = $('#g90Prev'); if (pv) pv.hidden = true;
    showResult(r);
    /* v8.91 — 훈련소 세트 통과(2연속 성공 → 다음 단계) 는 에이스 «Nailed the pocket!» 풀 화면 엔딩으로 */
    if (G.mode === 'train' && r.advance && window.YH891 && YH891.aceEnding) {
      (function (nx) {
        try {
          YH891.aceEnding({
            kicker: '🥁 RAP RHYTHM · SET CLEAR',
            say: 'Nailed the pocket!',
            sub: esc(G.show ? G.show.title : '리듬') + ' · ' + (G.show ? G.show.bpm : '') + ' BPM — ' +
              (nx ? '다음 단계가 열렸어요' : '이 세트 완료!'),
            stats: [
              { k: '정확도', v: r.accR, u: '%' },
              { k: 'PERFECT', v: r.counts.perfect, u: '개' }
            ],
            diag: YH891.diagFrom(r.accR, { avg: r.avg, mad: r.mad, hits: r.hits }),
            buttons: (nx ? [{ id: 'next', label: '▶ 다음 리듬', cls: 'next' }] : []).concat([
              { id: 'again', label: '↺ 다시 하기' },
              { id: 'home', label: '훈련소로', cls: nx ? '' : 'go' }
            ]),
            on: {
              again: function () { startAttempt(true); },
              next: function () { goNext(); },
              home: function () { back(); }
            }
          });
        } catch (e) { /* noop */ }
      })(nextPattern());
    }
    if (G.mode === 'daily' && advance) {
      /* 데일리는 통과 즉시 결과를 보여 주고 데일리로 돌아간다 */
      clearTimeout(G.autoT);
      G.autoT = setTimeout(function () { var b = $('#g90Res [data-g90="go"]'); if (b) b.click(); }, 2600);
    }
  }

  function diagLine(r) {
    if (!r.hits) return '한 번도 맞추지 못했어요 — <em>음을 세며 천천히</em> 다시 가 볼까요';
    var a = Math.round(r.avg);
    var abs = Math.abs(a);
    var fast = a < 0;
    var head;
    if (abs <= 12) head = '박자에 딱 맞게 꽂히고 있어요';
    else if (abs <= 30) head = '평균 ' + abs + 'ms ' + (fast ? '빠르게' : '늦게') + ' 들어가요 — ' + (fast ? '한 호흡 늦춰 보세요' : '손을 조금 미리 들어 두세요');
    else head = '평균 ' + abs + 'ms ' + (fast ? '많이 빨라요' : '많이 늦어요') + ' — ' + (fast ? '첫 박을 세고 나서 치세요' : '바늘을 조금 일찍 준비하세요');
    var tail = '';
    if (r.mad > 55) tail = ' · 흔들림이 커서 <em>한 박씩 끊어</em> 연습해 보세요';
    else if (r.mad <= 22 && abs <= 30) tail = ' · 타이밍이 <em>아주 고른</em> 편이에요';
    return head + tail;
  }

  function showResult(r) {
    var res = $('#g90Res');
    if (!res) return;
    var adv = r.advance;
    var next = adv ? (G.mode === 'daily' ? '데일리로 돌아가기' : (nextPattern() ? '다음 리듬 →' : '훈련소로')) : '훈련소로';
    var streakTx = adv
      ? (G.trial.failed ? '🔥 <b>2/2</b> 연속 성공! 통과 — 다음으로' : '✅ 첫 시도 통과! — 다음으로')
      : (r.streak >= 1 ? '🔥 <b>1/2</b> 성공! 한 번만 더 맞히면 통과!' : '🔁 재도전 · <b>2번 연속</b> 맞히면 통과 (0/2)');
    var cls = adv ? 'done' : (r.streak >= 1 ? 'hot' : '');
    res.innerHTML =
      '<div class="g90-res-card">' +
        '<div class="g90-res-hd"><b>🥁 ' + esc(G.show ? G.show.title : '리듬') + '</b>' +
          '<span class="g90-verdict ' + (r.pass ? 'pass' : 'fail') + '">' + (r.pass ? 'PASS 80%↑' : 'RETRY') + '</span></div>' +
        '<div class="g90-res-body">' +
          '<div class="g90-acc">' + r.accR + '<small>%</small></div>' +
          '<div class="g90-diag">' + diagLine(r) + '</div>' +
          '<div class="g90-counts">' +
            '<div class="g90-cnt perfect"><b>' + r.counts.perfect + '</b><span>정확</span></div>' +
            '<div class="g90-cnt good"><b>' + r.counts.good + '</b><span>살짝</span></div>' +
            '<div class="g90-cnt fast"><b>' + r.counts.fast + '</b><span>빠름</span></div>' +
            '<div class="g90-cnt slow"><b>' + r.counts.slow + '</b><span>느림</span></div>' +
          '</div>' +
          '<div class="g90-next ' + cls + '">' + streakTx + '</div>' +
        '</div>' +
        '<div class="g90-acts">' +
          '<button class="again" type="button" data-g90="again">같은 리듬 다시</button>' +
          '<button class="go" type="button" data-g90="go">' + next + '</button>' +
        '</div>' +
      '</div>';
    res.hidden = false;
  }

  function streakUI() {
    var el = $('#g90Streak');
    if (!el) return;
    if (!G.trial.failed) { el.hidden = true; return; }
    el.hidden = false;
    if (G.trial.streak >= 1) { el.className = 'g90-streak hot'; el.innerHTML = '🔥 <b>1/2</b> 성공! 이번에도 맞히면 통과!'; }
    else { el.className = 'g90-streak'; el.innerHTML = '🔁 같은 리듬 · <b>2번 연속</b> 맞히면 다음 (0/2)'; }
  }

  /* ======================================================================
     6. 열기 / 닫기
     ====================================================================== */
  function rapData() { try { return window.VP && VP.rap && VP.rap.data ? VP.rap.data() : null; } catch (e) { return null; } }
  function findPat(id) {
    var d = rapData();
    if (!d) return null;
    if (String(id).charAt(0) === 't') {
      for (var i = 0; i < (d.tests || []).length; i++) if (d.tests[i].id === id) return d.tests[i];
      return null;
    }
    for (var j = 0; j < (d.patterns || []).length; j++) if (d.patterns[j].id === id) return d.patterns[j];
    return null;
  }
  /* v8.91 — 16분음표가 들어 있으면 손이 따라가기 좋게 기본 BPM을 76~80으로 낮춘다
     (92 BPM 16분 = 163ms 간격 → 모바일에서 '막 갈기게' 되던 문제) */
  function hasSixteenth(slots) {
    for (var i = 0; i < slots.length; i++) {
      var sl = slots[i];
      var items = (sl.pat && sl.pat.byBar && sl.pat.byBar[sl.idx]) || [];
      for (var k = 1; k < items.length; k++) {
        if ((items[k].pInBar - items[k - 1].pInBar) <= 0.26) return true;
      }
    }
    return false;
  }
  function showFromPat(p, bpmOverride) {
    if (!p) return null;
    var slots = [];
    if (p.slots) { slots = p.slots.slice(); }
    else { for (var b = 0; b < (p.bars || 1); b++) slots.push({ pat: p, idx: b }); }
    var bpm = bpmOverride || p.bpm || rapBpm();
    if (hasSixteenth(slots)) bpm = Math.min(bpm, 78);
    return {
      id: p.id, kind: p.slots ? 'test' : 'pattern', title: p.ko || p.id,
      lv: p.lv || 1, bpm: clamp(Math.round(bpm), 50, 160), slots: slots,
      meta: p.lvLabel || ''
    };
  }
  function rapBpm() {
    var o = ls('yhFlowV80', {}) || {};
    return clamp(Math.round(+o.bpm || 90), 55, 150);
  }
  function nextPatternName() {
    if (!G.show || G.show.kind !== 'pattern') return '';
    var d = rapData();
    if (!d) return '';
    var list = (d.patterns || []).slice().sort(function (a, b) { return (a.no || 0) - (b.no || 0); });
    for (var i = 0; i < list.length; i++) if (list[i].id === G.show.id) return (list[i + 1] || {}).ko || '';
    return '';
  }
  function nextPattern() {
    var d = rapData();
    if (!d || !G.show || G.show.kind !== 'pattern') return null;
    var list = (d.patterns || []).slice().sort(function (a, b) { return (a.no || 0) - (b.no || 0); });
    for (var i = 0; i < list.length; i++) if (list[i].id === G.show.id) return list[i + 1] || null;
    return null;
  }

  function paintHead() {
    if (!G.show) return;
    var t = $('#g90Title');
    if (t) t.textContent = 'LV.' + (G.show.lv || 1) + ' · ' + G.show.bpm + ' BPM';
    var s = $('#g90Sub');
    if (s) s.textContent = G.mode === 'daily' ? '데일리 레슨 · ' + G.show.title : G.show.title;
    var m = $('#g90Meta');
    if (m) m.innerHTML = '4/4 <s>·</s> ' + G.bars + '마디';
    var b = $('#g90BeatTx');
    if (b) b.textContent = CFG.genre === 'none' ? '비트 OFF' : '비트 ON';
    var bb = $('#g90BeatBtn');
    if (bb) bb.classList.toggle('off', CFG.genre === 'none');
    var gb = $('#g90GridBtn');
    if (gb) { gb.classList.toggle('off', !CFG.grid); gb.setAttribute('aria-pressed', CFG.grid ? 'true' : 'false'); }
    var gt = $('#g90GridTx');
    if (gt) gt.textContent = CFG.grid ? 'ON' : 'OFF';
    Array.prototype.forEach.call(document.querySelectorAll('#g90Genres [data-g]'), function (el) {
      el.classList.toggle('on', el.getAttribute('data-g') === CFG.genre);
    });
  }

  function open(show, opts) {
    opts = opts || {};
    mount();
    G.open = true;
    G.mode = opts.mode || 'train';
    G.show = show;
    G.dailyQ = opts.q || null;
    G.dailyDone = opts.done || null;
    var el = $('#g90Play');
    if (el) el.hidden = false;
    var back = $('#g90Play [data-g90="back"]');
    if (back) back.textContent = G.mode === 'daily' ? '← 데일리' : '← 훈련소';
    paintHead();
    ensureAudio();
    unlockAudio();
    pickDisc();
    startAttempt(false);
  }

  function close(silent) {
    G.open = false;
    G.phase = 'idle';
    clearInterval(G.timer); G.timer = 0;
    cancelAnimationFrame(G.raf);
    clearTimeout(G.autoT);
    stopAll();
    var el = $('#g90Play');
    if (el) el.hidden = true;
    showSkip(false);
    var pvc = $('#g90Prev'); if (pvc) pvc.hidden = true;
    if (!silent) {
      var res = $('#g90Res');
      if (res) { res.hidden = true; res.innerHTML = ''; }
    }
  }

  function back() {
    var wasDaily = G.mode === 'daily';
    var done = G.dailyDone;
    G.dailyDone = null;
    close();
    if (wasDaily) {
      /* 그만두기 = 통과 없이 데일리로 (0%) */
      if (done) { try { done({ accR: 0, pass: false, advance: false, quit: true, counts: { perfect: 0, good: 0, fast: 0, slow: 0, miss: 0 }, avg: 90, hits: 0, mad: 0, extra: 0 }); } catch (e) { /* noop */ } }
      return;
    }
    try {
      if (window.VP && VP.rap) {
        if (VP.rap.home) VP.rap.home();
        else if (VP.rap.open) VP.rap.open();
      }
    } catch (e) { /* noop */ }
  }

  function goNext() {
    if (G.mode === 'daily') {
      var done = G.dailyDone;
      G.dailyDone = null;
      var r = G.res;
      close();
      if (done) { try { done(r); } catch (e) { /* noop */ } }
      return;
    }
    var nx = nextPattern();
    if (!nx) { back(); return; }
    var show = showFromPat(nx, G.show ? G.show.bpm : null);
    G.show = show;
    paintHead();
    pickDisc();
    startAttempt(false);
  }

  /* ======================================================================
     7. 입력
     ====================================================================== */
  function tapNow(ev) {
    /* v8.91 — 손가락이 닿은 '그 순간'의 오디오 시계를 먼저 찍는다 (터치 지연 보정) */
    var tStamp = A.ctx ? A.ctx.currentTime : 0;
    try { if (A.ctx && A.ctx.state !== 'running') unlockAudio(); } catch (e) { /* noop */ }
    if (!G.open || G.phase !== 'tap') {
      /* 듣기 중에 눌러도 바늘만 살짝 */
      if (G.open && G.phase === 'listen') { needleStrike(); showJudge('extra', 0); }
      return;
    }
    var ctx = A.ctx;
    if (!ctx) return;
    var t = tStamp || ctx.currentTime;
    /* 블루투스 지연 — 화면이 늦게 보이는 만큼 조금 당겨 준다 */
    var lat = (typeof ctx.outputLatency === 'number' && ctx.outputLatency > 0) ? Math.min(0.09, ctx.outputLatency) : 0;
    if (t < G.tapStart - 0.08 || t > G.endTime + 0.05) return;
    needleStrike();
    judgeTap(t - lat);
    if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) { /* noop */ } }
  }

  function wire() {
    var root = $('#g90Play');
    if (!root) return;
    /* v8.91 — 훈련소가 열려 있는 동안 첫 터치·키에서 AudioContext 잠금을 푼다 */
    ['pointerdown', 'touchstart', 'keydown'].forEach(function (k) {
      document.addEventListener(k, function () { if (G.open) { try { unlockAudio(); } catch (e) { /* noop */ } } }, { passive: true, capture: true });
    });
    root.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var act = t.closest('[data-g90]');
      if (act) {
        var a = act.getAttribute('data-g90');
        if (a === 'back') { e.preventDefault(); back(); return; }
        if (a === 'beat') {
          e.preventDefault();
          if (t.closest('[data-g90="genres"]')) { toggleGenres(); return; }
          if (CFG.genre === 'none') { CFG.genre = 'boombap'; } else { CFG.genre = 'none'; }
          saveCfg(); paintHead(); applyBeat(); return;
        }
        if (a === 'genres') { e.preventDefault(); toggleGenres(); return; }
        if (a === 'grid') {
          e.preventDefault();
          CFG.grid = !CFG.grid;
          saveCfg();
          gridApply();
          return;
        }
        if (a === 'pick') {
          e.preventDefault();
          CFG.genre = act.getAttribute('data-g');
          saveCfg(); paintHead(); applyBeat(); toggleGenres(false);
          return;
        }
        if (a === 'skip') { e.preventDefault(); skipDemo(); return; }
        if (a === 'again') { e.preventDefault(); startAttempt(true); return; }
        if (a === 'go') {
          e.preventDefault();
          if (!G.res || !G.res.advance) { back(); return; }
          goNext();
          return;
        }
        return;
      }
      if (t.closest('#g90Res')) return;
      if (t.closest('#g90LP') || t.closest('#g90Stage')) { e.preventDefault(); tapNow(e); }
    });
    /* LP는 pointerdown 이 더 빠르다 */
    var lp = $('#g90LP');
    if (lp) {
      lp.addEventListener('pointerdown', function (e) {
        if (e.button != null && e.button !== 0) return;
        e.preventDefault(); tapNow(e);
      }, { passive: false });
      lp.addEventListener('keydown', function (e) {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tapNow(e); }
      });
    }
    var stage = $('#g90Stage');
    if (stage) {
      stage.addEventListener('pointerdown', function (e) {
        if (e.target.closest('#g90LP')) return;
        if (e.target.closest('button')) return;
        if (Math.abs(e.clientY - (stage.getBoundingClientRect().top + stage.getBoundingClientRect().height / 2)) > 200) return;
        e.preventDefault(); tapNow(e);
      }, { passive: false });
    }
    document.addEventListener('keydown', function (e) {
      if (!G.open) return;
      if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); tapNow(e); }
    });
  }

  function toggleGenres(force) {
    var box = $('#g90Genres');
    if (!box) return;
    var open = force == null ? box.hidden : !!force;
    box.hidden = !open;
    Array.prototype.forEach.call(box.querySelectorAll('[data-g]'), function (el) {
      el.classList.toggle('on', el.getAttribute('data-g') === CFG.genre);
    });
  }
  function applyBeat() {
    if (!A.ctx || !A.beat) return;
    try {
      A.beat.gain.setTargetAtTime(CFG.genre === 'none' ? 0 : (CFG.beatVol / 100) * 0.9, A.ctx.currentTime, 0.05);
    } catch (e) { /* noop */ }
  }

  /* ======================================================================
     8. 검수용 API
     ====================================================================== */
  function auto(offset) {
    if (!G.onsets.length) return 0;
    var now = A.ctx ? A.ctx.currentTime : 0;
    var n = 0;
    G.onsets.forEach(function (o, i) {
      var off = (offset || 0) + Math.sin(i * 1.7) * 18;
      var ms = (o.t - now) * 1000 - off;
      if (ms < -200) return;
      n++;
      setTimeout(function () {
        if (!G.open || G.phase !== 'tap') return;
        needleStrike();
        judgeTap(o.t - off / 1000 - 0.0);
      }, Math.max(0, ms));
    });
    return n;
  }

  window.YH890 = {
    skip: skipDemo,
    preview: function () { return { hidden: $('#g90Prev') ? $('#g90Prev').hidden : null, label: ($('#g90PrevLb') || {}).textContent || '', skipShown: $('#g90Skip') ? !$('#g90Skip').hidden : null }; },
    open: function (id, opts) {
      var show = showFromPat(findPat(id), opts && opts.bpm);
      if (!show) return false;
      open(show, opts || {});
      return true;
    },
    /* 데일리 문제 카드에 넣을 신문지 악보 (같은 모습) */
    paperSvg: function (id, barIdx) {
      var p = findPat(id);
      if (!p) return '';
      var show = showFromPat(p);
      if (!show) return '';
      var keep = G.view, keepDefs = DEFS, keepPfx = GPFX;
      var svg = document.createElementNS(NS, 'svg');
      try {
        renderScore(svg, show.slots, Math.min(barIdx || 0, show.slots.length - 1), { noMarks: true });
        var box = document.createElement('div');
        box.appendChild(svg);
        return box.innerHTML;
      } catch (e) { return ''; }
      finally { G.view = keep; DEFS = keepDefs; GPFX = keepPfx; }
    },
    openShow: open,
    openDaily: function (q, done) {
      var pat = q && q.rapId ? findPat(q.rapId) : null;
      var show = showFromPat(pat, q && q.pat ? q.pat.bpm : null);
      if (!show) return false;
      open(show, { mode: 'daily', q: q, done: done });
      return true;
    },
    close: close,
    auto: auto,
    state: function () {
      return {
        open: G.open, mode: G.mode, phase: G.phase, bar: G.bar, bars: G.bars,
        bpm: G.show ? G.show.bpm : 0, id: G.show ? G.show.id : '',
        onsets: G.onsets.length, acc: G.res ? G.res.accR : null,
        trial: { failed: G.trial.failed, streak: G.trial.streak },
        genre: CFG.genre, lp: CFG.lp, disc: CFG.disc, marks: G.marks.map(function (m) { return m.length; }),
        grid: !!CFG.grid, gridBar: G.gridBar, gridTicks: (G.gridFracs || []).length,
        audio: A.ctx ? A.ctx.state : 'none', judgeWin: (G.judgeWin == null ? null : Math.round(G.judgeWin)),
        gridDeg: (function () { var g = $('#g90Grid'); if (!g) return 0; var m = /rotate\(([-0-9.]+)deg\)/.exec(g.style.transform || ''); return m ? +m[1] : 0; })()
      };
    },
    setLP: function (id) {
      if (['a', 'b', 'c', 'd', 'e'].indexOf(id) < 0) return;
      CFG.lp = id; saveCfg();
      var lp = $('#g90LP');
      if (lp) lp.setAttribute('data-lp', id);
      var spin = $('#g90Spin');
      if (spin) spin.innerHTML = discSvg(id);
    },
    /* LP판 그림 1안 / 2안 갈아 끼우기 (민정님이 배경 위에서 비교) */
    setDisc: function (n) {
      n = String(n);
      if (n !== '1' && n !== '2') return;
      CFG.disc = n; saveCfg();
      var img = $('#g90DiscImg');
      if (img) img.src = 'img/graffiti/lp-disc-' + n + '.webp';
    },
    setGenre: function (id) { CFG.genre = id; saveCfg(); paintHead(); applyBeat(); },
    restart: function () { startAttempt(true); },
    next: goNext
  };

  /* 훈련소 목록에서 패턴·중간 테스트를 누르면 새 화면으로 */
  function intercept() {
    var root = $('#rapRoot');
    if (!root || root.__g90) return;
    root.__g90 = 1;
    root.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var el = t.closest('[data-rfl="pat"], [data-rfl="ttest"], [data-rfl="next"]');
      if (!el) return;
      var kind = el.getAttribute('data-rfl');
      var id = el.getAttribute('data-id');
      if (!id) return;
      if (kind === 'next') { /* 결과 화면의 다음 — 새 엔진이 직접 처리 */ return; }
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      var show = showFromPat(findPat(id));
      if (!show) return;
      open(show, { mode: 'train' });
    }, true);
  }

  function boot() {
    intercept();
    /* LP판 두 안을 미리 받아 둔다 (새 문제에서 바로 바뀌게) */
    try {
      ['1', '2'].forEach(function (n) { var im = new Image(); im.src = 'img/graffiti/lp-disc-' + n + '.webp'; });
    } catch (e) { /* noop */ }
    /* 랩 훈련소를 열 때 미리 「Drop the beat!」 인트로를 받아 둔다 (v8.92) */
    document.addEventListener('pointerdown', function warm() {
      dropWarm();
      document.removeEventListener('pointerdown', warm, true);
    }, true);
    var mo = function () {
      var r = $('#rapRoot');
      if (r && !r.hidden) intercept();
    };
    setInterval(mo, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
