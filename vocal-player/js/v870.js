/* ==========================================================================
   v8.70 · JS — 가죽·신문지 질감이 무대 '안쪽'만 비켜 가게 하는 구멍 계산
   --------------------------------------------------------------------------
   질감 오버레이는 다시 화면 맨 위(z-index 2147483000)로 돌아왔다.
   그 위에 구멍 하나를 뚫어, 가수 영상이 서는 무대 상자 안쪽에는 결이 앉지 않게 한다.
   구멍은 CSS 변수(--tex-hole-x/y/w/h)로 넘기고, 위치는 화면이 바뀔 때마다 다시 잰다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH870) return;

  var HOLE_TARGETS = [
    '#chrPick .cpick-fig',        /* 캐릭터 상세 카드 — 큰 그림 */
    '#pfStage',                   /* 내 프로필 무대 */
    '#pfStageFull',               /* 풀 밴드 무대 */
    '#hmStage',                   /* 홈 무대 */
    '#dlV9Stage'                  /* 데일리 레슨 무대 */
  ];

  var root = document.documentElement;
  var lastSig = '';

  function visible(el) {
    if (!el) return false;
    if (el.offsetParent === null && el.getBoundingClientRect().width === 0) return false;
    var r = el.getBoundingClientRect();
    return r.width > 8 && r.height > 8;
  }

  function pickTarget() {
    for (var i = 0; i < HOLE_TARGETS.length; i++) {
      // #chrPick 은 모달이라 먼저 온다 — 열려 있으면 그 그림만 비켜 준다
      var el = document.querySelector(HOLE_TARGETS[i]);
      if (!el) continue;
      if (HOLE_TARGETS[i].indexOf('#chrPick') === 0 && !document.getElementById('chrPick')) continue;
      if (visible(el)) return el;
    }
    return null;
  }

  function measure() {
    var el = pickTarget();
    if (!el) {
      if (lastSig !== 'none') {
        lastSig = 'none';
        root.style.setProperty('--tex-hole-w', '0px');
        root.style.setProperty('--tex-hole-h', '0px');
      }
      return;
    }
    var r = el.getBoundingClientRect();
    // 무대 상자 테두리 바로 안쪽만 — 3px 안쪽으로 줄여 테두리·조명은 결을 유지
    var x = Math.round(r.left + 3);
    var y = Math.round(r.top + 3);
    var w = Math.round(Math.max(0, r.width - 6));
    var h = Math.round(Math.max(0, r.height - 6));
    var sig = x + ',' + y + ',' + w + ',' + h;
    if (sig === lastSig) return;
    lastSig = sig;
    root.style.setProperty('--tex-hole-x', x + 'px');
    root.style.setProperty('--tex-hole-y', y + 'px');
    root.style.setProperty('--tex-hole-w', w + 'px');
    root.style.setProperty('--tex-hole-h', h + 'px');
  }

  var raf = 0;
  function schedule() {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = 0; measure(); });
  }

  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('scroll', schedule, { passive: true, capture: true });
  document.addEventListener('click', function () { setTimeout(schedule, 30); setTimeout(schedule, 240); setTimeout(schedule, 620); }, true);
  document.addEventListener('transitionend', schedule, true);
  document.addEventListener('visibilitychange', schedule);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { measure(); });
  else measure();
  schedule();
  /* 화면 전환·카메라 이동은 클래스가 바뀌며 일어난다 — 가볍게 몇 번 더 확인한다 */
  setInterval(measure, 700);
  window.YH870 = { hole: measure };
})();
