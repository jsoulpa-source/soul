/* ==========================================================================
   v8.63 — 무대 캐릭터 여백
     · 아래 안내 띠(.dlv9-tip)가 보이면 그 높이만큼 캐릭터를 띄운다
       → 넓은 화면(폴드·태블릿)에서 띠가 발목을 가려 '잘린 것처럼' 보이던 문제
     · 띠가 없는 화면(폰 세로)에서는 0px — 지금과 똑같이 바닥에 선다
   ========================================================================== */
(function () {
  if (window.__YH863) return;
  window.__YH863 = 1;

  function lift() {
    var sts = document.querySelectorAll('.dlv9-stage');
    for (var i = 0; i < sts.length; i++) {
      var st = sts[i];
      var tip = st.querySelector('.dlv9-tip');
      var h = 0;
      if (tip) {
        var cs = getComputedStyle(tip);
        if (cs.display !== 'none' && cs.visibility !== 'hidden') {
          var r = tip.getBoundingClientRect();
          if (r.height > 2) h = Math.round(r.height + 8);
        }
      }
      if (st.style.getPropertyValue('--v863lift') !== h + 'px') {
        st.style.setProperty('--v863lift', h + 'px');
      }
    }
  }

  var tm = null;
  function later() { clearTimeout(tm); tm = setTimeout(lift, 60); if (window.requestAnimationFrame) requestAnimationFrame(lift); }
  /* 화면이 다시 그려질 때마다(캐릭터 변경·모드 전환) 값이 어긋나지 않게 주기적으로도 맞춘다 */
  setInterval(function () { if (!document.hidden) lift(); }, 800);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later);
  else later();
  window.addEventListener('resize', later);
  window.addEventListener('orientationchange', later);
  document.addEventListener('click', later, true);
  try {
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
  } catch (e) { /* noop */ }

  window.YH863 = { lift: lift };
})();
