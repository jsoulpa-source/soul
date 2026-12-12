/* =========================================================================
   연호 스튜디오 v8.88 — 🎛️ 데일리 무대 조명 리그 (콘서트 핀조명 이미지 에셋)
     정현호 님 19건 개편 ① ⑩ ⑫
     ① 데일리 무대 조명을 입체 검은 금속 콘서트 핀조명 + 빛줄기 이미지
        (img/stage/lights-off.webp · lights-on.webp)로 교체.
        발쪽 안개(scaleY)·반짝임·음표처럼 들썩이던 애니메이션은 모두 멈추고
        은은한 정지 불빛으로 고정한다. 축을 끝낼 때마다 밝기만 한 단계 올라간다.
     ⑩ 홈 무대 「🏆 오늘 완료 · 🔥 N일 연속」 배지 — 다시 그리지 않고 한 번만 떠서 고정.
     ⑫ v8.86 피날레(10등 번쩍임 · 드럼/화음 자동 재생 · 장르·코드 글자)는 전부 제거.
        조명만 차분하게 점등한다.
   ========================================================================= */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var AX5 = ['pitch', 'chord', 'rhythm', 'voice', 'world'];
  var KEY = 'yhV886';

  var V = {
    built: {},
    stage: null,
    doneCount: -1,
    geokey: '',
    footDate: ''
  };

  function loadState() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
      if (o.foot) V.footDate = String(o.foot);
    } catch (e) { /* noop */ }
  }
  function saveState() {
    try { localStorage.setItem(KEY, JSON.stringify({ foot: V.footDate })); } catch (e) { /* noop */ }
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
  function stageKey(stage) { return stage.id || 'v9n'; }

  function buildRig(stage) {
    var k = stageKey(stage);
    if (V.built[k] && stage.contains(V.built[k].rig)) return V.built[k];
    var rig = document.createElement('div');
    rig.className = 'v888-rig';
    rig.setAttribute('aria-hidden', 'true');
    rig.innerHTML =
      '<img class="v888-rig-img off" src="img/stage/lights-off.webp" alt="" draggable="false">' +
      '<img class="v888-rig-img on" src="img/stage/lights-on.webp" alt="" draggable="false">' +
      '<i class="v888-rig-glow"></i>' +
      '<i class="v888-rig-floor"></i>';
    stage.insertBefore(rig, stage.firstChild);
    stage.classList.add('v888-stage');
    var info = { rig: rig, stage: stage, off: rig.querySelector('.off'), on: rig.querySelector('.on'),
      glow: rig.querySelector('.v888-rig-glow'), floor: rig.querySelector('.v888-rig-floor') };
    V.built[k] = info;
    return info;
  }

  /* 캐릭터 발끝 높이 — 바닥 불빛을 발밑에 맞춘다 */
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
    if (key === V.geokey) return;
    V.geokey = key;
    if (info.floor) info.floor.style.top = (feet - 6).toFixed(1) + 'px';
    if (info.glow) info.glow.style.top = (feet - 42).toFixed(1) + 'px';
  }

  /* ------------------------------------------------------------------ 조명 상태 */
  function applyLights() {
    var d = doneMap();
    var n = 0;
    AX5.forEach(function (id) { if (d[id]) n++; });
    var stage = V.stage;
    var info = stage ? V.built[stageKey(stage)] : null;

    if (info) {
      /* 꺼짐 → 켜짐 교차. 축 하나마다 한 단계씩 밝아지고, 끝나면 그대로 고정 (깜빡임 없음) */
      var lit = n === 0 ? 0.20 : Math.min(1, 0.20 + 0.80 * (n / 5));
      info.on.style.opacity = lit.toFixed(3);
      info.rig.classList.toggle('all', n === 5);
      var boost = V.footDate === today();
      info.rig.classList.toggle('boost', boost);
    }
    V.doneCount = n;
    return { d: d, n: n, all: n === 5 };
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
      layer.innerHTML = '<i></i>';
      host.appendChild(layer);
    }
    var tile = $('#modeDaily');
    if (tile && !tile.querySelector('.v886-seal')) {
      var seal = document.createElement('span');
      seal.className = 'v886-seal';
      seal.innerHTML = '<i>✓</i>완료';
      seal.hidden = true;
      tile.appendChild(seal);
    }
    return { stage: stage, layer: layer, tile: tile };
  }

  /* 🏆 오늘 완료 · 🔥 N일 연속 — 위 줄(.hm-topbar)에 한 번만 떠서 고정 */
  function ensureBadge() {
    var bar = $('#hmTopBar');
    if (!bar) return null;
    var right = bar.querySelector('.hm-tb-right') || bar;
    var badge = right.querySelector('.v886-hbadge');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'v886-hbadge';
      badge.hidden = true;
      right.insertBefore(badge, right.firstChild);
    }
    return badge;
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
      if (seal && seal.hidden === all) seal.hidden = !all;
    }
    var badge = ensureBadge();
    if (!badge) return;
    if (badge.hidden === all) badge.hidden = !all;
    if (all) {
      var s = streak();
      var want = '<i>🏆</i>오늘 완료 · <em>🔥 ' + s + '일 연속</em>';
      /* v8.88 ⑩ — 700ms 마다 다시 그리면 깜빡인다. 글자가 달라질 때만 바꾼다. */
      if (badge.__v888tx !== want) { badge.innerHTML = want; badge.__v888tx = want; }
    }
  }

  /* ------------------------------------------------------------------ sync */
  function sync() {
    var st = activeStage();
    if (st !== V.stage) {
      V.stage = st;
      if (st) { buildRig(st); V.geokey = ''; }
    }
    if (V.stage) {
      buildRig(V.stage);
      layout(V.stage);
      applyLights();
      try { reviveChar(V.stage); } catch (e) { /* noop */ }
    } else {
      V.doneCount = -1;
    }
    try { applyHome(); } catch (e) { /* noop */ }
  }

  /* 영문 루프가 멎었으면 CSS 율동으로라도 살아 있게 (기존 동작 유지) */
  var reviveAt = 0;
  function reviveChar(stage) {
    var now = Date.now();
    if (now - reviveAt < 1600) return;
    reviveAt = now;
    var v = stage.querySelector('video.loopvid');
    var playing = !!(v && !v.paused && v.readyState >= 2);
    if (playing) return;
    try { if (window.YH_LOOP && YH_LOOP.update) YH_LOOP.update(); } catch (e) { /* noop */ }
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
    V.footDate = today();
    saveState();
    if (V.stage) applyLights();
  });
  window.addEventListener('yh:daily-home', function () { sync(); });

  window.addEventListener('resize', function () { V.geokey = ''; setTimeout(sync, 90); });
  window.addEventListener('orientationchange', function () { V.geokey = ''; setTimeout(sync, 220); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) sync(); });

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
        stage: V.stage ? stageKey(V.stage) : '', foot: V.footDate === today(),
        pairs: V.stage ? $$('.v888-rig .on', V.stage).length : 0
      };
    },
    noteClear: function () { window.dispatchEvent(new CustomEvent('yh:note-clear')); return true; }
  };
})();
