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
    /* v9.33 — 정현호 님: 「리듬 게임 들어갈 때 메트로놈을 그냥 다 깔아 주라」 → 진입 기본 비트 ON(붐뱁).
       상단 ♪ 버튼으로 원할 때 끌 수는 있다 (open() 에서도 진입할 때마다 OFF 면 ON 으로 맞춘다). */
    /* v9.33 — LP 회전 눈금선(grid)은 그리지 않는다 (기본 OFF 고정 · v8.91 눈금선 코드는 숨김만) */
    var d = { genre: 'boombap', lp: 'a', disc: '1', beatVol: 55, grid: false };
    var v = ls(PKEY, null);
    if (v && typeof v === 'object') {
      if (['none', 'boombap', 'trap', 'funk', 'lofi'].indexOf(v.genre) >= 0) d.genre = v.genre;
      if (['a', 'b', 'c', 'd', 'e'].indexOf(v.lp) >= 0) d.lp = v.lp;
      if (+v.beatVol >= 0 && +v.beatVol <= 100) d.beatVol = +v.beatVol;
      if (v.disc === '1' || v.disc === '2') d.disc = v.disc;
      /* 예전 기기에 grid:true 가 저장돼 있어도 다시 켜지 않는다 (기본 false 유지) */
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
    spb: 0.6, bars: 1, onsets: [], guides: [], marks: [], trial: { failed: false, streak: 0 },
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

  /* ======================================================================
     v9.19 — 정현호 님 ⑤: 「시범 연주 때 음표가 바운싱 될 때마다 소리가 함께」
       폰(안드로이드)은 소리가 «스피커로 나오기까지» 60~200ms 걸린다.
       화면은 currentTime(지금 만들고 있는 시각)으로 그려서, 귀로 듣는 소리보다
       늘 먼저 튀었다. → 화면·판정 모두 «들리는 시각»(currentTime − 출력 지연)을 쓴다.
     ====================================================================== */
  function outLat() {
    var c = A.ctx; if (!c) return 0;
    var l = 0;
    try { l = +c.outputLatency || 0; } catch (e) { l = 0; }
    if (!l) { try { l = +c.baseLatency || 0; } catch (e2) { l = 0; } }
    return Math.min(0.30, Math.max(0, l));
  }
  function nowA() { return A.ctx ? (A.ctx.currentTime - outLat()) : 0; }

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
      /* v9.31 — 카운트 «딱·딱·딱·딱» 전용 통로. 비트 OFF(A.beat gain 0)여도 항상 들리게 */
      A.click = A.ctx.createGain(); A.click.gain.value = 0.9; A.click.connect(A.master);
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
    /* v9.19 — 정현호 님 ⑥: 예전엔 비트가 «Drop the beat!» 시작점에서 돌아 패턴과 어긋났다.
       이제 패턴 첫 마디(G.beat0 = 듣기 시작)에 정확히 물린다. 비트 OFF 면 아예 울리지 않는다. */
    if (CFG.genre === 'none' || !A.ctx) return;
    if (!(CFG.beatVol > 0)) return;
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
  /* v9.10 — 정현호 님: 「시범 연주가 그래픽으로만 되고 있다. 소리로도 먼저 연주해 줘」
     → 듣기 구간에는 음표 자리마다 «따» 소리(짧은 톰 + 클랩)를 진짜로 울리고,
       강박에는 킥을 살짝 깔아 그루브가 들리게 한다. (비트 OFF 여도 들리도록 A.guide 로) */
  function demoClap(t, acc) {
    if (!A.ctx) return;
    var v = acc >= 0.8 ? 1 : 0.72;
    osc('triangle', acc >= 0.8 ? 430 : 340, t, 0.055, 0.42 * v, A.guide, 175);
    noiseHit(t, 0.05, 'bandpass', 2500, 1.15, 0.22 * v, A.guide);
    if (acc >= 0.85) {
      var o = A.ctx.createOscillator(), g = A.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(132, t);
      o.frequency.exponentialRampToValueAtTime(52, t + 0.07);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.55, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g); g.connect(A.guide);
      o.start(t); o.stop(t + 0.18);
    }
  }
  /* v9.31 — 시범(듣기) 음표 타이밍마다 «딱» 우드블록 클릭. 비트 OFF 여도 A.guide 로 들린다 */
  function woodClick(t, acc) {
    if (!A.ctx) return;
    var out = A.guide || A.master || A.ctx.destination;
    try {
      osc('square', acc ? 1620 : 1210, t, 0.038, acc ? 0.42 : 0.30, out, acc ? 880 : 680);
      noiseHit(t, 0.016, 'highpass', 3300, 1.15, 0.10, out);
    } catch (e) { /* noop */ }
  }
  function guide(t, acc) {
    woodClick(t, acc ? 1 : 0.6);
    demoClap(t, acc ? 1 : 0.6);
    osc('sine', acc ? 1760 : 1320, t, 0.02, 0.10, A.guide);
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
  var V = { W: 360, H: 152, gap: 14, top: 46, cy: 74, laneY: 126, xL: 28, xR: 338, stem: 38 };

  /* ======================================================================
     v8.99 — 민정 님 승인 시안(comic-note-v2-preview) «두툼 손그림 코믹»
     ----------------------------------------------------------------------
     notes.py 파라메트릭 생성기를 그대로 이식했다 (1 staff space = 10 로컬 단위).
     · 모든 획을 검정으로 (2 × OUT) 부풀려 깔고, 그 위에 같은 획을 색으로 채운다
       → 흩어진 조각이 하나로 이어진 스티커 실루엣 + 굵은 블랙 외곽선이 된다
     · 왼쪽 아래로 비껴 나온 3D 입체 그림자(오프셋 잉크)
     · 두꺼운 테두리 링 머리 · 크림 하이라이트 · 오른쪽 8° 그루브
     · 모션 획(음표 둘레 짧은 잉크 선) — 촘촘한 마디는 박 앞머리에만
     ====================================================================== */
  var INK = '#100c14', CREAM = '#FFF7E2';
  /* 승인 시안 색 — 골드 · 코랄 · 시안 · 마젠타가 음표·쉼표마다 돌아간다 */
  var PAINT = ['#E9A61C', '#EE5A32', '#17AFBF', '#DD3C7A'];
  var DEFS = null, UID = 0, GPFX = 'g0_';
  var CK = {
    HRX: 6.55, HRY: 4.6, RIM: 2.15,      /* 링 머리 (바깥 반지름 · 테두리 두께) */
    STEMW: 3.45, STEMX: 3.85, SP: 14,    /* 기둥 굵기 · 머리에 얹히는 자리 */
    TILT: 8,                             /* 오른쪽으로 기운 그루브 각도 */
    OUT: 1.12, SHX: -1.3, SHY: 1.7,      /* 굵은 외곽선 반두께 · 입체 그림자 오프셋 */
    BEAM8: 4.6, BEAM16: 3.5, BEAMGAP: 6.9
  };
  var STEM_BEAM = 44, STEM_BEAM16 = 48;  /* 빔에 묶인 음표 기둥 길이 */

  function svgDefs(svg) {
    var defs = E('defs');
    GPFX = 'g' + (++UID) + '_';
    svg.appendChild(defs);
    DEFS = defs;
    return defs;
  }
  function paintOf(i) { return PAINT[((i % PAINT.length) + PAINT.length) % PAINT.length]; }
  function xAt(beat) { return V.xL + (beat / 4) * (V.xR - V.xL); }

  /* ---------------------------------------------------------------- 로컬 기하 */
  function f2(v) { return Math.round(v * 100) / 100; }
  function nrm(t) {
    var L = Math.sqrt(t[0] * t[0] + t[1] * t[1]) || 1;
    return [t[0] / L, t[1] / L];
  }
  function crOpen(pts) {
    var n = pts.length;
    if (n < 2) return '';
    var d = ['M ' + f2(pts[0][0]) + ' ' + f2(pts[0][1])];
    for (var i = 0; i < n - 1; i++) {
      var p0 = i > 0 ? pts[i - 1] : pts[0];
      var p1 = pts[i], p2 = pts[i + 1];
      var p3 = (i + 2 < n) ? pts[i + 2] : pts[n - 1];
      var c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      var c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d.push('C ' + f2(c1[0]) + ' ' + f2(c1[1]) + ' ' + f2(c2[0]) + ' ' + f2(c2[1]) + ' ' + f2(p2[0]) + ' ' + f2(p2[1]));
    }
    return d.join(' ');
  }
  function crClosed(pts) {
    var n = pts.length;
    if (n < 3) return '';
    var d = ['M ' + f2(pts[0][0]) + ' ' + f2(pts[0][1])];
    for (var i = 0; i < n; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i];
      var p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      var c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      var c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d.push('C ' + f2(c1[0]) + ' ' + f2(c1[1]) + ' ' + f2(c2[0]) + ' ' + f2(c2[1]) + ' ' + f2(p2[0]) + ' ' + f2(p2[1]));
    }
    d.push('Z');
    return d.join(' ');
  }
  /* 붓으로 그은 듯한 덩어리 막대 — 양 끝을 비스듬히 자른다 */
  function slab(p0, p1, w, sk0, sk1, bulge) {
    sk0 = sk0 == null ? -0.5 : sk0; sk1 = sk1 == null ? 1.0 : sk1; bulge = bulge == null ? 0.7 : bulge;
    var d = nrm([p1[0] - p0[0], p1[1] - p0[1]]);
    var n = [-d[1], d[0]];
    var mx = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + bulge];
    var pts = [], self = this;
    [[p0, sk0], [mx, 0], [p1, sk1]].forEach(function (it) {
      var p = it[0], sk = it[1], ww = sk === 0 ? w : w * 0.97;
      pts.push([p[0] + n[0] * ww / 2 + d[0] * sk, p[1] + n[1] * ww / 2 + d[1] * sk]);
    });
    [[p1, sk1], [mx, 0], [p0, sk0]].forEach(function (it) {
      var p = it[0], sk = it[1], ww = sk === 0 ? w : w * 0.97;
      pts.push([p[0] - n[0] * ww / 2 + d[0] * sk, p[1] - n[1] * ww / 2 + d[1] * sk]);
    });
    return pts;
  }
  /* 폴리라인 + 굵기 → 닫힌 덩어리 */
  function tape(pts, widths, cap) {
    cap = cap || 7;
    var n = pts.length, left = [], right = [], tang = [], i;
    for (i = 0; i < n; i++) {
      var p = pts[i], t;
      if (i === 0) t = [pts[1][0] - p[0], pts[1][1] - p[1]];
      else if (i === n - 1) t = [p[0] - pts[n - 2][0], p[1] - pts[n - 2][1]];
      else t = [pts[i + 1][0] - pts[i - 1][0], pts[i + 1][1] - pts[i - 1][1]];
      t = nrm(t); tang.push(t);
      var nx = -t[1], ny = t[0], w = widths[i] / 2;
      left.push([p[0] + nx * w, p[1] + ny * w]);
      right.push([p[0] - nx * w, p[1] - ny * w]);
    }
    var loop = left.slice();
    var t1 = tang[n - 1], base1 = Math.atan2(t1[1], t1[0]), r1 = widths[n - 1] / 2;
    for (var k = 1; k < cap; k++) {
      var a1 = base1 + Math.PI / 2 - Math.PI * k / cap;
      loop.push([pts[n - 1][0] + Math.cos(a1) * r1, pts[n - 1][1] + Math.sin(a1) * r1]);
    }
    loop = loop.concat(right.slice().reverse());
    var t0 = tang[0], base0 = Math.atan2(t0[1], t0[0]), r0 = widths[0] / 2;
    for (var k2 = 1; k2 < cap; k2++) {
      var a0 = base0 - Math.PI / 2 - Math.PI * k2 / cap;
      loop.push([pts[0][0] + Math.cos(a0) * r0, pts[0][1] + Math.sin(a0) * r0]);
    }
    return loop;
  }
  function blob(cx, cy, r, squash, rot, wob, n) {
    squash = squash || 1; rot = rot || 0; wob = wob == null ? 0.06 : wob; n = n || 10;
    var pts = [], ca = Math.cos(rot), sa = Math.sin(rot);
    for (var i = 0; i < n; i++) {
      var a = 2 * Math.PI * i / n;
      var rr = r * squash * (1 + wob * Math.sin(3 * a + 0.7));
      var x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      pts.push([cx + x * ca - y * sa, cy + x * sa + y * ca]);
    }
    return pts;
  }
  function ringLoops(rx, ry, rim, ang, wob, n) {
    var a = (ang == null ? -26 : ang) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    function ell(rx2, ry2) {
      var out = [];
      for (var i = 0; i < n; i++) {
        var t = 2 * Math.PI * i / n;
        var w = 1 + wob * Math.sin(2 * t + 0.4) + 0.45 * wob * Math.sin(3 * t + 1.1);
        var x = Math.cos(t) * rx2 * w, y = Math.sin(t) * ry2 * w;
        out.push([x * ca - y * sa, x * sa + y * ca]);
      }
      return out;
    }
    return [ell(rx, ry), ell(rx - rim, ry - rim * 1.02)];
  }
  function offsetLine(pts, d) {
    var out = [];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], t;
      if (i === 0) t = nrm([pts[1][0] - p[0], pts[1][1] - p[1]]);
      else if (i === pts.length - 1) t = nrm([p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]]);
      else t = nrm([pts[i + 1][0] - pts[i - 1][0], pts[i + 1][1] - pts[i - 1][1]]);
      out.push([p[0] - t[1] * d, p[1] + t[0] * d]);
    }
    return out;
  }

  /* ---------------------------------------------------------------- 변환 */
  function mkT(x, cy, s) {
    var a = CK.TILT * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    return function (p) { return [x + s * (p[0] * ca - p[1] * sa), cy + s * (p[0] * sa + p[1] * ca)]; };
  }
  function mapPts(T, pts) {
    var o = [];
    for (var i = 0; i < pts.length; i++) o.push(T(pts[i]));
    return o;
  }

  /* ---------------------------------------------------------------- 한 덩어리 */
  function newUnit() { return { ink: [], shine: [], x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; }
  function track(u, pts) {
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      if (p[0] < u.x0) u.x0 = p[0];
      if (p[0] > u.x1) u.x1 = p[0];
      if (p[1] < u.y0) u.y0 = p[1];
      if (p[1] > u.y1) u.y1 = p[1];
    }
  }
  function addLoop(u, pts, rule, cls) {
    if (!pts || pts.length < 3) return;
    u.ink.push({ d: crClosed(pts), rule: rule || 'nonzero', cls: cls || '' });
    track(u, pts);
  }
  function addMulti(u, loops, cls) {
    var d = [], i;
    for (i = 0; i < loops.length; i++) d.push(crClosed(loops[i]));
    u.ink.push({ d: d.join(' '), rule: 'evenodd', cls: cls || '' });
    for (i = 0; i < loops.length; i++) track(u, loops[i]);
  }
  function addShine(u, pts, w) {
    if (!pts || pts.length < 2) return;
    u.shine.push({ d: crOpen(pts), w: w });
  }

  /* 링 머리 — 두꺼운 테두리 + 안쪽 크림 하이라이트 */
  function ckHead(u, T) {
    var loops = ringLoops(CK.HRX, CK.HRY, CK.RIM, -26, 0.022, 22);
    addMulti(u, [mapPts(T, loops[0]), mapPts(T, loops[1])], 'hd');
    var a0 = 148 * Math.PI / 180, a1 = 262 * Math.PI / 180;
    var ang = -26 * Math.PI / 180, ca = Math.cos(ang), sa = Math.sin(ang);
    var arc = [];
    for (var k = 0; k < 6; k++) {
      var t = a0 + (a1 - a0) * k / 5;
      var x = Math.cos(t) * (CK.HRX - CK.RIM * 0.62), y = Math.sin(t) * (CK.HRY - CK.RIM * 0.62);
      arc.push([x * ca - y * sa, x * sa + y * ca]);
    }
    addShine(u, mapPts(T, arc), 0.62);
  }

  /* 기둥 — 굵은 덩어리 + 안쪽 크림 선 */
  function ckStem(u, T, top, bend) {
    bend = bend == null ? 0.55 : bend;
    var x0 = CK.STEMX, dy = top + 0.6;
    var pts = [
      [x0, -0.6],
      [x0 + bend * 0.45, -0.6 + dy * 0.34],
      [x0 + 0.5 - bend * 0.35, -0.6 + dy * 0.70],
      [x0 + 0.5, top]
    ];
    var ws = [CK.STEMW * 1.12, CK.STEMW, CK.STEMW * 0.99, CK.STEMW * 0.95];
    addLoop(u, mapPts(T, tape(pts, ws, 7)));
    addShine(u, mapPts(T, offsetLine([pts[0], pts[1], pts[2]], 1.15)), 0.5);
  }

  /* 꼬리(플래그) — 항상 오른쪽으로 내려오는 정방향 덩어리 */
  function ckFlags(u, T, top, n, step) {
    step = step || 4.6;
    for (var i = 0; i < n; i++) {
      var y = top + i * step;
      var pts = [[3.85 + 0.45, y], [3.85 + 4.05, y + 1.1], [3.85 + 6.95, y + 4.3],
                 [3.85 + 7.45, y + 8.6], [3.85 + 6.65, y + 11.8]];
      addLoop(u, mapPts(T, tape(pts, [2.4, 2.6, 2.4, 1.7, 0.9], 5)));
    }
  }

  /* 점 — 머리 오른쪽에 또렷한 한 점 */
  function ckDot(u, T) {
    addLoop(u, mapPts(T, blob(13.4, -0.8, 2.2, 0.94, 0.3, 0.07, 10)));
    var arc = [[11.9, -2.0], [13.1, -2.8], [14.4, -2.1]];
    addShine(u, mapPts(T, arc), 0.45);
  }

  /* 한 음표(빔 없이) — 머리 + 기둥 (+ 꼬리 / 점) */
  function ckNote(u, x, cy, s, opts) {
    opts = opts || {};
    var T = mkT(x, cy, s);
    var top = opts.top == null ? -(V.stem / s) : opts.top;
    ckHead(u, T);
    ckStem(u, T, top, opts.bend);
    if (opts.flags) ckFlags(u, T, top - 0.5, opts.flags);
    if (opts.dot) ckDot(u, T);
  }

  /* 빔에 묶인 음표들 — 머리·기둥·빔을 한 덩어리로 (기둥이 빔 속으로 들어간다)
     둘째 빔은 16분이 이어진 구간에만: 8분이 섞인 자리에 그리면 8분이 16분처럼 보인다 */
  function ckBeamGroup(u, xs, cy, s, marks, stemLenPx) {
    var i, x;
    var has16 = false;
    for (i = 0; i < marks.length; i++) if (marks[i]) has16 = true;
    var topPx = cy - stemLenPx;
    var localTop = ((cy - topPx) / s + 0.6) / 0.99 - 0.6;
    var tops = [];
    for (i = 0; i < xs.length; i++) {
      x = xs[i];
      var T = mkT(x, cy, s);
      ckHead(u, T);
      ckStem(u, T, -localTop, 0.3);
      tops.push(T([CK.STEMX + 0.5, -localTop]));
    }
    var bw = (has16 ? CK.BEAM16 : CK.BEAM8) * s;
    var pad = 0.7 * s;
    var bx0 = tops[0][0] - pad, bx1 = tops[tops.length - 1][0] + pad;
    var by = tops[0][1];
    /* 첫째 빔 — 그룹 전체 */
    addLoop(u, slab([bx0, by], [bx1, by], bw, -0.7 * s, 1.1 * s, 0.5 * s), null, 'bm');
    /* 둘째 빔 — 이어진 16분 구간마다 (혼자면 짧은 스터브) */
    if (has16) {
      var by2 = by + CK.BEAMGAP * s, w2 = CK.BEAM16 * s;
      i = 0;
      while (i < xs.length) {
        if (!marks[i]) { i++; continue; }
        var j = i;
        while (j + 1 < xs.length && marks[j + 1]) j++;
        var ax = tops[i][0], bx = tops[j][0];
        if (j > i) addLoop(u, slab([ax - pad, by2], [bx + pad, by2], w2, -0.6 * s, 0.9 * s, 0.3 * s), null, 'bm');
        else if (i + 1 < xs.length) addLoop(u, slab([ax - pad, by2], [ax + 7.2 * s, by2], w2, -0.6 * s, 1.0 * s, 0.25 * s), null, 'bm');
        else addLoop(u, slab([ax - 7.2 * s, by2], [ax + pad, by2], w2, -0.6 * s, 1.0 * s, 0.25 * s), null, 'bm');
        i = j + 1;
      }
    }
    addShine(u, [[bx0 + 2.2 * s, by - bw * 0.22], [(bx0 + bx1) / 2, by - bw * 0.16], [bx1 - 2.2 * s, by - bw * 0.1]], 0.5);
  }

  /* ---------------------------------------------------------------- 쉼표 */
  function segPts(p0, p1, w0, w1, bend) {
    var mx = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + (bend || 0)];
    return tape([p0, mx, p1], [w0, (w0 + w1) / 2, w1], 7);
  }
  var RESTG = null;
  function restGeo() {
    if (RESTG) return RESTG;
    var q = { ink: [], shine: [] };
    var P = [[2.9, -15.6], [-1.3, -9.2], [3.3, -4.5], [-1.7, 1.2], [2.9, 6.0]];
    var W = [0.65, 3.15, 3.3, 3.2, 3.05];
    for (var i = 0; i < 4; i++) q.ink.push(segPts(P[i], P[i + 1], W[i], W[i + 1], 0.25));
    q.ink.push(tape([[2.9, 6.0], [2.2, 9.0], [-0.2, 10.9], [-2.4, 10.6]], [3.05, 2.6, 1.7, 0.55], 7));
    q.shine.push({ pts: [[-0.4, -8.6], [1.2, -5.0], [-0.5, -0.4], [0.9, 3.9]], w: 0.45 });

    var e = { ink: [], shine: [] };
    e.ink.push(blob(-2.9, -9.0, 2.35, 0.96, 0.25, 0.08, 10));
    e.ink.push(tape([[-1.0, -9.8], [2.4, -9.4], [3.9, -7.2], [3.0, -4.4], [0.7, -1.6]],
                    [2.5, 2.9, 2.7, 2.2, 0.6], 5));
    e.shine.push({ pts: [[0.6, -10.6], [3.0, -10.1], [4.1, -8.6]], w: 0.4 });

    var x = { ink: [], shine: [] };
    x.ink.push(blob(-3.3, -14.6, 2.15, 0.96, 0.25, 0.08, 10));
    x.ink.push(blob(-1.5, -9.2, 1.95, 0.96, 0.25, 0.08, 10));
    x.ink.push(tape([[-1.0, -15.2], [2.4, -14.6], [3.8, -12.0], [2.4, -9.6]], [2.2, 2.6, 2.4, 1.6], 5));
    x.ink.push(tape([[2.7, -9.7], [2.5, -4.2], [1.4, 1.8], [0.7, 7.0]], [2.1, 2.0, 1.45, 0.45], 5));
    x.shine.push({ pts: [[0.6, -16.0], [3.0, -15.4], [4.1, -13.7]], w: 0.4 });

    RESTG = { 4: measure(q), 2: measure(e), 1: measure(x) };
    return RESTG;
  }
  /* 쉼표를 세로 가운데(cy)에 놓고, 폭·높이를 함께 기록 */
  function measure(g) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    g.ink.forEach(function (pts) {
      pts.forEach(function (p) {
        if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
        if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
      });
    });
    /* 가로·세로 모두 가운데를 원점으로 — 쉼표가 제자리(박 한가운데)에 앉는다 */
    var cx0 = (x0 + x1) / 2, cy0 = (y0 + y1) / 2;
    g.ink = g.ink.map(function (pts) { return pts.map(function (p) { return [p[0] - cx0, p[1] - cy0]; }); });
    g.shine = g.shine.map(function (s) {
      return { pts: s.pts.map(function (p) { return [p[0] - cx0, p[1] - cy0]; }), w: s.w };
    });
    g.w = x1 - x0;
    g.h = y1 - y0;
    return g;
  }
  function ckRest(u, x, cy, s, value) {
    var g = restGeo()[value] || restGeo()[2];
    var T = mkT(x, cy, s);
    g.ink.forEach(function (pts) { addLoop(u, mapPts(T, pts)); });
    g.shine.forEach(function (sh) { addShine(u, mapPts(T, sh.pts), sh.w); });
  }

  /* ---------------------------------------------------------------- 모션 획 */
  function ckAccents(parent, u, s) {
    var g = E('g', { fill: 'none', stroke: INK, 'stroke-linecap': 'round', opacity: '.82' });
    var w = Math.max(1.0, 0.62 * s), x0 = u.x0, y0 = u.y0, x1 = u.x1, y1 = u.y1;
    function P(d) { g.appendChild(E('path', { d: d, 'stroke-width': w })); }
    P('M' + f2(x0 - 1.2 * s) + ' ' + f2(y0 + 6.6 * s) +
      ' C' + f2(x0 - 3.2 * s) + ' ' + f2(y0 + 3.2 * s) + ' ' + f2(x0 - 2.3 * s) + ' ' + f2(y0 - 0.5 * s) +
      ' ' + f2(x0 - 0.2 * s) + ' ' + f2(y0 - 0.9 * s));
    P('M' + f2(x1 + 0.2 * s) + ' ' + f2(y0 + 0.8 * s) + ' L' + f2(x1 + 1.3 * s) + ' ' + f2(y0 - 1.2 * s));
    P('M' + f2(x1 + 2.3 * s) + ' ' + f2(y0 + 2.6 * s) + ' L' + f2(x1 + 3.8 * s) + ' ' + f2(y0 + 1.2 * s));
    P('M' + f2(x0 - 0.4 * s) + ' ' + f2(y1 + 2.2 * s) + ' L' + f2(x0 + 2.0 * s) + ' ' + f2(y1 + 2.8 * s));
    P('M' + f2(x1 + 1.0 * s) + ' ' + f2(y1 - 2.0 * s) +
      ' C' + f2(x1 + 0.2 * s) + ' ' + f2(y1 + 0.2 * s) + ' ' + f2(x1 + 1.2 * s) + ' ' + f2(y1 + 1.6 * s) +
      ' ' + f2(x1 + 2.7 * s) + ' ' + f2(y1 + 1.9 * s));
    parent.appendChild(g);
  }

  /* ---------------------------------------------------------------- 칠하기 */
  /* 검정 부풀림(그림자 → 실루엣) → 색 채움 → 크림 하이라이트 → 모션 획 */
  function paintUnit(u, color, s, opts) {
    opts = opts || {};
    var g = E('g', { class: 'g90-nt' + (opts.cls ? ' ' + opts.cls : '') });
    var sw = 2 * CK.OUT * s, i, p;
    function layer(fill, stroke, extra) {
      var lg = E('g', extra || {});
      for (var j = 0; j < u.ink.length; j++) {
        p = u.ink[j];
        var pa = E('path', {
          d: p.d, fill: fill, stroke: stroke, 'stroke-width': sw,
          'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'fill-rule': p.rule
        });
        if (p.cls && extra && extra.class === 'ink') pa.setAttribute('class', p.cls);
        lg.appendChild(pa);
      }
      return lg;
    }
    g.appendChild(layer(INK, INK, { class: 'sh', transform: 'translate(' + f2(CK.SHX * s) + ' ' + f2(CK.SHY * s) + ')' }));
    if (opts.hl !== false) {
      var hx = opts.hlx == null ? (u.x0 + u.x1) / 2 : opts.hlx;
      var hy = opts.hly == null ? (u.y0 + u.y1) / 2 : opts.hly;
      g.appendChild(E('circle', {
        cx: f2(hx), cy: f2(hy), r: f2(15 * s),
        class: 'hl', fill: color, opacity: '0'
      }));
    }
    g.appendChild(layer(INK, INK, { class: 'ink' }));
    g.appendChild(layer(color, 'none', { class: 'paint' }));
    if (u.shine.length) {
      var sf = E('g', { fill: 'none', stroke: CREAM, 'stroke-linecap': 'round', opacity: '.8' });
      for (i = 0; i < u.shine.length; i++) {
        sf.appendChild(E('path', { d: u.shine[i].d, 'stroke-width': Math.max(0.55, u.shine[i].w * s) }));
      }
      g.appendChild(sf);
    }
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
    /* 음표 값 계산 */
    var vals = [];
    items.forEach(function (it) {
      vals.push(durToValue(it.dur || 1));
    });

    /* 빔 묶음 — 그리기 전에 먼저 정한다 (빔에 묶이면 기둥을 길게 뽑고 꼬리는 안 그린다) */
    var beamGroups = [];
    var cur = [];
    items.forEach(function (it, k) {
      var v = vals[k];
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

    var dense = items.length > 6;
    /* 한 마디 안 머리·잉크 크기는 하나로 — 가장 좁은 간격에 맞춰 이웃과 붙지 않게 */
    var minGap = 64;
    for (var mg = 1; mg < items.length; mg++) {
      minGap = Math.min(minGap, xAt(items[mg].pInBar) - xAt(items[mg - 1].pInBar));
    }
    var sN = clamp((minGap - 2.6) / 16.9, 0.78, 1.28);
    var drawn = {};

    /* 빔에 묶인 음표 — 머리·기둥·빔을 한 덩어리로 그린다 (이음매 없이 이어지도록) */
    beamGroups.forEach(function (grp) {
      if (grp.length < 2) return;
      var xs = [], marks = [], has16 = false, i;
      for (i = 0; i < grp.length; i++) {
        xs.push(xAt(items[grp[i]].pInBar));
        marks.push(vals[grp[i]] <= 0.25);
        if (marks[i]) has16 = true;
      }
      var u = newUnit();
      ckBeamGroup(u, xs, V.cy, sN, marks, has16 ? STEM_BEAM16 : STEM_BEAM);
      var el = paintUnit(u, paintOf(grp[0] + 2), sN, { hlx: xs[0], hly: V.cy });
      var p0 = items[grp[0]].pInBar;
      if (!dense || Math.abs(p0 - Math.round(p0)) < 1e-6) ckAccents(el, u, sN);
      layer.appendChild(el);
      for (i = 0; i < grp.length; i++) drawn[grp[i]] = 1;
      G.view.notes.push({ i: grp[0], el: el, x: xs[0], p: p0, beat: p0 });
    });

    /* 홑음표 — 머리 + 기둥 (+ 꼬리 / 점) */
    items.forEach(function (it, k) {
      if (drawn[k]) return;
      var x = xAt(it.pInBar), v = vals[k];
      var fl = v <= 0.25 ? 2 : (v <= 0.5 ? 1 : 0);
      var u = newUnit();
      ckNote(u, x, V.cy, sN, { flags: fl, dot: (v === 0.75 || v === 1.5 || v === 3) });
      var el = paintUnit(u, paintOf(k), sN, { hlx: x, hly: V.cy });
      el.setAttribute('data-i', k);
      var onBeat = Math.abs(it.pInBar - Math.round(it.pInBar)) < 1e-6;
      if (!dense || onBeat) ckAccents(el, u, sN);
      layer.appendChild(el);
      G.view.notes.push({ i: k, el: el, x: x, p: it.pInBar, beat: it.pInBar });
    });

    /* 빈자리 쉼표 (음표 사이 · 마지막 뒤) */
    var cursorBeat = 0;
    items.forEach(function (it, k) {
      var v = vals[k];
      var start = it.pInBar, end = Math.min(4, it.pInBar + v);
      if (start - cursorBeat >= 0.25) restsFill(layer, cursorBeat, start, paintOf(k + 1), sN, true);
      cursorBeat = Math.max(cursorBeat, end);
    });
    if (4 - cursorBeat >= 0.25) restsFill(layer, cursorBeat, 4, paintOf(3), sN, false);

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

  /* from~to 박 사이 빈자리를 쉼표로 채운다
     — 마지막 쉼표는 남은 자리 전체에 앉히고, 뒤에 음표가 오면 그 머리 폭만큼 비워 둔다
       (16분 쉼표가 다음 음표 머리와 붙어 보이던 문제) */
  function restsFill(layer, from, to, color, s, tail) {
    var left = Math.round((to - from) * 100) / 100;
    var at = from;
    var guard = 0;
    s = s || 1.28;
    while (left >= 0.24 && guard++ < 10) {
      var v = left >= 0.95 ? 1 : (left >= 0.45 ? 0.5 : 0.25);
      var last = (left - v) < 0.24;
      var xa = xAt(at) + 1.2;
      var xb = (last ? xAt(to) : xAt(at + v)) - (last && tail ? 8.8 : 1.2);
      var room = Math.max(8, xb - xa);
      var kind = v === 1 ? 4 : (v === 0.5 ? 2 : 1);
      var geo = restGeo()[kind];
      /* 음표와 같은 덩어리감이 나도록 조금 크게 — 굵은 외곽선까지 넣어 자리 폭을 넘지 않게 */
      var fit = room / ((geo.w || 12) + 2 * CK.OUT);
      var boost = kind === 4 ? 1.4 : (kind === 1 ? 1.24 : 1.18);
      var k = Math.max(0.7, Math.min(s * boost, fit));
      var u = newUnit();
      ckRest(u, (xa + xb) / 2, V.cy, k, kind);
      layer.appendChild(paintUnit(u, color, k, { hl: false, cls: 'rs' }));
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
      /* v9.19 — 네 박 카운트를 화면 중앙에 크게 (구석 글씨는 보이지 않았다) */
      '<div class="g90-countpop" id="g90CountPop" aria-hidden="true"><b>4</b>' +
        '<span>네 박 카운트 · 딱 · 딱 · 딱 · 딱</span></div>' +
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
        '<p class="g90-cap" id="g90Cap">LP판을 터치해서 바늘을 찍어 보세요!' +
          '<span>음표 아래에 내 타이밍이 바로 찍혀요</span></p>' +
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
    var out = [], guides = [];
    slots.forEach(function (sl, si) {
      var items = (sl.pat && sl.pat.byBar && sl.pat.byBar[sl.idx]) || [];
      items.forEach(function (it, k) {
        var off = it.note ? (it.note.o || 0) / 1000 : 0;
        out.push({
          bar: si, i: k, p: it.pInBar, acc: it.note ? it.note.acc : 0.7,
          o: it.note ? (it.note.o || 0) : 0,
          t: G.tapStart + (si * 4 + it.pInBar) * G.spb + off,
          grade: null, d: 0
        });
        /* v9.31 — 시범(듣기) 구간 음표 시각. 예전엔 듣기 가이드가 «내 턴» 시각(tapStart)으로
           예약돼 시범 구간이 통째로 무음이었다 → 듣기 시작(listenStart) 기준으로 따로 잡는다 */
        guides.push({ t: G.listenStart + (si * 4 + it.pInBar) * G.spb + off, acc: it.note ? it.note.acc : 0.7 });
      });
    });
    G.onsets = out;
    G.guides = guides;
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
    if (!keepTrial) { G.trial = { failed: false, streak: 0, twoBar: false, gaveUp: false }; }
    /* v9.19 — 정현호 님 ⑥: 한 번 실패한 뒤의 재도전은 «같은 리듬 2마디를 한 번에».
       (예전엔 1마디를 두 번 연속 성공해야 해서, 잘 친 판을 또 시켜야 했다) */
    G.show = G.trial.twoBar ? twoBarShow(G.baseShow || G.show) : (G.baseShow || G.show);

    G.marks = [];
    G.extra = 0;
    G.judge = null;
    G.res = null;
    G.attempt++;
    var slots = slotsOf(G.show);
    G.bars = slots.length || 1;
    try { paintHead(); } catch (e) { /* noop */ }   /* v9.19 — 두 마디로 바뀌면 상단 마디 수도 갱신 */
    G.spb = 60 / (G.show.bpm || 90);
    var ctx = A.ctx;
    var now = ctx ? ctx.currentTime : 0;
    G.t0 = now + 0.26;
    G.countStart = G.t0;
    /* v8.92 — 1·2·3·Come on! 카운트 음성 대신 「Drop the beat!」 인트로 → 바로 👂 듣기 */
    dropWarm();
    G.dropDone = false;
    /* v9.00 — 정현호 님: 시범을 보여 주기 전에 「딱·딱·딱·딱」(4박) 카운트가 먼저 나야
       우리 턴이 언제 오는지 안다. 드롭 인트로 → 4박 카운트 → 시범 → 내 턴. */
    G.clickStart = G.countStart + dropDur() + 0.06;
    G.clicksDone = false;
    G.listenStart = G.clickStart + 4 * G.spb + 0.06;
    G.tapStart = G.listenStart + G.bars * 4 * G.spb;
    G.endTime = G.tapStart + G.bars * 4 * G.spb;
    G.bar = 0;
    G.dispBar = 0;
    G.nextBar = 0;
    G.nextCount = 0;
    G.nextGuide = 0;
    /* v9.19 — 배경 비트의 마디 기준 = 듣기(패턴) 첫 박 (카운트·드롭 인트로에는 비트 없음) */
    G.beat0 = G.listenStart;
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
    applyBeat();      /* v9.19 — 켜고 끄는 즉시 반영 (예전엔 시도 시작 때만 계산) */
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
  /* v9.19 — 중앙 카운트 팝업: 4 · 3 · 2 · 1 을 한 박씩 크게 (메트로놈 «딱» 과 같은 순간) */
  function countPop(n) {
    var el = $('#g90CountPop');
    if (!el) return;
    if (!n) {
      el.classList.remove('on', 'pulse');
      el.setAttribute('data-n', '');
      return;
    }
    if (el.getAttribute('data-n') === String(n)) return;
    el.setAttribute('data-n', String(n));
    var b = el.querySelector('b');
    if (b) b.textContent = String(n);
    el.classList.add('on');
    el.classList.remove('pulse');
    void el.offsetWidth;
    el.classList.add('pulse');
  }

  function hideGo() {
    var b = $('#g90Go');
    if (!b) return;
    b.classList.remove('on');
    clearTimeout(G.goT);
    G.goT = setTimeout(function () { var x = $('#g90Go'); if (x && !x.classList.contains('on')) x.hidden = true; }, 220);
  }

  /* ---- v9.00 — 시범 전 4박 카운트 «딱» (나무 막대소리) ---- */
  function countClick(t, accent) {
    if (!A.ctx) return;
    /* v9.31 — A.beat 은 비트 OFF 일 때 gain 0 이라 카운트 소리가 통째로 묻혔다.
       비트 설정과 무관한 A.click 으로 보낸다 */
    var out = A.click || A.guide || A.master || A.ctx.destination;
    try {
      osc('square', accent ? 1760 : 1230, t, 0.045, accent ? 0.5 : 0.36, out, accent ? 900 : 700);
      noiseHit(t, 0.018, 'highpass', 3200, 1.1, 0.10, out);
    } catch (e) { /* noop */ }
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
        var tb = G.beat0 + G.nextBar * 4 * G.spb;   /* v9.19 — 비트 마디를 «패턴 첫 박»에 맞춘다 */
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
    /* v9.00 — 시범 전 4박 카운트 (딱·딱·딱·딱) */
    if (!G.clicksDone && G.clickStart && now >= G.clickStart - 0.16) {
      G.clicksDone = true;
      for (var ci = 0; ci < 4; ci++) countClick(G.clickStart + ci * G.spb, ci === 0);
    }
    /* 듣기(시범) 가이드 — 듣기 시작 시각 기준으로 예약된 음표 타이밍마다 «딱» */
    guard = 0;
    while (guard++ < 64) {
      var gd = G.guides[G.nextGuide];
      if (!gd) break;
      if (gd.t > horizon) break;
      if (gd.t > now - 0.04) guide(gd.t, gd.acc >= 0.8);
      G.nextGuide++;
    }
  }

  function frame() {
    if (!G.open || !A.ctx) return;
    if (G.phase === 'result' || G.phase === 'idle') return;
    var t = nowA();                       /* v9.19 — 귀로 들리는 시각으로 그린다 (소리·그림 싱크) */
    var slots = slotsOf(G.show);
    if (t < G.listenStart) {
      gridPhaseSet('count');
      gridCount(t);
      /* v9.00 — 드롭 인트로 → 4박 카운트(4·3·2·1) 표시 */
      if (G.clickStart && t >= G.clickStart - 0.02) {
        var beatN = Math.max(1, Math.min(4, Math.floor((t - G.clickStart) / G.spb) + 1));
        setPhase('count', '🎧 4박 카운트 ' + new Array(4).fill('○').map(function (_, i) { return i < beatN ? '●' : '○'; }).join(''), 'count');
        capText('딱 · 딱 · 딱 · 딱', '네 박자 카운트 뒤에 시범이 시작돼요');
        countPop(5 - beatN);          /* v9.19 — 4 · 3 · 2 · 1 을 화면 가운데 크게 */
      } else {
        setPhase('count', '🎤 Drop the beat!', 'count');
        capText('Drop the beat!', '이번에 칠 리듬을 미리 봐 두세요');
        countPop(0);
      }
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
      countPop(0);                       /* 듣기로 넘어가면 중앙 카운트는 사라진다 */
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
    G.beat0 = G.tapStart; G.nextBar = 0;   /* v9.19 — 스킵 뒤에도 비트가 내 마디에 물린다 */
    countPop(0);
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

  /* v9.39 — 두 마디의 음표가 완전히 같은지 (재도전 «같은 리듬 두 마디»처럼 같은 마디가 한 번 더 나오는 경우) */
  function sameBarNotes(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) {
      if (Math.abs((a[i].pInBar || 0) - (b[i].pInBar || 0)) > 1e-3) return false;
      var aa = a[i].note ? (a[i].note.acc == null ? 0.7 : a[i].note.acc) : 0.7;
      var ba = b[i].note ? (b[i].note.acc == null ? 0.7 : b[i].note.acc) : 0.7;
      if (Math.abs(aa - ba) > 1e-3) return false;
      if (((a[i].note && a[i].note.o) || 0) !== ((b[i].note && b[i].note.o) || 0)) return false;
    }
    return true;
  }
  function nextBeatNotes() {
    if (!G.show) return null;
    var slots = slotsOf(G.show);
    if (!slots.length) return null;
    var bar = Math.max(0, G.dispBar | 0);
    if (bar + 1 < slots.length) {
      var cur = slots[bar], sl = slots[bar + 1];
      var curItems = (cur.pat && cur.pat.byBar && cur.pat.byBar[cur.idx]) || [];
      var nxItems = (sl.pat && sl.pat.byBar && sl.pat.byBar[sl.idx]) || [];
      /* «같은 마디 반복» 은 재도전 «같은 리듬 두 마디»(twoBar)일 때만 — 진짜 2마디 패턴(p14 처럼 두 마디 음표가 같아도)은 「다음 2/2마디」 */
      var same = !!G.show.twoBar && sameBarNotes(curItems, nxItems);
      return {
        label: '다음 ' + (bar + 2) + '/' + slots.length + '마디' + (same ? ' · 같은 마디 반복' : ''),
        same: same, inShow: true,
        items: nxItems
      };
    }
    if (G.mode === 'train' && G.show.kind === 'pattern') {
      var nx = nextPattern();
      if (nx && nx.byBar && nx.byBar[0]) {
        return { label: '다음 리듬 · ' + (nx.ko || ''), items: nx.byBar[0], nextPat: true };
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
    /* v9.19 — 정현호 님 ⑥ 규칙
         ① 첫 시도에 80%↑ → 통과
         ② 첫 시도 실패 → 재도전은 «같은 리듬 두 마디를 한 번에» (그 두 마디 전체 80%↑면 통과)
         ③ 두 마디 재도전도 실패 → 「오늘은 여기까지」 — 오늘 기록은 패스로 남기고
            (마스터는 아님) 이 리듬은 내일 다시 나온다
         ④ 이미 두 마디로 난이도가 올라간 판이면 넘어간다 (연속 성공 규칙 없음) */
    var advance = false, giveUp = false;
    if (!G.trial.twoBar) {
      if (r.pass) advance = true;
      else { G.trial.failed = true; G.trial.twoBar = true; }   /* 다음 시도는 «두 마디 한 번에» */
    } else if (r.pass) {
      advance = true;
    } else {
      giveUp = true;
      G.trial.gaveUp = true;
    }
    G.trial.streak = advance ? 2 : (G.trial.twoBar ? 0 : 0);
    r.advance = advance;
    r.giveUp = giveUp;
    r.twoBar = !!G.trial.twoBar;
    r.streak = advance ? 2 : 0;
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
    countPop(0);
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
    if (G.mode === 'daily' && (advance || giveUp)) {
      /* 데일리는 통과 즉시 결과를 보여 주고 데일리로 돌아간다 */
      clearTimeout(G.autoT);
      G.autoT = setTimeout(function () { var b = $('#g90Res [data-g90="go"]'); if (b) b.click(); }, giveUp ? 3800 : 2600);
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
    var next = adv ? (G.mode === 'daily' ? '데일리로 돌아가기' : (nextPattern() ? '다음 리듬 →' : '훈련소로'))
      : (r.giveUp ? (G.mode === 'daily' ? '데일리로 돌아가기' : '훈련소로') : '훈련소로');
    var streakTx = adv
      ? (r.twoBar ? '🔥 <b>두 마디</b> 모두 통과! — 다음으로' : '✅ 첫 시도 통과! — 다음으로')
      : (r.giveUp
          ? '🌙 오늘은 여기까지 — 오늘 기록은 <b>패스</b>, 이 리듬은 <b>내일 다시</b> 나와요'
          : '🔁 재도전 · 같은 리듬 <b>두 마디</b>를 한 번에 — 모두 맞히면 통과');
    var cls = adv ? 'done' : (r.giveUp ? '' : 'hot');
    res.innerHTML =
      '<div class="g90-res-card">' +
        '<div class="g90-res-hd"><b>🥁 ' + esc(G.show ? G.show.title : '리듬') + '</b>' +
          '<span class="g90-verdict ' + (r.giveUp ? 'giveup' : (r.pass ? 'pass' : 'fail')) + '">' +
            (r.giveUp ? 'PASS TODAY' : (r.pass ? 'PASS 80%↑' : 'RETRY')) + '</span></div>' +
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
          (r.giveUp ? '' : '<button class="again" type="button" data-g90="again">같은 리듬 다시</button>') +
          '<button class="go" type="button" data-g90="go">' + next + '</button>' +
        '</div>' +
      '</div>';
    res.hidden = false;
  }

  function streakUI() {
    var el = $('#g90Streak');
    if (!el) return;
    if (!G.trial.twoBar) { el.hidden = true; return; }
    el.hidden = false;
    el.className = 'g90-streak hot';
    el.innerHTML = '🔁 재도전 · 같은 리듬 <b>두 마디</b>를 한 번에 — 모두 맞히면 통과';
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
  /* v9.19 — 재도전용 «두 마디» 쇼: 지금 리듬을 두 마디 연속으로 (한 번에 판정) */
  function twoBarShow(show) {
    if (!show) return show;
    var slots = slotsOf(show);
    if (slots.length >= 2) return show;
    if (!slots.length) return show;
    var out = [];
    for (var i = 0; i < 2; i++) out.push({ pat: slots[0].pat, idx: slots[0].idx });
    return { id: show.id, kind: show.kind, title: show.title, lv: show.lv, bpm: show.bpm,
      slots: out, meta: show.meta, twoBar: true };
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
    G.baseShow = show;                    /* v9.19 — 두 마디 재도전의 원본 */
    G.dailyQ = opts.q || null;
    G.dailyDone = opts.done || null;
    var el = $('#g90Play');
    if (el) el.hidden = false;
    var back = $('#g90Play [data-g90="back"]');
    if (back) back.textContent = G.mode === 'daily' ? '← 데일리' : '← 훈련소';
    /* v9.33 — 랩 박자 훈련소·데일리 레슨 리듬 공통: 들어가면 메트로놈(비트) 기본 ON.
       (지난번에 껐거나 저장값이 none 이어도 진입 기본값은 ON · 게임 중 상단 버튼으로 끌 수 있다) */
    if (CFG.genre === 'none') { CFG.genre = 'boombap'; saveCfg(); }
    /* v9.33 — LP 판 위 음표 타이밍 직선(눈금선) 제거: 진입할 때 항상 OFF */
    if (CFG.grid) { CFG.grid = false; saveCfg(); }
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
    /* v9.39 — «다음 리듬»을 눌러도 시작 시도가 G.baseShow(원래 패턴)로 되돌려버려
       예고 마디가 약속한 다음 리듬이 영영 안 나오던 버그. 새 패턴을 기준으로 갈아 끼운다. */
    G.baseShow = show;
    paintHead();
    pickDisc();
    startAttempt(false);
  }

  /* ======================================================================
     7. 입력
     ====================================================================== */
  function tapNow(ev) {
    /* v9.39 — 같은 터치가 pointerdown→ click(또는 키보드 중복)으로 두 번 들어와도 한 번만 판정 */
    var pn = (window.performance && performance.now) ? performance.now() : Date.now();
    if (G.tapStamp && pn - G.tapStamp < 45) return;
    G.tapStamp = pn;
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
    var lat = outLat();                  /* v9.19 — 화면과 같은 «출력 지연» 보정 (예전엔 90ms 로 잘라 둠) */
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
    /* v9.39 — 정현호 님: 「LP판 말고 화면 아무 데나 눌러도 되게 해 줘」
       따라 치기(phase=tap) 중에는 상단 제어 버튼·시트·결과 카드·GO 배너만 빼고 화면 어디를 눌러도
       LP 중앙 착지 탭과 똑같이 판정한다 (LP 자체는 위의 LP 핸들러가 받는다). */
    root.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button !== 0) return;
      if (!G.open || G.phase !== 'tap') return;
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#g90LP')) return;
      if (t.closest('button, a, input, select, textarea, [data-g90], #g90Genres, #g90Res, #g90CountPop, #g90Go')) return;
      e.preventDefault();
      tapNow(e);
    }, { passive: false });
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

  /* v9.38 — 🎼 노래방식 부채꼴 리듬 탭(v938-fan-rhythm.js)이 읽는 스냅샷 — 상태는 건드리지 않는다 */
  function fanState() {
    if (!G.open || !G.show) return null;
    var slots = slotsOf(G.show).map(function (sl) {
      return {
        id: sl.pat.id, ko: sl.pat.ko, no: sl.pat.no || 1, idx: sl.idx,
        notes: ((sl.pat && sl.pat.byBar && sl.pat.byBar[sl.idx]) || []).map(function (it) {
          return { p: it.pInBar, acc: it.note ? it.note.acc : 0.7, o: it.note ? (it.note.o || 0) : 0 };
        })
      };
    });
    var nx = nextBeatNotes();
    return {
      open: G.open, phase: G.phase, mode: G.mode, id: G.show.id, kind: G.show.kind,
      title: G.show.title, lv: G.show.lv, bpm: G.show.bpm, spb: G.spb, bars: G.bars,
      dispBar: G.dispBar, now: nowA(),
      listenStart: G.listenStart, tapStart: G.tapStart, endTime: G.endTime,
      countStart: G.countStart, clickStart: G.clickStart,
      slots: slots,
      next: nx ? {
        label: nx.label, inShow: (nx.inShow != null ? nx.inShow : (G.dispBar + 1 < G.bars)),
        same: !!nx.same, nextPat: !!nx.nextPat,
        notes: (nx.items || []).map(function (it) { return { p: it.pInBar, acc: it.note ? it.note.acc : 0.7, o: it.note ? (it.note.o || 0) : 0 }; })
      } : null,
      onsets: G.onsets.map(function (o) { return { bar: o.bar, p: o.p, acc: o.acc, o: o.o, t: o.t, grade: o.grade, d: o.d }; }),
      guides: G.guides.map(function (g) { return { t: g.t, acc: g.acc }; })
    };
  }

  window.YH890 = {
    fan: fanState,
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
      } catch (e) { if (window.console) console.error('YH890.paperSvg', e); return ''; }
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
      /* v9.43 — 리듬 훈련소 패턴(랩 94 + 심화 8)은 «연호 그루브 바운스» 엔진으로 연다.
         중간 테스트(ttest)·데일리(openDaily)는 기존 LP 화면 그대로. */
      if (kind === 'pat' && window.YHGB && YHGB.canPlay && YHGB.canPlay(id)) { YHGB.open(id); return; }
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
