/* ==========================================================================
   연호 스튜디오 v9.22 — 🎄 크리스마스 테마 (JS)
   --------------------------------------------------------------------------
   정현호 님 요청 (2026-12-17 · 이비 경유) · vocal-player 만 · 엔진/점수/저장 규칙 무변경
     ① 컬러 모드 시트에 「🎄 크리스마스」 블록 (5색 + 그래피티 옆)
     ② 켜면 html[data-xmas="1"] — 딥 포레스트 + 버건디 + 샴페인 골드 + 아이보리
     ③ 은은한 눈 내리기 (#xmSnow · pointer-events:none · 저부하 · reduced-motion 존중)
     ④ 홈 제목 옆 미니 트리·눈사람 장식, 캔디케인 포인트(상단 바·진행 바)
     ⑤ 다시 누르면 해제 — 직전 컬러 모드로 돌아간다 (localStorage: yhXmas922)
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH922) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var KEY = 'yhXmas922';
  var THEME_COLOR = '#08201a';

  function saved() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function save(on) {
    try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (e) { /* noop */ }
  }
  function active() {
    return document.documentElement.getAttribute('data-xmas') === '1';
  }

  /* ------------------------------------------------------------------ ① 눈 */
  var SNOW = null;
  function snowOn() {
    if (SNOW) return;
    var reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* noop */ }
    var box = document.createElement('div');
    box.id = 'xmSnow';
    box.setAttribute('aria-hidden', 'true');
    var n = reduce ? 12 : 22;
    var seed = 20261225;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    var html = '';
    for (var i = 0; i < n; i++) {
      var left = Math.round(rnd() * 1000) / 10;                 /* 0~100% */
      var size = 2.6 + Math.round(rnd() * 34) / 10;             /* 2.6~6.0px */
      var dur = 13 + Math.round(rnd() * 90) / 10;               /* 13~22s */
      var delay = -Math.round(rnd() * 220) / 10;                /* -22~0s (이미 흩어져 있게) */
      var op = 0.28 + Math.round(rnd() * 26) / 100;             /* 0.28~0.54 */
      var dx = Math.round((rnd() * 46 - 23) * 10) / 10;         /* -23~23px */
      html += '<i style="left:' + left + '%;width:' + size.toFixed(1) + 'px;height:' + size.toFixed(1) + 'px;' +
        'opacity:' + op.toFixed(2) + ';--dx:' + dx + 'px;animation-duration:' + dur.toFixed(1) + 's;' +
        'animation-delay:' + delay.toFixed(1) + 's"></i>';
    }
    box.innerHTML = html;
    document.body.appendChild(box);
    SNOW = box;
  }
  function snowOff() {
    if (!SNOW) SNOW = document.getElementById('xmSnow');
    if (SNOW && SNOW.parentNode) SNOW.parentNode.removeChild(SNOW);
    SNOW = null;
  }

  /* --------------------------------------------------- ② 홈 제목 옆 장식 */
  function ornOn() {
    var h1 = $('.hm-emblem .hm-title-h1');
    if (!h1 || h1.querySelector('.xm-orn')) return;
    var title = h1.querySelector('.hm-title');
    if (!title) return;
    var tree = document.createElement('i');
    tree.className = 'xm-orn tree'; tree.setAttribute('aria-hidden', 'true');
    var sm = document.createElement('i');
    sm.className = 'xm-orn snowman'; sm.setAttribute('aria-hidden', 'true');
    h1.insertBefore(tree, title);
    if (title.nextSibling) h1.insertBefore(sm, title.nextSibling);
    else h1.appendChild(sm);
  }
  function ornOff() {
    $$('.xm-orn').forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
  }

  /* -------------------------------------------- ②-b 무대 캔디케인 리본 */
  function ribbonOn() {
    var st = document.getElementById('hmStage');
    if (!st || st.querySelector('.xm-stage-ribbon')) return;
    var i = document.createElement('i');
    i.className = 'xm-stage-ribbon';
    i.setAttribute('aria-hidden', 'true');
    st.appendChild(i);
  }
  function ribbonOff() {
    $$('.xm-stage-ribbon').forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
  }

  /* ------------------------------------------------------ ③ 시트 이름표 */
  function paintLabel() {
    var on = active();
    var nm = document.getElementById('cmNowNm');
    var ds = document.getElementById('cmNowDs');
    var sw = document.querySelector('.cm-entry .cm-sw');
    var lb = document.querySelector('.cm-entry .cm-entry-tx');
    if (!on) return;
    if (nm) nm.textContent = '🎄 크리스마스';
    if (ds) ds.textContent = '딥 포레스트 + 버건디·샴페인 골드 — 눈 내리는 성탄의 무대';
    if (sw) sw.style.background = 'repeating-linear-gradient(115deg,#f6eeda 0 3px,#a5233a 3px 6px)';
    if (lb) lb.textContent = '크리스마스';
    $$('#cmGrid .cm-blk').forEach(function (b) {
      b.setAttribute('aria-pressed', b.classList.contains('cm-xmas') ? 'true' : 'false');
    });
  }
  function restoreLabel() {
    /* 그래피티/일반 컬러 모드 쪽이 자기 이름표를 다시 칠한다 */
    try {
      if (window.__YH_DIM && window.__YH_DIM.set) window.__YH_DIM.set(window.__YH_DIM.get(), true);
    } catch (e) { /* noop */ }
    try { if (window.YHCM && window.YHCM.paint) window.YHCM.paint(); } catch (e) { /* noop */ }
  }

  /* ------------------------------------------------------------- ④ 켜기/끄기 */
  function metaColor(on) {
    var m = document.querySelector('meta[name="theme-color"]');
    if (!m) return;
    if (on) {
      if (!m.getAttribute('data-xm-old')) m.setAttribute('data-xm-old', m.getAttribute('content') || '');
      m.setAttribute('content', THEME_COLOR);
    } else if (m.getAttribute('data-xm-old')) {
      m.setAttribute('content', m.getAttribute('data-xm-old'));
      m.removeAttribute('data-xm-old');
    }
  }

  function apply(on, opts) {
    var r = document.documentElement;
    var blk = $('.cm-blk.cm-xmas');
    if (!on) {
      r.removeAttribute('data-xmas');
      if (blk) blk.setAttribute('aria-pressed', 'false');
      ornOff(); ribbonOff(); snowOff(); metaColor(false);
      if (r.getAttribute('data-cm') === 'xmas') {
        /* 직전 컬러 모드로 복귀 (v831 조광기 훅이 다시 칠한다) */
        try {
          if (window.__YH_DIM && window.__YH_DIM.set) window.__YH_DIM.set(window.__YH_DIM.get(), true);
          else r.removeAttribute('data-cm');
        } catch (e) { r.removeAttribute('data-cm'); }
      }
      if (!(opts && opts.silent)) restoreLabel();
      return;
    }
    r.setAttribute('data-xmas', '1');
    r.setAttribute('data-cm', 'xmas');
    r.setAttribute('data-theme', 'vip');
    if (blk) blk.setAttribute('aria-pressed', 'true');
    metaColor(true);
    ornOn();
    ribbonOn();
    snowOn();
    paintLabel();
    try { if (window.YHCM && window.YHCM.paint) window.YHCM.paint(); } catch (e) { /* noop */ }
  }
  function set(on) {
    save(!!on);
    apply(!!on);
  }

  /* ------------------------------------------------------- ⑤ 시트 블록 */
  function addBlock() {
    var grid = document.getElementById('cmGrid');
    if (!grid || grid.querySelector('.cm-xmas')) return;
    var b = document.createElement('button');
    b.className = 'cm-blk cm-xmas';
    b.type = 'button';
    b.setAttribute('aria-pressed', active() ? 'true' : 'false');
    b.innerHTML = '<span class="cm-bsw" aria-hidden="true"></span>' +
      '<span class="cm-btx"><b>🎄 크리스마스</b><i>딥 포레스트 · 버건디</i></span>';
    /* 5색 블록 바로 뒤, 그래피티 앞에 놓는다 */
    var grf = grid.querySelector('.cm-grf');
    if (grf) grid.insertBefore(b, grf);
    else {
      var blocks = $$('#cmGrid .cm-blk[data-at]');
      var last = blocks[blocks.length - 1];
      if (last && last.nextSibling) grid.insertBefore(b, last.nextSibling);
      else grid.appendChild(b);
    }
  }
  function hookSheet() {
    var mask = document.getElementById('cmMask');
    if (!mask) return;
    addBlock();    if (mask.__v922) return;
    mask.__v922 = 1;
    mask.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('.cm-xmas')) {
        e.preventDefault(); e.stopPropagation();
        if (active()) {
          try { if (window.YHCM && window.YHCM.close) window.YHCM.close(); } catch (err) { /* noop */ }
          return;
        }
        set(true);
        try { if (window.YHCM && window.YHCM.close) window.YHCM.close(); } catch (err) { /* noop */ }
        try { if (window.YH_SFX) window.YH_SFX.play('tap'); } catch (err) { /* noop */ }
        return;
      }
      /* 다른 색을 고르면 크리스마스는 꺼진다 */
      if (t.closest('.cm-blk[data-at]') || t.closest('.cm-grf')) {
        if (active()) { save(false); apply(false); }
      }
    }, true);
  }

  /* --------------------------------------------- ⑥ 되돌아오는 화면 보정 */
  function guard() {
    /* 홈이 다시 그려지면 장식이 사라질 수 있다 → 가끔 한 번씩 다시 붙인다 (아주 가볍게) */
    var alive = false;
    for (var i = 0; i < 5; i++) {
      (function (k) { setTimeout(function () {
        if (!active()) return;
        if (!document.getElementById('xmSnow')) snowOn();
        if (document.querySelector('.hm-emblem .hm-title') && !document.querySelector('.xm-orn')) ornOn();
        if (!document.querySelector('.xm-stage-ribbon')) ribbonOn();
      }, 400 * (k + 1)); })(i);
    }
    /* 다른 코드가 data-theme/data-cm 을 덮어써도 크리스마스는 유지 */
    try {
      var mo = new MutationObserver(function () {
        if (!active()) return;
        var r = document.documentElement;
        if (r.getAttribute('data-cm') !== 'xmas') r.setAttribute('data-cm', 'xmas');
        if (r.getAttribute('data-theme') !== 'vip') r.setAttribute('data-theme', 'vip');
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-cm', 'data-theme'] });
    } catch (e) { /* noop */ }
  }

  /* --------------------------------------------------------------- 부트 */
  function boot() {
    hookSheet();
    /* 시트가 나중에 그려져도 블록이 들어가게 */
    var iv = setInterval(function () {
      if (document.getElementById('cmMask')) { hookSheet(); }
    }, 900);
    setTimeout(function () { clearInterval(iv); }, 60000);
    if (saved()) setTimeout(function () { apply(true); }, 40);
    guard();
  }

  window.YH922 = {
    on: function () { set(true); },
    off: function () { set(false); },
    toggle: function () { set(!active()); },
    active: active,
    snow: function (on) { return on ? snowOn() : snowOff(); }
  };
  window.YHXMAS = window.YH922;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
