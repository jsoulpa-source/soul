/* ==========================================================================
   연호 스튜디오 v9.31 (2026-12-22)
     · 데일리 레슨 — 📖 오늘 버튼을 🏠 홈과 같은 상단 줄로 올린다 (css/v931.css 와 짝)
     · ▶ 플레이어 「곡 고르기」 하단 — 🎹 피치 노트 & 건반 버튼 (예전 #pitchRoot 화면을 연다)
     · 내 곡 배경음이 켜져 있던 기기는 정지 (기능 제거)
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH931) return;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ======================================================================
     ① 데일리 레슨 — 📖 오늘 ▾ 을 🏠 홈 옆(같은 상단 행)으로
     ====================================================================== */
  function moveToday() {
    var root = document.getElementById('dailyRoot');
    var top = root && root.querySelector('.rt-top');
    var btn = document.getElementById('dlV9StartOpen');
    var home = document.getElementById('dlHomeBtn');
    if (!root || !top || !btn || !home) return;
    if (btn.parentNode !== top) top.insertBefore(btn, home.nextSibling);
    if (!root.classList.contains('v931-today-top')) root.classList.add('v931-today-top');
  }

  /* ======================================================================
     ② ▶ 플레이어 「곡 고르기」 하단 — 🎹 피치 노트 & 건반
     ====================================================================== */
  var pitchFromPlayer = false;
  function ensurePitchBtn() {
    var wrap = $('#page1 .p1wrap');
    if (!wrap || document.getElementById('v931PitchBtn')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'v931PitchBtn';
    b.className = 'v931-pitch';
    b.setAttribute('aria-label', '피치 노트 & 건반 열기');
    b.innerHTML = '<span class="em" aria-hidden="true">🎹</span>' +
      '<span class="tx"><b>피치 노트 &amp; 건반</b><span>내 음이름·센트 · 흐르는 타임라인 · 건반</span></span>' +
      '<span class="go">열기 →</span>';
    b.addEventListener('click', function (e) {
      e.preventDefault();
      pitchFromPlayer = true;
      try {
        if (window.YHPitch && window.YHPitch.open) window.YHPitch.open();
        else { var p = document.getElementById('modePitch'); if (p) p.click(); }
      } catch (err) { /* noop */ }
    });
    /* #p1Guide 뒤(곡 고르기 맨 아래 빈 자리)에 둔다 */
    wrap.appendChild(b);
  }

  /* 피치 노트에서 「← 자유 연습실」로 나오면, 플레이어에서 들어왔을 때는 플레이어로 돌아간다 */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest('#ptBack')) return;
    if (!pitchFromPlayer) return;
    pitchFromPlayer = false;
    setTimeout(function () {
      var mv = document.getElementById('modeVocal');
      if (mv) { try { mv.click(); } catch (err) { /* noop */ } }
    }, 40);
  }, false);

  /* ======================================================================
     ③ 내 곡 배경음 — 켜져 있으면 정지
     ====================================================================== */
  function stopBgm() {
    try {
      if (window.YH862HOME && window.YH862HOME.on && window.YH862HOME.on() && window.YH862HOME.stop) window.YH862HOME.stop();
    } catch (e) { /* noop */ }
  }

  function tick() {
    moveToday();
    ensurePitchBtn();
  }
  function boot() {
    tick();
    stopBgm();
    /* 데일리 화면이 다시 그려지거나 플레이어 화면이 뒤늦게 만들어져도 따라간다 */
    try {
      new MutationObserver(function () { tick(); }).observe(document.body, { childList: true, subtree: true });
    } catch (e) { /* noop */ }
    setInterval(tick, 1200);
    setTimeout(tick, 300);
    setTimeout(tick, 900);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.YH931 = {
    v: '931a',
    moveToday: moveToday,
    openPitch: function () { var b = document.getElementById('v931PitchBtn'); if (b) b.click(); }
  };
})();
