/* ==========================================================================
   연호 스튜디오 v9.33 (2026-12-22)
     · 데일리 레슨 상단 [🏠 홈] [📖 오늘] 오른쪽 빈 자리에 「데일리 레슨」 타이틀
       (정현호 님: "홈, 오늘 그 오른쪽 공간이 비었잖아. 거기 데일리 레슨이라고 써줘.")
     · 나머지 v9.33 수정 — 리듬 비트 기본 ON·LP 눈금선 제거(js/v890.js),
       무대 캐릭터 비율(js/v898.js), 무대 하단 띠·MIC CHECK 태그 숨김(css/v933.css)
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH933) return;

  function $(s, r) { return (r || document).querySelector(s); }

  /* 데일리 레슨 상단 줄(.rt-top) 끝에 타이틀 한 개 (한 번만 만든다) */
  function ensureTitle() {
    var root = document.getElementById('dailyRoot');
    if (!root) return;
    var top = root.querySelector('.rt-top');
    if (!top) return;
    var t = document.getElementById('v933DailyTtl');
    if (!t) {
      t = document.createElement('span');
      t.id = 'v933DailyTtl';
      t.className = 'v933-daily-ttl';
      t.textContent = '데일리 레슨';
    }
    /* 맨 뒤에 두면 flex 의 margin-left:auto 로 오른쪽 끝에 붙는다 */
    if (t.parentNode !== top) top.appendChild(t);
  }

  function tick() { ensureTitle(); }

  function boot() {
    tick();
    try {
      new MutationObserver(function () { tick(); }).observe(document.body, { childList: true, subtree: true });
    } catch (e) { /* noop */ }
    setInterval(tick, 1200);
    setTimeout(tick, 300);
    setTimeout(tick, 900);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.YH933 = { v: '933a', title: ensureTitle };
})();
