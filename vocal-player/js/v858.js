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
  /* v8.83 — 한 곡 반복 아이콘: 아이콘 안 숫자 1 을 정확한 가운데로
     (v8.70까지는 반지 모양 양끝 화살표가 비대칭이라 1 이 왼쪽으로 치우쳐 보였고,
      화살표는 아래쪽에만 붙어 "거꾸로"처럼 읽혔다. 이제 위·아래 두 화살표가
      좌우 대칭인 repeat_one 글자를 한 path 로 쓰고, 1 은 글자 상자 가운데에 둔다.)
     음각·양각은 css/v883.css 의 .loop1 .l1p 가 테마 변수로 그린다. */
  var LOOP_SVG =
    '<svg class="l1svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      /* 위·아래 두 화살표가 좌우 대칭인 repeat-one — 1 은 두 화살표 사이 정가운데.
         (v8.70까지는 아래쪽 화살표 하나가 왼쪽으로 삐져나와 1 이 치우쳐 보였다) */
      '<path class="l1p" d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z"/>' +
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

  /* v8.83 — 차트인 분석: 요일 칩(화수목금토일월) · 오늘 자동 선택 · 지난 분석은 아래 〈이전/다음〉
     · 요일 칩 위의 순위 숫자는 지운다 (정현호 님 요청)
     · 이미 읽은 날은 금빛 배경 + 진한 금 테두리
     · 오늘이 처음 열리므로 화요일에 머물러 있던 문제를 없앤다 */
  var DAYORDER = ['화', '수', '목', '금', '토', '일', '월'];
  var READKEY = 'yhChartRead883';
  function readSet() {
    try { var a = JSON.parse(localStorage.getItem(READKEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function markRead(c) {
    var d = String((c && c.date) || '');
    if (!d) return;
    var a = readSet();
    if (a.indexOf(d) >= 0) return;
    a.push(d);
    try { localStorage.setItem(READKEY, JSON.stringify(a.slice(-40))); } catch (e) { /* noop */ }
  }
  function isoToday() {
    var t = new Date();
    return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
  }
  function todayDow() { return DAYORDER[(new Date().getDay() + 5) % 7]; }   /* 일=0 → 월 … 화=화 */
  function ordered() {
    var arr = CH.list.slice();
    /* v9.28 — 요일 중복(화, 화, 수, 수 …) 수정: 날짜별 1개 · 같은 요일은 가장 최근 날짜 하나만 남긴다 */
    var best = {};
    arr.forEach(function (x) {
      var w = String(x.day || '').trim();
      var d = String(x.date || '');
      var key = w || d;
      if (!key) return;
      var cur = best[key];
      if (!cur || d > String(cur.date || '')) best[key] = x;
    });
    arr = Object.keys(best).map(function (k) { return best[k]; });
    arr.sort(function (a, b) {
      var da = DAYORDER.indexOf(a.day), db = DAYORDER.indexOf(b.day);
      if (da < 0) da = 9; if (db < 0) db = 9;
      return (da - db) || String(a.date).localeCompare(String(b.date));
    });
    return arr;
  }
  function idxOfToday() {
    var arr = ordered();
    var iso = isoToday(), dow = todayDow();
    for (var i = 0; i < arr.length; i++) if (String(arr[i].date) === iso) return i;
    for (var j = 0; j < arr.length; j++) if (arr[j].day === dow) return j;
    /* 오늘 칸이 자료에 없으면 — 가장 최근 지난 날 */
    var best = 0, bestD = '';
    for (var k = 0; k < arr.length; k++) {
      var d = String(arr[k].date);
      if (d <= iso && d > bestD) { bestD = d; best = k; }
    }
    return best;
  }

  function renderChart(day) {
    var body = document.querySelector('#wpcBody');
    if (!body || !CH.list.length) return;
    CH.ord = ordered();
    var c = day || CH.ord[CH.idx];
    if (!c) return;
    var i = CH.ord.indexOf(c);
    if (i >= 0) CH.idx = i;
    var reads = readSet();
    var dowT = todayDow(), isoT = isoToday();
    var chips = CH.ord.map(function (x, k) {
      var read = reads.indexOf(String(x.date)) >= 0;
      var cls = 'c883-day' + (k === CH.idx ? ' on' : '') + (read ? ' read' : '') +
        (String(x.date) === isoT ? ' today' : '');
      return '<button class="' + cls + '" type="button" data-c883="' + k + '"' +
        ' aria-label="' + fmtDay(x) + ' 분석' + (read ? ' — 읽음' : '') + (String(x.date) === isoT ? ' — 오늘' : '') + '">' +
        '<b>' + (x.day || '') + '</b></button>';
    }).join('');
    var prev = CH.ord[CH.idx - 1], next = CH.ord[CH.idx + 1];
    var blocks = [
      ['가수', c.who], ['보컬 · 음악 분석', c.analysis], ['데뷔 준비생 연습 포인트', c.practice]
    ].filter(function (b) { return b[1] && b[0] !== '데뷔 준비생 연습 포인트'; /* v9.28 — 연습 포인트 미노출 */ }).map(function (b) {
      return '<div class="wpc-blk"><span class="lb">' + b[0] + '</span><p>' + b[1] + '</p></div>';
    }).join('');
    markRead(c);
    body.innerHTML =
      '<div class="c883-wrap" id="c883Wrap">' +
        '<div class="c883-days">' + chips + '</div>' +
        '<div class="wpc-cd">' +
          '<div class="wpc-kick"><span class="dt">' + fmtDay(c) + '</span>' +
            (c.source ? '<span class="src">' + c.source + '</span>' : '') +
            (c.rank ? '<span class="rk">' + c.rank + '위</span>' : '') +
            '<span class="c883-today">' + (String(c.date) === isoT ? '오늘' : (c.day || '')) + '</span></div>' +
          '<h3 class="wpc-ti">' + (c.title || '') + '</h3>' +
          '<p class="wpc-ar">' + (c.artist || '') + '</p>' +
          (c.why ? '<p class="wpc-why">' + c.why + '</p>' : '') +
          blocks +
        '</div>' +
        '<div class="c883-nav">' +
          '<button type="button" data-c883nav="-1"' + (prev ? '' : ' disabled') + '>' +
            '<b>← 지난 분석</b><span>' + (prev ? fmtDay(prev) + ' · ' + String(prev.title || '').slice(0, 14) : '이번 주 처음이에요') + '</span></button>' +
          '<button type="button" data-c883nav="1"' + (next ? '' : ' disabled') + '>' +
            '<b>다음 분석 →</b><span>' + (next ? fmtDay(next) + ' · ' + String(next.title || '').slice(0, 14) : '오늘이 마지막이에요') + '</span></button>' +
        '</div>' +
      '</div>';
    var ft = document.querySelector('#wpcFt'), yt = document.querySelector('#wpcYt');
    if (ft && yt) {
      var u = String(c.youtube || '').trim();
      if (/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test(u)) { yt.setAttribute('href', u); ft.hidden = false; }
      else { yt.removeAttribute('href'); ft.hidden = true; }
    }
    /* 요일 칩 · 아래 〈지난/다음〉 */
    Array.prototype.forEach.call(body.querySelectorAll('[data-c883]'), function (b) {
      b.addEventListener('click', function () { renderChart(CH.ord[+b.getAttribute('data-c883')]); });
    });
    Array.prototype.forEach.call(body.querySelectorAll('[data-c883nav]'), function (b) {
      b.addEventListener('click', function () {
        var k = CH.idx + (+b.getAttribute('data-c883nav'));
        if (k < 0 || k >= CH.ord.length) return;
        renderChart(CH.ord[k]);
      });
    });
    /* 스와이프 — 왼쪽으로 밀면 다음(최근), 오른쪽으로 밀면 지난 */
    var wrap = body.querySelector('#c883Wrap');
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
        if (k < 0 || k >= CH.ord.length) { toast(dx < 0 ? '오늘이 마지막 분석이에요' : '이번 주 처음 분석이에요'); return; }
        renderChart(CH.ord[k]);
      }, { passive: true });
    }
  }

  function chartRun() {
    if (CH.list.length) { renderChart(); return; }
    fetch('data/worldpop-column.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
      CH.data = j;
      CH.list = (j.columns || []).slice().sort(function (a, b) { return kDate(a.date).localeCompare(kDate(b.date)); });
      /* v8.83 — 열면 언제나 '오늘' 분석부터 */
      CH.idx = idxOfToday();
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
    chart: {
      state: function () { return { n: CH.list.length, idx: CH.idx, today: idxOfToday(), day: (CH.ord || [])[CH.idx] && (CH.ord || [])[CH.idx].day }; },
      open: function (d) { renderChart(d); },
      todayIdx: idxOfToday
    }
  };
})();
