/* ==========================================================================
   v8.55 · 📜 아날로그 효과음 (종이 넘김 · 연필 사각거림)
   --------------------------------------------------------------------------
   · 정현호 님 지시: 「자유 연습실」·카테고리로 들어갈 때, 화면이 종이처럼 넘어갈 때
     신문지 넘기는 소리 / 문제에 답을 적을 때 연필 사각거리는 소리를 자연스럽게.
   · 소리는 audio/ 에 미리 렌더해 둔 mp3 (audio/_render_analog.py).
   · 앱의 효과음 끄기(🔇, localStorage yhSfxOff)를 그대로 따른다. 크게 울리지 않게 -12dB.
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH855SFX) return;

  var dir = 'audio/';
  var FILES = { paper1: 'paper1.mp3', paper2: 'paper2.mp3', page: 'page.mp3', pencil: 'pencil.mp3' };
  var ctx = null, master = null, buf = {}, loading = {};

  function muted() {
    try {
      if (localStorage.getItem('yhSfxOff') === '1') return true;
    } catch (e) { /* noop */ }
    try { if (window.YH_SFX && !YH_SFX.on()) return true; } catch (e) { /* noop */ }
    return false;
  }
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* noop */ } } return ctx; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.85; master.connect(ctx.destination);
    } catch (e) { ctx = null; }
    return ctx;
  }
  function load(kind) {
    var c = ensure(); if (!c) return Promise.resolve(null);
    if (buf[kind]) return Promise.resolve(buf[kind]);
    if (loading[kind]) return loading[kind];
    loading[kind] = fetch(dir + FILES[kind]).then(function (r) {
      if (!r.ok) throw new Error('404');
      return r.arrayBuffer();
    }).then(function (ab) {
      return new Promise(function (res, rej) {
        var p;
        try { p = c.decodeAudioData(ab, res, rej); } catch (e) { rej(e); return; }
        if (p && p.then) p.then(res).catch(rej);
      });
    }).then(function (b) { buf[kind] = b; return b; }).catch(function () { return null; });
    return loading[kind];
  }
  /* 웹오디오로 즉석 대체(파일이 없어도 소리는 난다) */
  function synth(kind) {
    var c = ensure(); if (!c) return false;
    var dur = kind === 'pencil' ? 0.3 : 0.4;
    var n = Math.floor(c.sampleRate * dur);
    var b = c.createBuffer(1, n, c.sampleRate);
    var d = b.getChannelData(0);
    var hp = kind === 'pencil' ? 0.55 : 0.2;
    var prev = 0;
    for (var i = 0; i < n; i++) {
      var w = Math.random() * 2 - 1;
      prev = prev * hp + w * (1 - hp);
      var t = i / n;
      d[i] = prev * Math.pow(1 - t, kind === 'pencil' ? 1.3 : 2.1) * 0.5;
    }
    var s = c.createBufferSource(); s.buffer = b;
    var g = c.createGain(); g.gain.value = 0.28;
    var f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = kind === 'pencil' ? 2600 : 1100;
    s.connect(f); f.connect(g); g.connect(master);
    try { s.start(); } catch (e) { return false; }
    return true;
  }

  var LAST = 0;
  function play(kind, opt) {
    if (muted()) return false;
    var o = opt || {};
    var now = Date.now();
    if (now - LAST < (o.gap == null ? 90 : o.gap)) return false;   /* 연타 방지 */
    LAST = now;
    var c = ensure(); if (!c) return false;
    var k = kind || 'paper1';
    var go = function (b2) {
      if (!b2) { synth(k); return; }
      var s = c.createBufferSource(); s.buffer = b2;
      s.playbackRate.value = o.rate || (1 + (Math.random() * 0.12 - 0.06));
      var g = c.createGain(); g.gain.value = (o.gain == null ? 0.5 : o.gain);
      var pan = null;
      try {
        if (c.createStereoPanner) { pan = c.createStereoPanner(); pan.pan.value = o.pan || 0; }
      } catch (e) { pan = null; }
      if (pan) { s.connect(g); g.connect(pan); pan.connect(master); }
      else { s.connect(g); g.connect(master); }
      try { s.start(c.currentTime + (o.delay || 0.005)); } catch (e) { /* noop */ }
    };
    load(k).then(go);
    return true;
  }

  /* ---------- 어디서 날까 ---------- */
  function pickPaper() { return Math.random() < 0.5 ? 'paper1' : 'paper2'; }

  function onClick(e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    /* 홈 → 자유 연습실 */
    if (t.closest('#modeStudio')) { play('page', { gain: 0.5 }); return; }
    /* 자유 연습실 → 도구(카테고리) */
    if (t.closest('.stu-row') || t.closest('.modePitch') || t.closest('#modePitch')) {
      play(pickPaper(), { gain: 0.5 }); return;
    }
    /* 화음 쌓기 단계 이동 · 탭 */
    if (t.closest('[data-hxprev]') || t.closest('[data-next]') || t.closest('#hxTabs .hx-tab')) {
      play(pickPaper(), { gain: 0.42 }); return;
    }
    /* 데일리 — 이론 카드 → 퀴즈, 다음 문제 */
    if (t.closest('#dlV9TheoryGo')) { play('page', { gain: 0.52 }); return; }
    if (t.closest('.qfb-go') || t.closest('#dlV9Next')) { play('page', { gain: 0.45 }); return; }
    /* 답을 고르거나 적을 때 — 연필 사각거림 */
    if (t.closest('.qz-opt') || t.closest('.qfb-theory') || t.closest('.th-eg button')) {
      play('pencil', { gain: 0.34, gap: 40 }); return;
    }
    /* 읽을거리 지면 열기/닫기 */
    if (t.closest('.yh35-read') || t.closest('.yh35-go') || t.closest('.yh35-x') || t.closest('.yhd summary')) {
      play('paper2', { gain: 0.44 }); return;
    }
    if (t.closest('.hx-mel-item') || t.closest('.mi-follow')) { play('paper1', { gain: 0.3, gap: 60 }); }
  }
  document.addEventListener('pointerdown', onClick, true);

  /* 읽을거리 시트가 열릴 때 — 지면 넘기는 소리(한 번) */
  var seen = 0;
  function watchSheets() {
    var list = document.querySelectorAll('.yh35-sheet');
    var open = 0;
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (!el.hidden && el.getClientRects().length) open++;
    }
    if (open > seen) play('page', { gain: 0.4, gap: 120 });
    seen = open;
  }
  setInterval(watchSheets, 700);

  window.YH855SFX = {
    play: play,
    kinds: Object.keys(FILES),
    loaded: function () { return Object.keys(buf); },
    muted: muted
  };
})();
