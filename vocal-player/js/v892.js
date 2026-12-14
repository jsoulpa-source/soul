/* =========================================================================
   연호 스튜디오 v8.92 — 데일리 화음 파트 완료 «Two voices, one chord.» 듀엣 엔딩
   -------------------------------------------------------------------------
   김민정 님 확정 (2026-12-12):
     · 데일리 화음 5문제를 다 풀었을 때
     · 「오늘도 끝!」 목소리(alldone.mp3)와 폭죽은 **화음 파트에서** 뺀다
     · 뒤에는 화려한 콘서트 무대 조명, 그 위에 내 캐릭터 + 랜덤 짝꿍 두 명이
       나란히 서서 루프 영상으로 움직이는 듀엣
     · 아래 금색 이탤릭 「Two voices, one chord.」 + 총점 · 정확도 · 한 줄 진단
       + [↺ 다시 하기] / [데일리로]  (✕ 로 닫으면 기존 결과지)
   음정·발성·세계관·리듬의 기존 완료 화면은 손대지 않는다.
   ========================================================================= */
(function () {
  'use strict';
  if (window.YH892) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>\"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* 캐릭터별 루프 영상 (v8.73 기준 25명 전원) */
  var LOOP = {
    eden: 'img/motion/eden-loop.webm?v=909', sera: 'img/motion/sera-loop.webm?v=907',
    noah: 'img/motion/noah-loop.webm?v=909', julian: 'img/motion/julian-loop.webm?v=909',
    leo: 'img/motion/leo-loop.webm?v=909', soul: 'img/motion/soul-loop.webm?v=909',
    fred: 'img/motion/fred-loop.webm?v=909', marcus: 'img/motion/marcus-loop.webm?v=909',
    ace: 'img/motion/ace-loop.webm?v=907', ren: 'img/motion/ren-loop.webm?v=909',
    roa: 'img/motion/roa-loop.webm?v=907', seoyeon: 'img/motion/seoyeon-loop.webm?v=907',
    quokka: 'img/motion/quokka-loop.webm?v=907', miko: 'img/motion/miko-loop.webm?v=908',
    mask: 'img/motion/mask-loop.webm?v=908', guitar: 'img/motion/guitar-loop.webm?v=908',
    nagi: 'img/motion/nagi-loop.webm?v=907', nova: 'img/motion/nova-loop.webm?v=908',
    crt: 'img/motion/crt-loop.webm?v=908', gumiho: 'img/motion/gumiho-loop.webm?v=908',
    dokkaebi: 'img/motion/dokkaebi-loop.webm?v=908',
    ebi: 'img/motion/lumi-loop.webm?v=907'
    /* v9.02 — 아리(roa2)·쿼카 리아(quokkaf)·눈쿼카(snowquokka)는 새 누끼 그림으로 교체되어
       옛 루프 영상을 쓰지 않는다 — 엔딩 무대에서도 새 그림이 그대로 서 있게(contain) 둔다. */
  };
  /* mp4 대체본이 아직 없는 5명 (알파 webm 만) */
  var WEBM_ONLY = { fred: 1, julian: 1, leo: 1, noah: 1, soul: 1 };
  /* 랜덤 짝꿍 후보 순서 — 매번 같은 순서로 뽑히지 않게 섞어 쓴다 */
  var IDS = ['eden', 'sera', 'noah', 'julian', 'leo', 'soul', 'fred', 'marcus', 'ace', 'ren',
    'roa', 'seoyeon', 'quokka', 'miko', 'mask', 'guitar', 'nagi', 'nova', 'crt', 'gumiho',
    'dokkaebi', 'ebi', 'roa2', 'quokkaf', 'snowquokka', 'cyan'];

  var ST = { el: null, opts: null, on: false, pair: [], tShow: 0, vids: [], tune: null };

  /* ======================================================================
     내 캐릭터 — 지금 무대(홈·데일리)에 서 있는 그 사람
     ====================================================================== */
  function myChar() {
    /* ① 앱이 기억하는 내 캐릭터(프로필·데일리에서 고른 사람) → ② 지금 무대 얼굴 → ③ 기본 */
    try {
      var o = JSON.parse(localStorage.getItem('yhDailyV9') || '{}');
      if (o && o.char && LOOP[o.char]) return o.char;
    } catch (e) { /* noop */ }
    try {
      var c = localStorage.getItem('yhCharId');
      if (c && LOOP[c]) return c;
    } catch (e) { /* noop */ }
    var ids = ['hmMascot', 'dlV9Face', 'v9nFace'];
    for (var i = 0; i < ids.length; i++) {
      var m = document.getElementById(ids[i]);
      var src = (m && (m.getAttribute('src') || '')) || '';
      var mm = /img\/singers\/([a-z0-9]+?)(?:@2x)?(?:-smile|-wink|-face)?\.webp/.exec(src);
      if (mm && LOOP[mm[1]]) return mm[1];
    }
    return 'eden';
  }

  /* 내 캐릭터가 아닌 다른 캐릭터 중 랜덤 1명 */
  function partnerOf(mine) {
    var others = IDS.filter(function (id) { return id !== mine; });
    if (!others.length) return 'ace';
    return others[Math.floor(Math.random() * others.length)];
  }

  /* ======================================================================
     소리 — 두 목소리가 화음으로 겹치는 짧은 스웰 (외부 파일 없음)
     ====================================================================== */
  function ctxOf() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!window.__yh892ctx) { try { window.__yh892ctx = new AC(); } catch (e) { return null; } }
    var c = window.__yh892ctx;
    if (c.state === 'suspended') { try { c.resume(); } catch (e) { /* noop */ } }
    return c;
  }
  /* v8.95 — 정현호 님 확정 음원(`audio/two_voices_chord.mp3`, 2번 스트링 패드)을 먼저 재생한다.
     그 파일을 못 트는 경우(자동재생 차단·오프라인)에만 예전 합성 스웰이 자연스럽게 이어진다. */
  function playTune() {
    try {
      if (!ST.tune) {
        ST.tune = new Audio('audio/two_voices_chord.mp3');
        ST.tune.preload = 'auto';
        ST.tune.volume = 0.92;
      }
      ST.tune.pause();
      ST.tune.currentTime = 0;
      var p = ST.tune.play();
      if (p && p.catch) p.catch(function () { duetSting(); });
      return true;
    } catch (e) { duetSting(); return false; }
  }
  function stopTune() {
    try { if (ST.tune) { ST.tune.pause(); ST.tune.currentTime = 0; } } catch (e) { /* noop */ }
  }

  function duetSting() {
    var c = ctxOf();
    if (!c) return;
    var t0 = c.currentTime + 0.04;
    /* 두 목소리 — 낮은 쪽(A3) · 높은 쪽(E4), 살짝 어긋난 비브라토 */
    [[220.00, 0.16, 0], [329.63, 0.13, 0.06]].forEach(function (v, i) {
      try {
        var o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
        o.type = i ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(v[0] * 0.985, t0 + v[2]);
        o.frequency.linearRampToValueAtTime(v[0], t0 + v[2] + 0.14);
        lp.type = 'lowpass'; lp.frequency.value = 2400; lp.Q.value = 0.7;
        g.gain.setValueAtTime(0.0001, t0 + v[2]);
        g.gain.exponentialRampToValueAtTime(v[1], t0 + v[2] + 0.07);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + v[2] + 1.5);
        var lfo = c.createOscillator(), lg = c.createGain();
        lfo.frequency.value = 5.2 + i * 0.6; lg.gain.value = 2.4;
        lfo.connect(lg); lg.connect(o.frequency);
        o.connect(lp); lp.connect(g); g.connect(c.destination);
        o.start(t0 + v[2]); o.stop(t0 + v[2] + 1.6);
        lfo.start(t0 + v[2]); lfo.stop(t0 + v[2] + 1.6);
      } catch (e) { /* noop */ }
    });
    /* 두 목소리가 한 화음으로 모이는 순간의 금빛 반짝임 */
    try {
      var len = Math.floor(c.sampleRate * 0.42);
      var b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < len; i++) {
        var k = i / len;
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - k, 2.4) * 0.5;
      }
      var s = c.createBufferSource(); s.buffer = b;
      var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 4200;
      var gg = c.createGain(); gg.gain.value = 0.06;
      s.connect(hp); hp.connect(gg); gg.connect(c.destination);
      s.start(t0 + 0.30);
    } catch (e) { /* noop */ }
  }

  /* ======================================================================
     한 줄 진단 — 화음 점수·첫 시도 정답 수로
     ====================================================================== */
  function diagFor(score, first, solved) {
    var s = Math.round(+score || 0);
    var head;
    if (s >= 96) head = '음 하나하나 정확하게 짚었어요 — 화음이 아주 또렷해요';
    else if (s >= 88) head = '화음이 안정적이에요 — 조금만 더 붙이면 완벽';
    else if (s >= 80) head = '화음을 잘 잡았어요 — 낮은 음부터 하나씩 들으면 더 좋아요';
    else if (s >= 60) head = '화음의 결이 보여요 — 아래 음(루트)부터 천천히';
    else head = '한 번에 다 듣기보다 낮은 음부터 하나씩 — 금방 들려요';
    /* v8.95 — 「첫 시도 올클리어」는 이번 판에서 정말 한 문제도 안 틀렸을 때만.
       (전에는 5문제만 되면 무조건 붙어서, 틀린 판에도 100%·올클리어가 떴다) */
    var n = Math.round(+solved || 0), f = Math.round(+first || 0);
    if (n >= 5 && f >= n) head += ' · 첫 시도 올클리어';
    else if (n >= 5 && f === 0) head += ' · 다시 들으면서 고르면 더 올라가요';
    else if (n >= 5) head += ' · ' + (f > 0 ? n - f + '문제는 다시' : '다시 들으면서 고르면 더 올라가요');
    return head;
  }

  /* ======================================================================
     무대 — 두 사람이 나란히 서서 루프로 움직인다
     ====================================================================== */
  function slotHtml(id, side) {
    var img = 'img/singers/' + id + '.webp';
    var v = LOOP[id] || '';
    return '<div class="v892-slot v892-' + side + '" data-id="' + esc(id) + '" aria-hidden="true">' +
        '<img class="v892-still" src="' + esc(img) + '" alt="" decoding="async">' +
        (v ? '<video class="v892-mov" muted loop playsinline autoplay preload="auto" aria-hidden="true">' +
            '<source src="' + esc(v) + '" type="video/webm">' +
            (WEBM_ONLY[id] ? '' : '<source src="' + esc(v.replace(/\.webm(\?.*)?$/, '.mp4$1')) + '" type="video/mp4">') +
          '</video>' : '') +
      '</div>';
  }

  /* ---------- 캐릭터 실루엣만 잘라 쓰기 ----------
     루프 영상은 좌우에 여백이 많아 그대로 두면 캐릭터가 작고
     화면 밖으로 잘린다. 캐릭터(알파)의 경계를 재서 그 부분만 슬롯에 앉힌다.
     v8.95 — 첫 프레임만 재면 팔을 든 프레임에서 손끝·머리끝이 잘려서,
     루프 전체(0·12.5·25…87.5%)의 실루엣을 합친 표(SAFE)를 먼저 쓴다.
     값은 [x0, x1, y0, y1] (영상 프레임 기준 0~1) · 좌우 6%·위 5%·아래 1.5% 안전 여백 포함. */
  var SAFE = {
    ace: [0.207, 0.828, 0, 1], crt: [0.152, 0.847, 0, 1], dokkaebi: [0, 1, 0.169, 1],
    ebi: [0.129, 0.856, 0.078, 0.998], eden: [0.241, 0.763, 0, 0.999], fred: [0.271, 0.734, 0, 1],
    guitar: [0.058, 0.94, 0.007, 1], gumiho: [0.053, 0.943, 0, 1], julian: [0.226, 0.804, 0, 1],
    leo: [0.293, 0.771, 0, 1], lumi: [0.129, 0.856, 0.078, 0.998], marcus: [0.25, 0.76, 0, 1],
    mask: [0.18, 0.835, 0, 1], miko: [0.047, 0.953, 0.006, 1], nagi: [0.222, 0.793, 0.023, 0.991],
    noah: [0.221, 0.789, 0, 1], nova: [0.155, 0.84, 0, 1], quokka: [0.115, 0.918, 0.075, 1],
    quokkaf: [0.078, 0.918, 0.075, 0.999], ren: [0.25, 0.767, 0, 1], roa: [0.19, 0.748, 0, 1],
    roa2: [0.234, 0.764, 0.084, 1], seal: [0.044, 0.933, 0.206, 1], seoyeon: [0.207, 0.812, 0, 1],
    sera: [0.161, 0.843, 0, 0.997], snowquokka: [0.11, 0.89, 0.075, 0.998], soul: [0.279, 0.785, 0, 1]
  };
  var CROP = {};
  function measure(v) {
    try {
      var cw = 120, ch = 150;
      var cv = document.createElement('canvas');
      cv.width = cw; cv.height = ch;
      var cx = cv.getContext('2d', { willReadFrequently: true });
      cx.drawImage(v, 0, 0, cw, ch);
      var d = cx.getImageData(0, 0, cw, ch).data;
      var x0 = cw, x1 = -1, y0 = ch, y1 = -1;
      for (var y = 0; y < ch; y++) {
        for (var x = 0; x < cw; x++) {
          var i = (y * cw + x) * 4;
          if (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2] > 34) {
            if (x < x0) x0 = x; if (x > x1) x1 = x;
            if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
        }
      }
      if (x1 < 0 || x1 - x0 < 4) return null;
      /* v8.95 — 같은 [x0, x1, y0, y1] 배열 꼴로 (안전 여백 조금 넉넉히) */
      return [
        Math.max(0, (x0 - 3) / cw), Math.min(1, (x1 + 4) / cw),
        Math.max(0, (y0 - 3) / ch), Math.min(1, (y1 + 4) / ch)
      ];
    } catch (e) { return null; }
  }
  function fitSlot(slot) {
    var v = slot.querySelector('video');
    if (!v || !v.videoWidth) return;
    if (!slot.getClientRects().length || !slot.clientHeight) return;   /* 아직 화면에 없으면 건너뛴다 */
    var id = slot.getAttribute('data-id');
    var c = SAFE[id] || CROP[id] || measure(v);
    if (!c) return;
    CROP[id] = c;
    var H = slot.clientHeight;
    var bw = Math.max(0.18, c[1] - c[0]), bh = Math.max(0.18, c[3] - c[2]);
    var vw = v.videoWidth, vh = v.videoHeight;
    /* 무대 폭의 50% 를 한 사람 몫으로 — 둘이 한 화면에 다 들어오고 겹치지 않게 */
    var stageW = (slot.parentNode && slot.parentNode.clientWidth) || 390;
    var maxW = stageW * 0.5;
    var s = H / (bh * vh);                 /* 영상 1px → 화면 px */
    var sw = bw * vw * s;
    if (sw > maxW) { s *= maxW / sw; sw = maxW; }
    v.style.width = (vw * s).toFixed(2) + 'px';
    v.style.height = (vh * s).toFixed(2) + 'px';
    v.style.left = (-c[0] * vw * s).toFixed(2) + 'px';
    v.style.bottom = (-(1 - c[3]) * vh * s).toFixed(2) + 'px';
    v.style.transform = 'none';
    slot.style.width = sw.toFixed(2) + 'px';
    slot.style.setProperty('--charw', Math.round(sw) + 'px');
    slot.classList.add('fitted');
    var pool = ST.el && ST.el.querySelector('.v892-pool.' + (slot.classList.contains('v892-r') ? 'r' : 'l'));
    if (pool) {
      pool.style.width = Math.min(430, Math.max(sw * 1.35, 150)).toFixed(1) + 'px';
      pool.style.height = Math.min(420, H * 0.98).toFixed(1) + 'px';
    }
  }
  function fitAll() {
    if (!ST.el) return;
    Array.prototype.forEach.call(ST.el.querySelectorAll('.v892-slot'), fitSlot);
  }

  function build() {
    var d = document.createElement('div');
    d.className = 'v892-duet';
    d.id = 'v892Duet';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-label', '데일리 화음 완료 — Two voices, one chord.');
    d.innerHTML =
      '<div class="v892-stage" aria-hidden="true">' +
        '<span class="v892-led"></span>' +
        '<span class="v892-beam b1"></span>' +
        '<span class="v892-beam b2"></span>' +
        '<span class="v892-beam b3"></span>' +
        '<span class="v892-beam b4"></span>' +
        '<span class="v892-halo"></span>' +
        '<div class="v892-pair" id="v892Pair"></div>' +
        '<span class="v892-floor"></span>' +
      '</div>' +
      '<button class="v892-x" type="button" data-v892="close" aria-label="엔딩 닫고 결과 보기">✕</button>' +
      '<div class="v892-in">' +
        '<span class="v892-kicker" id="v892Kicker">🎶 DAILY HARMONY · CLEAR</span>' +
        '<h2 class="v892-say" id="v892Say">Two voices, one chord.</h2>' +
        '<p class="v892-sub" id="v892Sub"></p>' +
        '<div class="v892-stats" id="v892Stats"></div>' +
        '<p class="v892-diag" id="v892Diag"></p>' +
        '<div class="v892-acts" id="v892Acts"></div>' +
      '</div>';
    document.body.appendChild(d);
    ST.el = d;

    d.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-v892]') : null;
      if (!b) return;
      e.preventDefault();
      var act = b.getAttribute('data-v892');
      var o = ST.opts || {}, fns = o.on || {};
      if (act === 'close') { hide(); if (fns.close) try { fns.close(); } catch (er) { /* noop */ } return; }
      if (act === 'again') { hide(); if (fns.again) try { fns.again(); } catch (er) { /* noop */ } return; }
      if (act === 'home') { hide(); if (fns.home) try { fns.home(); } catch (er) { /* noop */ } return; }
      if (act === 'next') { hide(); if (fns.next) try { fns.next(); } catch (er) { /* noop */ } return; }
    });
    return d;
  }

  function paintPair(pair) {
    var host = $('#v892Pair', ST.el);
    if (!host) return;
    if (ST.pair.join(',') === pair.join(',') && host.querySelectorAll('.v892-slot').length === 2) {
      /* 같은 짝 — 영상만 다시 튼다 */
    } else {
      host.innerHTML = '<span class="v892-pool l"></span><span class="v892-pool r"></span>' +
        slotHtml(pair[0], 'l') + slotHtml(pair[1], 'r');
      ST.pair = pair.slice(0, 2);
    }
    ST.vids = Array.prototype.slice.call(host.querySelectorAll('video'));
    ST.vids.forEach(function (v) {
      var slot = v.closest('.v892-slot');
      v.addEventListener('loadeddata', function () {
        if (slot) slot.classList.add('hasmov');
        if (slot) fitSlot(slot);
      });
      v.addEventListener('error', function () { if (slot) slot.classList.remove('hasmov'); });
      try { v.load(); } catch (e) { /* noop */ }
      /* 이미 받아 둔 영상이면 바로 앉힌다 */
      if (v.readyState >= 2 && slot) { slot.classList.add('hasmov'); fitSlot(slot); }
    });
    setTimeout(fitAll, 60);
  }

  function playVideos() {
    ST.vids.forEach(function (v) {
      try {
        v.currentTime = 0;
        var p = v.play();
        if (p && p.catch) p.catch(function () { /* 자동재생 차단 — 정지 그림으로 */ });
      } catch (e) { /* noop */ }
    });
  }
  function pauseVideos() {
    ST.vids.forEach(function (v) { try { v.pause(); } catch (e) { /* noop */ } });
  }

  /* ======================================================================
     보이기 / 감추기
     ====================================================================== */
  function duetEnding(opts) {
    opts = opts || {};
    var d = ST.el || build();
    ST.opts = opts;

    var mine = opts.mine || myChar();
    var pair = [mine, opts.partner || partnerOf(mine)];

    var k = $('#v892Kicker', d);
    if (k) k.innerHTML = opts.kicker || '🎶 DAILY HARMONY · CLEAR';
    var say = $('#v892Say', d);
    if (say) say.textContent = opts.say || 'Two voices, one chord.';
    var sub = $('#v892Sub', d);
    if (sub) sub.innerHTML = opts.sub || '';

    var st = $('#v892Stats', d);
    if (st) {
      st.innerHTML = (opts.stats || []).map(function (s) {
        return '<div class="v892-stat"><span>' + esc(s.k) + '</span><b>' + esc(s.v) +
          (s.u ? '<small>' + esc(s.u) + '</small>' : '') + '</b></div>';
      }).join('');
    }
    var dg = $('#v892Diag', d);
    if (dg) dg.textContent = opts.diag || diagFor(opts.score, opts.first, opts.solved);

    var acts = $('#v892Acts', d);
    if (acts) {
      var list = opts.buttons || [
        { id: 'again', label: '↺ 다시 하기' },
        { id: 'home', label: '데일리로', cls: 'go' }
      ];
      acts.innerHTML = list.map(function (b) {
        return '<button type="button" data-v892="' + esc(b.id) + '"' + (b.cls ? ' class="' + esc(b.cls) + '"' : '') +
          '>' + esc(b.label) + '</button>';
      }).join('');
    }

    d.hidden = false;
    d.classList.remove('on', 'in');
    void d.offsetWidth;
    d.classList.add('on', 'in');
    ST.on = true;
    ST.tShow = Date.now();
    paintPair(pair);       /* 화면에 올린 뒤에 영상을 앉힌다 (숨은 상태에서 크기를 재지 않게) */
    playVideos();
    setTimeout(fitAll, 90);
    try { playTune(); } catch (e) { /* noop */ }
    try { if (navigator.vibrate) navigator.vibrate([16, 30, 18, 34, 24]); } catch (e) { /* noop */ }
    return true;
  }

  function hide() {
    if (!ST.el || !ST.on) return false;
    stopTune();
    pauseVideos();
    ST.el.classList.remove('in');
    ST.el.classList.remove('on');
    ST.el.hidden = true;
    ST.on = false;
    return true;
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && ST.on) { e.preventDefault(); hide(); }
  });
  window.addEventListener('resize', function () { if (ST.on) fitAll(); });

  window.YH892 = {
    v: 'v8.92',
    duetEnding: duetEnding,
    hide: hide,
    diagFor: diagFor,
    myChar: myChar,
    partnerOf: partnerOf,
    state: function () {
      return {
        on: !!ST.on,
        say: ST.el ? (($('#v892Say', ST.el) || {}).textContent || '') : '',
        pair: ST.pair.slice(),
        stats: ST.el ? (($('#v892Stats', ST.el) || {}).innerText || '') : '',
        diag: ST.el ? (($('#v892Diag', ST.el) || {}).textContent || '') : '',
        buttons: ST.el ? Array.prototype.map.call(ST.el.querySelectorAll('#v892Acts button'), function (b) { return b.getAttribute('data-v892'); }) : [],
        videos: ST.vids.map(function (v) { return { src: (v.currentSrc || '').split('/').pop(), ready: v.readyState, paused: v.paused }; }),
        mov: ST.el ? ST.el.querySelectorAll('.v892-slot.hasmov').length : 0
      };
    }
  };
})();
