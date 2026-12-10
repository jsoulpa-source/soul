/* ==========================================================================
   연호 스튜디오 v8.58 — 정현호 님 2026-12-09 QA 후속 개편 (런타임 패치)
     · 데일리 레슨 쪽 수정은 index.html 안(같은 스코프)에서 한다.
     · 여기서는 화면 밖 모듈을 다룬다 —
        ① 플레이어: ◀◀ · ▶ · ▶▶ · [1 반복] 정리 + 「내 목소리 녹음」 탭 삭제
        ② 차트인 분석: 옆으로 밀어 지난 분석 · 7일 막대를 눌러 그날로
        ③ 읽을거리 골드 카드 글자 대비(보조)
   ========================================================================== */
(function () {
  'use strict';
  if (window.__YH858) return;
  window.__YH858 = 1;
  var V = '858a';

  /* ------------------------------------------------------------------ 도구 */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function on(el, ev, fn, cap) { if (el) el.addEventListener(ev, fn, !!cap); }
  function toast(msg) {
    try { if (window.YHNav && window.YHNav.toast) { window.YHNav.toast(msg, 2200); return; } } catch (e) { /* noop */ }
  }

  /* 차임 두 곡 미리 받기 (데일리 완료 차임이 늦지 않게) */
  try {
    ['vibraphone', 'acoustic'].forEach(function (k) {
      var a = new Audio('audio/chime-major-' + k + '.mp3');
      a.preload = 'auto';
    });
  } catch (e) { /* noop */ }

  /* =====================================================================
     ① 플레이어 — 컨트롤 정리
     ===================================================================== */
  var LOOP_SVG =
    '<svg class="l1svg" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M4 9.2A5.2 5.2 0 0 1 9.2 4h5.6A5.2 5.2 0 0 1 20 9.2v.1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
      '<path d="M20 14.8A5.2 5.2 0 0 1 14.8 20H9.2A5.2 5.2 0 0 1 4 14.8v-.1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
      '<path d="M18.1 6.6h3.3V3.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M5.9 17.4H2.6v3.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<text x="12" y="12.9" text-anchor="middle" class="l1n">1</text>' +
    '</svg>';

  function paintLoop1() {
    var src = document.getElementById('oneLoopBtn');
    var b = document.getElementById('loop1Btn');
    if (!b || !src) return;
    var on1 = src.getAttribute('aria-pressed') === 'true';
    b.setAttribute('aria-pressed', on1 ? 'true' : 'false');
    b.classList.toggle('on', on1);
    /* v8.70 — 한글 '반복' 글자는 지운다. 상태는 아이콘 색(.on)과 aria 로만 알린다 */
    b.setAttribute('aria-label', on1 ? '한 곡 반복 켜짐 — 누르면 꺼져요' : '한 곡 반복 꺼짐 — 누르면 이 곡을 반복해요');
    b.title = on1 ? '한 곡 반복 켜짐' : '한 곡 반복';
  }

  function buildLoop1() {
    var tr = $('.transport');
    if (!tr || $('#loop1Btn')) return;
    var next = $('#nextLine');
    var b = document.createElement('button');
    b.className = 'tbtn loop1';
    b.id = 'loop1Btn';
    b.type = 'button';
    b.setAttribute('aria-label', '한 곡 반복');
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = LOOP_SVG;   /* v8.70 — 아이콘 안의 숫자 1 만 */
    if (next && next.nextSibling) tr.insertBefore(b, next.nextSibling);
    else tr.appendChild(b);
    on(b, 'click', function () {
      var src = document.getElementById('oneLoopBtn');
      if (src) src.click();
      setTimeout(paintLoop1, 30);
    });
    /* 위쪽 「🔂 한곡」 토글은 숨긴다 — 같은 버튼이 두 개면 헷갈린다 */
    var top = document.getElementById('oneLoopBtn');
    if (top) top.hidden = true;
    var ob = new MutationObserver(paintLoop1);
    if (top) ob.observe(top, { attributes: true, attributeFilter: ['aria-pressed'] });
    paintLoop1();
  }

  /* 「🎙️ 내 목소리 녹음」 탭 삭제 (?go=voices 로만 열리던 탭) */
  function dropRecTab() {
    var tab = $('#fvSwitch .fv-tab[data-view="rec"]');
    if (tab && tab.parentNode) tab.parentNode.removeChild(tab);
    var rec = document.getElementById('recRoot');
    if (rec) rec.setAttribute('data-v858-hidden', '1');
    /* 저장된 보기가 rec 이면 '내 음원'으로 되돌린다 */
    try {
      var k = 'yhPlayerView';
      if (localStorage.getItem(k) === 'rec') localStorage.setItem(k, 'mine');
    } catch (e) { /* noop */ }
    $$('#fvSwitch .fv-tab').forEach(function (b) {
      if (b.getAttribute('data-view') === 'rec') b.remove();
    });
  }

  /* =====================================================================
     ② 차트인 분석 — 7일 막대(누르면 그날로) + 옆으로 밀어 지난 분석
     ===================================================================== */
  var CH = { list: [], idx: 0, data: null };

  function kDate(s) { return String(s || ''); }
  function fmtDay(c) {
    var m = String(c.date || '').match(/^\d{4}-(\d{2})-(\d{2})$/);
    return (m ? (+m[1]) + '/' + (+m[2]) + ' ' : '') + (c.day || '');
  }

  function renderChart(day) {
    var body = document.querySelector('#wpcBody');
    if (!body || !CH.list.length) return;
    var c = day || CH.list[CH.idx];
    if (!c) return;
    var i = CH.list.indexOf(c);
    if (i >= 0) CH.idx = i;
    var bars = CH.list.map(function (x, k) {
      var r = +x.rank || 1;
      var h = Math.max(18, 100 - (r - 1) * 22);
      return '<button class="c858-col' + (k === CH.idx ? ' on' : '') + '" type="button" data-c858="' + k + '" aria-label="' + fmtDay(x) + ' ' + (x.title || '') + '">' +
        '<i style="height:' + h + '%"></i><b>' + r + '</b><span>' + (x.day || '') + '</span>' +
        '<em>' + String(x.title || '').slice(0, 12) + '</em></button>';
    }).join('');
    var blocks = [
      ['가수', c.who], ['보컬 · 음악 분석', c.analysis], ['데뷔 준비생 연습 포인트', c.practice]
    ].filter(function (b) { return b[1]; }).map(function (b) {
      return '<div class="wpc-blk"><span class="lb">' + b[0] + '</span><p>' + b[1] + '</p></div>';
    }).join('');
    body.innerHTML =
      '<div class="c858-wrap" id="c858Wrap">' +
        '<div class="c858-hint">← 옆으로 밀면 지난 분석 · 막대를 누르면 그날로</div>' +
        '<div class="c858-bars">' + bars + '</div>' +
        '<div class="wpc-cd">' +
          '<div class="wpc-kick"><span class="dt">' + fmtDay(c) + '</span>' +
            (c.source ? '<span class="src">' + c.source + '</span>' : '') +
            (c.rank ? '<span class="rk">' + c.rank + '위</span>' : '') + '</div>' +
          '<h3 class="wpc-ti">' + (c.title || '') + '</h3>' +
          '<p class="wpc-ar">' + (c.artist || '') + '</p>' +
          (c.why ? '<p class="wpc-why">' + c.why + '</p>' : '') +
          blocks +
        '</div>' +
      '</div>';
    var ft = document.querySelector('#wpcFt'), yt = document.querySelector('#wpcYt');
    if (ft && yt) {
      var u = String(c.youtube || '').trim();
      if (/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test(u)) { yt.setAttribute('href', u); ft.hidden = false; }
      else { yt.removeAttribute('href'); ft.hidden = true; }
    }
    /* 막대 클릭 */
    Array.prototype.forEach.call(body.querySelectorAll('[data-c858]'), function (b) {
      b.addEventListener('click', function () {
        renderChart(CH.list[+b.getAttribute('data-c858')]);
      });
    });
    /* 스와이프 */
    var wrap = body.querySelector('#c858Wrap');
    if (wrap) {
      var x0 = 0, y0 = 0, lock = '', t0 = 0;
      wrap.addEventListener('touchstart', function (e) {
        if (e.touches.length !== 1) return;
        x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; lock = ''; t0 = Date.now();
      }, { passive: true });
      wrap.addEventListener('touchmove', function (e) {
        if (e.touches.length !== 1) return;
        var dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
        if (!lock && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }, { passive: true });
      wrap.addEventListener('touchend', function (e) {
        if (lock !== 'x') return;
        var t = e.changedTouches && e.changedTouches[0]; if (!t) return;
        var dx = t.clientX - x0;
        if (Math.abs(dx) < 46 || Date.now() - t0 > 1200) return;
        var k = CH.idx + (dx < 0 ? 1 : -1);
        if (k < 0 || k >= CH.list.length) { toast(dx < 0 ? '오늘이 마지막 분석이에요' : '이번 주 처음 분석이에요'); return; }
        renderChart(CH.list[k]);
      }, { passive: true });
    }
  }

  function chartRun() {
    if (CH.list.length) { renderChart(); return; }
    fetch('data/worldpop-column.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
      CH.data = j;
      CH.list = (j.columns || []).slice().sort(function (a, b) { return kDate(a.date).localeCompare(kDate(b.date)); });
      renderChart();
    }).catch(function () { /* 오프라인 */ });
  }
  function hookChart() {
    var box = document.getElementById('wpcModal');
    if (!box) return false;          /* 팝업은 처음 열 때 만들어져요 — 생길 때까지 기다린다 */
    if (box.hidden) return true;
    if (box.getAttribute('data-v858') !== '1') {
      box.setAttribute('data-v858', '1');
      new MutationObserver(function () { if (!box.hidden) chartRun(); })
        .observe(box, { attributes: true, attributeFilter: ['hidden'] });
    }
    chartRun();
    return true;
  }

  /* 차트인 팝업을 열 때 — v844 모듈이 그린 뒤 우리가 7일 막대로 다시 그린다 */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#wpcBar') || t.closest('#yh35ReadCol')) {
      setTimeout(function () { var box = document.getElementById('wpcModal'); if (box && !box.hidden) { hookChart(); if (CH.list.length) renderChart(); } }, 260);
    }
  }, true);

  /* =====================================================================
     부팅
     ===================================================================== */
  function boot() {
    dropRecTab();
    buildLoop1();
    if (!hookChart()) {
      var tries = 0;
      var iv = setInterval(function () {
        if (hookChart() || ++tries > 200) clearInterval(iv);
      }, 700);
    }
    /* 플레이어를 다시 그려도(탭 전환) 반복 버튼이 살아 있게 */
    new MutationObserver(function () {
      if (!document.getElementById('loop1Btn')) buildLoop1();
      if (document.querySelector('#fvSwitch .fv-tab[data-view="rec"]')) dropRecTab();
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.YH858 = {
    v: V,
    chart: { state: function () { return { n: CH.list.length, idx: CH.idx }; }, open: function (d) { renderChart(d); } }
  };
})();
