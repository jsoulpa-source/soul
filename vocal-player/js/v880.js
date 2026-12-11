/* ==========================================================================
   연호 스튜디오 v8.80 — 작은 동작 보정 (화면은 그리지 않는다)
   --------------------------------------------------------------------------
   ① 🎢 비브라토 팝업의 ✕ — 아래에 남는 「따라 부르기 집중」 미니창까지 한 번에 닫고
      비브라토 첫 화면으로 돌아온다. (v8.80)
   ② 🥁 랩 박자 훈련소 벽 — 스프레이 태그 글씨 두 개를 벽에 남긴다.
   ③ 😌 잠시 쉬기 — 바깥을 누르거나 Esc 로도 닫힌다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH880) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  function vis(el) { return !!(el && !el.hidden && el.getClientRects().length); }

  /* ---------------------------------------------------------------- ① 비브라토 ✕ */
  var popCloseBusy = false;
  function closeFocusAndReturn() {
    if (popCloseBusy) return;
    popCloseBusy = true;
    setTimeout(function () {
      popCloseBusy = false;
      var focus = document.getElementById('hxFocus');
      if (vis(focus)) {
        var x = document.getElementById('hxFocusClose');
        if (x) { try { x.click(); } catch (e) { /* noop */ } }
      }
      /* 비브라토 탭(5️⃣)의 첫 화면으로 — 안쪽 스크롤도 맨 위로 */
      var tab = document.querySelector('.hx-tab[data-step="6"]');
      if (tab && !tab.classList.contains('on')) {
        try { tab.click(); } catch (e) { /* noop */ }
      }
      var body = document.getElementById('hxBody');
      if (body) body.scrollTop = 0;
      try { document.body.style.overflow = ''; } catch (e) { /* noop */ }
    }, 30);
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#v864PopClose') || t.closest('.v864-pop .v864-x')) closeFocusAndReturn();
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var pop = document.getElementById('v864Pop');
    if (pop && pop.classList.contains('on')) closeFocusAndReturn();
  });

  /* ---------------------------------------------------------------- ② 벽 태그 */
  function tagWall() {
    var wall = document.querySelector('#rapRoot .rg-wall');
    if (!wall) return;
    if (wall.querySelector('.rg-word')) return;
    var a = document.createElement('span');
    a.className = 'rg-word';
    a.textContent = 'RAP';
    a.setAttribute('aria-hidden', 'true');
    var b = document.createElement('span');
    b.className = 'rg-word b';
    b.textContent = '808';
    b.setAttribute('aria-hidden', 'true');
    wall.appendChild(a);
    wall.appendChild(b);
  }

  /* ---------------------------------------------------------------- ③ 잠시 쉬기 */
  function wireRest() {
    var m = document.getElementById('rflRest');
    if (!m || m.__w880) return;
    m.__w880 = 1;
    m.addEventListener('click', function (e) {
      if (e.target === m) m.hidden = true;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && vis(m)) m.hidden = true;
    });
  }

  function boot() {
    tagWall();
    wireRest();
    var root = document.getElementById('rapRoot');
    if (root && window.MutationObserver) {
      new MutationObserver(function () { setTimeout(tagWall, 60); })
        .observe(root, { childList: true, subtree: true });
    }
    setInterval(function () {
      var r = document.getElementById('rapRoot');
      if (r && !r.hidden) tagWall();
    }, 2600);
  }
  window.YH880 = { tagWall: tagWall };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
