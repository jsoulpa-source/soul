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
    ebi: 'img/motion/lumi-loop.webm?v=907',
    /* v9.25 — 🦭 하프물범 누락: 엔딩 짝꿍 표에 없어 하프물범 이용자는 이든(기본)이 서 있었다 */
    seal: 'img/motion/seal-loop.webm'
    /* v9.02 — 아리(roa2)·쿼카 리아(quokkaf)·눈쿼카(snowquokka)는 새 누끼 그림으로 교체되어
       옛 루프 영상을 쓰지 않는다 — 엔딩 무대에서도 새 그림이 그대로 서 있게(contain) 둔다. */
  };
  /* mp4 대체본이 아직 없는 5명 (알파 webm 만) */
  var WEBM_ONLY = { fred: 1, julian: 1, leo: 1, noah: 1, soul: 1 };
  /* 랜덤 짝꿍 후보 순서 — 매번 같은 순서로 뽑히지 않게 섞어 쓴다 */
  var IDS = ['eden', 'sera', 'noah', 'julian', 'leo', 'soul', 'fred', 'marcus', 'ace', 'ren',
    'roa', 'seoyeon', 'quokka', 'miko', 'mask', 'guitar', 'nagi', 'nova', 'crt', 'gumiho',
    'dokkaebi', 'ebi', 'roa2', 'quokkaf', 'snowquokka', 'seal', 'cyan'];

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
    return 'seal';   /* v9.28 — 기본 하프물범 */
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

  /* ---------- 두 사람을 «같은 몸 높이·같은 발끝»으로 앉히기 (v9.11) ----------
     전(v8.95)에는 SAFE(루프 전체 실루엣 상자)에 맞춰 슬롯을 채웠다. 그래서
       · 상자에 든 안전 여백·팔을 든 프레임 때문에 사람마다 «보이는 키»가 달라지고
       · 폭이 무대의 50% 를 넘으면 그 사람만 더 줄어들어(세라 0.92 · 루미 0.86)
       · 정지 그림만 있는 캐릭터(아리·시안 등)는 아예 작게 앉았다.
     이제 js/v898.js 의 28명 실측 실루엣 표(홈·데일리와 같은 표)로
     «몸 높이 D»와 «발끝 = 슬롯 바닥»을 모든 캐릭터에 똑같이 적용한다.
     넓은 체형(하프물범·도깨비)만 무대 폭 한도에 맞춰 조금 낮춘다 — 옆 사람을 덮지 않게. */
  var CROP = {};
  var BODY_K = 0.90;        /* 슬롯 높이 대비 «보이는 몸 높이» — 머리가 무대 위로 나가지 않게 */
  var LIFT = 3;             /* 발끝을 슬롯 바닥에서 3px 띄운다 (아래 가장자리 페이드에 발이 먹지 않게) */
  function rowOf(id, kind) {
    try {
      var r = window.YH898 && YH898.row(id);
      if (r && r[kind]) return r[kind];
    } catch (e) { /* noop */ }
    return null;
  }
  /* 표에 없는 새 캐릭터만: 지금 프레임의 알파 경계를 재서 같은 꼴로 */
  function measure(el) {
    try {
      var vw = el.videoWidth || el.naturalWidth, vh = el.videoHeight || el.naturalHeight;
      if (!vw || !vh) return null;
      var cw = 120, ch = Math.round(cw * vh / vw);
      var cv = document.createElement('canvas');
      cv.width = cw; cv.height = ch;
      var cx = cv.getContext('2d', { willReadFrequently: true });
      cx.clearRect(0, 0, cw, ch);
      cx.drawImage(el, 0, 0, cw, ch);
      var d = cx.getImageData(0, 0, cw, ch).data;
      var x0 = cw, x1 = -1, y0 = ch, y1 = -1;
      for (var y = 0; y < ch; y++) {
        for (var x = 0; x < cw; x++) {
          if (d[(y * cw + x) * 4 + 3] > 60) {
            if (x < x0) x0 = x; if (x > x1) x1 = x;
            if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
        }
      }
      if (x1 < 0 || x1 - x0 < 4) return null;
      return [(y1 - y0 + 1) / ch, y0 / ch, 1 - (y1 + 1) / ch, x0 / cw, 1 - (x1 + 1) / cw];
    } catch (e) { return null; }
  }
  /* 한 사람의 «상자»만 계산한다 (위치는 두 사람을 나란히 놓은 뒤에) */
  function geom(el, f, D) {
    var vw = el.videoWidth || el.naturalWidth;
    var vh = el.videoHeight || el.naturalHeight;
    if (!vw || !vh) return null;
    var s = f[0], B = f[2], cl = f[3], cr = f[4], br = f[5] || 1;
    if (!(s > 0.2)) return null;
    var E = D / (s * br);                 /* 요소(프레임) 높이 */
    var Ew = E * vw / vh;
    var silW = Ew * (1 - cl - cr);        /* 지금 자세(중앙값)의 보이는 폭 */
    var center = Ew * (cl + (1 - cl - cr) / 2);
    /* 팔을 뻗는 순간(f[6]·f[7])까지 잘리지 않게 반폭을 넓힌다 */
    var half = Math.max(silW / 2 + (f[6] || 0) * Ew, silW / 2 + (f[7] || 0) * Ew);
    return { E: E, Ew: Ew, silW: silW, center: center, half: half, B: B, s: s };
  }
  function seat(el, g, half) {
    var st = el.style;
    st.setProperty('position', 'absolute', 'important');
    st.setProperty('top', 'auto', 'important');
    st.setProperty('right', 'auto', 'important');
    st.setProperty('max-width', 'none', 'important');
    st.setProperty('width', g.Ew.toFixed(2) + 'px', 'important');
    st.setProperty('height', g.E.toFixed(2) + 'px', 'important');
    st.setProperty('left', (half - g.center).toFixed(2) + 'px', 'important');
    /* 발끝(실루엣 아래)을 슬롯 바닥에 — 프레임 아래 여백 B 만큼 요소를 아래로 내린다.
       슬롯 아래 3px 은 .fitted 마스크가 부드럽게 지우므로 그만큼 띄워 둔다. */
    st.setProperty('bottom', (LIFT - g.B * g.E).toFixed(2) + 'px', 'important');
    st.setProperty('transform', 'none', 'important');
    st.setProperty('transform-origin', '50% 100%', 'important');
    st.setProperty('scale', '1', 'important');   /* v8.84 의 캐릭터별 배율(1.15·1.20)을 끊는다 */
  }
  /* 두 사람을 «같은 몸 높이 · 같은 발끝»으로, 무대 가운데에 나란히 */
  function fitAll() {
    if (!ST.el) return;
    var host = ST.el.querySelector('#v892Pair');
    if (!host) return;
    var slots = Array.prototype.slice.call(host.querySelectorAll('.v892-slot'));
    if (!slots.length) return;
    if (!host.getClientRects().length) return;          /* 아직 화면에 없으면 건너뛴다 */
    var stageW = host.clientWidth || 390;
    var H = slots[0].clientHeight;
    if (!H || !stageW) return;
    var D = H * BODY_K;
    var items = [];
    slots.forEach(function (slot) {
      var id = slot.getAttribute('data-id');
      var rows = [];
      Array.prototype.forEach.call(slot.querySelectorAll('video, .v892-still'), function (el) {
        var kind = el.tagName === 'VIDEO' ? 'v' : 'i';
        var f = rowOf(id, kind) || CROP[id] || measure(el);
        if (!f) return;
        CROP[id] = f;
        rows.push({ el: el, f: f });
      });
      if (rows.length) items.push({ slot: slot, right: slot.classList.contains('v892-r'), rows: rows });
    });
    if (!items.length) return;
    /* ① 폭 — «몸 1px 당 보이는 폭»으로 두 사람 몫을 재고, 무대에 안 들어가면 둘을 똑같이 줄인다 */
    var perD = items.map(function (it) {
      /* 폭은 «실제로 서는» 쪽(영상이 있으면 영상, 없으면 그림)으로 잰다 */
      var main = null;
      it.rows.forEach(function (o) { if (!main && o.el.tagName === 'VIDEO') main = o; });
      if (!main) main = it.rows[0];
      var g = main && geom(main.el, main.f, 1);
      return g ? g.silW : 0;
    });
    var gap = Math.max(8, stageW * 0.025);
    var avail = stageW - 8 - gap * (items.length - 1);
    var sum = perD.reduce(function (a, b) { return a + b; }, 0);
    if (sum > 0 && sum * D > avail) D = avail / sum;
    /* 하프물범·도깨비처럼 «폭이 넓은 체형»은 무대 폭의 55% 를 넘지 않게 —
       같은 키로 두면 옆 사람을 덮고 무대를 다 차지해 거인처럼 보인다.
       그 캐릭터만 폭에 맞춰 조금 낮추고(사람은 그대로), 사람끼리는 키가 똑같다. */
    var maxW = stageW * 0.55;
    var dItem = items.map(function (it, i) { return perD[i] > 0 ? Math.min(D, maxW / perD[i]) : D; });
    if (!(D > 10)) return;
    /* ② 자리 — 보이는 폭으로 나란히, 두 사람 전체를 무대 가운데로 */
    var widths = perD.map(function (w, i) { return w * dItem[i]; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) + gap * (items.length - 1);
    var x = (stageW - total) / 2;
    var pad = Math.max(2, Math.round(D * 0.012));
    items.forEach(function (it, i) {
      var cx = x + widths[i] / 2;
      var half = pad, gs = [];
      it.rows.forEach(function (o) {
        var g = geom(o.el, o.f, dItem[i]);
        if (!g) return;
        gs.push({ el: o.el, g: g });
        if (g.half + pad > half) half = g.half + pad;
      });
      gs.forEach(function (o) { seat(o.el, o.g, half); });
      it.slot.style.left = cx.toFixed(2) + 'px';
      it.slot.style.width = (half * 2).toFixed(2) + 'px';
      it.slot.style.setProperty('--charw', Math.round(widths[i]) + 'px');
      it.slot.classList.add('fitted');
      var pool = ST.el.querySelector('.v892-pool.' + (it.right ? 'r' : 'l'));
      if (pool) {
        pool.style.left = (cx / stageW * 100).toFixed(2) + '%';
        pool.style.width = Math.min(430, Math.max(widths[i] * 1.35, 150)).toFixed(1) + 'px';
        pool.style.height = Math.min(420, H * 1.05).toFixed(1) + 'px';
      }
      x += widths[i] + gap;
    });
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
        fitAll();
      });
      v.addEventListener('error', function () { if (slot) slot.classList.remove('hasmov'); });
      try { v.load(); } catch (e) { /* noop */ }
      /* 이미 받아 둔 영상이면 바로 앉힌다 */
      if (v.readyState >= 2 && slot) { slot.classList.add('hasmov'); fitAll(); }
    });
    /* 정지 그림(영상이 없는 하프물범 등)은 그림이 다 온 뒤에 한 번 더 앉힌다 */
    Array.prototype.forEach.call(host.querySelectorAll('.v892-still'), function (im) {
      if (im.complete && im.naturalWidth) return;
      im.addEventListener('load', fitAll);
      im.addEventListener('error', fitAll);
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
