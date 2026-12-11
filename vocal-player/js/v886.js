/* =========================================================================
   연호 스튜디오 v8.86 — 🎛️ 데일리 무대 조명 리그 · 피날레 · 홈 완료 보상
     (index.html 안의 데일리 로직은 건드리지 않고, 무대 위에 얹어서 동작한다)

     ① 5쌍(10등) 콘서트 리그 — 천장 핀 2쌍 · 좌우 대각 2쌍 · 뒤 바닥 림 1쌍
        축(음정·화음·리듬·발성·세계관)을 끝낼 때마다 그 쌍이 켜진다
     ② 📒 오답 노트 5문제를 끝내면 앞바닥 풋라이트가 한 단계 따뜻해진다
        (안개 · 더 밝은 풋라이트 · 발밑 금빛 반짝)
     ④ 5축 완주 — 오늘 장르 BPM 으로 10등이 박동, 드럼 + 4마디 화음
     ⑤ 홈 — 데일리 카드 금빛 ✓ 완료 인장 · 무대 금빛 핀조명 + 음표 · 연속일 배지
   ========================================================================= */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var AX5 = ['pitch', 'chord', 'rhythm', 'voice', 'world'];
  var KEY = 'yhV886';

  /* ------------------------------------------------------------------ 상태 */
  var V = {
    built: {},          // stage id → rig 정보
    stage: null,
    doneCount: -1,      // 이전에 본 완료 축 수 (축 끝낼 때만 반짝이게)
    fin: false,
    muted: false,
    footDate: '',       // 오답 노트 5문제를 끝낸 날
    geoKey: '',
    hypeTo: 0
  };

  function loadState() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
      if (o.muted) V.muted = true;
      if (o.foot) V.footDate = String(o.foot);
    } catch (e) { /* noop */ }
  }
  function saveState() {
    try { localStorage.setItem(KEY, JSON.stringify({ muted: V.muted ? 1 : 0, foot: V.footDate })); } catch (e) { /* noop */ }
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  /* ------------------------------------------------------------------ 축 완료 */
  function doneMap() {
    try { if (window.__DLV9 && typeof window.__DLV9.axesDone === 'function') return window.__DLV9.axesDone(); } catch (e) { /* noop */ }
    var out = {};
    try {
      var S = JSON.parse(localStorage.getItem('yhDailyV9') || '{}') || {};
      var r = S.days && S.days[today()];
      AX5.forEach(function (id) {
        var sc = r && r.axis ? +r.axis[id] || 0 : 0;
        var full = !!(r && r.full && r.full[id]);
        out[id] = sc >= 60 || full;
      });
    } catch (e2) { AX5.forEach(function (id) { out[id] = false; }); }
    return out;
  }
  function streak() {
    try { if (window.__DLV9 && window.__DLV9.state) return +window.__DLV9.state().streak || 0; } catch (e) { /* noop */ }
    return 0;
  }

  /* ------------------------------------------------------------------ 오늘 장르 */
  /* v8.86 — 데일리 리듬과 같은 여섯 장르. 날짜로 오늘 하나를 정한다(하루 동안 그대로). */
  var GENRES = [
    { id: 'pop',    name: '팝·발라드', bpm: 84,  k: [0, 8],          s: [4, 12],  h: [0, 2, 4, 6, 8, 10, 12, 14] },
    { id: 'rock',   name: '록',        bpm: 96,  k: [0, 6, 8, 14],   s: [4, 12],  h: [0, 2, 4, 6, 8, 10, 12, 14] },
    { id: 'hiphop', name: '힙합',      bpm: 88,  k: [0, 6, 10],      s: [4, 12],  h: [0, 4, 8, 12] },
    { id: 'latin',  name: '라틴',      bpm: 100, k: [0, 3, 6, 8, 11, 14], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14] },
    { id: 'edm',    name: 'EDM',       bpm: 124, k: [0, 4, 8, 12],   s: [4, 12],  h: [2, 6, 10, 14] },
    { id: 'funk',   name: '펑크',      bpm: 104, k: [0, 6, 10, 13],  s: [4, 12],  h: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] }
  ];
  function dayNum() {
    var d = new Date();
    return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  }
  function todayGenre() { return GENRES[dayNum() % GENRES.length]; }

  /* 4마디 화음 — C → G → Am → F (I–V–vi–IV) */
  var PROG = [
    { n: 'C',  root: 60, iv: [0, 4, 7] },
    { n: 'G',  root: 55, iv: [0, 4, 7] },
    { n: 'Am', root: 57, iv: [0, 3, 7] },
    { n: 'F',  root: 53, iv: [0, 4, 7] }
  ];

  /* ------------------------------------------------------------------ 무대 */
  function visible(el) { return !!(el && (el.offsetParent !== null || el.getClientRects().length)); }
  function dailyOpen() {
    var root = $('#dailyRoot');
    return !!(root && !root.hidden && visible(root));
  }
  function activeStage() {
    if (!dailyOpen()) return null;
    var w = $('#dlV9Stage');
    if (w && visible(w) && w.clientWidth > 40) return w;
    var n = $('.v9n-main');
    if (n && visible(n) && n.clientWidth > 40) return n;
    return null;
  }

  /* 등 하나의 자리 — x 는 %, y 도 % ('foot' 이면 바닥) · t 는 빛이 닿는 곳 */
  var LAMPS = [
    /* ① 천장 핀 2쌍 (가운데 위에서 캐릭터를 내리비춘다) */
    { p: 'pitch',  x: 43.5, y: 0.6,  t: [49, 56], ceil: 1 },
    { p: 'pitch',  x: 56.5, y: 0.6,  t: [51, 56], ceil: 1 },
    { p: 'chord',  x: 36.5, y: 6.5,  t: [47, 58], ceil: 1 },
    { p: 'chord',  x: 63.5, y: 6.5,  t: [53, 58], ceil: 1 },
    /* ② 좌우 대각 스포트 2쌍 (무대 양옆에서 비스듬히) */
    { p: 'rhythm', x: 2.0,  y: 32,   t: [46, 53] },
    { p: 'rhythm', x: 98.0, y: 32,   t: [54, 53] },
    { p: 'voice',  x: 1.4,  y: 52,   t: [46, 58] },
    { p: 'voice',  x: 98.6, y: 52,   t: [54, 58] },
    /* ③ 뒤 바닥 림라이트 1쌍 (캐릭터 뒤에서 머리·어깨를 태운다) */
    { p: 'world',  x: 30,   y: 'foot', t: [47, 26], up: 1 },
    { p: 'world',  x: 70,   y: 'foot', t: [53, 26], up: 1 }
  ];

  function stageKey(stage) { return stage.id || 'v9n'; }

  function buildRig(stage) {
    var k = stageKey(stage);
    if (V.built[k] && stage.contains(V.built[k].rig)) return V.built[k];
    var rig = document.createElement('div');
    rig.className = 'v886-rig';
    rig.setAttribute('aria-hidden', 'true');

    AX5.forEach(function (p) {
      var pair = document.createElement('div');
      pair.className = 'v886-pair';
      pair.setAttribute('data-p', p);
      if (p === 'world') pair.classList.add('up');
      LAMPS.filter(function (L) { return L.p === p; }).forEach(function (L) {
        var beam = document.createElement('i');
        beam.className = 'v886-beam';
        pair.appendChild(beam);
        var lamp = document.createElement('span');
        lamp.className = 'v886-lamp' + (L.up ? ' floor' : '');
        if (L.ceil) {
          var stem = document.createElement('i');
          stem.className = 'v886-stem';
          pair.appendChild(stem);
        }
        pair.appendChild(lamp);
      });
      rig.appendChild(pair);
    });

    var truss = document.createElement('i');
    truss.className = 'v886-truss';
    rig.appendChild(truss);
    var railL = document.createElement('i');
    railL.className = 'v886-rail l';
    var railR = document.createElement('i');
    railR.className = 'v886-rail r';
    rig.appendChild(railL); rig.appendChild(railR);

    var mist = document.createElement('div');
    mist.className = 'v886-mist';
    mist.innerHTML = '<i></i><i class="b"></i>';
    rig.appendChild(mist);

    var foot = document.createElement('div');
    foot.className = 'v886-foot';
    foot.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>';
    rig.appendChild(foot);

    var sparks = '';
    for (var i = 0; i < 7; i++) sparks += '<span class="v886-spark"></span>';
    var sp = document.createElement('div');
    sp.className = 'v886-sparkrow';
    sp.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:2';
    sp.innerHTML = sparks;
    rig.appendChild(sp);

    stage.insertBefore(rig, stage.firstChild);
    stage.classList.add('v886-stage');

    /* 오른쪽 위 배지 (5축 완주 때만) */
    var badge = document.createElement('div');
    badge.className = 'v886-badge';
    badge.hidden = true;
    badge.innerHTML = '<b id="v886BadgeTx">🎵 —</b>' +
      '<button class="v886-mute" type="button" aria-label="피날레 소리 끄기">' + soundIcon() + '</button>';
    var mb = badge.querySelector('.v886-mute');
    mb.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      V.muted = !V.muted; saveState(); applyMute();
    });
    stage.appendChild(badge);

    var info = { rig: rig, stage: stage, badge: badge, foot: foot, mist: mist, sparks: $$('.v886-spark', sp), sp: sp };
    V.built[k] = info;
    return info;
  }

  function soundIcon() { return V.muted ? '🔇' : '🔊'; }

  function feetY(stage, h) {
    var media = null;
    if (stage.id === 'dlV9Stage') media = $('#dlV9Face', stage) || $('.dlv9-char video', stage);
    else media = $('.v9n-face', stage) || $('video', stage);
    try {
      if (media && visible(media)) {
        var mr = media.getBoundingClientRect(), sr = stage.getBoundingClientRect();
        if (mr.height > 20) return Math.max(8, Math.min(h - 6, mr.bottom - sr.top));
      }
    } catch (e) { /* noop */ }
    return h * 0.8;
  }

  function layout(stage) {
    var info = V.built[stageKey(stage)];
    if (!info) return;
    var w = stage.clientWidth, h = stage.clientHeight;
    if (w < 40 || h < 40) return;
    var feet = feetY(stage, h);
    var key = Math.round(w) + 'x' + Math.round(h) + '@' + Math.round(feet);
    if (key === V.geoKey) return;
    V.geoKey = key;

    LAMPS.forEach(function (L) {
      var pair = info.rig.querySelector('.v886-pair[data-p="' + L.p + '"]');
      if (!pair) return;
      var idx = LAMPS.filter(function (x) { return x.p === L.p; }).indexOf(L);
      var lamp = pair.querySelectorAll('.v886-lamp')[idx];
      var beam = pair.querySelectorAll('.v886-beam')[idx];
      var stem = pair.querySelectorAll('.v886-stem')[idx];
      if (!lamp || !beam) return;

      var lx = L.x / 100 * w;
      var ly = L.y === 'foot' ? feet - 3 : L.y / 100 * h;
      var tx = L.t[0] / 100 * w, ty = L.t[1] / 100 * h;
      var dx = tx - lx, dy = ty - ly;
      var len = Math.max(24, Math.sqrt(dx * dx + dy * dy));
      var ang = Math.atan2(dx, dy) * 180 / Math.PI;
      var spread = Math.max(16, Math.min(86, len * 0.46));

      lamp.style.left = lx.toFixed(1) + 'px';
      lamp.style.top = ly.toFixed(1) + 'px';
      lamp.style.transform = 'translate(-50%,-50%) rotate(' + (L.up ? 0 : ang).toFixed(1) + 'deg)';
      if (stem && L.ceil) {
        stem.style.left = lx.toFixed(1) + 'px';
        stem.style.top = Math.max(-1, ly - 13).toFixed(1) + 'px';
      }

      beam.style.left = lx.toFixed(1) + 'px';
      beam.style.top = ly.toFixed(1) + 'px';
      beam.style.width = spread.toFixed(1) + 'px';
      beam.style.height = len.toFixed(1) + 'px';
      beam.style.transform = 'translateX(-50%) rotate(' + ang.toFixed(1) + 'deg)';
    });

    info.foot.style.top = feet.toFixed(1) + 'px';
    info.mist.style.top = (feet - 22).toFixed(1) + 'px';
    info.sparks.forEach(function (s, i) {
      s.style.left = (46 + (i * 1.6) % 9).toFixed(1) + '%';
      s.style.top = (feet - 2 + (i * 1.7) % 8).toFixed(1) + 'px';
    });
    info.sp.style.top = (feet - 34).toFixed(1) + 'px';
  }

  /* ------------------------------------------------------------------ 조명 상태 */
  function applyLights() {
    var d = doneMap();
    var n = 0;
    AX5.forEach(function (id) { if (d[id]) n++; });
    var stage = V.stage;
    var info = stage ? V.built[stageKey(stage)] : null;

    if (info) {
      AX5.forEach(function (id) {
        var pair = info.rig.querySelector('.v886-pair[data-p="' + id + '"]');
        if (pair) pair.classList.toggle('on', !!d[id]);
      });
    }
    /* 축을 새로 끝낸 순간 — 그 쌍이 확 켜지고 캐릭터가 한 번 신나게 */
    if (V.doneCount >= 0 && n > V.doneCount && stage) {
      var fresh = AX5.filter(function (id) { return d[id]; }).pop();
      if (info && fresh) {
        var fp = info.rig.querySelector('.v886-pair[data-p="' + fresh + '"]');
        if (fp) { fp.classList.remove('flash'); void fp.offsetWidth; fp.classList.add('flash'); }
        hype(stage);
      }
    }
    V.doneCount = n;

    var all = n === 5;
    if (all !== V.fin) {
      V.fin = all;
      if (info) info.rig.classList.toggle('fin', all);
      if (info) info.badge.hidden = !all;
      if (all) startMusic(); else stopMusic();
    } else if (info) {
      info.rig.classList.toggle('fin', all);
      info.badge.hidden = !all;
    }
    if (info && all) updateBadge();

    /* 앞바닥 — 오답 노트 5문제를 끝낸 날이면 한 단계 따뜻하게 */
    var boost = V.footDate === today();
    if (info) {
      info.foot.classList.toggle('boost', boost);
      info.mist.classList.toggle('boost', boost);
      info.sparks.forEach(function (s, i) {
        s.classList.toggle('boost', boost);
        s.style.animationDelay = (i * 0.42).toFixed(2) + 's';
      });
    }
    return { d: d, n: n, all: all };
  }

  function hype(stage) {
    stage.classList.remove('v886-hype'); void stage.offsetWidth; stage.classList.add('v886-hype');
    clearTimeout(V.hypeTo);
    V.hypeTo = setTimeout(function () { stage.classList.remove('v886-hype'); }, 2800);
  }

  /* ------------------------------------------------------------------ 배지 · 소리 */
  function updateBadge() {
    if (!V.stage) return;
    var info = V.built[stageKey(V.stage)];
    if (!info) return;
    var g = todayGenre();
    var tx = info.badge.querySelector('b');
    if (tx) tx.innerHTML = '🎵 ' + g.name + ' <em>·</em> ' + (MUS.chord || 'C');
    var mb = info.badge.querySelector('.v886-mute');
    if (mb) { mb.textContent = soundIcon(); mb.setAttribute('aria-label', V.muted ? '피날레 소리 켜기' : '피날레 소리 끄기'); }
  }
  function applyMute() {
    if (MUS.master && MUS.ctx) {
      try {
        MUS.master.gain.cancelScheduledValues(MUS.ctx.currentTime);
        MUS.master.gain.setTargetAtTime(V.muted ? 0 : 0.55, MUS.ctx.currentTime, 0.08);
      } catch (e) { /* noop */ }
    }
    updateBadge();
  }

  var MUS = { ctx: null, master: null, on: false, bar: 0, nextAt: 0, timer: 0, chord: 'C', tos: [], noise: null };

  function actx() {
    if (!MUS.ctx) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        MUS.ctx = new AC();
      } catch (e) { return null; }
    }
    try { if (MUS.ctx.state === 'suspended') MUS.ctx.resume(); } catch (e) { /* noop */ }
    return MUS.ctx;
  }
  function noiseBuf(c) {
    if (MUS.noise) return MUS.noise;
    var len = Math.floor(c.sampleRate * 0.28), b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    MUS.noise = b;
    return b;
  }
  function drumKick(c, at, vol) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(128, at);
    o.frequency.exponentialRampToValueAtTime(43, at + 0.13);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol == null ? 0.9 : vol, at + 0.007);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.24);
    o.connect(g); g.connect(MUS.master);
    o.start(at); o.stop(at + 0.26);
  }
  function drumSnare(c, at, vol) {
    var s = c.createBufferSource(); s.buffer = noiseBuf(c);
    var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 0.9;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol == null ? 0.42 : vol, at + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.15);
    s.connect(bp); bp.connect(g); g.connect(MUS.master);
    s.start(at); s.stop(at + 0.18);
    var o = c.createOscillator(), og = c.createGain();
    o.type = 'triangle'; o.frequency.value = 184;
    og.gain.setValueAtTime(0.0001, at);
    og.gain.exponentialRampToValueAtTime(0.16, at + 0.006);
    og.gain.exponentialRampToValueAtTime(0.0001, at + 0.1);
    o.connect(og); og.connect(MUS.master);
    o.start(at); o.stop(at + 0.12);
  }
  function drumHat(c, at, vol) {
    var s = c.createBufferSource(); s.buffer = noiseBuf(c);
    var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7600;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol == null ? 0.14 : vol, at + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.045);
    s.connect(hp); hp.connect(g); g.connect(MUS.master);
    s.start(at); s.stop(at + 0.06);
  }
  function midiHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function padChord(c, at, dur, chord) {
    chord.iv.forEach(function (semi, i) {
      [1, 2].forEach(function (h) {
        var o = c.createOscillator(), g = c.createGain();
        o.type = h === 1 ? 'triangle' : 'sine';
        o.frequency.value = midiHz(chord.root + semi - 12) * h;
        var amp = (h === 1 ? 0.075 : 0.028) / Math.max(1, chord.iv.length / 3);
        var t0 = at + i * 0.014;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(amp, t0 + 0.22);
        g.gain.setTargetAtTime(0.0001, t0 + dur * 0.72, 0.22);
        o.connect(g); g.connect(MUS.master);
        o.start(t0); o.stop(t0 + dur + 0.35);
      });
    });
    /* 베이스 — 마디 첫 박 */
    var b = c.createOscillator(), bg = c.createGain();
    b.type = 'sine'; b.frequency.value = midiHz(chord.root - 24);
    bg.gain.setValueAtTime(0.0001, at);
    bg.gain.exponentialRampToValueAtTime(0.18, at + 0.02);
    bg.gain.exponentialRampToValueAtTime(0.0001, at + dur * 0.6);
    b.connect(bg); bg.connect(MUS.master);
    b.start(at); b.stop(at + dur);
  }

  function scheduleBar(i, at) {
    var c = MUS.ctx; if (!c) return;
    var g = todayGenre();
    var spb = 60 / g.bpm;          /* 한 박(4분음표) */
    var s16 = spb / 4;
    var bar = spb * 4;
    var chord = PROG[i % PROG.length];

    padChord(c, at, bar, chord);
    g.k.forEach(function (st) { drumKick(c, at + st * s16); });
    g.s.forEach(function (st) { drumSnare(c, at + st * s16); });
    g.h.forEach(function (st) { drumHat(c, at + st * s16, st % 4 === 0 ? 0.10 : 0.14); });

    /* 오른쪽 위 배지 — 지금 울리는 화음 하나만 */
    var ms = Math.max(0, (at - c.currentTime) * 1000);
    MUS.tos.push(setTimeout(function () { MUS.chord = chord.n; updateBadge(); }, ms));

    /* 10등 박동 — 4분음표마다 한 쌍씩, 마디 첫 박은 모두 */
    for (var b = 0; b < 4; b++) {
      var beatIdx = i * 4 + b;
      var pairIdx = beatIdx % 5;
      var dms = Math.max(0, (at + b * spb - c.currentTime) * 1000);
      MUS.tos.push(setTimeout(function (pi, down) {
        hit(pi, down);
      }.bind(null, pairIdx, b === 0), dms));
    }
  }

  function hit(pairIdx, down) {
    if (!V.stage) return;
    var info = V.built[stageKey(V.stage)];
    if (!info) return;
    var pid = AX5[pairIdx];
    var pair = info.rig.querySelector('.v886-pair[data-p="' + pid + '"]');
    if (pair) { pair.classList.remove('hit'); void pair.offsetWidth; pair.classList.add('hit'); }
    if (down) {
      AX5.forEach(function (id) {
        if (id === pid) return;
        var p2 = info.rig.querySelector('.v886-pair[data-p="' + id + '"]');
        if (p2) { p2.classList.remove('hit'); void p2.offsetWidth; p2.classList.add('hit'); }
      });
    }
  }

  function startMusic() {
    var c = actx(); if (!c) return;
    if (MUS.on) return;
    MUS.chord = 'C';
    if (!MUS.master) {
      MUS.master = c.createGain();
      MUS.master.gain.value = 0;
      MUS.master.connect(c.destination);
    }
    if (!MUS.on) {
      try {
        MUS.master.gain.cancelScheduledValues(c.currentTime);
        MUS.master.gain.setValueAtTime(0.0001, c.currentTime);
        MUS.master.gain.setTargetAtTime(V.muted ? 0 : 0.55, c.currentTime, 0.25);
      } catch (e) { /* noop */ }
    }
    MUS.on = true; MUS.bar = 0; MUS.nextAt = c.currentTime + 0.12;
    clearInterval(MUS.timer);
    MUS.timer = setInterval(pump, 70);
    pump();
  }
  function pump() {
    var c = MUS.ctx; if (!c || !MUS.on) return;
    if (c.state === 'suspended') { try { c.resume(); } catch (e) { /* noop */ } }
    var spb = 60 / todayGenre().bpm;
    var guard = 0;
    while (MUS.nextAt < c.currentTime + 0.4 && guard++ < 4) {
      scheduleBar(MUS.bar, MUS.nextAt);
      MUS.nextAt += spb * 4;
      MUS.bar++;
    }
  }
  function stopMusic() {
    MUS.on = false;
    clearInterval(MUS.timer);
    MUS.tos.forEach(function (t) { clearTimeout(t); });
    MUS.tos = [];
    if (MUS.master && MUS.ctx) {
      try {
        MUS.master.gain.cancelScheduledValues(MUS.ctx.currentTime);
        MUS.master.gain.setTargetAtTime(0.0001, MUS.ctx.currentTime, 0.12);
      } catch (e) { /* noop */ }
    }
  }

  /* ------------------------------------------------------------------ 홈 보상 */
  function buildHome() {
    var stage = $('#hmStage');
    if (!stage) return null;
    var host = stage.querySelector('.pf-stagewin-in') || stage;
    var layer = host.querySelector('.v886-hglow');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'v886-hglow';
      layer.setAttribute('aria-hidden', 'true');
      var notes = ['♪', '♫', '♪', '♬', '♪', '♫'];
      var xs = [17, 28, 38, 61, 73, 84];
      var ys = [22, 44, 16, 34, 20, 46];
      layer.innerHTML = '<i></i>' + notes.map(function (n, i) {
        return '<b style="--x:' + xs[i] + '%;--y:' + ys[i] + '%;--s:' + (9 + (i % 3) * 2) + 'px;--d:' +
          (9.5 + i * 1.7).toFixed(1) + 's;--dl:' + (i * 1.35).toFixed(1) + 's">' + n + '</b>';
      }).join('');
      host.appendChild(layer);
    }
    var badge = host.querySelector('.v886-hbadge');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'v886-hbadge';
      badge.hidden = true;
      host.appendChild(badge);
    }
    var tile = $('#modeDaily');
    if (tile && !tile.querySelector('.v886-seal')) {
      var seal = document.createElement('span');
      seal.className = 'v886-seal';
      seal.innerHTML = '<i>✓</i>완료';
      seal.hidden = true;
      tile.appendChild(seal);
    }
    return { stage: stage, layer: layer, badge: badge, tile: tile };
  }

  function applyHome() {
    var d = doneMap();
    var n = 0; AX5.forEach(function (id) { if (d[id]) n++; });
    var all = n === 5;
    var h = buildHome();
    if (!h) return;
    h.stage.classList.toggle('v886-complete', all);
    if (h.tile) {
      h.tile.classList.toggle('v886-done', all);
      var seal = h.tile.querySelector('.v886-seal');
      if (seal) seal.hidden = !all;
    }
    if (h.badge) {
      h.badge.hidden = !all;
      if (all) {
        var s = streak();
        h.badge.innerHTML = '<i>🏆</i>오늘 완료 · <em>🔥 ' + s + '일 연속</em>';
      }
    }
  }

  /* ------------------------------------------------------------------ sync */
  function sync() {
    /* 무대가 바뀌면 그 무대로 리그·배지·연출을 옮긴다 */
    var st = activeStage();
    if (st !== V.stage) {
      if (V.stage && !visible(V.stage)) { /* 이전 무대는 그대로 둔다 */ }
      V.stage = st;
      if (st) { buildRig(st); V.geoKey = ''; }
      else { stopMusic(); }
    }
    if (V.stage) {
      buildRig(V.stage);
      layout(V.stage);
      applyLights();
      /* ③ 캐릭터가 늘 살아 있게 — 영상이 멎었으면 다시 붙인다 */
      reviveChar(V.stage);
    } else {
      stopMusic();
      V.doneCount = -1;
      V.fin = false;
    }
    applyHome();
  }

  /* 영상 루프가 멈췄거나 아예 없으면 CSS 율동으로라도 살아 있게 */
  var reviveAt = 0;
  function reviveChar(stage) {
    var now = Date.now();
    if (now - reviveAt < 1600) return;
    reviveAt = now;
    var v = stage.querySelector('video.loopvid');
    var playing = !!(v && !v.paused && v.readyState >= 2);
    if (playing) return;
    try {
      if (window.YH_LOOP && YH_LOOP.update) YH_LOOP.update();
    } catch (e) { /* noop */ }
    try {
      var face = stage.id === 'dlV9Stage' ? $('#dlV9Face', stage) : $('.v9n-face', stage);
      if (face && !face.getAttribute('data-motion') && window.YH_MOTION_CSS && YH_MOTION_CSS.apply) {
        var id = '';
        try { id = (window.__DLV9 && __DLV9.curChar) ? __DLV9.curChar() : ''; } catch (e2) { /* noop */ }
        YH_MOTION_CSS.apply(face, id || 'eden');
      }
    } catch (e3) { /* noop */ }
  }

  /* ------------------------------------------------------------------ 배선 */
  loadState();

  window.addEventListener('yh:note-clear', function () {
    /* 오답 노트 5문제를 끝냈다 — 오늘 하루 바닥이 따뜻해진다 */
    V.footDate = today();
    saveState();
    if (V.stage) hype(V.stage);
    applyLights();
  });
  window.addEventListener('yh:daily-home', function () { sync(); });

  ['pointerdown', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, function () {
      if (V.fin && MUS.ctx && MUS.ctx.state === 'suspended') {
        try { MUS.ctx.resume(); } catch (e) { /* noop */ }
      }
    }, true);
  });

  window.addEventListener('resize', function () { V.geoKey = ''; setTimeout(sync, 90); });
  window.addEventListener('orientationchange', function () { V.geoKey = ''; setTimeout(sync, 220); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopMusic(); else sync();
  });

  /* 무대 DOM 이 다시 그려져도(축 목록·골드 트로피) 리그가 살아 있게 */
  try {
    var mo = new MutationObserver(function () { clearTimeout(mo._t); mo._t = setTimeout(sync, 120); });
    var axes = $('#dlV9Axes'); if (axes) mo.observe(axes, { childList: true });
    var root = $('#dailyRoot'); if (root) mo.observe(root, { attributes: true, attributeFilter: ['hidden', 'class'] });
  } catch (e) { /* noop */ }

  setInterval(sync, 700);
  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(sync, 60);
  else document.addEventListener('DOMContentLoaded', sync);
  window.addEventListener('load', function () { setTimeout(sync, 300); });

  window.YH886 = {
    sync: sync,
    lights: function () { return applyLights(); },
    state: function () {
      return {
        stage: V.stage ? stageKey(V.stage) : '', fin: V.fin, muted: V.muted,
        foot: V.footDate === today(), genre: todayGenre().name, bpm: todayGenre().bpm,
        chord: MUS.chord, playing: MUS.on,
        pairs: V.stage ? $$('.v886-pair.on', V.stage).map(function (p) { return p.getAttribute('data-p'); }) : []
      };
    },
    noteClear: function () { window.dispatchEvent(new CustomEvent('yh:note-clear')); return true; },
    mute: function (m) { V.muted = !!m; saveState(); applyMute(); return V.muted; }
  };
})();
