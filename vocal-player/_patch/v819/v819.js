/* =========================================================================
   v8.19 · 연호 스튜디오 — 플레이어 쪽 작은 연결
     · 비밀 연구실에서 「🎵 지금 플레이어에서 듣기」를 누르면
       (연구실 iframe → 부모) 메시지로 내 목소리 녹음 탭을 연다
     · ?go=voices 로 바로 「🎙️ 내 목소리 녹음」 탭 열기
   ========================================================================= */
(function () {
  'use strict';
  if (window.__V819PLAYER) return;
  window.__V819PLAYER = 1;

  function recTab() {
    return document.querySelector('#fvSwitch .fv-tab[data-view="rec"]');
  }
  function recViewOpen() {
    var r = document.getElementById('recRoot');
    return !!r && !r.hidden;
  }
  function openVoices(tries) {
    tries = tries == null ? 22 : tries;
    var b = recTab();
    if (b && !recViewOpen()) {
      try { b.click(); } catch (e) { /* noop */ }
    }
    if (recViewOpen() || tries <= 0) return;
    setTimeout(function () { openVoices(tries - 1); }, 160);
  }

  /* 연구실(iframe) → 부모: 저장한 내 목소리를 바로 들으러 */
  window.addEventListener('message', function (e) {
    var d = e && e.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === 'yh-lab-close' && d.goto === 'voices') {
      setTimeout(function () { openVoices(); }, 360);
    }
  });

  /* ?go=voices — 앱을 열자마자 내 목소리 녹음 탭 */
  function boot() {
    var go = '';
    try { go = (new URLSearchParams(location.search).get('go') || '').toLowerCase(); } catch (e) { go = ''; }
    if (go === 'voices') setTimeout(function () { openVoices(); }, 420);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
