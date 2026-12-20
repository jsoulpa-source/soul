/* ==========================================================================
   연호 스튜디오 v8.89 (2026-12-12)
   ② 힙합 그래피티 배경 3곳을 서로 확실히 다르게 칠한다.
      · 랩 박자 훈련소(#rapRoot)   — 밤거리 · 청록/보라 (찬 색)
      · 힙합 세계관(#rapWorld)     — 벽돌 골목 · 주황/테라코타 (따뜻한 색)
      · 레전드 아티스트(#rapLegend) — 황금빛 지하 · 금/자주 (명예의 전당)
      v8.88 은 세 곳 모두 같은 진한 남색 그라데이션을 덮어 그림이 서로 비슷해 보였다.
      여기서는 색온도·덮는 정도·그림 위치를 모두 다르게 잡는다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH889BG) return;
  window.YH889BG = 1;

  var MAP = {
    rapRoot:   { f: 'rap-wall.webp',    g: 'rgba(10,26,38,.30)', b: 'rgba(6,14,24,.66)', pos: '50% 22%' },
    rapWorld:  { f: 'world-wall.webp',  g: 'rgba(48,16,6,.34)',  b: 'rgba(26,10,4,.62)', pos: '50% 68%' },
    rapLegend: { f: 'legend-wall.webp', g: 'rgba(26,16,44,.32)', b: 'rgba(32,24,6,.66)', pos: '64% 46%' }
  };

  function paint(id) {
    /* v9.28 — 박자 화면 그래피티 벽 정리: v928 다이어트 모드에서는 벽을 칠하지 않는다 */
    if (window.__V928_DIET) return;
    var el = document.getElementById(id);
    if (!el) return;
    var m = MAP[id];
    if (!m) return;
    el.style.setProperty('background-image',
      'linear-gradient(178deg, ' + m.g + ' 0%, ' + m.b + ' 100%), url(\'img/graffiti/' + m.f + '\')',
      'important');
    el.style.setProperty('background-position', m.pos, 'important');
    el.style.setProperty('background-size', 'cover', 'important');
    el.style.setProperty('background-repeat', 'no-repeat', 'important');
    el.style.setProperty('background-color', '#0b0813', 'important');
  }
  function paintAll() {
    paint('rapRoot'); paint('rapWorld'); paint('rapLegend');
  }

  /* v8.88 이 hidden 변화마다 다시 칠하므로, 같은 순간에 우리가 나중에 덮어쓴다. */
  function watch() {
    paintAll();
    ['rapRoot', 'rapWorld', 'rapLegend'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || el.__yh889bg) return;
      el.__yh889bg = 1;
      try {
        new MutationObserver(function () { paint(id); })
          .observe(el, { attributes: true, attributeFilter: ['hidden'] });
      } catch (e) { /* noop */ }
    });
  }

  function boot() {
    watch();
    setTimeout(watch, 120);
    setTimeout(paintAll, 600);
    setTimeout(paintAll, 1400);
    document.addEventListener('click', function () { setTimeout(paintAll, 60); }, true);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
