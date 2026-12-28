/* ==========================================================================
   연호 스튜디오 v9.37 (2026-12-25) — 🎯 흐름 속 오답 찾기 (화음 · 대선율 실전)
   --------------------------------------------------------------------------
   "정답은 없지만 오답은 있다" —
     4마디(4코드) 진행 위에 얹은 보기 4개 중, 반음이 부딪혀 어긋나는
     ‘오답’ 하나만 귀로 골라내는 새 화음 실전 퀴즈.

   · 문제: 조성 다른 4코드 진행 8가지 (C–G–Am–F 등) · 따뜻한 피아노/패드
   · 보기: 4개(①②③④) — 자연스러운 대선율 3개 + 확실한 불협 오답 1개
     (메이저 코드 위 ♭3 충돌 · 마이너 코드 위 ♮3 충돌 · 근음 반음 ♭9 충돌만 사용 —
      #11 같은 의도적 텐션은 쓰지 않는다)
   · 해설: 어느 마디·어느 코드에서 무슨 음이 왜 부딪혔는지 초보 눈높이 한 줄
   · 비교: 자연스러운 보기 ↔ 오답 보기 바로 비교 듣기
   · 입구: ① 데일리 화음 「이론 1장」 카드(.v894-card) 아래 .v937-entry
           ② 화음 및 기교(harmonyRoot) 탭 아래 .v937-hxbanner
   · 기존 1단계(화음 이름·코드 이름·빠진 음)와 v9.36 리듬 6장르는 건드리지 않는다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH937) return;

  var doc = document;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  var NUMS = ['①', '②', '③', '④'];

  /* ========================================================================
     1. 문제 은행 — 4코드 진행 8가지
     opts: notes = 4마디에 한 음씩 얹는 대선율 (MIDI)
           bad:true 인 보기가 오답 · bar(0~3) · note(한글 음이름) · explain(해설)
           twin: 비교 듣기에 쓸 ‘한 음만 다른’ 자연스러운 보기 인덱스
     ======================================================================== */
  var BANK = [
    { /* 1 */ id: 'cgamf', keyLabel: '다장조 (C)', bpm: 92,
      prog: [{ n: 'C', root: 0, k: 'maj' }, { n: 'G', root: 7, k: 'maj' }, { n: 'Am', root: 9, k: 'min' }, { n: 'F', root: 5, k: 'maj' }],
      opts: [
        { notes: [76, 74, 72, 69] },                                   /* E5 D5 C5 A4 */
        { notes: [67, 71, 76, 72] },                                   /* G4 B4 E5 C5 */
        { notes: [72, 74, 76, 77] },                                   /* C5 D5 E5 F5 */
        { notes: [76, 74, 73, 69], bad: true, bar: 2, chord: 'Am', note: '도♯', twin: 0,
          explain: '3번 마디 <b>Am</b> 코드 위에 <b>도♯</b>이 들어갔어요 — Am의 3음은 <b>도</b>인데, 반음 위에서 부딪혀 어긋나게 들려요.' }
      ] },
    { /* 2 */ id: 'gdEmc', keyLabel: '사장조 (G)', bpm: 96,
      prog: [{ n: 'G', root: 7, k: 'maj' }, { n: 'D', root: 2, k: 'maj' }, { n: 'Em', root: 4, k: 'min' }, { n: 'C', root: 0, k: 'maj' }],
      opts: [
        { notes: [74, 78, 79, 76] },                                   /* D5 F♯5 G5 E5 */
        { notes: [71, 74, 76, 79] },                                   /* B4 D5 E5 G5 */
        { notes: [74, 69, 71, 72] },                                   /* D5 A4 B4 C5 */
        { notes: [74, 78, 79, 75], bad: true, bar: 3, chord: 'C', note: '미♭', twin: 0,
          explain: '4번 마디 <b>C</b> 코드 위에 <b>미♭</b>이 들어갔어요 — C의 3음은 <b>미</b>인데, 반음 아래에서 부딪혀 어긋나게 들려요.' }
      ] },
    { /* 3 */ id: 'fcdmb', keyLabel: '바장조 (F)', bpm: 90,
      prog: [{ n: 'F', root: 5, k: 'maj' }, { n: 'C', root: 0, k: 'maj' }, { n: 'Dm', root: 2, k: 'min' }, { n: 'B♭', root: 10, k: 'maj' }],
      opts: [
        { notes: [72, 76, 77, 74] },                                   /* C5 E5 F5 D5 */
        { notes: [69, 67, 69, 65] },                                   /* A4 G4 A4 F4 */
        { notes: [81, 79, 77, 74] },                                   /* A5 G5 F5 D5 */
        { notes: [72, 76, 78, 74], bad: true, bar: 2, chord: 'Dm', note: '파♯', twin: 0,
          explain: '3번 마디 <b>Dm</b> 코드 위에 <b>파♯</b>이 들어갔어요 — Dm의 3음은 <b>파</b>인데, 반음 위에서 부딪혀 어긋나게 들려요.' }
      ] },
    { /* 4 */ id: 'amfcg', keyLabel: '가단조 (Am)', bpm: 84,
      prog: [{ n: 'Am', root: 9, k: 'min' }, { n: 'F', root: 5, k: 'maj' }, { n: 'C', root: 0, k: 'maj' }, { n: 'G', root: 7, k: 'maj' }],
      opts: [
        { notes: [76, 72, 76, 74] },                                   /* E5 C5 E5 D5 */
        { notes: [72, 69, 67, 71] },                                   /* C5 A4 G4 B4 */
        { notes: [72, 72, 76, 74] },                                   /* C5 C5 E5 D5 */
        { notes: [73, 72, 76, 74], bad: true, bar: 0, chord: 'Am', note: '도♯', twin: 2,
          explain: '1번 마디 <b>Am</b> 코드 위에 <b>도♯</b>이 들어갔어요 — Am의 3음은 <b>도</b>인데, 반음 위에서 부딪혀 어긋나게 들려요.' }
      ] },
    { /* 5 */ id: 'dabmg', keyLabel: '라장조 (D)', bpm: 96,
      prog: [{ n: 'D', root: 2, k: 'maj' }, { n: 'A', root: 9, k: 'maj' }, { n: 'Bm', root: 11, k: 'min' }, { n: 'G', root: 7, k: 'maj' }],
      opts: [
        { notes: [78, 76, 74, 74] },                                   /* F♯5 E5 D5 D5 */
        { notes: [69, 73, 74, 71] },                                   /* A4 C♯5 D5 B4 */
        { notes: [74, 76, 78, 74] },                                   /* D5 E5 F♯5 D5 */
        { notes: [78, 76, 75, 74], bad: true, bar: 2, chord: 'Bm', note: '레♯', twin: 0,
          explain: '3번 마디 <b>Bm</b> 코드 위에 <b>레♯</b>이 들어갔어요 — Bm의 3음은 <b>레</b>인데, 반음 위에서 부딪혀 어긋나게 들려요.' }
      ] },
    { /* 6 */ id: 'camfg', keyLabel: '다장조 (C)', bpm: 100,
      prog: [{ n: 'C', root: 0, k: 'maj' }, { n: 'Am', root: 9, k: 'min' }, { n: 'F', root: 5, k: 'maj' }, { n: 'G', root: 7, k: 'maj' }],
      opts: [
        { notes: [76, 76, 72, 71] },                                   /* E5 E5 C5 B4 */
        { notes: [67, 72, 69, 74] },                                   /* G4 C5 A4 D5 */
        { notes: [72, 69, 69, 71] },                                   /* C5 A4 A4 B4 */
        { notes: [76, 76, 72, 70], bad: true, bar: 3, chord: 'G', note: '시♭', twin: 0,
          explain: '4번 마디 <b>G</b> 코드 위에 <b>시♭</b>이 들어갔어요 — G의 3음은 <b>시</b>인데, 반음 아래에서 부딪혀 어긋나게 들려요.' }
      ] },
    { /* 7 */ id: 'emcgd', keyLabel: '마단조 (Em)', bpm: 92,
      prog: [{ n: 'Em', root: 4, k: 'min' }, { n: 'C', root: 0, k: 'maj' }, { n: 'G', root: 7, k: 'maj' }, { n: 'D', root: 2, k: 'maj' }],
      opts: [
        { notes: [71, 72, 74, 78] },                                   /* B4 C5 D5 F♯5 */
        { notes: [76, 76, 71, 74] },                                   /* E5 E5 B4 D5 */
        { notes: [67, 72, 74, 78] },                                   /* G4 C5 D5 F♯5 */
        { notes: [68, 72, 74, 78], bad: true, bar: 0, chord: 'Em', note: '솔♯', twin: 2,
          explain: '1번 마디 <b>Em</b> 코드 위에 <b>솔♯</b>이 들어갔어요 — Em의 3음은 <b>솔</b>인데, 반음 위에서 부딪혀 어긋나게 들려요.' }
      ] },
    { /* 8 */ id: 'dbmga', keyLabel: '라장조 (D)', bpm: 100,
      prog: [{ n: 'D', root: 2, k: 'maj' }, { n: 'Bm', root: 11, k: 'min' }, { n: 'G', root: 7, k: 'maj' }, { n: 'A', root: 9, k: 'maj' }],
      opts: [
        { notes: [78, 74, 74, 76] },                                   /* F♯5 D5 D5 E5 */
        { notes: [69, 71, 71, 73] },                                   /* A4 B4 B4 C♯5 */
        { notes: [74, 78, 79, 81] },                                   /* D5 F♯5 G5 A5 */
        { notes: [78, 74, 74, 70], bad: true, bar: 3, chord: 'A', note: '시♭', twin: 0,
          explain: '4번 마디 <b>A</b> 코드 위에 <b>시♭</b>이 들어갔어요 — 근음 <b>라</b>의 한 옥타브 위에서 반음(♭9)으로 부딪혀 어긋나게 들려요.' }
      ] }
  ];

  /* 화음 보이싱 — 근음을 [G3..F♯4](55~66) 안에 두고 3화음 · 베이스는 한 옥타브 아래 */
  function voiceChord(c) {
    var r = 55 + (((c.root - 7) % 12) + 12) % 12;
    var third = c.k === 'min' ? 3 : 4;
    return { n: c.n, root: r, bass: r - 12, notes: [r, r + third, r + 7], k: c.k };
  }
  for (var bi = 0; bi < BANK.length; bi++) {
    var q0 = BANK[bi];
    q0.chords = q0.prog.map(voiceChord);
    q0.badIdx = -1;
    for (var oi0 = 0; oi0 < q0.opts.length; oi0++) if (q0.opts[oi0].bad) q0.badIdx = oi0;
    q0.progText = q0.prog.map(function (c) { return c.n; }).join(' – ');
  }

  /* ========================================================================
     2. 소리 — 따뜻한 피아노/패드 · 4마디 진행 + 대선율
        (모든 함수가 AudioContext 를 인자로 받는다 → OfflineAudioContext 검증 가능)
     ======================================================================== */
  var AC = window.AudioContext || window.webkitAudioContext;
  var AUD = { ctx: null, bus: null, timers: [], token: 0, playing: false };

  function audioCtx() {
    if (!AC) return null;
    if (!AUD.ctx) { try { AUD.ctx = new AC(); } catch (e) { return null; } }
    if (AUD.ctx.state === 'suspended') { try { AUD.ctx.resume(); } catch (e) { /* noop */ } }
    return AUD.ctx;
  }
  function freqOf(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function bassTone(c, dest, midi, at, dur, gain) {
    var f = freqOf(midi), k = gain == null ? 1 : gain;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.19 * k, at + 0.02);
    g.gain.setValueAtTime(0.15 * k, at + Math.min(0.6, dur * 0.5));
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    [[1, 'sine', 1], [2, 'triangle', 0.22]].forEach(function (p) {
      var o = c.createOscillator(), pg = c.createGain();
      o.type = p[1]; o.frequency.value = f * p[0]; pg.gain.value = p[2];
      o.connect(pg); pg.connect(g);
      try { o.start(at); o.stop(at + dur + 0.05); } catch (e) { /* noop */ }
    });
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
    g.connect(lp); lp.connect(dest);
  }
  function padTone(c, dest, midi, at, dur, gain) {
    var f = freqOf(midi), k = gain == null ? 1 : gain;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.085 * k, at + 0.10);
    g.gain.setValueAtTime(0.068 * k, at + Math.max(0.14, dur * 0.45));
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    [[1, 'sine', 1, 0], [2, 'triangle', 0.30, 3]].forEach(function (p) {
      var o = c.createOscillator(), pg = c.createGain();
      o.type = p[1]; o.frequency.value = f * p[0]; o.detune.value = p[3]; pg.gain.value = p[2];
      o.connect(pg); pg.connect(g);
      try { o.start(at); o.stop(at + dur + 0.05); } catch (e) { /* noop */ }
    });
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1900;
    g.connect(lp); lp.connect(dest);
  }
  function melTone(c, dest, midi, at, dur, gain) {
    var f = freqOf(midi), k = gain == null ? 1 : gain;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.24 * k, at + 0.018);
    g.gain.setValueAtTime(0.17 * k, at + Math.min(dur * 0.45, 0.5));
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    [[1, 'sine', 1, 0], [2, 'triangle', 0.36, 4], [3, 'sine', 0.10, 0]].forEach(function (p) {
      var o = c.createOscillator(), pg = c.createGain();
      o.type = p[1]; o.frequency.value = f * p[0]; o.detune.value = p[3]; pg.gain.value = p[2];
      o.connect(pg); pg.connect(g);
      try { o.start(at); o.stop(at + dur + 0.05); } catch (e) { /* noop */ }
    });
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
    g.connect(lp); lp.connect(dest);
  }
  /* 한 번 통과(pass) = 4마디. optIdx < 0 이면 진행(코드)만 */
  function schedulePass(c, dest, q, optIdx, t0, gain) {
    var bar = (60 / q.bpm) * 4;
    for (var i = 0; i < 4; i++) {
      var ch = q.chords[i], at = t0 + i * bar;
      bassTone(c, dest, ch.bass, at, bar * 0.96, gain);
      for (var k = 0; k < ch.notes.length; k++) padTone(c, dest, ch.notes[k], at, bar * 0.92, gain);
      if (optIdx >= 0) melTone(c, dest, q.opts[optIdx].notes[i], at + 0.02, bar * 0.72, gain);
    }
  }
  function mkBus(c, level) {
    var g = c.createGain(); g.gain.value = (level == null ? 0.8 : level); g.connect(c.destination); return g;
  }
  function clearTimers() { AUD.timers.forEach(function (t) { clearTimeout(t); }); AUD.timers = []; }
  function stopAll(silent) {
    AUD.token++;
    clearTimers();
    if (AUD.bus && AUD.ctx) {
      var old = AUD.bus, t = AUD.ctx.currentTime;
      try {
        old.gain.cancelScheduledValues(t);
        old.gain.setValueAtTime(old.gain.value, t);
        old.gain.linearRampToValueAtTime(0.0001, t + 0.06);
      } catch (e) { /* noop */ }
      setTimeout(function () { try { old.disconnect(); } catch (e) { /* noop */ } }, 180);
    }
    AUD.bus = null;
    AUD.playing = false;
    paintPlaying();
    if (!silent) paintStatus('멈췄어요', false);
  }
  /* steps = 은행 순서의 보기 인덱스 배열 (진행만 = -1) */
  function playSeq(q, steps, onStep, onEnd) {
    var c = audioCtx(); if (!c) return false;
    stopAll(true);
    var bus = mkBus(c, 0.8);
    AUD.bus = bus;
    var tok = ++AUD.token;
    var bar = (60 / q.bpm) * 4, pass = bar * 4, gap = 0.55;
    var t = c.currentTime + 0.12;
    var endAt = t;
    steps.forEach(function (oi, k) {
      schedulePass(c, bus, q, oi, t, 1);
      endAt = t + pass;
      if (onStep) AUD.timers.push(setTimeout(function () { if (tok === AUD.token) onStep(oi, k); }, Math.max(0, (t - c.currentTime) * 1000)));
      t += pass + gap;
    });
    AUD.timers.push(setTimeout(function () {
      if (tok !== AUD.token) return;
      AUD.playing = false; paintPlaying();
      if (onEnd) onEnd();
    }, Math.max(0, (endAt - c.currentTime) * 1000 + 80)));
    AUD.playing = true;
    paintPlaying();
    return true;
  }
  /* 검증용 — OfflineAudioContext 에 같은 그래프를 렌더 */
  function renderOffline(qi, oi, sr) {
    var q = BANK[qi];
    sr = sr || 44100;
    var pass = (60 / q.bpm) * 4 * 4;
    var OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OC) return null;
    var oc = new OC(1, Math.ceil(sr * (pass + 0.9)), sr);
    var bus = oc.createGain(); bus.gain.value = 0.8; bus.connect(oc.destination);
    schedulePass(oc, bus, q, oi == null ? -1 : oi, 0.05, 1);
    return oc.startRendering();
  }

  /* ========================================================================
     3. 화면 — 전체 덮개 (#v937Root)
     ======================================================================== */
  var ROOT = null, BODY = null, COUNT = null, DOTS = null;
  var ST = { on: false, view: 'intro', session: null, idx: 0, answered: false, picked: -1, correct: 0, log: [] };
  var TOK = 0;

  function paintPlaying() {
    if (!ROOT) return;
    var st = $('#v937Stop'); if (st) st.hidden = !AUD.playing;
    var pa = $('#v937PlayAll'); if (pa) pa.style.opacity = AUD.playing ? '0.55' : '1';
  }
  function paintStatus(txt, eq) {
    var s = $('#v937Status'); if (!s) return;
    s.innerHTML = (eq ? '<span class="v937-eq" aria-hidden="true"><i></i><i></i><i></i></span>' : '') + '<span>' + (txt || '') + '</span>';
  }
  function clearListenOn() { $$('.v937-opt .v937-listen').forEach(function (b) { b.classList.remove('on'); }); }

  function paintCount() {
    if (!COUNT) return;
    if (ST.view === 'question' && ST.session) COUNT.textContent = (ST.idx + 1) + ' / ' + ST.session.length;
    else if (ST.view === 'result') COUNT.textContent = '결과';
    else COUNT.textContent = '6문제';
  }
  function paintDots() {
    if (!DOTS) return;
    var total = (ST.session && ST.session.length) || 6;
    var html = '';
    for (var i = 0; i < total; i++) {
      var cls = '';
      if (ST.view === 'question') {
        if (i < ST.idx) cls = (ST.log[i] && ST.log[i].ok) ? 'done' : 'no';
        else if (i === ST.idx) cls = ST.answered ? ((ST.picked === ST.session[i].ansPos) ? 'done' : 'no') : 'now';
      } else if (ST.view === 'result') {
        cls = (ST.log[i] && ST.log[i].ok) ? 'done' : 'no';
      }
      html += '<i class="' + cls + '"></i>';
    }
    DOTS.innerHTML = html;
  }

  function ensureRoot() {
    if (ROOT) return ROOT;
    ROOT = doc.createElement('div');
    ROOT.id = 'v937Root';
    ROOT.hidden = true;
    ROOT.innerHTML = '<div class="v937-wrap" role="dialog" aria-modal="true" aria-label="흐름 속 오답 찾기">' +
      '<header class="v937-top">' +
        '<button class="v937-pill" id="v937Close" type="button" aria-label="나가기">← 나가기</button>' +
        '<div class="v937-ttl"><b>🎯 흐름 속 오답 찾기</b><span>4코드 진행 위에서 ‘삐끗’ 하나 찾기</span></div>' +
        '<span class="v937-count" id="v937Count">6문제</span>' +
      '</header>' +
      '<div class="v937-dots" id="v937Dots" aria-hidden="true"></div>' +
      '<div class="v937-body" id="v937Body"></div>' +
      '<div class="v937-foot">VOICE ART · YEONHO STUDIO<small>보이스 아트 연호 스튜디오</small></div>' +
      '</div>';
    doc.body.appendChild(ROOT);
    BODY = $('#v937Body', ROOT); COUNT = $('#v937Count', ROOT); DOTS = $('#v937Dots', ROOT);
    ROOT.addEventListener('click', onRootClick);
    return ROOT;
  }

  function open() {
    ensureRoot();
    ST.on = true; ROOT.hidden = false;
    renderIntro();
  }
  function close() {
    stopAll(true);
    ST.on = false;
    if (ROOT) ROOT.hidden = true;
  }

  /* ---------------- 인트로 ---------------- */
  function renderIntro() {
    ST.view = 'intro'; ST.session = null; ST.idx = 0; ST.answered = false; ST.picked = -1; ST.correct = 0; ST.log = [];
    paintCount(); paintDots();
    BODY.innerHTML =
      '<div class="v937-intro">' +
        '<span class="v937-kick">🎯 화음 실전 · 4코드 흐름</span>' +
        '<h2>정답은 여러 개,<br>오답은 딱 하나예요</h2>' +
        '<p class="v937-lead">실제 <b>4마디 코드 진행</b>이 흘러요. 그 위에 얹은 <b>보기 4개</b> 중 — 반음이 부딪혀 ‘어? 삐끗!’ 하고 들리는 <b>오답 하나</b>만 찾아요.</p>' +
        '<ul class="v937-rules">' +
          '<li class="ok"><em>🎵</em><div>자연스러운 보기 3개<small>코드톤 · 자연스러운 3도·5도·6도 · 다이어토닉 경과음</small></div></li>' +
          '<li class="no"><em>💥</em><div>오답 보기 1개<small>특정 코드 위에서 반음이 부딪히는 소리</small></div></li>' +
        '</ul>' +
        '<button class="v937-playall" id="v937Start" type="button" style="margin-top:13px;width:100%">🎧 시작하기 — 6문제</button>' +
      '</div>';
  }

  /* ---------------- 세션 ---------------- */
  function newSession() {
    var pool = shuffle(BANK.slice()).slice(0, 6);
    ST.session = pool.map(function (q) {
      var order = shuffle([0, 1, 2, 3]);
      return { qi: BANK.indexOf(q), order: order, ansPos: order.indexOf(q.badIdx) };
    });
    ST.idx = 0; ST.correct = 0; ST.log = [];
    renderQuestion();
  }

  function renderQuestion() {
    stopAll(true);
    var cur = ST.session[ST.idx], q = BANK[cur.qi], total = ST.session.length;
    ST.view = 'question'; ST.answered = false; ST.picked = -1;
    var optsHtml = cur.order.map(function (oi, i) {
      return '<div class="v937-opt" data-i="' + i + '">' +
        '<span class="v937-num" aria-hidden="true">' + NUMS[i] + '</span>' +
        '<button class="v937-listen" type="button" data-v937-listen="' + i + '" aria-label="보기 ' + NUMS[i] + ' 듣기">▶ 보기 듣기</button>' +
        '<button class="v937-pick" type="button" data-v937-pick="' + i + '" aria-label="보기 ' + NUMS[i] + '이(가) 오답">이게 오답!</button>' +
        '</div>';
    }).join('');
    BODY.innerHTML =
      '<div class="v937-q">' +
        '<div class="v937-qhd"><span>🎯 흐름 속 오답 찾기</span><b>문제 ' + (ST.idx + 1) + ' / ' + total + '</b></div>' +
        '<h2 class="v937-h">이 <b>4코드 진행</b> 위에 얹은 보기 중, 반음이 부딪혀 <b>어긋난 오답 하나</b>를 찾아요</h2>' +
        '<div class="v937-progcard">' +
          '<span class="v937-progn">' + q.prog.map(function (c) { return esc(c.n); }).join(' <i>–</i> ') + '</span>' +
          '<span class="v937-progm">' + esc(q.keyLabel) + ' · <b>' + q.bpm + ' BPM</b> · 4마디</span>' +
        '</div>' +
        '<div class="v937-playrow">' +
          '<button class="v937-playall" id="v937PlayAll" type="button">🎧 보기 차례대로 듣기</button>' +
          '<button class="v937-playbase" id="v937PlayBase" type="button">🎹 진행만</button>' +
          '<button class="v937-stop" id="v937Stop" type="button" hidden>⏹ 정지</button>' +
        '</div>' +
        '<div class="v937-status" id="v937Status" aria-live="polite"><span>진행과 보기를 번갈아 들으며 ‘오답’을 찾아요</span></div>' +
        '<div class="v937-opts" id="v937Opts">' + optsHtml + '</div>' +
      '</div>';
    BODY.scrollTop = 0;
    paintCount(); paintDots(); paintPlaying();
  }

  /* ---------------- 듣기 ---------------- */
  function playAll() {
    if (ST.view !== 'question') return;
    var cur = ST.session[ST.idx], q = BANK[cur.qi];
    clearListenOn();
    paintStatus('진행 + 보기 차례로 듣는 중…', true);
    playSeq(q, cur.order.slice(), function (oi, k) {
      clearListenOn();
      var lb = $('.v937-opt[data-i="' + k + '"] .v937-listen');
      if (lb) lb.classList.add('on');
      paintStatus('보기 ' + NUMS[k] + ' 듣는 중 (' + (k + 1) + '/4)', true);
    }, function () { clearListenOn(); paintStatus('다 들었어요 — 오답 하나를 골라요', false); });
  }
  function playBase() {
    if (ST.view !== 'question') return;
    var cur = ST.session[ST.idx], q = BANK[cur.qi];
    clearListenOn();
    paintStatus('4코드 진행만 듣는 중…', true);
    playSeq(q, [-1], null, function () { paintStatus('진행만 들었어요 — 보기를 하나씩 들어 보세요', false); });
  }
  function listenOpt(i) {
    if (ST.view !== 'question') return;
    var cur = ST.session[ST.idx], q = BANK[cur.qi];
    if (!cur.order[i] && cur.order[i] !== 0) return;
    clearListenOn();
    var lb = $('.v937-opt[data-i="' + i + '"] .v937-listen');
    if (lb) lb.classList.add('on');
    paintStatus('보기 ' + NUMS[i] + ' 듣는 중…', true);
    playSeq(q, [cur.order[i]], null, function () { clearListenOn(); paintStatus('보기 ' + NUMS[i] + ' 끝 — 다른 보기도 들어 보세요', false); });
  }

  /* ---------------- 채점 ---------------- */
  function pick(i) {
    if (ST.view !== 'question' || ST.answered) return;
    var cur = ST.session[ST.idx], q = BANK[cur.qi];
    var ok = (i === cur.ansPos);
    ST.answered = true; ST.picked = i;
    if (ok) ST.correct++;
    ST.log[ST.idx] = { ok: ok, ansPos: cur.ansPos, picked: i, qi: cur.qi };
    $$('.v937-opt').forEach(function (el) {
      var j = +el.getAttribute('data-i');
      if (j === cur.ansPos) el.classList.add('is-ans');
      if (j === i && !ok) el.classList.add('is-miss');
      var pb = el.querySelector('.v937-pick'); if (pb) pb.disabled = true;
    });
    try {
      if (window.YH_SFX && YH_SFX.play) YH_SFX.play(ok ? 'confirm' : 'wrong');
    } catch (e) { /* noop */ }
    var bad = q.opts[q.badIdx];
    var fb = doc.createElement('div');
    fb.className = 'v937-fb ' + (ok ? 'ok' : 'no');
    fb.id = 'v937Fb';
    fb.innerHTML =
      '<div class="v937-fbh"><b>' + (ok ? '✓ 정답!' : '✗ 아쉬워요') + '</b>' +
        '<span>' + (ok ? ('그 보기가 오답이에요 — ' + NUMS[cur.ansPos] + '번') : ('오답은 ' + NUMS[cur.ansPos] + '번이에요')) + '</span></div>' +
      '<p>' + bad.explain + '</p>' +
      '<div class="v937-fbnote">정답(어울리는 보기)은 여러 개, 오답은 하나 — 이 진행·분위기에선 반음이 부딪혀 어긋나게 들려요.</div>' +
      '<div class="v937-fbacts">' +
        '<button class="v937-cmp" id="v937Compare" type="button">🔁 자연스러운 보기 ↔ 오답 보기 비교 듣기</button>' +
        '<button class="v937-next" id="v937Next" type="button">' + (ST.idx + 1 >= ST.session.length ? '결과 보기 →' : '다음 문제 →') + '</button>' +
      '</div>';
    BODY.appendChild(fb);
    paintDots();
    try { fb.scrollIntoView({ behavior: 'smooth', block: 'end' }); } catch (e) { /* noop */ }
  }

  function compare() {
    if (!ST.answered) return;
    var cur = ST.session[ST.idx], q = BANK[cur.qi];
    var twin = q.opts[q.badIdx].twin;
    if (twin == null) twin = 0;
    clearListenOn();
    var btn = $('#v937Compare'); if (btn) btn.classList.add('on');
    paintStatus('자연스러운 보기 듣는 중…', true);
    playSeq(q, [twin, q.badIdx], function (oi, k) {
      paintStatus(k === 0 ? '자연스러운 보기 듣는 중…' : '오답 보기 듣는 중…', true);
    }, function () { clearListenOn(); if (btn) btn.classList.remove('on'); paintStatus('자연스러운 보기 → 오답 보기, 차이가 들리나요?', false); });
  }

  function next() {
    if (ST.idx + 1 >= ST.session.length) { renderResult(); return; }
    ST.idx++;
    renderQuestion();
  }

  /* ---------------- 결과 ---------------- */
  function renderResult() {
    stopAll(true);
    ST.view = 'result';
    var total = ST.session.length, n = ST.correct;
    var list = ST.log.map(function (r, i) {
      var q = BANK[r.qi];
      return '<li><b>' + (r.ok ? '✓' : '✗') + '</b><span>' + esc(q.progText) + ' · ' + esc(q.keyLabel) + '</span>' +
        '<em class="' + (r.ok ? 'ok' : 'no') + '">' + (r.ok ? '정답' : ('오답 ' + NUMS[r.ansPos])) + '</em></li>';
    }).join('');
    BODY.innerHTML =
      '<div class="v937-result" id="v937Result">' +
        '<div class="v937-res-em">' + (n === total ? '🏆' : (n >= total - 1 ? '🎉' : '💪')) + '</div>' +
        '<h2>' + total + '문제 중 ' + n + '개 정답!</h2>' +
        '<p>' + (n === total ? '전부 맞혔어요 — 흐름 속 반음이 귀에 꽂히기 시작했어요.' : '반음이 부딪히는 자리만 기억해 두면 금방 늘어요.') + '</p>' +
        '<ul class="v937-reslist">' + list + '</ul>' +
        '<div class="v937-resacts">' +
          '<button class="v937-again" id="v937Again" type="button">🔁 한 번 더 (새 진행)</button>' +
          '<button class="v937-exit" id="v937Exit" type="button">← 나가기</button>' +
        '</div>' +
      '</div>';
    BODY.scrollTop = 0;
    paintCount(); paintDots();
  }

  /* ---------------- 클릭 ---------------- */
  function onRootClick(e) {
    var t = e.target; if (!t || !t.closest) return;
    var b;
    if ((b = t.closest('#v937Close')) || (b = t.closest('#v937Exit'))) { e.preventDefault(); close(); return; }
    if (t.closest('#v937Start') || t.closest('#v937Again')) { e.preventDefault(); newSession(); return; }
    if (t.closest('#v937PlayAll')) { e.preventDefault(); playAll(); return; }
    if (t.closest('#v937PlayBase')) { e.preventDefault(); playBase(); return; }
    if (t.closest('#v937Stop')) { e.preventDefault(); stopAll(true); clearListenOn(); paintStatus('멈췄어요', false); return; }
    if ((b = t.closest('[data-v937-listen]'))) { e.preventDefault(); listenOpt(+b.getAttribute('data-v937-listen')); return; }
    if ((b = t.closest('[data-v937-pick]'))) { e.preventDefault(); pick(+b.getAttribute('data-v937-pick')); return; }
    if (t.closest('#v937Compare')) { e.preventDefault(); compare(); return; }
    if (t.closest('#v937Next')) { e.preventDefault(); next(); return; }
  }

  /* ========================================================================
     4. 입구 — 데일리 화음 이론 카드 아래 · 화음 및 기교 탭 아래
     ======================================================================== */
  function ensureTheoryEntry() {
    var body = $('#dlV9Body');
    if (!body) return;
    var card = body.querySelector('.v894-card');
    if (!card || card.querySelector('.v937-entry')) return;
    var go = card.querySelector('#dlV9TheoryGo');
    var btn = doc.createElement('button');
    btn.type = 'button'; btn.className = 'v937-entry'; btn.id = 'v937Entry';
    btn.setAttribute('aria-label', '흐름 속 오답 찾기 — 4코드 진행 실전 퀴즈 열기');
    btn.innerHTML = '<span class="v937-entry-em" aria-hidden="true">🎯</span>' +
      '<span class="v937-entry-tx"><b>흐름 속 오답 찾기</b><em>4코드 진행 위에서 ‘삐끗’ 하나 찾기 · 실전</em></span>' +
      '<span class="v937-entry-go" aria-hidden="true">→</span>';
    if (go && go.parentNode === card) card.insertBefore(btn, go.nextSibling);
    else card.appendChild(btn);
    btn.addEventListener('click', function (e) { e.preventDefault(); open(); });
  }
  function ensureHarmonyEntry() {
    var root = doc.getElementById('harmonyRoot');
    if (!root || root.querySelector('.v937-hxbanner')) return;
    var tabs = root.querySelector('#hxTabs');
    if (!tabs || !tabs.parentNode) return;
    var b = doc.createElement('button');
    b.type = 'button'; b.className = 'v937-hxbanner';
    b.setAttribute('aria-label', '흐름 속 오답 찾기 — 4코드 진행 실전 퀴즈 열기');
    b.innerHTML = '<span class="v937-hx-em" aria-hidden="true">🎯</span>' +
      '<span class="v937-hx-tx"><b>흐름 속 오답 찾기</b><em>4코드 진행 위에서 ‘삐끗’ 하나 찾기 · 실전</em></span>' +
      '<span class="v937-hx-go" aria-hidden="true">→</span>';
    tabs.parentNode.insertBefore(b, tabs.nextSibling);
    b.addEventListener('click', function (e) { e.preventDefault(); open(); });
  }
  function watchEntries() {
    ensureTheoryEntry(); ensureHarmonyEntry();
    try {
      var bd = doc.getElementById('dlV9Body');
      if (bd && !bd.__v937obs) { bd.__v937obs = 1; new MutationObserver(function () { ensureTheoryEntry(); }).observe(bd, { childList: true, subtree: true }); }
      var hr = doc.getElementById('harmonyRoot');
      if (hr && !hr.__v937obs) { hr.__v937obs = 1; new MutationObserver(function () { ensureHarmonyEntry(); }).observe(hr, { childList: true, subtree: true }); }
    } catch (e) { /* noop */ }
  }

  /* ========================================================================
     5. 공개 창구 (검증용 포함)
     ======================================================================== */
  window.YH937 = {
    v: '937a',
    bank: function () { return BANK; },
    open: open, close: close, start: newSession,
    state: function () {
      return { on: ST.on, view: ST.view, idx: ST.idx, answered: ST.answered, picked: ST.picked,
        correct: ST.correct, total: ST.session ? ST.session.length : 0,
        playing: !!AUD.playing };
    },
    session: function () {
      if (!ST.session) return null;
      var cur = ST.session[ST.idx];
      return { idx: ST.idx, total: ST.session.length, answered: ST.answered, picked: ST.picked,
        correct: ST.correct, ansPos: cur.ansPos, qi: cur.qi, order: cur.order.slice(),
        prog: BANK[cur.qi].progText };
    },
    playAll: playAll, playBase: playBase, stop: function () { stopAll(true); },
    listen: function (i) { listenOpt(i); }, pick: pick, compare: compare, next: next,
    renderOffline: renderOffline
  };

  /* 부팅 */
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', watchEntries);
  else watchEntries();
  setTimeout(watchEntries, 1200);
  setTimeout(watchEntries, 2600);
})();
