/* ==========================================================================
   v8.61 · 정현호 님 12/10 요청 — 화면 다듬기 (CSS v861.css 와 한 쌍)
   --------------------------------------------------------------------------
   ① 홈 무대 캐릭터가 '완전히 멈춰' 보이지 않게 — 영상이 안 뜨면 CSS 율동을 붙인다
      (밝은 테마·앱 자동재생 차단·영상 오류 등 어떤 이유로든)
   ② 데일리 올클리어의 ★추가 버튼 5개 → 한 번에 하나만 (캐릭터 발을 가리지 않게)
   ③ 랩 박자 훈련소 — 🌍/🎤 이모지를 단색 양각/음각 SVG 아이콘으로
   ④ 데일리 좌상단 홈 아이콘이 이모지로 남아 있으면 SVG 로 바꾼다
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH861) return;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ==================================================================
     ① 홈 무대 — 영상이 없으면 그림이라도 움직인다
     ================================================================== */
  function curId() {
    var m = document.getElementById('hmMascot');
    var src = (m && m.getAttribute('src')) || '';
    var mm = /img\/singers\/([a-z0-9]+)\.webp/.exec(src);
    if (mm) return mm[1];
    try { var o = JSON.parse(localStorage.getItem('yhDailyV9') || '{}'); if (o && o.char) return o.char; } catch (e) { /* noop */ }
    try { var c = localStorage.getItem('yhCharId'); if (c) return c; } catch (e) { /* noop */ }
    return 'seal';   /* v9.28 — 기본 하프물범 */
  }
  function homeMotion() {
    var lead = document.getElementById('hmLead');
    var img = document.getElementById('hmMascot');
    if (!lead || !img || !window.YH_MOTION_CSS) return;
    var playing = lead.querySelector('.pf-loopvid.on');
    if (playing) { img.removeAttribute('data-motion'); return; }
    try { window.YH_MOTION_CSS.apply(img, curId()); } catch (e) { /* noop */ }
  }
  /* 영상이 늦게 붙거나(재생 시작) 실패해서 지워질 때도 다시 판단 */
  function watchHome() {
    var lead = document.getElementById('hmLead');
    if (!lead || lead.__v861) return;
    lead.__v861 = 1;
    try {
      new MutationObserver(function () { setTimeout(homeMotion, 60); })
        .observe(lead, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'src'] });
    } catch (e) { /* noop */ }
  }

  /* ==================================================================
     ③ 랩 훈련소 — 이모지 → 단색 아이콘
     ================================================================== */
  var ICO_GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="8.4"/><path d="M3.6 12h16.8"/>' +
    '<path d="M12 3.6c2.6 2.4 4 5.2 4 8.4s-1.4 6-4 8.4c-2.6-2.4-4-5.2-4-8.4s1.4-6 4-8.4z"/></svg>';
  var ICO_MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="9" y="2.6" width="6" height="10.4" rx="3"/><path d="M5.6 11.4a6.4 6.4 0 0 0 12.8 0"/>' +
    '<path d="M12 17.8v3.6"/><path d="M8.6 21.4h6.8"/></svg>';

  function rapIcons() {
    $$('#rapHome .rap-world').forEach(function (b) {
      var em = b.querySelector('.em');
      if (!em || em.querySelector('svg')) return;
      var t = (b.textContent || '');
      em.innerHTML = /세계관/.test(t) ? ICO_GLOBE : ICO_MIC;
    });
  }

  /* ==================================================================
     ④ 데일리 좌상단 홈 — 이모지로 남아 있으면 SVG 로
     ================================================================== */
  function homeIcon() {
    var b = document.getElementById('dlHomeBtn');
    if (!b) return;
    if (/^\s*🏠/.test(b.textContent) && !b.querySelector('svg')) {
      var label = b.textContent.replace(/^\s*🏠\s*/, '') || '홈';
      if (window.YHI) b.innerHTML = window.YHI('home') + ' ' + label;
      b.classList.add('yhi-wrap');
    }
  }

  /* ==================================================================
     ② ★추가 버튼 — 한 번에 하나만 (발을 가리지 않게)
        · 첫 버튼만 보이고, 옆의 작은 ⌄ 를 누르면 다섯 파트 목록이 잠깐 열린다
     ================================================================== */
  function collapseAdds(host) {
    if (!host) return;
    var btns = $$('[data-add-axis]', host);
    if (btns.length < 2 || host.__v861adds === btns.length) return;
    host.__v861adds = btns.length;
    var keep = btns[0];
    btns.forEach(function (b, i) { if (i > 0) { b.hidden = true; b.setAttribute('data-v861-hid', '1'); } });
    keep.hidden = false;
    keep.removeAttribute('data-v861-hid');
    if (host.querySelector('.v861-more')) return;
    var more = document.createElement('button');
    more.type = 'button';
    more.className = 'v861-more';
    more.setAttribute('aria-label', '다른 파트도 추가로 연습');
    more.innerHTML = '⌄';
    more.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var menu = host.querySelector('.v861-menu');
      if (menu) { menu.remove(); return; }
      menu = document.createElement('div');
      menu.className = 'v861-menu';
      btns.forEach(function (b) {
        var it = document.createElement('button');
        it.type = 'button';
        it.textContent = b.textContent;
        it.addEventListener('click', function (ev) {
          ev.preventDefault(); ev.stopPropagation();
          menu.remove();
          try { b.hidden = false; b.click(); } catch (err) { /* noop */ }
          setTimeout(function () { b.hidden = true; }, 400);
        });
        menu.appendChild(it);
      });
      host.appendChild(menu);
    });
    keep.parentNode.insertBefore(more, keep.nextSibling);
  }

  function sweepAdds() {
    ['#dlV9Tip', '#dlV9Celeb .v858-addrow'].forEach(function (sel) {
      var host = $(sel);
      if (host) collapseAdds(host);
    });
  }

  /* ==================================================================
     부팅 · 감시
     ================================================================== */
  var t = 0;
  function tick() {
    try { homeMotion(); rapIcons(); homeIcon(); sweepAdds(); } catch (e) { /* noop */ }
  }
  function boot() {
    watchHome();
    tick();
    /* 첫 터치에서 한 번 더 — 자동재생이 막혔던 기기도 이때 영상이 붙는다 */
    document.addEventListener('pointerdown', function () {
      try { if (window.YH_MOTION_SYNC) window.YH_MOTION_SYNC(); } catch (e) { /* noop */ }
      setTimeout(homeMotion, 260);
    }, { once: true, capture: true });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) setTimeout(homeMotion, 400);
    });
    window.addEventListener('yh:char', function () { setTimeout(homeMotion, 120); });
    setInterval(function () { if (!t) { t = 1; tick(); t = 0; } }, 1500);
    try {
      new MutationObserver(function () {
        if (t) return;
        t = 1;
        setTimeout(function () { t = 0; tick(); }, 120);
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) { /* noop */ }
  }
  window.YH861 = { refresh: tick };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
