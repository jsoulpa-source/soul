/* =========================================================================
   v8.18 · 비밀 발성 연구실 화면 다듬기 (런타임 패치 · 암호문은 그대로)
     ① 「표준 목소리」 아래에 「성악, 팝, 휘슬」
     ② 「표준 듣기 / 이 음 듣기」 버튼을 골드로
     ③ 4동굴 바 — 입체(3D)로 보이던 자식 요소의 기울임·그림자를 걷어낸다
   ========================================================================= */
(function () {
  if (window.__LAB818) return;
  window.__LAB818 = 1;

  var SUB = '성악, 팝, 휘슬';

  /* ---------------- ① 표준 목소리 아래 서브 문구 ---------------- */
  function subLine() {
    var hd = document.querySelector('#mapMixer .vx-hd');
    if (!hd) return;
    if (hd.querySelector('.v818-vxsub')) return;
    var s = document.createElement('span');
    s.className = 'v818-vxsub';
    s.textContent = SUB;
    hd.appendChild(s);
    /* 예전에 있던 '이름을 누르면…' 안내는 지운다 */
    var em = hd.querySelector('em');
    if (em && !em.classList.contains('v818-vxsub')) em.textContent = SUB;
  }

  /* ---------------- ② 듣기 버튼 → 골드 ---------------- */
  function goldButtons() {
    var scope = document.querySelectorAll('#mapSine button, #vsCard button, .vs-hear button, .mapsine button, #mapMixer button');
    for (var i = 0; i < scope.length; i++) {
      var b = scope[i];
      var t = (b.textContent || '').replace(/\s+/g, '');
      if (!/듣기|재생/.test(t)) continue;
      if (/녹음|즐겨찾기|저장|단독|정지|멈춤|릴레이|믹스/.test(t)) continue;
      b.classList.add('v818-gold');
    }
  }

  /* ---------------- ③ 4동굴 바 — 한 줄로 되돌리기 ---------------- */
  /* 입체로 보이던 요소(기울임·원근·겹친 그림자)를 화면에서만 걷어낸다 */
  function flattenBars() {
    var rows = document.querySelectorAll('.mv-rows .mv-row, .mapread .mr-row');
    for (var i = 0; i < rows.length; i++) {
      var el = rows[i];
      el.style.transform = 'none';
      el.style.perspective = 'none';
      var kids = el.querySelectorAll('*');
      for (var k = 0; k < kids.length; k++) {
        var c = kids[k];
        if (c.tagName === 'INPUT') continue;
        var cs = window.getComputedStyle(c);
        if (cs.transform && cs.transform !== 'none') c.style.transform = 'none';
      }
      el.style.marginTop = '9px';
      el.style.overflow = 'visible';
    }
  }

  function run() {
    try { subLine(); } catch (e) { /* noop */ }
    try { goldButtons(); } catch (e) { /* noop */ }
    try { flattenBars(); } catch (e) { /* noop */ }
  }

  function boot() {
    run();
    try {
      var mo = new MutationObserver(function () {
        clearTimeout(window.__v818lab);
        window.__v818lab = setTimeout(run, 120);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) { /* noop */ }
    var n = 0, iv = setInterval(function () { run(); if (++n > 15) clearInterval(iv); }, 700);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
