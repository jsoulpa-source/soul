/* ==========================================================================
   v8.62 · 🎼 작곡 체험 3단계(멜로디) · 4단계(믹스) 전면 추가
   --------------------------------------------------------------------------
   정현호 님 요청 (2026-12-10, downloads/drive1210/06 · 07):
     3단계 — 코드·리듬·가사에 맞춘 추천 멜로디 여러 개 + 가이드 보컬로 불러주기
              + 내 부르기 따로 + 가이드 멜로디 에디팅(음높이·길이)
              + 완성 뒤 추천 화음 들려주고 선택(모음 화음 / 가사 화음)
     4단계 — 추천 믹스 마스터 프리셋(특징 설명) 먼저 + 세부 에디팅
              (보컬 톤 · 악기 소리 · 리버브 · 딜레이 · 악기별 볼륨)
              + DAW 내보내기 대신 '완성곡 WAV / MP3 파일 저장'
   --------------------------------------------------------------------------
   · 화면 : 작곡 체험 3·4단계에 카드를 덧붙인다 (index.html 의 #pdPages)
   · 소리 : OfflineAudioContext 로 한 번에 렌더 → 미리듣기와 파일 저장이 '같은 소리'
   · 메인 무대 배경음 : 저장한 완성곡을 무대에서 켜고 끈다 (기본 OFF, v862-home.js)
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH862C) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  var EN = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  var KO = ['도', '도♯', '레', '레♯', '미', '파', '파♯', '솔', '솔♯', '라', '라♯', '시'];
  function pc(m) { return ((m % 12) + 12) % 12; }
  function nm(m) { return EN[pc(m)] + (Math.floor(m / 12) - 1); }
  function koName(m) { return KO[pc(m)] + (Math.floor(m / 12) - 3); }
  function freqOf(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  var BPM = 78;
  var STORE = 'yhSong862';
  var UIKEY = 'yhComp862';

  /* ------------------------------------------------------------ 상태 */
  var S = {
    preset: 'balance',
    tone: 'natural',
    inst: 'ep',
    rev: 'room',
    revAmt: 26,
    dly: 10,
    vol: { vocal: 70, chord: 70, bass: 68, drum: 70, guide: 70 },
    master: 55,
    melIdx: 0,
    selNote: 0,
    edits: {},              /* { melIdx: { noteIdx: {p: 반음, l: 배수} } } */
    harm: null,             /* { id: 'third', mode: 'vowel'|'lyric' } */
    harmDone: false,
    playing: null,
    ctx: null,
    lastBuf: null,
    busy: false
  };
  function loadUI() {
    try {
      var o = JSON.parse(localStorage.getItem(UIKEY) || '{}') || {};
      ['preset', 'tone', 'inst', 'rev', 'revAmt', 'dly', 'master', 'melIdx', 'harm', 'harmDone'].forEach(function (k) {
        if (o[k] != null) S[k] = o[k];
      });
      if (o.vol) S.vol = Object.assign(S.vol, o.vol);
      if (o.edits) S.edits = o.edits;
    } catch (e) { /* noop */ }
  }
  function saveUI() {
    try {
      localStorage.setItem(UIKEY, JSON.stringify({
        preset: S.preset, tone: S.tone, inst: S.inst, rev: S.rev, revAmt: S.revAmt, dly: S.dly,
        vol: S.vol, master: S.master, melIdx: S.melIdx, edits: S.edits, harm: S.harm, harmDone: S.harmDone
      }));
    } catch (e) { /* noop */ }
  }

  /* ------------------------------------------------------------ 브리지 */
  function C() { return window.YHCOMP || null; }
  function toasts(msg) {
    try {
      if (window.YH862Toast) { window.YH862Toast(msg); return; }
      if (window.toast) { window.toast(msg); return; }
    } catch (e) { /* noop */ }
  }
  function melodies() {
    var c = C();
    if (!c || !c.melodyPresets) return [];
    return c.melodyPresets();
  }
  function baseMelody() {
    var list = melodies();
    if (!list.length) return null;
    return list[clamp(S.melIdx, 0, list.length - 1)];
  }
  /* 편집(음높이·길이·시작 위치)이 반영된 멜로디
     v9.02 — 악보 에디터에서 음표를 좌우로 끌면 시작 위치(e.t · 박)도 바뀐다. */
  function melody() {
    var m = baseMelody();
    if (!m) return null;
    var ed = S.edits[S.melIdx] || {};
    return {
      name: m.name,
      notes: m.notes.map(function (n, k) {
        var e = ed[k] || {};
        var len = Math.max(0.35, n[2] * (+e.l || 1));
        var pos = n[1] + (+e.t || 0);
        if (pos < 0) pos = 0;                          /* 곡은 0박에서 시작 */
        if (pos + len > 16) pos = Math.max(0, 16 - len); /* 4마디(16박) 밖으로 나가지 않게 */
        return [n[0] + (+e.p || 0), pos, len, k];
      })
    };
  }
  function lyrics() {
    var c = C();
    try { return c && c.lyricSyllables ? c.lyricSyllables() : []; } catch (e) { return []; }
  }
  function vowelOf(ch) {
    var c = C();
    try { return c && c.vowelOfSyllable ? c.vowelOfSyllable(ch) : '아'; } catch (e) { return '아'; }
  }
  function prog() {
    var c = C();
    return (c && c.PD && c.PD.prog) ? c.PD.prog : [{ root: 60, type: 'maj' }, { root: 67, type: 'maj' },
      { root: 69, type: 'min' }, { root: 65, type: 'maj' }];
  }
  function ctones(root, type) {
    var c = C();
    try { return c && c.ctones ? c.ctones(root, type) : [root, root + 4, root + 7]; } catch (e) { return [root, root + 4, root + 7]; }
  }
  function cname(ch) {
    var c = C();
    try { return c && c.cname ? c.cname(ch.root, ch.type, ch.bass) : (EN[pc(ch.root)] || 'C'); } catch (e) { return 'C'; }
  }
  function pat() {
    var c = C();
    var p = c && c.PD && c.PD.pat;
    return p || { kick: [], snare: [], hat: [] };
  }
  function recBuf() {
    var c = C();
    try { return c && c.getRecBuf ? c.getRecBuf() : null; } catch (e) { return null; }
  }

  /* ------------------------------------------------------ 화음 추천 */
  var HARMS = [
    { id: 'third', name: '3도 위', why: '가장 자연스러운 화음 — 같은 코드 안에서 한 음 위', semi: 4 },
    { id: 'thirdLow', name: '3도 아래', why: '부드럽게 받쳐 주는 낮은 화음', semi: -4 },
    { id: 'fifth', name: '5도 위', why: '힘 있고 또렷한 화음 — 후렴에 잘 어울려요', semi: 7 },
    { id: 'oct', name: '옥타브 위', why: '같은 음을 한 옥타브 위로 — 얇고 반짝이는 겹소리', semi: 12 }
  ];
  function harmNotes(m, h) {
    if (!m || !h) return [];
    var out = [];
    m.notes.forEach(function (n) {
      var midi = n[0];
      var delta = h.id === 'third' ? 4 : h.id === 'thirdLow' ? -4 : h.id === 'fifth' ? 7 : 12;
      /* 코드 안의 음으로 맞춘다 (어색한 음이 나오지 않게) */
      var bar = Math.min(3, Math.floor(n[1] / 4));
      var tones = ctones(prog()[bar].root, prog()[bar].type);
      var want = midi + delta;
      var best = want, bd = 99;
      tones.forEach(function (t) {
        [0, 12, -12, 24].forEach(function (o) {
          var cand = t + o + 12;
          var d = Math.abs(cand - want);
          if (d < bd) { bd = d; best = cand; }
        });
      });
      out.push([best, n[1], n[2]]);
    });
    return out;
  }

  /* ==================================================================
     렌더러 — 미리듣기와 파일 저장이 같은 소리
     ================================================================== */
  function makeIR(ctx, type) {
    var dur = type === 'hall' ? 2.4 : type === 'plate' ? 1.3 : 0.9;
    var decay = type === 'hall' ? 2.4 : type === 'plate' ? 3.4 : 3.0;
    var len = Math.floor(ctx.sampleRate * dur);
    var b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = b.getChannelData(ch);
      for (var i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay) * (ch ? 0.92 : 1);
      }
    }
    return b;
  }
  var VOW = {
    '아': [800, 1150, 2900], '어': [500, 1000, 2500], '오': [450, 800, 2830],
    '우': [325, 700, 2530], '이': [270, 2290, 3010], '에': [550, 1800, 2600]
  };
  var TONES = {
    warm: { lp: 3400, shelf: -3, air: 0, name: '따뜻' },
    natural: { lp: 4400, shelf: 0, air: 0, name: '자연' },
    bright: { lp: 5600, shelf: 3.5, air: 1.5, name: '선명' },
    airy: { lp: 6200, shelf: 2, air: 3.5, name: '숨결' }
  };

  function buildGraph(oac) {
    var g = {};
    g.master = oac.createGain(); g.master.gain.value = 0.9;
    g.comp = oac.createDynamicsCompressor();
    var m = S.master / 100;
    g.comp.threshold.value = -8 - m * 10;
    g.comp.knee.value = 8;
    g.comp.ratio.value = 2.5 + m * 6;
    g.comp.attack.value = 0.004;
    g.comp.release.value = 0.2;
    g.lp = oac.createBiquadFilter(); g.lp.type = 'highpass'; g.lp.frequency.value = 28;
    g.master.connect(g.comp); g.comp.connect(g.lp); g.lp.connect(oac.destination);
    /* 리버브 */
    g.rev = oac.createConvolver();
    g.rev.buffer = makeIR(oac, S.rev);
    g.revGain = oac.createGain(); g.revGain.gain.value = (S.rev === 'off') ? 0 : S.revAmt / 100;
    g.revGain.connect(g.rev); g.rev.connect(g.master);
    /* 딜레이 (8분) */
    g.delay = oac.createDelay(1.0);
    g.delay.delayTime.value = (60 / BPM) / 2;
    g.delayFb = oac.createGain(); g.delayFb.gain.value = 0.28;
    g.delayWet = oac.createGain(); g.delayWet.gain.value = S.dly / 100 * 0.6;
    g.delay.connect(g.delayFb); g.delayFb.connect(g.delay);
    g.delay.connect(g.delayWet); g.delayWet.connect(g.master);
    /* 버스 */
    function bus(v, sendRev, sendDly) {
      var b = oac.createGain(); b.gain.value = v / 100;
      b.connect(g.master);
      if (sendRev) { var r = oac.createGain(); r.gain.value = sendRev; b.connect(r); r.connect(g.revGain); }
      if (sendDly) { var d = oac.createGain(); d.gain.value = sendDly; b.connect(d); d.connect(g.delay); }
      return b;
    }
    g.vocal = bus(S.vol.vocal, 0.55, 0.30);
    g.harm = bus(Math.max(24, S.vol.vocal - 14), 0.6, 0.2);
    g.chord = bus(S.vol.chord, 0.35, 0.10);
    g.bass = bus(S.vol.bass, 0.06, 0);
    g.drum = bus(S.vol.drum, 0.14, 0);
    g.guide = bus(S.vol.guide, 0.25, 0.05);
    return g;
  }

  function vocalOn(oac, g, midi, t, dur, vowel, vel) {
    var T = TONES[S.tone] || TONES.natural;
    var f = freqOf(midi), F = VOW[vowel] || VOW['아'];
    var d = Math.max(0.2, dur), v = (vel == null ? 0.95 : vel);
    var out = oac.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.21 * v, t + 0.045);
    out.gain.setValueAtTime(0.19 * v, t + Math.max(0.07, d * 0.72));
    out.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.16);
    var src = oac.createOscillator(); src.type = 'sawtooth'; src.frequency.value = f;
    var src2 = oac.createOscillator(); src2.type = 'triangle'; src2.frequency.value = f * 1.005;
    var mix = oac.createGain(); mix.gain.value = 0.55;
    src.connect(mix); src2.connect(mix);
    var sum = oac.createGain();
    F.forEach(function (hz, i) {
      var bp = oac.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.value = hz; bp.Q.value = i === 0 ? 9 : 12;
      var gg = oac.createGain(); gg.gain.value = [1, 0.55, 0.24][i];
      mix.connect(bp); bp.connect(gg); gg.connect(sum);
    });
    var hp = oac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 110;
    var lp = oac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = T.lp;
    var shelf = oac.createBiquadFilter(); shelf.type = 'highshelf';
    shelf.frequency.value = 3000; shelf.gain.value = T.shelf;
    var air = oac.createBiquadFilter(); air.type = 'highshelf';
    air.frequency.value = 8200; air.gain.value = T.air;
    sum.connect(hp); hp.connect(lp); lp.connect(shelf); shelf.connect(air); air.connect(out);
    out.connect(g.vocal);
    var lfo = oac.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 5.2;
    var lg = oac.createGain(); lg.gain.setValueAtTime(0, t);
    lg.gain.linearRampToValueAtTime(7, t + Math.min(0.4, d * 0.55));
    lfo.connect(lg); lg.connect(src.detune); lg.connect(src2.detune);
    [src, src2, lfo].forEach(function (o) { try { o.start(t); o.stop(t + d + 0.24); } catch (e) { /* noop */ } });
  }

  function instOn(oac, g, midi, t, dur, vel) {
    var k = S.inst, f = freqOf(midi), d = Math.max(0.25, dur), v = (vel == null ? 1 : vel);
    var out = oac.createGain();
    out.gain.setValueAtTime(0.0001, t);
    if (k === 'guitar') {
      out.gain.exponentialRampToValueAtTime(0.16 * v, t + 0.008);
      out.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(d, 1.1));
      var o1 = oac.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = f;
      var lp = oac.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(5200, t); lp.frequency.exponentialRampToValueAtTime(900, t + 0.5);
      o1.connect(lp); lp.connect(out);
      try { o1.start(t); o1.stop(t + Math.min(d, 1.2) + 0.1); } catch (e) { /* noop */ }
    } else if (k === 'strings') {
      out.gain.setValueAtTime(0.0001, t);
      out.gain.exponentialRampToValueAtTime(0.09 * v, t + Math.min(0.6, d * 0.4));
      out.gain.setValueAtTime(0.09 * v, t + d * 0.8);
      out.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.25);
      [-7, 0, 7].forEach(function (det) {
        var o = oac.createOscillator(); o.type = 'sawtooth';
        o.frequency.value = f; o.detune.value = det;
        var gg = oac.createGain(); gg.gain.value = 0.34;
        o.connect(gg); gg.connect(out);
        try { o.start(t); o.stop(t + d + 0.3); } catch (e) { /* noop */ }
      });
    } else if (k === 'synth') {
      out.gain.setValueAtTime(0.0001, t);
      out.gain.exponentialRampToValueAtTime(0.11 * v, t + 0.05);
      out.gain.setValueAtTime(0.1 * v, t + d * 0.7);
      out.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.2);
      var s1 = oac.createOscillator(); s1.type = 'square'; s1.frequency.value = f;
      var s2 = oac.createOscillator(); s2.type = 'sawtooth'; s2.frequency.value = f * 0.5;
      var lp2 = oac.createBiquadFilter(); lp2.type = 'lowpass';
      lp2.frequency.value = 1800; lp2.Q.value = 6;
      var g2 = oac.createGain(); g2.gain.value = 0.4;
      s1.connect(lp2); s2.connect(g2); g2.connect(lp2); lp2.connect(out);
      [s1, s2].forEach(function (o) { try { o.start(t); o.stop(t + d + 0.24); } catch (e) { /* noop */ } });
    } else {
      /* piano 계열 — 'ep'(일렉트릭 피아노) 와 'piano'(밝은 어쿠스틱) */
      var bright = k === 'piano';
      out.gain.exponentialRampToValueAtTime((bright ? 0.20 : 0.19) * v, t + 0.012);
      out.gain.exponentialRampToValueAtTime(0.0001, t + d);
      var lp3 = oac.createBiquadFilter(); lp3.type = 'lowpass';
      lp3.frequency.value = bright ? 5600 : 4200;
      var a1 = oac.createOscillator(); a1.type = 'sine'; a1.frequency.value = f;
      var a2 = oac.createOscillator(); a2.type = 'triangle'; a2.frequency.value = f; a2.detune.value = 5;
      var a2g = oac.createGain(); a2g.gain.value = bright ? 0.24 : 0.35;
      var a3 = oac.createOscillator(); a3.type = 'sine'; a3.frequency.value = f * 2;
      var a3g = oac.createGain(); a3g.gain.setValueAtTime(bright ? 0.16 : 0.1, t);
      a3g.gain.exponentialRampToValueAtTime(0.003, t + Math.min(0.5, d));
      a1.connect(lp3); a2.connect(a2g); a2g.connect(lp3); a3.connect(a3g); a3g.connect(lp3);
      lp3.connect(out);
      [a1, a2, a3].forEach(function (o) { try { o.start(t); o.stop(t + d + 0.06); } catch (e) { /* noop */ } });
    }
    out.connect(g.guide);
  }

  function bassOn(oac, g, midi, t, dur, vel) {
    var o = oac.createOscillator(), gg = oac.createGain();
    o.type = 'sine'; o.frequency.value = freqOf(midi);
    gg.gain.setValueAtTime(0.0001, t);
    gg.gain.exponentialRampToValueAtTime(0.17 * (vel || 1), t + 0.03);
    gg.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.2, dur));
    o.connect(gg); gg.connect(g.bass);
    try { o.start(t); o.stop(t + dur + 0.06); } catch (e) { /* noop */ }
  }
  function drumOn(oac, g, kind, t, vel) {
    if (kind === 'kick') {
      var o = oac.createOscillator(), gg = oac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(48, t + 0.1);
      gg.gain.setValueAtTime(0.0001, t);
      gg.gain.exponentialRampToValueAtTime(0.9 * (vel || 1), t + 0.005);
      gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(gg); gg.connect(g.drum);
      try { o.start(t); o.stop(t + 0.32); } catch (e) { /* noop */ }
      return;
    }
    var isS = kind === 'snare';
    var len = Math.floor(oac.sampleRate * (isS ? 0.17 : 0.06));
    var b = oac.createBuffer(1, len, oac.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, isS ? 1.4 : 2.2);
    var src = oac.createBufferSource(); src.buffer = b;
    var f = oac.createBiquadFilter();
    f.type = isS ? 'bandpass' : 'highpass';
    f.frequency.value = isS ? 1900 : 7200;
    if (isS) f.Q.value = 0.8;
    var gg2 = oac.createGain();
    gg2.gain.value = (isS ? 0.52 : 0.26) * (vel || 1);
    src.connect(f); f.connect(gg2); gg2.connect(g.drum);
    try { src.start(t); } catch (e) { /* noop */ }
  }

  /* ---------------------------------------------------- 곡 하나 렌더 */
  async function renderSong(song, opt) {
    var o = opt || {};
    var sr = 44100;
    var beat = 60 / (song.bpm || BPM);
    var end = 16 * beat;
    var tail = 1.6;
    var len = Math.ceil((end + tail) * sr);
    var oac = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, len, sr);
    var g = buildGraph(oac);
    var P = song.prog || prog();
    var lyricsArr = song.lyrics || [];
    var mel = song.mel ? { name: song.melName || '멜로디', notes: song.mel } : null;
    var assign = [];
    if (mel && lyricsArr.length) {
      lyricsArr.forEach(function (_, i) {
        assign.push(Math.min(mel.notes.length - 1, Math.floor(i * mel.notes.length / Math.max(1, lyricsArr.length))));
      });
    }
    /* 반주 */
    P.forEach(function (bar, i) {
      var t = i * 4 * beat;
      var tones = ctones(bar.root, bar.type);
      tones.forEach(function (m) {
        instOn(oac, g, m, t, 4 * beat * 0.94, 0.85);
        instOn(oac, g, m, t + 2 * beat, 2 * beat * 0.8, 0.55);
      });
      bassOn(oac, g, bar.root - 12, t, 4 * beat * 0.5, 0.9);
      bassOn(oac, g, bar.root - 12, t + 2 * beat, 2 * beat * 0.42, 0.6);
    });
    /* 드럼 — 2단계에서 고른 16칸 그대로 */
    var pt = song.pat || pat();
    ['kick', 'snare', 'hat'].forEach(function (tr) {
      (pt[tr] || []).forEach(function (on, k) {
        if (!on) return;
        var t = k * (beat / 4);
        for (var bar = 0; bar < 4; bar++) {
          drumOn(oac, g, tr, t + bar * 4 * beat, tr === 'kick' ? 1 : (tr === 'snare' ? 0.85 : 0.55));
        }
      });
    });
    /* 가이드 보컬 — 가사 한 글자씩 */
    if (mel && o.guide !== false) {
      mel.notes.forEach(function (n, k) {
        var gi = assign.indexOf(k);
        var ch = gi >= 0 ? lyricsArr[gi] : '아';
        vocalOn(oac, g, n[0], n[1] * beat, Math.max(0.4, n[2] * beat), vowelOf(ch), 0.95);
      });
    }
    /* 화음 */
    if (mel && song.harm && song.harm.id) {
      var h = HARMS.filter(function (x) { return x.id === song.harm.id; })[0] || HARMS[0];
      var hn = harmNotes(mel, h);
      hn.forEach(function (n, k) {
        var gi = assign.indexOf(k);
        var ch = gi >= 0 ? lyricsArr[gi] : '아';
        var vw = song.harm.mode === 'lyric' ? vowelOf(ch) : '아';
        vocalOn(oac, g, n[0], n[1] * beat, Math.max(0.35, n[2] * beat), vw, 0.72);
      });
    }
    /* 내 녹음 (있으면) */
    if (o.voiceBuf) {
      try {
        var srcB = oac.createBufferSource();
        srcB.buffer = o.voiceBuf;
        var vg = oac.createGain(); vg.gain.value = 0.95;
        srcB.connect(vg); vg.connect(g.vocal);
        srcB.start(0.05);
      } catch (e) { /* noop */ }
    }
    var buf = await oac.startRendering();
    /* 피크 정리 — -1dBFS */
    var pk = 0;
    for (var ch = 0; ch < buf.numberOfChannels; ch++) {
      var d = buf.getChannelData(ch);
      for (var i2 = 0; i2 < d.length; i2 += 3) pk = Math.max(pk, Math.abs(d[i2]));
    }
    if (pk > 0.001) {
      var gain = Math.min(4, 0.89 / pk);
      for (var ch2 = 0; ch2 < buf.numberOfChannels; ch2++) {
        var dd = buf.getChannelData(ch2);
        for (var j = 0; j < dd.length; j++) dd[j] = Math.max(-1, Math.min(1, dd[j] * gain));
      }
    }
    return buf;
  }

  /* 현재 화면 상태 → 렌더용 곡 */
  function snapshot(opt) {
    var o = opt || {};
    var m = melody();
    return {
      bpm: BPM,
      prog: prog().map(function (c) { return { root: c.root, type: c.type, bass: c.bass }; }),
      pat: JSON.parse(JSON.stringify(pat())),
      lyrics: lyrics(),
      mel: m ? m.notes.map(function (n) { return [n[0], n[1], n[2]]; }) : null,
      melName: m ? m.name : '',
      harm: S.harm,
      mix: { preset: S.preset, tone: S.tone, inst: S.inst, rev: S.rev, revAmt: S.revAmt, dly: S.dly,
        vol: Object.assign({}, S.vol), master: S.master }
    };
  }
  function applySongMix(song) {
    var m = (song && song.mix) || {};
    if (m.tone) S.tone = m.tone;
    if (m.inst) S.inst = m.inst;
    if (m.rev) S.rev = m.rev;
    if (m.revAmt != null) S.revAmt = m.revAmt;
    if (m.dly != null) S.dly = m.dly;
    if (m.vol) S.vol = Object.assign(S.vol, m.vol);
    if (m.master != null) S.master = m.master;
    if (m.preset) S.preset = m.preset;
  }
  async function renderState(song, opt) {
    var keep = { tone: S.tone, inst: S.inst, rev: S.rev, revAmt: S.revAmt, dly: S.dly, vol: Object.assign({}, S.vol), master: S.master };
    applySongMix(song);
    try { return await renderSong(song, opt); }
    finally {
      S.tone = keep.tone; S.inst = keep.inst; S.rev = keep.rev; S.revAmt = keep.revAmt;
      S.dly = keep.dly; S.vol = keep.vol; S.master = keep.master;
    }
  }

  /* ==================================================================
     v8.68 — 🎤 가사 낙하 (리듬게임처럼)
       4. 멜로디에서 [가이드 보컬 듣기] · [반주 + 가이드] · [내 부르기] 를 켜면
       1단계 가사 음절이 멜로디 음표 타이밍에 맞춰 판정선으로 내려온다.
       · 음표마다 가사 한 글자 + 음이름(A4) 을 함께 보여 준다
     ================================================================== */
  var RAIN_LEAD = 2.4;      /* 음이 울리기 2.4초 전에 레인 위에서 출발 */
  function rainEvents() {
    var m = melody();
    if (!m || !m.notes || !m.notes.length) return null;
    var sy = lyrics();
    var beat = 60 / BPM;
    var notes = m.notes;
    var assign = sy.map(function (_, i) {
      return Math.min(notes.length - 1, Math.floor(i * notes.length / Math.max(1, sy.length)));
    });
    var evs = [];
    if (sy.length) {
      var used = {};
      sy.forEach(function (ch, i) {
        var k = assign[i];
        evs.push({ ch: ch, note: nm(notes[k][0]), at: notes[k][1] * beat, k: k, more: used[k] ? true : false });
        used[k] = 1;
      });
    } else {
      notes.forEach(function (n, k) { evs.push({ ch: '', note: nm(n[0]), at: n[1] * beat, k: k }); });
    }
    return evs;
  }
  function rainStop(lane) {
    if (!lane) return;
    if (lane.__raf) { cancelAnimationFrame(lane.__raf); lane.__raf = 0; }
    lane.classList.remove('on');
    $$('.v862-rain-chip', lane).forEach(function (x) { x.remove(); });
  }
  function rainStart(lane, delayMs) {
    if (!lane) return false;
    var evs = rainEvents();
    if (!evs) return false;
    rainStop(lane);
    var H = lane.clientHeight || 240;
    var lineY = Math.round(H * 0.74);
    var chips = evs.map(function (ev) {
      var sp = document.createElement('span');
      sp.className = 'v862-rain-chip' + (ev.ch ? '' : ' noteonly');
      sp.innerHTML = (ev.ch ? '<b>' + esc(ev.ch) + '</b>' : '') + '<i>' + esc(ev.note) + '</i>';
      sp.style.opacity = '0';
      lane.appendChild(sp);
      return { at: ev.at, el: sp };
    });
    lane.classList.add('on');
    var t0 = performance.now() + (delayMs || 0);
    var last = 0;
    chips.forEach(function (c) { last = Math.max(last, c.at); });
    function frame() {
      var el = (performance.now() - t0) / 1000;
      chips.forEach(function (c) {
        var until = c.at - el;
        if (until > RAIN_LEAD || until < -1.1) { c.el.style.opacity = '0'; return; }
        var y = lineY * (1 - until / RAIN_LEAD);
        c.el.style.opacity = '1';
        c.el.style.transform = 'translate3d(-50%, ' + y.toFixed(1) + 'px, 0)';
        c.el.classList.toggle('hit', until <= 0.08 && until > -0.5);
      });
      if (el < last + 1.4) lane.__raf = requestAnimationFrame(frame);
      else {
        lane.__raf = 0;
        /* 레인이 끝나면 화면 아래 패널도 알아서 접는다 (팝업 레인은 그대로) */
        if (lane.id === 'v862RainLane') setTimeout(function () { lane.classList.remove('on'); var box = $('#v862Rain'); if (box) box.classList.remove('on'); }, 900);
      }
    }
    lane.__raf = requestAnimationFrame(frame);
    return true;
  }
  /* 4. 멜로디 화면 — 아랫쪽에 잠깐 떠오르는 가사 레인 */
  function rainPanel() {
    var d = $('#v862Rain');
    if (d) return d;
    d = document.createElement('div');
    d.id = 'v862Rain';
    d.className = 'v862-rain';
    d.setAttribute('role', 'region');
    d.setAttribute('aria-label', '가사 낙하');
    d.innerHTML = '<div class="v862-rain-hd"><b>🎤 가사로 불러요</b><span>가사가 판정선에 닿을 때 소리 내요</span>' +
      '<button type="button" class="v862-rain-x" data-rain-close="1" aria-label="가사 레인 닫기">✕</button></div>' +
      '<div class="v862-rain-lane" id="v862RainLane"><i class="v862-rain-line"></i></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.getAttribute && t.getAttribute('data-rain-close')) { d.classList.remove('on'); rainStop($('#v862RainLane', d)); }
    });
    return d;
  }
  function rainShow(delayMs) {
    var d = rainPanel();
    d.classList.add('on');
    var lane = $('#v862RainLane', d);
    /* 보이게 만든 뒤에 높이를 재야 한다 */
    requestAnimationFrame(function () { rainStart(lane, (delayMs || 0) + 60); });
  }
  function rainHide() {
    var d = $('#v862Rain');
    if (!d) return;
    d.classList.remove('on');
    rainStop($('#v862RainLane', d));
  }
  /* 팝업·외부에서 쓰는 음표 정보 (이름·편집값·배지) */
  function noteInfo() {
    var m = melody();
    if (!m) return null;
    var ed = S.edits[S.melIdx] || {};
    var k = clamp(S.selNote || 0, 0, m.notes.length - 1);
    var n = m.notes[k];
    return {
      sel: k,
      total: m.notes.length,
      notes: m.notes.map(function (nn, i) {
        var e = ed[i] || {};
        return { name: nm(nn[0]), ko: KO[pc(nn[0])], p: +e.p || 0, l: +e.l || 1, at: nn[1] };
      }),
      badge: hbOf(n[0], n[1])
    };
  }

  /* ------------------------------------------------------- 재생 (미리듣기) */
  function ctx() {
    if (!S.ctx) {
      var Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) { try { S.ctx = new Ctor(); } catch (e) { S.ctx = null; } }
    }
    if (S.ctx && S.ctx.state === 'suspended') { try { S.ctx.resume(); } catch (e) { /* noop */ } }
    return S.ctx;
  }
  function stopPlay() {
    if (S.playing) {
      try { S.playing.stop(); } catch (e) { /* noop */ }
      try { S.playing.disconnect(); } catch (e) { /* noop */ }
    }
    S.playing = null;
  }
  async function playSong(opt) {
    var o = opt || {};
    if (S.busy) return false;
    S.busy = true;
    setTx(o.tx || '🎧 렌더링 중…');
    try {
      var song = o.song || snapshot();
      var buf = await renderSong(song, { guide: o.guide !== false, voiceBuf: o.voice ? recBuf() : null });
      S.lastBuf = buf;
      var c = ctx();
      if (!c) return false;
      stopPlay();
      var src = c.createBufferSource(); src.buffer = buf;
      var g = c.createGain(); g.gain.value = o.vol == null ? 0.95 : o.vol;
      src.connect(g); g.connect(c.destination);
      try { src.start(); } catch (e) { return false; }
      S.playing = src;
      src.onended = function () { if (S.playing === src) { S.playing = null; setTx(o.doneTx || '⏹ 끝났어요 — 다시 들으려면 ▶'); } };
      setTx(o.doneTx || '▶ 재생 중…');
      return true;
    } catch (e) {
      setTx('렌더링에 실패했어요 — 다시 시도해 주세요');
      return false;
    } finally {
      S.busy = false;
    }
  }
  function setTx(html) {
    ['#v862MelTx', '#v862MixTx'].forEach(function (s) {
      var el = $(s); if (el) el.innerHTML = html;
    });
  }

  /* ------------------------------------------------------- 파일 저장 */
  function bufToWavBlob(buf) {
    var chs = buf.numberOfChannels, n = buf.length, sr = buf.sampleRate;
    var bytes = 44 + n * chs * 2;
    var ab = new ArrayBuffer(bytes), dv = new DataView(ab);
    function str(off, s) { for (var i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i)); }
    str(0, 'RIFF'); dv.setUint32(4, bytes - 8, true); str(8, 'WAVEfmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, chs, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * chs * 2, true);
    dv.setUint16(32, chs * 2, true); dv.setUint16(34, 16, true);
    str(36, 'data'); dv.setUint32(40, n * chs * 2, true);
    var data = [];
    for (var c = 0; c < chs; c++) data.push(buf.getChannelData(c));
    var off2 = 44;
    for (var i2 = 0; i2 < n; i2++) {
      for (var c2 = 0; c2 < chs; c2++) {
        var v = Math.max(-1, Math.min(1, data[c2][i2]));
        dv.setInt16(off2, v < 0 ? v * 0x8000 : v * 0x7FFF, true);
        off2 += 2;
      }
    }
    return new Blob([ab], { type: 'audio/wav' });
  }
  function download(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { try { a.remove(); } catch (e) { /* noop */ } URL.revokeObjectURL(url); }, 1200);
  }
  function songName() {
    var t = ($('#pdTitle') || {}).value || '';
    if (!t) {
      try { t = localStorage.getItem('pdTitleCache') || ''; } catch (e) { t = ''; }
    }
    return (t || '연호스튜디오_완성곡').replace(/[\\/:*?"<>|]/g, '').slice(0, 40);
  }
  async function exportFile(kind) {
    if (S.busy) return;
    S.busy = true;
    setTx(kind === 'mp3' ? '🎧 MP3 만드는 중…' : '🎧 WAV 만드는 중…');
    try {
      var song = snapshot();
      var buf = await renderSong(song, { voiceBuf: recBuf() });
      var base = songName();
      if (kind === 'wav') {
        var blob = bufToWavBlob(buf);
        download(blob, base + '_v862.wav');
        setTx('💾 WAV 저장 완료 — <b>' + (blob.size / 1048576).toFixed(1) + 'MB</b> · 44.1kHz 16bit 스테레오');
        return;
      }
      /* MP3 — lamejs (없으면 WAV 로) */
      if (typeof window.lamejs === 'undefined' || !window.lamejs.Mp3Encoder) {
        var b2 = bufToWavBlob(buf);
        download(b2, base + '_v862.wav');
        setTx('MP3 인코더를 불러오지 못해 <b>WAV</b>로 저장했어요');
        return;
      }
      var ch0 = buf.getChannelData(0), ch1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : ch0;
      var n = buf.length;
      var l = new Int16Array(n), r = new Int16Array(n);
      for (var i = 0; i < n; i++) {
        l[i] = Math.max(-32768, Math.min(32767, Math.round(ch0[i] * 32767)));
        r[i] = Math.max(-32768, Math.min(32767, Math.round(ch1[i] * 32767)));
      }
      var enc = new window.lamejs.Mp3Encoder(2, buf.sampleRate, 160);
      var chunks = [], CH = 1152;
      for (var k = 0; k < n; k += CH) {
        var d = enc.encodeBuffer(l.subarray(k, k + CH), r.subarray(k, k + CH));
        if (d.length) chunks.push(new Int8Array(d));
      }
      var end = enc.flush();
      if (end.length) chunks.push(new Int8Array(end));
      var mp3 = new Blob(chunks, { type: 'audio/mpeg' });
      download(mp3, base + '_v862.mp3');
      setTx('💾 MP3 저장 완료 — <b>' + (mp3.size / 1048576).toFixed(1) + 'MB</b> · 160kbps');
    } catch (e) {
      setTx('파일을 만들지 못했어요 — 다시 시도해 주세요');
    } finally {
      S.busy = false;
    }
  }

  /* ==================================================================
     화면 — 3단계
     ================================================================== */
  var PRESETS = [
    { id: 'balance', em: '⚖️', name: '기본 밸런스', why: '보컬·코드·베이스·드럼이 같은 거리. 처음 완성한 그대로',
      set: { vol: { vocal: 70, chord: 70, bass: 68, drum: 70, guide: 70 }, rev: 'room', revAmt: 26, dly: 10, master: 55, tone: 'natural', inst: 'ep' } },
    { id: 'vocal', em: '🎙️', name: '보컬 앞으로', why: '목소리가 한 걸음 앞으로 — 발라드·데모에 좋아요',
      set: { vol: { vocal: 88, chord: 58, bass: 60, drum: 58, guide: 66 }, rev: 'room', revAmt: 24, dly: 14, master: 58, tone: 'warm', inst: 'piano' } },
    { id: 'beat', em: '🥁', name: '비트 신나게', why: '킥·스네어가 앞, 보컬은 살짝 뒤 — 댄스·팝',
      set: { vol: { vocal: 64, chord: 54, bass: 74, drum: 88, guide: 62 }, rev: 'plate', revAmt: 18, dly: 6, master: 62, tone: 'bright', inst: 'synth' } },
    { id: 'hall', em: '🌌', name: '넓은 홀', why: '긴 리버브로 공연장처럼 — 발라드 후렴',
      set: { vol: { vocal: 76, chord: 62, bass: 64, drum: 62, guide: 70 }, rev: 'hall', revAmt: 48, dly: 20, master: 52, tone: 'airy', inst: 'strings' } },
    { id: 'pop', em: '🔥', name: '선명한 팝', why: '고음이 반짝이고 소리가 단단 — 요즘 팝 사운드',
      set: { vol: { vocal: 80, chord: 66, bass: 70, drum: 78, guide: 62 }, rev: 'plate', revAmt: 22, dly: 12, master: 72, tone: 'bright', inst: 'ep' } }
  ];

  function melCardHtml() {
    return '<div class="v862-card v862-pp" id="v862MelCard">' +
      '<div class="v862-hd"><span class="v862-em">' + ICO_MIC + '</span><b>가이드 멜로디 · 에디팅</b>' +
        '<span>코드 + 리듬 + 가사에 맞춰</span></div>' +
      '<div class="v862-note" id="v862MelTx">추천 멜로디를 고르고 <b>가이드 멜로디</b>를 들어 보세요 — 아래 가사를 보며 직접 불러 보세요!</div>' +
      '<div class="v862-lyr" id="v862MelLyrics"></div>' +
      '<div class="v862-row" style="margin-top:8px">' +
        '<button class="v862-btn primary" type="button" id="v862MelGuide">🎤 가이드 멜로디 듣기</button>' +
        '<button class="v862-btn" type="button" id="v862MelBack">🎹 반주 + 가이드</button>' +
      '</div>' +
      '<div class="v862-row" style="margin-top:6px">' +
        '<button class="v862-btn pink" type="button" id="v862MelMine">🎙️ 내 부르기 (녹음)</button>' +
        '<button class="v862-btn" type="button" id="v862MelStop">⏹ 멈추기</button>' +
      '</div>' +
      /* v9.02 — 악보 팝업 에디터 열기 */
      '<div class="v862-row" style="margin-top:6px">' +
        '<button class="v862-btn gold" type="button" id="v902ScoreOpen">🎼 악보로 고치기 — 음정·위치·길이</button>' +
      '</div>' +
      '<div class="v862-lab">가이드 멜로디 에디팅 <em style="font-style:normal;font-weight:800;color:var(--dim)">— 음을 누르고 높이·길이</em></div>' +
      '<div class="v862-notes" id="v862MelNotes"></div>' +
      '<div class="v862-hbadge" id="v862HarmBadge" aria-live="polite"></div>' +
      '<div class="v862-row" style="margin-top:2px">' +
        '<button class="v862-btn" type="button" data-v862shift="-1">♭ 반음 ↓</button>' +
        '<button class="v862-btn" type="button" data-v862shift="1">♯ 반음 ↑</button>' +
        '<button class="v862-btn" type="button" data-v862len="0.8">길이 −</button>' +
        '<button class="v862-btn" type="button" data-v862len="1.25">길이 +</button>' +
      '</div>' +
      '<div class="v862-row" style="margin-top:6px">' +
        '<button class="v862-btn" type="button" id="v862MelSave">🎙️ 이 가이드 저장</button>' +
        '<button class="v862-btn ghost" type="button" id="v862MelReset">↺ 원래 멜로디로</button>' +
        '<button class="v862-btn gold" type="button" id="v862MelDone">✅ 멜로디 완성 → 화음 추천</button>' +
      '</div>' +
      '</div>' +
      '<div class="v862-card v862-pp" id="v862HarmCard" hidden>' +
        '<div class="v862-hd"><span class="v862-em">' + ICO_HARM + '</span><b>추천 화음</b><span>들려주고 골라요</span></div>' +
        '<div class="v862-note">멜로디가 완성됐어요 — <b>같이 부를 화음</b>을 하나 골라 보세요. 모음(아~)으로 부를지, 같은 가사로 부를지도 정해요.</div>' +
        '<div class="v862-harm" id="v862HarmMode">' +
          '<button class="v862-chip on" type="button" data-hmode="vowel">모음 화음 (아~)</button>' +
          '<button class="v862-chip" type="button" data-hmode="lyric">가사 화음</button>' +
        '</div>' +
        '<div class="v862-prex" id="v862HarmList" style="margin-top:7px"></div>' +
        '<div class="v862-row" style="margin-top:7px">' +
          '<button class="v862-btn primary" type="button" id="v862HarmPlay">▶ 멜로디 + 화음 듣기</button>' +
          '<button class="v862-btn" type="button" id="v862HarmOff">화음 없이</button>' +
        '</div>' +
      '</div>';
  }
  var ICO_MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">' +
    '<rect x="9" y="3" width="6" height="10" rx="3"/><path d="M5.8 11.2a6.2 6.2 0 0 0 12.4 0"/><path d="M12 17.4V21"/></svg>';
  var ICO_HARM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M4 16.5V9.2M9.3 19V5M14.7 17.2V7.4M20 14.4V10"/></svg>';

  function mixCardHtml() {
    var pres = PRESETS.map(function (p) {
      return '<div class="pre' + (S.preset === p.id ? ' on' : '') + '" data-preset="' + p.id + '">' +
        '<span class="t"><b>' + p.em + ' ' + p.name + '</b><span>' + p.why + '</span></span>' +
        '<button class="go' + (S.preset === p.id ? ' on' : '') + '" type="button" data-preuse="' + p.id + '">' +
        (S.preset === p.id ? '✓ 적용' : '적용') + '</button></div>';
    }).join('');
    var toneBtns = Object.keys(TONES).map(function (k) {
      return '<button class="v862-chip' + (S.tone === k ? ' on' : '') + '" type="button" data-tone="' + k + '">' + TONES[k].name + '</button>';
    }).join('');
    var instBtns = [['ep', '일렉트릭 피아노'], ['piano', '어쿠스틱 피아노'], ['guitar', '기타'], ['synth', '신스'], ['strings', '스트링']]
      .map(function (x) {
        return '<button class="v862-chip' + (S.inst === x[0] ? ' on' : '') + '" type="button" data-inst="' + x[0] + '">' + x[1] + '</button>';
      }).join('');
    var revBtns = [['room', '룸'], ['hall', '홀'], ['plate', '플레이트'], ['off', '없음']]
      .map(function (x) {
        return '<button class="v862-chip' + (S.rev === x[0] ? ' on' : '') + '" type="button" data-rev="' + x[0] + '">' + x[1] + '</button>';
      }).join('');
    function sl(key, label, val, max) {
      return '<div class="v862-sl"><div class="lab"><span>' + label + '</span><em id="v862' + key + 'V">' + val + '</em></div>' +
        '<input type="range" min="0" max="' + (max || 100) + '" step="1" value="' + val + '" data-v862sl="' + key + '" ' +
        'style="--p:' + Math.round(val / (max || 100) * 100) + '%"></div>';
    }
    return '<div class="v862-card v862-pp" id="v862MixCard">' +
      '<div class="v862-hd"><span class="v862-em">' + ICO_MIX + '</span><b>추천 믹스 마스터</b><span>특징을 읽고 하나 골라요</span></div>' +
      '<div class="v862-note">처음엔 <b>프리셋 하나</b>만 골라도 충분해요. 더 만지고 싶으면 아래 <b>세부 에디팅</b>을 펼쳐요.</div>' +
      '<div class="v862-prex" id="v862MixPresets" style="margin-top:8px">' + pres + '</div>' +
      '<details class="v862-detail" id="v862MixDetail">' +
        '<summary style="margin-top:9px;font-size:11.5px;font-weight:900;color:var(--purple)">🎛️ 세부 에디팅 — 보컬 톤 · 악기 소리 · 리버브 · 딜레이 · 볼륨</summary>' +
        '<div class="v862-lab">보컬 톤</div><div class="v862-row">' + toneBtns + '</div>' +
        '<div class="v862-lab">코드 악기 소리</div><div class="v862-row">' + instBtns + '</div>' +
        '<div class="v862-lab">리버브 (공간)</div><div class="v862-row">' + revBtns + '</div>' +
        sl('revAmt', '🌌 리버브 양', S.revAmt) +
        sl('dly', '🔁 딜레이 양', S.dly) +
        '<div class="v862-lab">악기별 볼륨</div>' +
        sl('volVocal', '🎤 보컬', S.vol.vocal) +
        sl('volChord', '🎹 코드', S.vol.chord) +
        sl('volBass', '🎸 베이스', S.vol.bass) +
        sl('volDrum', '🥁 드럼', S.vol.drum) +
        sl('volGuide', '🎼 가이드', S.vol.guide) +
        sl('master', '🎛️ 전체 음압', S.master) +
      '</details>' +
      '<div class="v862-row" style="margin-top:10px">' +
        '<button class="v862-btn primary" type="button" id="v862MixPlay">▶ 완성곡 듣기 (이 믹스)</button>' +
        '<button class="v862-btn" type="button" id="v862MixStop">⏹ 멈추기</button>' +
      '</div>' +
      '<div class="v862-note" id="v862MixTx" style="margin-top:7px">미리듣기와 저장 파일이 <b>같은 소리</b>예요.</div>' +
      '<div class="v862-lab">💾 완성곡 파일</div>' +
      '<div class="v862-export">' +
        '<button class="v862-btn gold" type="button" id="v862SaveWav">💾 WAV 저장</button>' +
        '<button class="v862-btn" type="button" id="v862SaveMp3">💾 MP3 저장</button>' +
        '<button class="v862-btn wide" type="button" id="v862SaveBgm">🎵 메인 무대 배경음으로 쓰기</button>' +
      '</div>' +
      '<div class="v862-size">WAV 44.1kHz 16bit 스테레오 · MP3 160kbps · DAW 로 가져가도 그대로 열려요</div>' +
      '</div>';
  }
  var ICO_MIX = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M5 7h14M5 12h14M5 17h14"/><circle cx="9" cy="7" r="1.8"/><circle cx="15" cy="12" r="1.8"/><circle cx="8" cy="17" r="1.8"/></svg>';

  function mount() {
    /* v8.64 — 6단계로 바뀌어 멜로디=4, 믹스=5 */
    var p3 = $('#pdPages .pd-pg[data-pd="4"]');
    if (p3 && !$('#v862MelCard')) {
      var d = document.createElement('div');
      d.innerHTML = melCardHtml();
      var frag = document.createDocumentFragment();
      while (d.firstChild) frag.appendChild(d.firstChild);
      var nav = p3.querySelector('.pd-nav');
      if (nav) p3.insertBefore(frag, nav);
      else p3.appendChild(frag);
    }
    var p4 = $('#pdPages .pd-pg[data-pd="5"]');
    if (p4 && !$('#v862MixCard')) {
      var d2 = document.createElement('div');
      d2.innerHTML = mixCardHtml();
      var frag2 = document.createDocumentFragment();
      while (d2.firstChild) frag2.appendChild(d2.firstChild);
      var nav2 = p4.querySelector('.pd-nav');
      if (nav2) p4.insertBefore(frag2, nav2);
      else p4.appendChild(frag2);
      /* 옛 믹싱 콘솔·원터치 믹스는 접어 둔다 — 새 추천 프리셋·세부 에디팅과 겹치지 않게 */
      var old = $('#pdConsoleFold');
      if (old) old.hidden = true;
      var pre = $('#pdMixPresets');
      if (pre && pre.parentElement) pre.parentElement.hidden = true;
    }
    paintMelody();
    paintHarm();
    paintMix();
  }

  /* ------------------------------------------------------- 3단계 그리기 */
  function paintMelody() {
    var el = $('#v862MelNotes');
    if (!el) return;
    var m = melody();
    if (!m) return;
    var ed = S.edits[S.melIdx] || {};
    el.innerHTML = m.notes.map(function (n, k) {
      var e = ed[k] || {};
      var tags = [];
      if (+e.p) tags.push((e.p > 0 ? '♯+' : '♭') + Math.abs(e.p));
      if (+e.l && +e.l !== 1) tags.push('길이×' + e.l);
      return '<button class="v862-notechip' + (S.selNote === k ? ' on' : '') + '" type="button" data-v862noteidx="' + k + '">' +
        nm(n[0]) + '<small>' + KO[pc(n[0])] + ' · ' + (Math.round(n[2] * 10) / 10) + '박</small>' +
        (tags.length ? '<span class="ed">' + tags.join(' ') + '</span>' : '') + '</button>';
    }).join('');
    var t = $('#v862MelTx');
    if (t) {
      var named = baseMelody();
      t.innerHTML = (named ? '<b>' + esc(named.name) + '</b> · ' + m.notes.length + '음' : '') +
        ' — 추천 멜로디의 <b>▶ 듣기</b>를 누르면 <b>격자 악보</b>가 열려요. 가이드 <b>멜로디</b>도 들려줍니다.';
    }
    paintHarmBadge(m);
    paintLyrics();
  }
  /* v8.68 — 고른 음이 지금 마디의 코드와 어떻게 맞는지 실시간 배지 */
  function hbOf(midi, pos) {
    var pr = prog();
    var beat16 = pos || 0;
    var bar = Math.floor(beat16 / 16) % Math.max(1, pr.length);
    var ch = pr[bar] || pr[0] || { root: 60, type: 'maj' };
    var tones = ctones(ch.root, ch.type) || [ch.root];
    var p = pc(midi);
    var inChord = tones.some(function (t) { return pc(t) === p; });
    var root0 = pr[0] ? pr[0].root : 60;
    var minor = /min/i.test((pr[0] && pr[0].type) || '');
    var deg = ((p - pc(root0)) % 12 + 12) % 12;
    var scale = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
    var nName = nm(midi) + '(' + KO[p] + ')', cName = cname(ch);
    if (inChord) return { k: 'ok', badge: '✅ 코드 안 (안정)', name: nName, bar: bar + 1, chord: cName,
      tx: '코드 ' + cName + '의 구성음이에요 — 코드와 딱 어울려 안정적인 음이에요.' };
    if (scale.indexOf(deg) >= 0) return { k: 'ten', badge: '✨ 텐션음 (세련)', name: nName, bar: bar + 1, chord: cName,
      tx: '코드 ' + cName + ' 밖이지만 키 안에 있어 세련된 여운이 나요.' };
    return { k: 'out', badge: '⚠️ 화성 밖 (긴장)', name: nName, bar: bar + 1, chord: cName,
      tx: '화음에서 벗어난 음이에요. 불법은 아니지만 길게 끌면 어색하고, 짧게 스쳐 지나가면 개성 있는 느낌이 돼요.' };
  }
  function paintHarmBadge(m) {
    var el = $('#v862HarmBadge');
    if (!el) return;
    var mm = m || melody();
    if (!mm || !mm.notes.length) { el.innerHTML = ''; return; }
    var k = clamp(S.selNote || 0, 0, mm.notes.length - 1);
    var n = mm.notes[k];
    var hb = hbOf(n[0], n[1]);
    el.className = 'v862-hbadge ' + hb.k;
    el.innerHTML = '<b>' + hb.badge + '</b>' +
      '<span class="n">' + (k + 1) + '번째 음 · <b>' + esc(hb.name) + '</b> · ' + hb.bar + '마디 <b>' + esc(hb.chord) + '</b></span>' +
      '<p>' + esc(hb.tx) + '</p>';
  }

  /* v8.68 — 음표를 위/아래로 끌면 반음씩 (터치 드래그) */
  function beepNote(midi) {
    var c = ctx(); if (!c) return;
    try {
      var t = c.currentTime + 0.01, f = freqOf(midi);
      var o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      o2.type = 'sine'; o2.frequency.value = f * 2.002;
      var g2 = c.createGain(); g2.gain.value = 0.18;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(c.destination);
      o.start(t); o2.start(t); o.stop(t + 0.46); o2.stop(t + 0.46);
    } catch (e) { /* noop */ }
  }
  function setNotePitch(k, p) {
    var ed = S.edits[S.melIdx] || (S.edits[S.melIdx] = {});
    var e = ed[k] || (ed[k] = {});
    if (e.p === p) return false;
    e.p = clamp(p, -12, 12);
    saveUI();
    return true;
  }
  function setNoteLen(k, l) {
    var ed = S.edits[S.melIdx] || (S.edits[S.melIdx] = {});
    var e = ed[k] || (ed[k] = {});
    var v = Math.max(0.35, Math.min(3, Math.round(l * 100) / 100));
    if (e.l === v) return false;
    e.l = v;
    saveUI();
    return true;
  }
  function wireNoteDrag(root, cb) {
    if (!root || root.__v868drag) return;
    root.__v868drag = 1;
    var drag = null;
    function busy() {
      if (S.playing) return true;
      try { if (window.YH864C && YH864C.recording && YH864C.recording()) return true; } catch (e) { /* noop */ }
      return false;
    }
    root.addEventListener('pointerdown', function (e) {
      var c = e.target && e.target.closest ? e.target.closest('[data-v862noteidx]') : null;
      if (!c || busy()) return;
      var k = +c.getAttribute('data-v862noteidx');
      var ed = S.edits[S.melIdx] || {};
      var rect = c.getBoundingClientRect();
      /* 오른쪽 초 26px 를 잡으면 길이, 그 밖은 음정 (위/아래) */
      var mode = (e.clientX > rect.right - 26) ? 'len' : 'pitch';
      drag = { k: k, y0: e.clientY, x0: e.clientX, base: +((ed[k] || {}).p || 0), baseL: +((ed[k] || {}).l || 1),
        applied: 0, appliedL: null, mode: mode };
      S.selNote = k;
      paintMelody();
      if (cb) cb();
      try { root.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      if (e.cancelable) e.preventDefault();
    });
    root.addEventListener('pointermove', function (e) {
      if (!drag) return;
      if (e.cancelable) e.preventDefault();
      if (drag.mode === 'len') {
        var L = Math.round((drag.baseL + ((e.clientX - drag.x0) / 26) * 0.1) * 100) / 100;
        if (L === drag.appliedL) return;
        drag.appliedL = L;
        if (!setNoteLen(drag.k, L)) { paintMelody(); return; }
        var m0 = melody();
        if (m0 && m0.notes[drag.k]) beepNote(m0.notes[drag.k][0]);
      } else {
        var d = Math.round((drag.y0 - e.clientY) / 14);
        if (d === drag.applied) return;
        drag.applied = d;
        if (!setNotePitch(drag.k, drag.base + d)) { paintMelody(); return; }
        var m = melody();
        if (m && m.notes[drag.k]) beepNote(m.notes[drag.k][0]);
      }
      paintMelody();
      if (cb) cb();
    });
    function end() { drag = null; }
    root.addEventListener('pointerup', end);
    root.addEventListener('pointercancel', end);
    root.addEventListener('pointerleave', function (e) { if (e.buttons === 0) end(); });
  }
  /* v8.68 — 1단계 가사가 이 단계에서도 보이게 (보고 부를 수 있게) */
  function lyricText() {
    var el = $('#pdLyrics');
    return el && el.value ? String(el.value) : '';
  }
  function paintLyrics() {
    var box = $('#v862MelLyrics');
    if (!box) return;
    var t = lyricText().trim();
    if (!t) {
      box.className = 'v862-lyr empty';
      box.innerHTML = '<b>📝 1단계 가사</b><span>1단계에 가사를 적으면 여기에 보여요 — 그 가사로 불러 보세요.</span>';
      return;
    }
    box.className = 'v862-lyr';
    box.innerHTML = '<b>📝 1단계 가사</b><span>' + esc(t).replace(/\n/g, '<br>') + '</span>';
  }
  function shiftNote(p) {
    var ed = S.edits[S.melIdx] || (S.edits[S.melIdx] = {});
    var e = ed[S.selNote] || (ed[S.selNote] = {});
    e.p = clamp((+e.p || 0) + p, -12, 12);
    saveUI(); paintMelody();
  }
  function scaleNote(f) {
    var ed = S.edits[S.melIdx] || (S.edits[S.melIdx] = {});
    var e = ed[S.selNote] || (ed[S.selNote] = {});
    e.l = clamp(Math.round((+e.l || 1) * f * 100) / 100, 0.35, 3);
    saveUI(); paintMelody();
  }
  function resetMelody() {
    delete S.edits[S.melIdx];
    saveUI(); paintMelody();
    toasts('↺ 원래 멜로디로 되돌렸어요');
  }

  /* ==================================================================
     v9.02 — 🎼 악보 팝업 에디터 (피아노롤 · 격자)
     ------------------------------------------------------------------
     정현호 님 요청 (2026-12-14): 프로듀싱 3단계(멜로디)에서 추천 멜로디 레퍼런스를
     고르면 «리듬 찍기»처럼 큰 격자 악보 팝업이 열리고, 음표를 직접 고쳐서
     미리 듣고 확정할 수 있게.
       · 위아래로 끌면 음정(반음) · 좌우로 끌면 시작 위치(0.5박) · 오른 손잡이로 길이(0.25박)
       · ▶ 미리 듣기 — 고친 그대로 바로 소리(렌더 기다림 없음)
       · ✅ 확정 — 저장하고 팝업을 닫는다 (편집값은 S.edits 에 바로바로 저장된다)
     ================================================================== */
  var SC = { el: null, rows: 0, hi: 0, lo: 0, raf: 0, nodes: [], on: false, drag: null };
  var ROWH = 26;
  function scq(s) { return SC.el ? SC.el.querySelector(s) : null; }

  function setNotePos(k, t) {
    var ed = S.edits[S.melIdx] || (S.edits[S.melIdx] = {});
    var e = ed[k] || (ed[k] = {});
    var v = clamp(Math.round(t * 4) / 4, -16, 16);
    if (e.t === v) return false;
    e.t = v;
    saveUI();
    return true;
  }

  /* 음역 — 음이 한가운데 오게. 넓으면 여백을 줄여 16줄 안에 담는다 */
  function scoreRange(m) {
    var lo = 127, hi = 0;
    m.notes.forEach(function (n) { if (n[0] < lo) lo = n[0]; if (n[0] > hi) hi = n[0]; });
    var pad = 3;
    if (hi - lo + 1 + pad * 2 > 14) pad = 1;   /* 음역이 넓으면 위아래 여백을 줄인다 */
    lo -= pad; hi += pad;
    if (hi - lo < 9) { var c = Math.round((hi + lo) / 2); lo = c - 4; hi = c + 4; }
    if (hi - lo > 15) { lo = hi - 15; }         /* 16줄까지만 */
    return { lo: lo, hi: hi };
  }
  function lyricFor(k, total) {
    var arr = lyrics();
    if (!arr || !arr.length) return '';
    var idx = Math.min(arr.length - 1, Math.floor(k * arr.length / Math.max(1, total)));
    return arr[idx] || '';
  }

  function paintScore() {
    var m = melody();
    if (!SC.el || !m) return;
    var R = scoreRange(m);
    SC.hi = R.hi; SC.lo = R.lo;
    var rows = R.hi - R.lo + 1;
    SC.rows = rows;
    var grid = scq('#v902ScGrid');
    var keys = scq('#v902ScKeys');
    var inner = scq('#v902ScInner');
    if (!grid || !keys || !inner) return;
    grid.style.height = (rows * ROWH) + 'px';
    keys.style.height = (rows * ROWH) + 'px';
    inner.style.height = (rows * ROWH) + 'px';
    /* 피아노 건반 이름 (도 자리에만) */
    var kh = '';
    for (var p = R.hi; p >= R.lo; p--) {
      var isC = pc(p) === 0;
      var dark = [1, 3, 6, 8, 10].indexOf(pc(p)) >= 0;
      kh += '<div class="v902-sc-key' + (isC ? ' c' : '') + (dark ? ' dk' : '') + '">' +
        (isC ? '<b>' + nm(p) + '</b>' : '') + '</div>';
    }
    keys.innerHTML = kh;
    /* 격자 — 세로 16칸(박) · 가로 한 칸 = 반음 */
    var g = '';
    for (var r = 0; r < rows; r++) {
      var pp = R.hi - r;
      var dark2 = [1, 3, 6, 8, 10].indexOf(pc(pp)) >= 0;
      g += '<i class="v902-sc-r' + (dark2 ? ' dk' : '') + (pc(pp) === 0 ? ' c' : '') + '" style="top:' + (r * ROWH) + 'px"></i>';
    }
    grid.innerHTML = g + '<span class="v902-sc-playhead" id="v902ScPh" hidden></span>';
    var total = m.notes.length;
    var nh = '';
    m.notes.forEach(function (n, k) {
      var top = (R.hi - n[0]) * ROWH + 2;
      var left = (n[1] / 16) * 100;
      var wid = Math.max(3.2, (n[2] / 16) * 100);
      var ch = lyricFor(k, total);
      var tiny = wid < 8;   /* 짧은 음(≈0.8박 이하)은 이름을 넣으면 넘친다 — 손잡이만 크게 */
      nh += '<button class="v902-sc-note' + (S.selNote === k ? ' on' : '') + (tiny ? ' tiny' : '') + '" type="button" data-note="' + k + '"' +
        ' aria-label="' + esc(nm(n[0]) + ' · ' + (Math.round(n[1] * 100) / 100) + '박 · ' + (Math.round(n[2] * 100) / 100) + '박 길이') + '"' +
        ' style="top:' + top + 'px; left:' + left.toFixed(3) + '%; width:' + wid.toFixed(3) + '%">' +
        (tiny ? '' : '<span>' + esc(nm(n[0])) + '</span>' + (ch ? '<em>' + esc(ch) + '</em>' : '')) +
        '<i class="v902-sc-hd" aria-hidden="true"></i></button>';
    });
    grid.insertAdjacentHTML('beforeend', nh);
    /* 마디 이름 + 코드 */
    var pr = prog();
    var bh = '';
    for (var b = 0; b < 4; b++) {
      var c2 = pr[b % Math.max(1, pr.length)] || {};
      bh += '<span><b>' + (b + 1) + '마디</b><em>' + esc(cname(c2)) + '</em></span>';
    }
    var bars = scq('#v902ScBars');
    if (bars) bars.innerHTML = bh;
    var nm2 = scq('#v902ScName');
    if (nm2) nm2.textContent = m.name + ' · ' + total + '음';
    paintScoreSel();
  }

  function paintScoreSel() {
    var box = scq('#v902ScSel');
    if (!box) return;
    var m = melody();
    if (!m) return;
    var k = clamp(S.selNote || 0, 0, m.notes.length - 1);
    var n = m.notes[k];
    var hb = hbOf(n[0], n[1]);
    box.className = 'v902-sc-sel ' + hb.k;
    box.innerHTML = '<b>' + (k + 1) + '번째 음 · ' + esc(nm(n[0])) + ' (' + esc(KO[pc(n[0])]) + ')</b>' +
      '<span>' + (Math.round(n[1] * 4) / 4) + '박 · 길이 ' + (Math.round(n[2] * 100) / 100) + '박 · ' + esc(hb.chord) + '</span>' +
      '<em>' + esc(hb.badge) + '</em>';
  }

  function openScore() {
    var m = melody();
    if (!m) { toasts('멜로디를 먼저 골라 주세요'); return; }
    var el = scoreEl();
    el.hidden = false;
    el.classList.add('on');
    document.documentElement.classList.add('v902-lock');
    paintScore();
    /* 지금 고른 음이 화면 가운데 오게 */
    var n = m.notes[clamp(S.selNote || 0, 0, m.notes.length - 1)];
    var wrap = scq('#v902ScWrap');
    if (wrap) {
      var y = (SC.hi - n[0]) * ROWH;
      wrap.scrollTop = Math.max(0, y - wrap.clientHeight / 2 + ROWH);
    }
  }
  function closeScore() {
    stopScorePlay();
    if (!SC.el) return;
    SC.el.classList.remove('on');
    SC.el.hidden = true;
    document.documentElement.classList.remove('v902-lock');
    paintMelody();
  }

  /* 미리 듣기 — 고친 멜로디를 바로 합성해 들려준다 (렌더 기다림 없음) */
  function stopScorePlay() {
    if (SC.raf) { cancelAnimationFrame(SC.raf); SC.raf = 0; }
    (SC.nodes || []).forEach(function (o) { try { o.stop(); } catch (e) { /* noop */ } });
    SC.nodes = [];
    SC.on = false;
    var ph = scq('#v902ScPh');
    if (ph) ph.hidden = true;
    var b = scq('[data-sc="play"]');
    if (b) { b.classList.remove('is-playing'); b.textContent = '▶ 미리 듣기'; }
  }
  function previewScore() {
    var m = melody();
    var c = ctx();
    if (!m || !c) return;
    stopScorePlay();
    var beat = 60 / BPM;
    var t0 = c.currentTime + 0.14;
    m.notes.forEach(function (n) {
      var at = t0 + n[1] * beat;
      var dur = Math.max(0.22, n[2] * beat);
      var f = freqOf(n[0]);
      var o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      o2.type = 'sine'; o2.frequency.value = f * 2.002;
      g2.gain.value = 0.16;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.28, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur * 0.94);
      o.connect(g); o2.connect(g2); g2.connect(g);
      g.connect(c.destination);
      o.start(at); o2.start(at);
      o.stop(at + dur + 0.02); o2.stop(at + dur + 0.02);
      SC.nodes.push(o); SC.nodes.push(o2);
    });
    SC.on = true;
    var b = scq('[data-sc="play"]');
    if (b) { b.classList.add('is-playing'); b.textContent = '⏹ 멈춤'; }
    var ph = scq('#v902ScPh');
    var started = performance.now() + 140;
    var totalMs = 16 * beat * 1000;
    if (ph) ph.hidden = false;
    function tick() {
      var el2 = performance.now() - started;
      if (el2 < 0) { SC.raf = requestAnimationFrame(tick); return; }
      if (el2 > totalMs) { stopScorePlay(); return; }
      var pct = (el2 / totalMs) * 100;
      if (ph) ph.style.left = pct.toFixed(2) + '%';
      SC.raf = requestAnimationFrame(tick);
    }
    SC.raf = requestAnimationFrame(tick);
  }

  /* 격자 위에서 음표를 끌어 고치기 */
  function bindScoreDrag() {
    var grid = scq('#v902ScGrid');
    if (!grid || grid.__v902) return;
    grid.__v902 = 1;
    function noteOf(t) { return t && t.closest ? t.closest('[data-note]') : null; }
    function geom() {
      var r = grid.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width };
    }
    grid.addEventListener('pointerdown', function (e) {
      var nd = noteOf(e.target);
      if (!nd) return;
      var k = +nd.getAttribute('data-note');
      S.selNote = k;
      var m = melody();
      var n = m && m.notes[k];
      if (!n) return;
      var base = baseMelody();
      var bl = (base && base.notes[k]) ? base.notes[k][2] : 1;
      var r = nd.getBoundingClientRect();
      var mode = (e.clientX > r.right - Math.min(18, r.width * 0.34)) ? 'len' : 'move';
      var ed = S.edits[S.melIdx] || {};
      var e0 = ed[k] || {};
      SC.drag = { k: k, mode: mode, x0: e.clientX, y0: e.clientY, p0: +e0.p || 0, t0: +e0.t || 0,
        l0: +e0.l || 1, bl: bl, moved: 0, g: geom() };
      paintScore();
      try { grid.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      if (e.cancelable) e.preventDefault();
    });
    grid.addEventListener('pointermove', function (e) {
      var d = SC.drag;
      if (!d) return;
      if (e.cancelable) e.preventDefault();
      var dx = e.clientX - d.x0, dy = e.clientY - d.y0;
      if (!d.moved && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
      if (!d.moved) { d.moved = 1; beepNote(melody().notes[d.k][0]); }
      if (d.mode === 'len') {
        var beats = (dx / d.g.w) * 16;
        var target = d.bl * d.l0 + beats;
        target = clamp(Math.round(target * 4) / 4, 0.25, 8);
        if (!setNoteLen(d.k, target / d.bl)) return;
      } else {
        var dp = Math.round((d.y0 - e.clientY) / ROWH);
        var dt = Math.round(((dx / d.g.w) * 16) * 2) / 2;
        var ch1 = setNotePitch(d.k, d.p0 + dp);
        var ch2 = setNotePos(d.k, d.t0 + dt);
        if (!ch1 && !ch2) return;
      }
      paintScore();
      scq('[data-note="' + d.k + '"]').classList.add('on');
      var m2 = melody();
      if (m2 && m2.notes[d.k]) beepNote(m2.notes[d.k][0]);
    });
    function end(e) {
      var d = SC.drag;
      SC.drag = null;
      if (!d) return;
      if (!d.moved) { /* 탭 = 고르기만 */ }
    }
    grid.addEventListener('pointerup', end);
    grid.addEventListener('pointercancel', end);
  }

  function scoreEl() {
    if (SC.el) return SC.el;
    var d = document.createElement('div');
    d.id = 'v902Score';
    d.className = 'v902-sc';
    d.hidden = true;
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-label', '멜로디 악보 에디터');
    d.innerHTML =
      '<div class="v902-sc-card">' +
        '<div class="v902-sc-hd"><span class="v902-sc-em">🎼</span>' +
          '<b id="v902ScName">멜로디</b>' +
          '<button class="v902-sc-x" type="button" data-sc="close" aria-label="닫기">✕</button></div>' +
        '<p class="v902-sc-tip">음표를 <b>위아래로</b> 끌면 음정 · <b>좌우로</b> 끌면 위치 · <b>오른쪽 손잡이</b>로 길이가 바뀌어요.</p>' +
        '<div class="v902-sc-wrap" id="v902ScWrap">' +
          '<div class="v902-sc-inner" id="v902ScInner">' +
            '<div class="v902-sc-keys" id="v902ScKeys"></div>' +
            '<div class="v902-sc-grid" id="v902ScGrid"></div>' +
          '</div>' +
        '</div>' +
        '<div class="v902-sc-bars" id="v902ScBars"></div>' +
        '<div class="v902-sc-sel" id="v902ScSel"></div>' +
        '<div class="v902-sc-row">' +
          '<button class="v902-sc-btn" type="button" data-sc="minus">♭ 반음 ↓</button>' +
          '<button class="v902-sc-btn" type="button" data-sc="plus">♯ 반음 ↑</button>' +
          '<button class="v902-sc-btn" type="button" data-sc="short">길이 −</button>' +
          '<button class="v902-sc-btn" type="button" data-sc="long">길이 +</button>' +
        '</div>' +
        '<div class="v902-sc-row main">' +
          '<button class="v902-sc-btn v902-sc-btn-dim" type="button" data-sc="reset">↺ 원래대로</button>' +
          '<button class="v902-sc-btn v902-sc-btn-play" type="button" data-sc="play">▶ 미리 듣기</button>' +
          '<button class="v902-sc-btn v902-sc-btn-ok" type="button" data-sc="ok">✅ 확정</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(d);
    SC.el = d;
    d.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-sc]') : null;
      if (!b) return;
      var act = b.getAttribute('data-sc');
      if (act === 'close') { closeScore(); return; }
      if (act === 'ok') {
        stopScorePlay();
        saveUI();
        paintMelody();
        closeScore();
        toasts('✅ 멜로디를 저장했어요 — 이제 가이드로 들어 보세요');
        return;
      }
      if (act === 'play') { if (SC.on) stopScorePlay(); else previewScore(); return; }
      if (act === 'reset') {
        resetMelody();
        stopScorePlay();
        paintScore();
        toasts('↺ 원래 멜로디로 되돌렸어요');
        return;
      }
      if (act === 'minus') { shiftNote(-1); paintScore(); return; }
      if (act === 'plus') { shiftNote(1); paintScore(); return; }
      if (act === 'short') { scaleNote(0.8); paintScore(); return; }
      if (act === 'long') { scaleNote(1.25); paintScore(); return; }
    });
    bindScoreDrag();
    /* Esc 로도 닫기 */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && SC.el && !SC.el.hidden) { closeScore(); }
    });
    return d;
  }

  function paintHarm() {
    var card = $('#v862HarmCard');
    if (!card) return;
    card.hidden = !S.harmDone;
    var list = $('#v862HarmList');
    if (list) {
      list.innerHTML = HARMS.map(function (h) {
        var on = S.harm && S.harm.id === h.id;
        return '<div class="pre' + (on ? ' on' : '') + '">' +
          '<span class="t"><b>' + h.name + '</b><span>' + h.why + '</span></span>' +
          '<button class="go' + (on ? ' on' : '') + '" type="button" data-harm="' + h.id + '">' + (on ? '✓ 선택' : '듣기') + '</button></div>';
      }).join('');
    }
    $$('#v862HarmMode .v862-chip').forEach(function (b) {
      b.classList.toggle('on', ((S.harm && S.harm.mode) || 'vowel') === b.getAttribute('data-hmode'));
    });
  }
  function pickHarm(id) {
    var mode = (S.harm && S.harm.mode) || 'vowel';
    S.harm = { id: id, mode: mode };
    S.harmDone = true;
    saveUI(); paintHarm();
    playSong({ song: snapshot(), guide: true, tx: '🎧 ' + (HARMS.filter(function (h) { return h.id === id; })[0] || {}).name + ' — 멜로디와 함께 들려줘요' });
  }

  /* ------------------------------------------------------- 4단계 그리기 */
  function paintMix() {
    var host = $('#v862MixPresets');
    if (host) {
      $$('.pre', host).forEach(function (row) {
        var id = row.getAttribute('data-preset');
        var on = id === S.preset;
        row.classList.toggle('on', on);
        var b = row.querySelector('button.go');
        if (b) { b.classList.toggle('on', on); b.textContent = on ? '✓ 적용' : '적용'; }
      });
    }
    $$('#v862MixCard [data-tone]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tone') === S.tone); });
    $$('#v862MixCard [data-inst]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-inst') === S.inst); });
    $$('#v862MixCard [data-rev]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-rev') === S.rev); });
    setSlider('revAmt', S.revAmt); setSlider('dly', S.dly); setSlider('master', S.master);
    setSlider('volVocal', S.vol.vocal); setSlider('volChord', S.vol.chord); setSlider('volBass', S.vol.bass);
    setSlider('volDrum', S.vol.drum); setSlider('volGuide', S.vol.guide);
  }
  function setSlider(key, v) {
    var el = $('[data-v862sl="' + key + '"]');
    if (el) { el.value = v; el.style.setProperty('--p', Math.round(v / 100 * 100) + '%'); }
    var lab = $('#v862' + key + 'V');
    if (lab) lab.textContent = v;
  }
  function applyPreset(id) {
    var p = PRESETS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    S.preset = id;
    S.vol = Object.assign({}, p.set.vol);
    S.rev = p.set.rev; S.revAmt = p.set.revAmt; S.dly = p.set.dly;
    S.master = p.set.master; S.tone = p.set.tone; S.inst = p.set.inst;
    saveUI(); paintMix();
    toasts(p.em + ' ' + p.name + ' — ' + p.why);
  }
  function onSlider(key, v) {
    v = +v;
    if (key === 'revAmt') S.revAmt = v;
    else if (key === 'dly') S.dly = v;
    else if (key === 'master') S.master = v;
    else if (key === 'volVocal') S.vol.vocal = v;
    else if (key === 'volChord') S.vol.chord = v;
    else if (key === 'volBass') S.vol.bass = v;
    else if (key === 'volDrum') S.vol.drum = v;
    else if (key === 'volGuide') S.vol.guide = v;
    S.preset = 'custom';
    saveUI();
    setSlider(key, v);
    $$('#v862MixPresets .pre').forEach(function (r) { r.classList.remove('on'); });
    $$('#v862MixPresets button.go').forEach(function (b) { b.classList.remove('on'); b.textContent = '적용'; });
  }

  /* ------------------------------------------------------- 무대 배경음 */
  function saveBgm() {
    var song = snapshot();
    try {
      localStorage.setItem(STORE, JSON.stringify({ song: song, at: Date.now() }));
      localStorage.setItem('yhBgm862', '0');
    } catch (e) { /* noop */ }
    if (window.YH862HOME && window.YH862HOME.refresh) window.YH862HOME.refresh();
    setTx('🎵 무대 배경음으로 저장했어요 — <b>홈 무대 오른쪽 위</b> 토글을 켜면 나옵니다 (기본은 꺼짐)');
    toasts('🎵 완성곡을 무대 배경음으로 저장 — 홈에서 토글로 켜요');
  }

  /* ------------------------------------------------------------ 이벤트 */
  function wire() {
    /* 위쪽 '추천 멜로디' 목록에서 고른 멜로디가 여기 에디팅 대상이 된다 */
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var mb = t.closest('#pdMelList [data-mel]');
      if (mb) {
        var idx = +mb.getAttribute('data-mel');
        if (isNaN(idx)) return;
        /* 목록의 ▶ 듣기도 '지금 믹스 그대로' 들려준다 (예전 엔진은 끈다) */
        e.preventDefault(); e.stopPropagation();
        if (idx !== S.melIdx) { S.melIdx = idx; S.selNote = 0; saveUI(); paintMelody(); }
        /* v9.02 — 레퍼런스를 고르면 큰 격자 악보 팝업이 열린다 (리듬 찍기처럼) */
        if (window.YH862C && YH862C.openScore) { YH862C.openScore(); return; }
        openScore();
        return;
      }
    }, true);
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#v862MelGuide')) {
        playSong({ song: snapshot(), guide: true, tx: '🎤 가이드 멜로디 — 아래 가사를 보며 불러 보세요' }).then(function (ok) { if (ok) rainShow(0); });
        return;
      }
      if (t.closest('#v862MelBack')) {
        playSong({ song: snapshot(), guide: true, tx: '🎹 반주 + 가이드 멜로디 — 아래 가사를 보며 불러 보세요' }).then(function (ok) { if (ok) rainShow(0); });
        return;
      }
      if (t.closest('#v862MelMine')) {
        /* v8.68 — 거의 전체 화면 녹음 팝업 (가사 레인 + 가이드 음량) */
        if (window.YH864C && window.YH864C.openSing) { window.YH864C.openSing(); return; }
        var b = $('#pdRecBtn');
        if (b) b.click();
        else toasts('이 화면에서 녹음을 켤 수 없어요');
        return;
      }
      if (t.closest('#v902ScoreOpen')) { openScore(); return; }
      if (t.closest('#v862MelStop') || t.closest('#v862MixStop')) { stopPlay(); rainHide(); setTx('⏹ 멈췄어요'); stopLegacy(); return; }
      var idx = t.closest('[data-v862noteidx]');
      if (idx) { S.selNote = +idx.getAttribute('data-v862noteidx'); paintMelody(); return; }
      var sh = t.closest('[data-v862shift]');
      if (sh) { shiftNote(+sh.getAttribute('data-v862shift')); return; }
      var ln = t.closest('[data-v862len]');
      if (ln) { scaleNote(+ln.getAttribute('data-v862len')); return; }
      if (t.closest('#v862MelReset')) { resetMelody(); return; }
      if (t.closest('#v862MelSave')) { saveGuide(); return; }
      if (t.closest('#v862MelDone')) {
        S.harmDone = true; saveUI(); paintHarm();
        var hc = $('#v862HarmCard');
        if (hc) { hc.hidden = false; hc.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        playSong({ song: snapshot(), guide: true, tx: '🎶 추천 화음을 들려줘요 — 마음에 드는 걸 골라요' });
        return;
      }
      var hm = t.closest('[data-hmode]');
      if (hm) {
        S.harm = { id: (S.harm && S.harm.id) || 'third', mode: hm.getAttribute('data-hmode') };
        saveUI(); paintHarm();
        playSong({ song: snapshot(), guide: true, tx: hm.getAttribute('data-hmode') === 'lyric' ? '가사로 부르는 화음' : '모음(아~) 화음' });
        return;
      }
      var hb = t.closest('[data-harm]');
      if (hb) { pickHarm(hb.getAttribute('data-harm')); return; }
      if (t.closest('#v862HarmPlay')) { playSong({ song: snapshot(), guide: true, tx: '▶ 멜로디 + 화음' }); return; }
      if (t.closest('#v862HarmOff')) { S.harm = null; saveUI(); paintHarm(); toasts('화음 없이 — 멜로디만 부릅니다'); return; }
      var pu = t.closest('[data-preuse]');
      if (pu) { applyPreset(pu.getAttribute('data-preuse')); return; }
      var tone = t.closest('[data-tone]');
      if (tone) { S.tone = tone.getAttribute('data-tone'); S.preset = 'custom'; saveUI(); paintMix(); return; }
      var inst = t.closest('[data-inst]');
      if (inst) { S.inst = inst.getAttribute('data-inst'); S.preset = 'custom'; saveUI(); paintMix(); return; }
      var rev = t.closest('[data-rev]');
      if (rev) { S.rev = rev.getAttribute('data-rev'); S.preset = 'custom'; saveUI(); paintMix(); return; }
      if (t.closest('#v862MixPlay')) { playSong({ song: snapshot(), voice: true, tx: '▶ 완성곡 — 이 믹스 그대로' }); return; }
      if (t.closest('#v862SaveWav')) { exportFile('wav'); return; }
      if (t.closest('#v862SaveMp3')) { exportFile('mp3'); return; }
      if (t.closest('#v862SaveBgm')) { saveBgm(); return; }
    }, false);
    document.addEventListener('input', function (e) {
      var t = e.target;
      if (t && t.getAttribute && t.getAttribute('data-v862sl')) onSlider(t.getAttribute('data-v862sl'), t.value);
    }, false);
  }
  /* 가이드 보컬을 렌더해 목소리 보관함에 담는다 (v8.62 🎙️ 목소리 저장) */
  async function saveGuide() {
    if (S.busy) return;
    if (!window.YHVOICE) { toasts('보관함을 아직 불러오지 못했어요'); return; }
    S.busy = true;
    setTx('🎙️ 가이드 보컬을 보관함에 담는 중…');
    try {
      var song = snapshot();
      var buf = await renderSong(song, { guide: true, voiceBuf: null });
      window.YHVOICE.saveBuffer(buf, '가이드 보컬 · ' + (song.melName || '내 멜로디'),
        '작곡 체험 3단계 · ' + (song.harm && song.harm.id ? '화음 포함' : '멜로디'));
      setTx('🎙️ 가이드 보컬을 보관함에 담았어요 — 🎙️ 보관함에서 들어 보세요');
    } catch (e) {
      setTx('저장하지 못했어요 — 다시 시도해 주세요');
    } finally { S.busy = false; }
  }

  function stopLegacy() {
    try { if (window.VP && VP.produce && VP.produce.stop) VP.produce.stop(); } catch (e) { /* noop */ }
  }

  /* ------------------------------------------------------------ 부팅 */
  function boot() {
    loadUI();
    wire();
    mount();
    setInterval(mount, 1400);
    /* v8.62 — 예전 엔진의 '완성곡 듣기'와 헷갈리지 않게 이름을 바꾼다 */
    try {
      var old = $('#pdPlayMix');
      if (old) old.textContent = '▶ 예전 방식 미리듣기';
      var note = $('#pdMixNote');
      if (note) note.setAttribute('data-v862', '1');
    } catch (e) { /* noop */ }
  }
  window.YH862C = {
    mount: mount,
    snapshot: snapshot,
    renderState: renderState,
    render: async function (o) { return renderSong(o && o.song ? o.song : snapshot(), o || {}); },
    play: playSong,
    stop: stopPlay,
    exportFile: exportFile,
    presets: function () { return PRESETS.map(function (p) { return { id: p.id, name: p.name, why: p.why }; }); },
    usePreset: applyPreset,
    harmony: function (id, mode) { S.harm = id ? { id: id, mode: mode || 'vowel' } : null; saveUI(); paintHarm(); return S.harm; },
    harmonies: function () { return HARMS.map(function (h) { return { id: h.id, name: h.name, why: h.why }; }); },
    editNote: function (i, p, l) {
      var ed = S.edits[S.melIdx] || (S.edits[S.melIdx] = {});
      var e = ed[i] || (ed[i] = {});
      if (p != null) e.p = p;
      if (l != null) e.l = l;
      saveUI(); paintMelody();
    },
    melody: melody,
    /* v9.02 — 악보 팝업 에디터 */
    openScore: openScore,
    closeScore: closeScore,
    previewScore: previewScore,
    score: { open: openScore, close: closeScore, play: previewScore, stop: stopScorePlay },
    /* v8.68 — 가사 레인 · 음표 에디팅 · 화성 배지 */
    rain: { start: rainStart, show: rainShow, hide: rainHide, stop: rainStop },
    lyricsText: lyricText,
    wireNoteDrag: wireNoteDrag,
    selectNote: function (i) { S.selNote = Math.max(0, +i || 0); paintMelody(); return S.selNote; },
    noteInfo: noteInfo,
    state: function () {
      return { preset: S.preset, tone: S.tone, inst: S.inst, rev: S.rev, revAmt: S.revAmt, dly: S.dly,
        vol: S.vol, master: S.master, melIdx: S.melIdx, harm: S.harm, harmDone: S.harmDone,
        edits: S.edits, playing: !!S.playing, buf: S.lastBuf ? +S.lastBuf.duration.toFixed(2) : 0 };
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
