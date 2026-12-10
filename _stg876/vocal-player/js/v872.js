/* ==========================================================================
   v8.72 · 🎬 홈 무대 그룹 영상 — 다른 화면으로 가면 멈춘다
   --------------------------------------------------------------------------
   · 프로필 무대(#pfStage)는 창을 닫으면 사라지지만, 홈 무대(#hmStage)는 화면을
     옮겨도 DOM 에 남아 있다. 소리를 켜 둔 채 데일리 레슨·플레이어로 가면
     4인조 무대 영상 소리가 뒤에서 계속 나므로, 홈이 가려지면 영상을 잠재운다.
   · v8.57(영상 걸기·재생) · v8.65(소리 버튼·sweep)는 `.pf-stage.pf-sp` 안의
     영상을 찾는다. 그래서 잠재울 때는 ① 일시정지 ② 영상 요소를 DOM 밖으로
     잠시 내려 두고 ③ `.pf-sp` 를 잠시 뗀다 → 세 경로 모두 건드리지 못한다.
   · 홈으로 돌아오면 그대로 되돌리고, 소리 설정(🔇/🔊)은 v8.65 가 기억한 값대로.
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH872) return;

  var ASLEEP = 'data-sp-awake';
  var parked = null;          /* 잠재운 동안 잠시 내려 둔 영상 요소 */

  function stage() { return document.getElementById('hmStage'); }
  function homeScreen() { return document.getElementById('homeScreen'); }
  function away() {
    var h = homeScreen();
    return !h || h.hidden || document.hidden;
  }

  /* 팝업(풀 밴드 무대·샵·상세 카드·컬러 모드 시트 …)이 무대 위를 덮고 있으면
     홈 영상은 멈춘다 — 안 그러면 같은 영상이 팝업과 홈에서 두 번 들린다. */
  function covered() {
    var st = stage();
    if (!st) return false;
    var r = st.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    try {
      var el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return !(el && (st === el || st.contains(el)));
    } catch (e) { return false; }
  }

  function sleep() {
    var st = stage();
    if (!st) return;
    st.setAttribute(ASLEEP, '0');
    var v = st.querySelector('.pf-spvid');
    if (v) {
      try { v.pause(); } catch (e) { /* noop */ }
      if (v.parentNode) v.parentNode.removeChild(v);
      if (!parked) parked = v;
    }
    st.classList.remove('pf-sp');
  }

  function wake() {
    var st = stage();
    if (!st || st.getAttribute(ASLEEP) !== '0') return;
    st.setAttribute(ASLEEP, '1');
    if (!st.getAttribute('data-sp')) { parked = null; return; }
    st.classList.add('pf-sp');
    var win = st.querySelector('.pf-stagewin-in');
    if (parked && win && !st.querySelector('.pf-spvid')) win.insertBefore(parked, win.firstChild);
    parked = null;
    try { if (window.YH857 && window.YH857.afterPaint) window.YH857.afterPaint(); } catch (e) { /* noop */ }
    try { if (window.YH865SP && window.YH865SP.sweep) window.YH865SP.sweep(); } catch (e) { /* noop */ }
  }

  function audit() {
    try {
      var st = stage();
      if (!st) return;
      if (away() || covered()) {
        /* 홈이 가려졌는데 (프로필·다른 화면·팝업·탭) 그룹 영상이 되살아나 있으면 다시 잠재운다.
           syncHomeStage 가 홈을 다시 그리면 영상과 .pf-sp 가 돌아오므로 매번 확인한다. */
        if (st.classList.contains('pf-sp') || st.querySelector('.pf-spvid')) sleep();
      } else {
        wake();
      }
    } catch (e) { /* noop */ }
  }

  /* 홈 화면이 hidden 으로 바뀌는 순간 + 탭 전환 + 안전망(다른 코드가 다시 그려도) */
  function hook() {
    var h = homeScreen();
    if (h && window.MutationObserver) {
      try {
        new MutationObserver(audit).observe(h, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
      } catch (e) { /* noop */ }
    }
    /* 홈 무대가 다시 그려질 때(영상·.pf-sp 가 돌아오는 순간) 바로 잠재운다 */
    var st = stage();
    if (st && window.MutationObserver) {
      try {
        new MutationObserver(audit).observe(st, { childList: true, attributes: true, attributeFilter: ['class'] });
      } catch (e) { /* noop */ }
    }
    document.addEventListener('visibilitychange', audit);
    setInterval(audit, 700);
    audit();
  }

  window.YH872 = { audit: audit, asleep: function () { var st = stage(); return !!(st && st.getAttribute(ASLEEP) === '0'); } };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook);
  else hook();
})();
