/* ==========================================================================
   연호 스튜디오 v9.00 — 2026-12-14
   정현호 님(이비 경유) 요청 17건 중 «동작»을 맡는 부분
   --------------------------------------------------------------------------
   ⑫ 데일리 리듬 3·4·5 — 화면이 열리면 곧바로 그래피티 LP 훈련소로 (옛 보라 버튼은 CSS 로 숨김)
   ⑥ 밝은 테마로 바꿔도 홈 듀엣·프로필 캐릭터가 계속 춤추게 (테마 전환 때 영상 다시 붙임)
   ① 데일리 무대 「＋」 상한 — 저장된 배율이 예전 1.6 이어도 시작할 때 한 번 묶는다
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ------------------------------------------------------------------
     ① 데일리 무대 줌 상한 — 예전에 1.6 으로 저장된 기기가 있으면 지금 묶는다
     ------------------------------------------------------------------ */
  var ZMAX = 1.08, ZMIN = 0.8;
  function clampZoom() {
    try {
      var v = +(localStorage.getItem('yhDailyZoom') || 1);
      if (!isFinite(v) || v <= 0) v = 1;
      var c = Math.min(ZMAX, Math.max(ZMIN, v));
      if (Math.abs(c - v) > 0.001) localStorage.setItem('yhDailyZoom', String(c));
      var host = document.getElementById('dailyRoot');
      if (host) host.style.setProperty('--dlz', c);
    } catch (e) { /* noop */ }
  }
  clampZoom();
  setInterval(clampZoom, 1500);

  /* ------------------------------------------------------------------
     ⑫ 데일리 리듬 3·4·5 — 카드(악보)가 뜨면 그 자리에서 훈련소로 들어간다
     · #g90Go(그래피티 LP) · .rps-go(옛 래퍼) · #qzRapGo — 셋 다 같은 길
     · 화면(문제)마다 한 번만. 사용자가 직접 눌러도 같은 결과.
     ------------------------------------------------------------------ */
  var armed = new WeakSet();
  function goTrain(qn) {
    if (!qn || armed.has(qn)) return;
    armed.add(qn);
    setTimeout(function () {
      if (!qn.isConnected) return;
      var b = qn.querySelector('#g90Go:not([hidden])') || qn.querySelector('.rps-go') || qn.querySelector('#qzRapGo:not([hidden])');
      if (!b) return;
      try { b.click(); } catch (e) { /* noop */ }
    }, 280);
  }
  function scanRap() {
    var body = document.getElementById('dlV9Body');
    if (!body || !body.querySelector('.qz-rapin, .qz-rapstage')) return;
    if (document.getElementById('rapRoot') && !document.getElementById('rapRoot').hidden) return;
    var qz = body.querySelector('.qz-rapin, .qz-rapstage');
    if (qz) goTrain(qz);
  }

  /* ------------------------------------------------------------------
     ⑥ 컬러 모드가 바뀌면 듀엣·프로필 영상을 다시 붙인다 (밝은 테마 포함)
     ------------------------------------------------------------------ */
  function wakeVideos() {
    setTimeout(function () {
      try { if (window.YH_MOTION_SYNC) window.YH_MOTION_SYNC(); } catch (e) { /* noop */ }
      $$('video.loopvid, video.pf-loopvid, video.v864-mv').forEach(function (v) {
        if (v.paused && !document.hidden && v.getClientRects().length) {
          var p = v.play(); if (p && p.catch) p.catch(function () { /* noop */ });
        }
      });
      try { if (window.YH898 && YH898.apply) YH898.apply(); } catch (e) { /* noop */ }
    }, 260);
  }

  var lastTheme = document.documentElement.getAttribute('data-theme') + '|' + document.documentElement.getAttribute('data-cm');
  function onMutations() {
    scanRap();
    var now = document.documentElement.getAttribute('data-theme') + '|' + document.documentElement.getAttribute('data-cm');
    if (now !== lastTheme) { lastTheme = now; wakeVideos(); }
  }

  function boot() {
    scanRap();
    setInterval(scanRap, 600);
    setTimeout(wakeVideos, 900);
    try {
      if (window.YHCM && YHCM.paint) setTimeout(function () { try { YHCM.paint(); } catch (e) { /* noop */ } }, 400);
    } catch (e) { /* noop */ }
    if (window.MutationObserver) {
      try {
        new MutationObserver(function () { onMutations(); })
          .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-theme', 'data-cm', 'data-grf'] });
      } catch (e) { /* noop */ }
    }
    /* 무대·테마를 직접 바꿀 때도 */
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('.cm-blk, .cm-grf, [data-theme-set], #hmThemeBtn')) wakeVideos();
    }, true);
  }

  window.YH900 = { clampZoom: clampZoom, wakeVideos: wakeVideos };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
