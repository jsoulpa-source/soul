/* =====================================================================
   v8.65 · 🔊 스페셜 그룹 무대 영상 — 소리 켜기/끄기
     · 영상에는 원본 비트가 들어 있다. 브라우저는 소리 있는 자동재생을 막으므로
       처음에는 무음으로 틀고, 무대 위 [🔇 소리] 버튼(사용자 제스처)으로 켠다.
     · 한 번 켜 두면 이 기기에서 기억하고, 다음에는 소리 있는 재생을 먼저 시도한다.
   ===================================================================== */
(function () {
  'use strict';
  var KEY = 'yhSpSoundV865';

  function pref() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function save(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { /* noop */ } }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function paint(st) {
    var b = st.querySelector('.pf-sp-snd');
    if (!b) return;
    var v = st.querySelector('.pf-spvid');
    var on = !!(v && !v.muted);
    if (b.getAttribute('aria-pressed') !== (on ? 'true' : 'false')) b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', on ? '무대 영상 소리 끄기' : '무대 영상 소리 켜기');
    if (b.classList.contains('on') !== on) b.classList.toggle('on', on);
    var ico = b.querySelector('span'), tx = b.querySelector('b');
    if (ico && ico.textContent !== (on ? '🔊' : '🔇')) ico.textContent = on ? '🔊' : '🔇';
    if (tx && tx.textContent !== (on ? '소리 켜짐' : '소리')) tx.textContent = on ? '소리 켜짐' : '소리';
  }

  function apply(st) {
    var v = st.querySelector('.pf-spvid');
    if (!v) return;
    var want = pref();
    if (v.muted === want) v.muted = !want;   /* want=true → muted=false */
    if (want) {
      try {
        var p = v.play();
        if (p && p.catch) p.catch(function () { v.muted = true; paint(st); });
      } catch (e) { v.muted = true; }
    }
    paint(st);
  }

  function sweep() { all('.pf-stage.pf-sp').forEach(apply); }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.pf-sp-snd') : null;
    if (!b) return;
    var st = b.closest('.pf-sp');
    var v = st && st.querySelector('.pf-spvid');
    if (!v) return;
    e.preventDefault();
    var next = v.muted;                     /* 지금 무음이면 → 켠다 */
    save(next);
    v.muted = !next;
    if (next) {
      try {
        var p = v.play();
        if (p && p.catch) p.catch(function () { v.muted = true; paint(st); });
      } catch (err) { v.muted = true; }
    }
    paint(st);
  }, true);

  /* 무대가 새로 그려지면(프로필 열기·무대 바꾸기·풀 밴드 무대) 자동으로 맞춘다 */
  setInterval(function () { if (document.querySelector('.pf-stage.pf-sp')) sweep(); }, 900);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) sweep(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(sweep, 400); });
  else setTimeout(sweep, 400);

  window.YH865SP = { pref: pref, set: save, sweep: sweep };
})();
