/* ==========================================================================
   v8.54 · 🎨 질감(가죽 · 신문지) · 아이콘 통일 · 읽을거리 · 플레이어 · 프로필 점수 로그
   --------------------------------------------------------------------------
   · v854.css 와 한 쌍. 기존 화면을 지우지 않고 필요한 곳만 덧입힌다.
   · 화면 이동/팝업은 기존 YHNav · YHModal · YHAward 를 그대로 쓴다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH854) return;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* noop */ } }
  function on(el, ev, fn, opt) { if (el) el.addEventListener(ev, fn, opt || false); }

  /* ======================================================================
     0) 아이폰 감성 단색 선 아이콘 (양각/음각) — 앱 전체에서 같은 세트
     ====================================================================== */
  var ICON = {
    musicNote: '<path d="M9.2 17.4V6.6l8-1.8v10.2"/><circle cx="6.9" cy="17.6" r="2.4"/><circle cx="14.9" cy="15.2" r="2.4"/>',
    repeat: '<path d="M6.4 8.2h9.8a3.2 3.2 0 0 1 3.2 3.2v1.4"/><path d="M17.6 15.8H7.8a3.2 3.2 0 0 1-3.2-3.2v-1.4"/>' +
      '<path d="M15.4 5.6 17.9 8.2 15.4 10.8"/><path d="M8.6 18.4 6.1 15.8 8.6 13.2"/>',
    expand: '<path d="M9 4.6H4.6V9"/><path d="M15 4.6h4.4V9"/><path d="M9 19.4H4.6V15"/><path d="M15 19.4h4.4V15"/>',
    drum: '<ellipse cx="12" cy="8.4" rx="7.4" ry="3"/><path d="M4.6 8.4v6.4c0 1.7 3.3 3 7.4 3s7.4-1.3 7.4-3V8.4"/>' +
      '<path d="M7.4 17.6 5.2 20.4M16.6 17.6l2.2 2.8"/><path d="M8.2 3.6 10 6.6M15.8 3.6 14 6.6"/>',
    note: '<path d="M7.4 4.6h9.2v3.2H7.4z"/><path d="M6.2 4.6h11.6v14.8H6.2z" opacity=".0"/>' +
      '<path d="M5.6 9.2h12.8M5.6 13h12.8M5.6 16.8h8.4"/>',
    user: '<circle cx="12" cy="8.4" r="3.6"/><path d="M4.8 20c.6-3.6 3.6-5.6 7.2-5.6s6.6 2 7.2 5.6"/>',
    palette: '<path d="M12 3.6c4.6 0 8.4 3.4 8.4 7.6 0 2.6-1.8 3.6-3.6 3.6h-1.4c-1 0-1.8.8-1.8 1.8 0 .5.2.9.5 1.3.3.4.5.8.5 1.3 0 .8-.7 1.4-1.6 1.4C8 20.6 3.6 16.8 3.6 12S7.4 3.6 12 3.6z"/>' +
      '<circle cx="8.4" cy="10" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="7.8" r=".9" fill="currentColor" stroke="none"/><circle cx="15.6" cy="10" r=".9" fill="currentColor" stroke="none"/>',
    check: '<path d="M5 12.8 9.4 17 19 6.8"/>',
    flame: '<path d="M12 3.4c3.4 4 5.6 6.6 5.6 9.6a5.6 5.6 0 1 1-11.2 0c0-1.6.7-3 2-4.6.4 1.4 1 2.2 2 2.6.4-2.6.8-4.8 1.6-7.6z"/>',
    book: '<path d="M4.6 6.2c2.6-1.2 5-1.2 7.4.2 2.4-1.4 4.8-1.4 7.4-.2v11.8c-2.6-1.2-5-1.2-7.4.2-2.4-1.4-4.8-1.4-7.4-.2z"/><path d="M12 6.4v11.8"/>',
    arrowRight: '<path d="M5.4 12h12.4"/><path d="M13.4 7.4 18 12l-4.6 4.6"/>',
    arrowLeft: '<path d="M18.6 12H6.2"/><path d="M10.6 7.4 6 12l4.6 4.6"/>',
    hand: '<path d="M9 11V5.8a1.6 1.6 0 0 1 3.2 0V11"/><path d="M12.2 11V4.9a1.6 1.6 0 0 1 3.2 0V11"/><path d="M15.4 11.2V7.1a1.5 1.5 0 0 1 3 0v6.2c0 3.7-2.4 6.3-6 6.3s-6-2.4-6-5.6v-3a1.5 1.5 0 0 1 3 0v1.6"/>',
    sparkle: '<path d="M12 4.2l1.6 4.6 4.6 1.6-4.6 1.6L12 16.6l-1.6-4.6L5.8 10.4l4.6-1.6z"/><path d="M18.4 15.4l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z"/>'
  };
  function ico(n, cls) {
    return '<svg class="yhi854' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      (ICON[n] || '') + '</svg>';
  }
  window.YHI854 = ico;

  /* ======================================================================
     1) 질감 모드 — 현재 / 가죽 / 신문지 종이
     ====================================================================== */
  var TEX_KEY = 'yh-tex';
  var TEXES = [
    { id: 'none', nm: '현재 모드', ds: '지금 컬러 그대로' },
    { id: 'leather', nm: '가죽 모드', ds: '고급 가죽 질감' },
    { id: 'paper', nm: '신문지 종이', ds: '미국 신문지 느낌' }
  ];
  function texNow() {
    var v = ls(TEX_KEY, 'none');
    return (v === 'leather' || v === 'paper') ? v : 'none';
  }
  function applyTex(v) {
    var r = document.documentElement;
    if (v === 'none') { r.removeAttribute('data-tex'); restoreTheme(); }
    else r.setAttribute('data-tex', v);
    if (v === 'paper') {
      /* 신문지 모드는 종이·먹빛이 기본 — 라이트 스킨 위에 종이 결을 얹는다 */
      if (!window.__yh854PrevTheme) window.__yh854PrevTheme = r.getAttribute('data-theme') || 'vip';
      r.setAttribute('data-theme', 'light');
      r.setAttribute('data-cm', 'ivory');
    } else if (v === 'leather') {
      restoreTheme();
    }
    $$('#cmMask .cm-tex').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-tex') === v ? 'true' : 'false');
    });
    var sub = $('#cm854TexSub');
    if (sub) {
      var m = TEXES.filter(function (x) { return x.id === v; })[0] || TEXES[0];
      sub.textContent = m.id === 'leather'
        ? '표면이 가죽 결로 바뀌어요 — 색은 위에서 고른 컬러 모드 그대로'
        : (m.id === 'paper' ? '오프화이트 신문지 + 먹빛 글자 — 인쇄된 지면 같은 느낌' : '지금 쓰는 화면 그대로예요');
    }
  }
  function restoreTheme() {
    var r = document.documentElement;
    var prev = window.__yh854PrevTheme;
    if (!prev) return;
    r.setAttribute('data-theme', prev);
    window.__yh854PrevTheme = null;
    try { if (window.__YH_DIM && window.__YH_DIM.get) document.documentElement.setAttribute('data-theme', prev); } catch (e) { /* noop */ }
    /* 컬러 모드 스킨을 다시 계산 */
    try {
      var cm = (window.YHCM && window.YHCM.modes) ? null : null;
    } catch (e) { /* noop */ }
  }
  function setTex(v) {
    lsSet(TEX_KEY, v);
    applyTex(v);
    try { if (window.YH_SFX) window.YH_SFX.play('tap'); } catch (e) { /* noop */ }
  }
  function ensureTexRow() {
    var card = $('#cmMask .cm-card');
    if (!card || $('#cm854TexRow')) return;
    var grid = $('#cmGrid');
    var row = document.createElement('div');
    row.className = 'cm-texrow';
    row.id = 'cm854TexRow';
    row.innerHTML = TEXES.map(function (t) {
      return '<button class="cm-tex" type="button" data-tex="' + t.id + '" aria-pressed="false">' +
        '<span class="tx-chip" aria-hidden="true"></span><b>' + t.nm + '</b><i>' + t.ds + '</i></button>';
    }).join('');
    var sub = document.createElement('p');
    sub.className = 'cm-texsub';
    sub.id = 'cm854TexSub';
    var hd = $('.cm-hd + .cm-sub', card) || $('.cm-sub', card);
    if (hd && hd.parentNode) {
      hd.parentNode.insertBefore(row, hd.nextSibling);
      hd.parentNode.insertBefore(sub, row.nextSibling);
    } else if (grid && grid.parentNode) {
      grid.parentNode.insertBefore(row, grid);
      grid.parentNode.insertBefore(sub, grid);
    }
    on(row, 'click', function (e) {
      var b = e.target.closest ? e.target.closest('.cm-tex') : null;
      if (b) setTex(b.getAttribute('data-tex'));
    });
    applyTex(texNow());
  }
  /* 컬러 모드 시트가 열릴 때마다 질감 줄을 확인 */
  if (window.YHCM && window.YHCM.open) {
    var _cmOpen = window.YHCM.open;
    window.YHCM.open = function () { var r = _cmOpen.apply(this, arguments); setTimeout(ensureTexRow, 0); return r; };
  }
  function bootTex() { ensureTexRow(); applyTex(texNow()); }

  /* ======================================================================
     2) 5각 레이더 — 라벨 · 점 · 눈금 (가독성)
     ====================================================================== */
  var AX5 = ['pitch', 'chord', 'rhythm', 'voice', 'world'];
  var AXSHORT = { pitch: '음정', chord: '화음', rhythm: '리듬', voice: '발성', world: '세계관' };
  var AX1 = { pitch: '음', chord: '화', rhythm: '리', voice: '발', world: '세' };
  function pentaLabelSvg(vals, tiny) {
    var cx = 50, cy = 50, R = 31;
    var out = '';
    for (var i = 0; i < 5; i++) {
      var ang = -Math.PI / 2 + i * 2 * Math.PI / 5;
      /* 라벨은 오각형 **안쪽**에 (작은 SVG 밖으로 잘리지 않게) */
      var lx = cx + Math.cos(ang) * 23;
      var ly = cy + Math.sin(ang) * 23;
      var v = Math.max(0, Math.min(100, +vals[AX5[i]] || 0));
      var dx = cx + Math.cos(ang) * (R * v / 100);
      var dy = cy + Math.sin(ang) * (R * v / 100);
      out += '<circle class="pd854" cx="' + dx.toFixed(1) + '" cy="' + dy.toFixed(1) + '" r="1.8"/>';
      out += '<text class="pl854" x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '">' + (tiny ? AX1[AX5[i]] : AXSHORT[AX5[i]]) + '</text>';
    }
    return out;
  }
  window.YH854 = {
    ico: ico,
    pentaLabels: function (vals) { return pentaLabelSvg(vals || {}, true); },
    setTex: setTex,
    texNow: texNow
  };

  /* 데일리 오각형이 그려질 때마다 라벨을 다시 채운다 (기존 코드는 라벨을 비운다) */
  function paintPentaLabels() {
    var vals = window.__YH854_PENTA || {};
    /* 좁은 화면 오각형 */
    if ($('#v9nPentaFill')) {
      var labs = $('#v9nPentaLabs');
      if (labs && !labs.querySelector('.pl854')) labs.innerHTML = pentaLabelSvg(vals, true);
    }
    /* 넓은(폴드) 화면 오각형 */
    if ($('#v9PentaFill')) {
      var labs2 = $('#v9PentaLabs');
      if (labs2 && !labs2.querySelector('.pl854')) labs2.innerHTML = pentaLabelSvg(vals, true);
      var dots = $('#v9PentaDots');
      if (dots && !dots.querySelector('.pd854')) {
        dots.innerHTML = pentaLabelSvg(vals, true).replace(/<text[^>]*>[^<]*<\/text>/g, '');
      }
    }
  }
  /* 축 점수를 읽어 두고 오각형에 라벨을 붙인다 */
  function readAxisScores() {
    var o = {};
    try {
      var S = JSON.parse(localStorage.getItem('yhDailyV9') || '{}') || {};
      var k = new Date();
      var ymd = k.getFullYear() + '-' + ('0' + (k.getMonth() + 1)).slice(-2) + '-' + ('0' + k.getDate()).slice(-2);
      var L = (S.log || {})[ymd] || {};
      AX5.forEach(function (id) { o[id] = +L[id] || 0; });
    } catch (e) { /* noop */ }
    window.__YH854_PENTA = o;
    return o;
  }

  /* ======================================================================
     3) 상단 바 정리 — 프로필 버튼 삭제 · 한 곡 재생을 하단 컨트롤로 · 진동 삭제
     ====================================================================== */
  function tidyTopbar() {
    /* ③ 우측 상단 프로필 삭제 (홈 무대·랩 화면에 각자 버튼이 있다) */
    var pb = $('#profBtn');
    if (pb && pb.parentNode) pb.parentNode.removeChild(pb);

    /* ② 정박 진동 삭제 */
    var vb = $('#vibBtn');
    if (vb && vb.parentNode) vb.parentNode.removeChild(vb);

    /* ① 한 곡 재생 → 하단 재생/되감기/AB 줄 */
    var lb = $('#oneLoopBtn');
    var tr = $('.transport');
    if (lb && tr && !$('#oneLoopBtn', tr)) {
      lb.className = 'tbtn one-loop';
      lb.id = 'oneLoopBtn';
      lb.setAttribute('aria-label', '한 곡 반복 재생');
      lb.innerHTML = ico('repeat');
      var play = $('#playBtn', tr);
      var prev = $('#prevLine', tr);
      if (prev && prev.parentNode) prev.parentNode.insertBefore(lb, play || null);
      else tr.insertBefore(lb, tr.firstChild);
    }
    /* 상태 표시도 아이콘만 (기존 코드가 글자를 넣으므로 매번 되돌린다) */
    paintLoop();
  }
  function paintLoop() {
    var b = $('#oneLoopBtn');
    if (!b) return;
    var on = b.getAttribute('aria-pressed') === 'true';
    b.setAttribute('title', on ? '한 곡 반복 켜짐 — 누르면 끄기' : '한 곡 반복 재생');
    if (b.querySelector('.yhi854') == null || b.textContent.trim()) b.innerHTML = ico('repeat');
  }

  /* 집중 → 전체 화면 */
  function tidyFocus() {
    var f = $('#focusBtn');
    if (!f) return;
    if (f.getAttribute('data-v854') === '1') return;
    f.setAttribute('data-v854', '1');
    f.innerHTML = ico('expand') + '<span>전체 화면</span>';
    f.setAttribute('aria-label', '전체 화면 — 도구를 접고 가사를 크게');
    f.setAttribute('title', '필요 없는 도구를 접고 가사를 크게 봅니다 (전체 화면)');
  }

  /* ======================================================================
     4) 프로필 — 음악 마크를 아이콘으로, 숫자를 누르면 점수 로그
     ====================================================================== */
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  function dayKeyOf(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function scoreLogHtml() {
    var S = {};
    try { S = JSON.parse(localStorage.getItem('yhDailyV9') || '{}') || {}; } catch (e) { S = {}; }
    var log = S.log || {};
    var today = new Date();
    var rows = '';
    var weekSum = 0, weekCnt = 0;
    for (var i = 0; i < 7; i++) {
      var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      var k = dayKeyOf(d);
      var L = log[k] || {};
      var tot = 0, parts = [];
      AX5.forEach(function (id) {
        var v = +L[id] || 0;
        if (v > 0) { tot += v; parts.push(AX1[id] + ' ' + v); }
      });
      if (i > 0 && tot > 0) { weekSum += tot; weekCnt++; }
      var nm = i === 0 ? '오늘' : (i === 1 ? '어제' : (d.getMonth() + 1) + '/' + d.getDate() + ' ' + WD[d.getDay()] + '요일');
      rows += '<div class="lg-day' + (i === 0 ? ' today' : '') + '">' +
        '<b>' + nm + '</b>' +
        '<span class="ax">' + (tot ? parts.join(' · ') : '기록 없음') + '</span>' +
        '<em>' + (tot ? tot + '점' : '—') + '</em></div>';
    }
    return '<div class="yh854-log">' +
      '<div class="lg-hd">최근 7일 · 오늘 <b>' + (logTotalOf(log[dayKeyOf(today)])) + '점</b></div>' +
      rows +
      '<p class="lg-sum">점수는 그날 축별 <b>가장 잘한 점수</b>예요. 오늘·지난주를 견줘 보면 어느 축을 더 하면 좋을지 보여요.</p>' +
      '</div>';
  }
  function logTotalOf(L) {
    var t = 0; if (!L) return 0;
    AX5.forEach(function (id) { t += (+L[id] || 0); });
    return t;
  }
  function openScoreLog() {
    var body = scoreLogHtml();
    if (window.YHModal && window.YHModal.open) {
      window.YHModal.open({ title: '🎵 내 점수 기록 — 오늘 · 어제 · 일주일', body: body, ok: '확인' });
    } else {
      try { window.YHNav && window.YHNav.toast && window.YHNav.toast('점수 기록을 열 수 없어요'); } catch (e) { /* noop */ }
    }
  }
  function paintCoin() {
    var c = $('#pfCoin');
    if (!c) return;
    if (c.getAttribute('data-v854') !== '1') {
      c.setAttribute('data-v854', '1');
      var num = (c.textContent || '').replace(/[^0-9,]/g, '');
      c.innerHTML = ico('musicNote') + '<b>' + (num || '0') + '</b>';
      c.setAttribute('role', 'button');
      c.setAttribute('tabindex', '0');
      c.setAttribute('title', '점수 기록 보기 — 오늘·어제·일주일');
      on(c, 'click', function (e) { e.preventDefault(); e.stopPropagation(); openScoreLog(); });
      on(c, 'keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openScoreLog(); } });
    }
  }

  /* ======================================================================
     5) 캐릭터 선택창 — 「이름 바꾸기」가 눌리게 (모달 안 data-pf 처리)
     ====================================================================== */
  /* #profRoot 안에 잠깐 짝퉁 버튼을 넣어 눌러 준다 (숨김·즉시 제거) */
  function ghostPf(act) {
    var root = $('#profRoot');
    if (!root) return false;
    var g = document.createElement('button');
    g.type = 'button';
    g.setAttribute('data-pf', act);
    g.setAttribute('data-ghost854', '1');
    g.style.cssText = 'position:absolute;left:-9999px;top:0;width:1px;height:1px;opacity:0';
    root.appendChild(g);
    try { g.click(); } catch (e) { /* noop */ }
    setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); }, 60);
    return true;
  }

  function wireModalProfile() {
    var body = $('#yhModalBody');
    if (!body || body.getAttribute('data-v854') === '1') return;
    body.setAttribute('data-v854', '1');
    on(body, 'click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-pf]') : null;
      if (!el) return;
      var act = el.getAttribute('data-pf');
      if (act === 'rename' || act === 'renamego') {
        /* 프로필 화면(#profRoot)이 듣는 [data-pf] 를 대신 눌러 준다 —
           이름 저장·다시 그리기 로직을 그대로 재사용하므로 중복 구현이 없다 */
        e.preventDefault();
        e.stopPropagation();
        ghostPf(act);
      }
    }, true);
  }

  /* ======================================================================
     6) 읽을거리 — 넘김 안내 · 중요 단어 하이라이트 · 마지막 한 줄 요약
     ====================================================================== */
  function swipeHint(text) {
    return '<div class="yh854-swipe">' + ico('hand', 'sw-anim') +
      '<span>' + (text || '손가락으로 옆으로 밀면 다음 글로 넘어가요') + '</span>' +
      ico('arrowRight', 'sw-anim') + '</div>';
  }
  var HL_RE = /(「[^」]{1,40}」|『[^』]{1,40}』|《[^》]{1,40}》|"[^"]{4,40}"|(?:19|20)\d{2}년?|[0-9]+(?:\.[0-9]+)?%)/g;
  function highlightHtml(txt) {
    if (!txt) return '';
    var out = '', last = 0, m;
    HL_RE.lastIndex = 0;
    while ((m = HL_RE.exec(txt)) !== null) {
      out += esc(txt.slice(last, m.index));
      out += '<mark class="yh854-hl">' + esc(m[0]) + '</mark>';
      last = m.index + m[0].length;
    }
    out += esc(txt.slice(last));
    return out;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function oneLineSummary(root, fallback) {
    var sum = $('.sum', root);
    var t = sum ? sum.textContent.trim() : '';
    if (!t && fallback) t = String(fallback).trim();
    if (!t) {
      var ps = $$('p', root).filter(function (p) { return p.textContent.trim().length > 20; });
      if (ps.length) {
        var lastP = ps[ps.length - 1].textContent.trim();
        var dot = lastP.indexOf('. ');
        t = dot > 20 ? lastP.slice(0, dot + 1) : lastP.slice(0, 120);
      }
    }
    if (!t) return '';
    /* 두 문장까지만 */
    var m = t.match(/^([^.!?]{10,}[.!?])\s*([^.!?]{0,}[.!?])?/);
    if (m) t = (m[1] + (m[2] ? ' ' + m[2] : '')).trim();
    return '<div class="yh854-sum"><b>한 줄 요약</b>' + esc(t) + '</div>';
  }
  function decorateArticle(root, opt) {
    if (!root) return;
    opt = opt || {};
    /* 하이라이트는 본문 문단에만 (이미 표시한 곳은 건드리지 않는다) */
    $$('p', root).forEach(function (p) {
      if (p.getAttribute('data-hl854') === '1') return;
      if (p.closest('.yh854-sum')) return;
      if (p.textContent.trim().length < 12) return;
      p.setAttribute('data-hl854', '1');
      var terms = opt.terms || [];
      var html = esc(p.textContent);
      /* 1) 글에서 뽑은 중요 단어 */
      terms.forEach(function (t) {
        if (!t || t.length < 2) return;
        html = html.split(esc(t)).join('<mark class="yh854-hl">' + esc(t) + '</mark>');
      });
      /* 2) 따옴표·연도·% 같은 숫자 표현 */
      if (html.indexOf('<mark') < 0) html = highlightHtml(p.textContent);
      p.innerHTML = html;
    });
    /* 마지막 한 줄 요약 */
    if (!root.querySelector('.yh854-sum')) {
      var anchor = root.querySelector('.yh35-ep-ft') || root.querySelector('.yhnp-donebox') || root.querySelector('footer');
      var html2 = oneLineSummary(root, opt.summary);
      if (html2) {
        var box = document.createElement('div');
        box.innerHTML = html2;
        var node = box.firstChild;
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(node, anchor);
        else root.appendChild(node);
      }
    }
    /* 넘김 안내 */
    if (!root.querySelector('.yh854-swipe')) {
      var host = root.querySelector('.yh35-ep-kick') || root.querySelector('.yhnp-body') || root;
      var wrap = document.createElement('div');
      wrap.innerHTML = swipeHint(opt.swipe);
      var hint = wrap.firstChild;
      if (host && host.parentNode && host !== root) host.parentNode.insertBefore(hint, host.nextSibling);
      else root.insertBefore(hint, root.firstChild);
    }
  }
  function histTerms() {
    return $$('#yh35HistBody .terms b').map(function (b) { return b.textContent.trim(); });
  }
  function pathAscending(root) {
    var grps = $$('.yh35-grp', root);
    grps.forEach(function (g) {
      var btns = $$('button[data-epday]', g);
      if (btns.length < 2) return;
      var sorted = btns.slice().sort(function (a, b) {
        return (+a.getAttribute('data-epday')) - (+b.getAttribute('data-epday'));
      });
      if (sorted[0] !== btns[0]) sorted.forEach(function (b) { g.appendChild(b); });
    });
  }
  function watchRead() {
    var hist = $('#yh35HistBody');
    if (hist && hist.getAttribute('data-w854') !== '1') {
      hist.setAttribute('data-w854', '1');
      new MutationObserver(function () {
        /* 지난 글 목록이면 1일차부터 정순으로 */
        if ($$('.yh35-grp', hist).length) { pathAscending(hist); return; }
        var root = $('.yh35-ep', hist);
        if (root) decorateArticle(root, { terms: histTerms() });
      }).observe(hist, { childList: true, subtree: false });
    }
    var sheet = $('#yh35NewsSheet');
    if (sheet && sheet.getAttribute('data-w854') !== '1') {
      sheet.setAttribute('data-w854', '1');
      new MutationObserver(function () {
        var root = $('#yh35NewsList');
        if (root && root.querySelector('p')) decorateArticle(root, {});
      }).observe(sheet, { childList: true, subtree: true });
    }
  }
  /* 신문 지면 · 차트인 분석도 같은 장식 */
  function watchPaper() {
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        $$('.yhnp-paper', m.target).concat(m.target.classList && m.target.classList.contains('yhnp-paper') ? [m.target] : [])
          .forEach(function (paper) {
            var art = $('.yhnp-article', paper);
            if (art && !art.querySelector('.yh854-swipe')) decorateArticle(art, { swipe: '손가락으로 옆으로 밀면 다른 기사로 넘어가요' });
          });
        $$('.wpc-sheet', m.target).forEach(function (sh) {
          var body = sh.querySelector('#wpcBody') || sh.querySelector('.wpc-sheet-bd') || sh;
          if (!body.querySelector('.yh854-swipe')) {
            decorateArticle(body, { swipe: '옆으로 밀면 지난 분석도 볼 수 있어요' });
            paintChartStrip(body);
          }
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* 차트인 분석 — 이번 주 1위 흐름 미니 차트 (data/worldpop-column.json) */
  var COLJSON = null;
  function paintChartStrip(root) {
    if (!root || root.querySelector('.yh854-chart')) return;
    var draw = function (j) {
      COLJSON = j || COLJSON;
      if (!COLJSON || !COLJSON.columns || !COLJSON.columns.length) return;
      if (root.querySelector('.yh854-chart')) return;
      var cols = COLJSON.columns.slice().sort(function (a, b) { return (a.date || '').localeCompare(b.date || ''); }).slice(-7);
      var maxR = 1;
      cols.forEach(function (c) { maxR = Math.max(maxR, +c.rank || 1); });
      var bars = cols.map(function (c) {
        var r = +c.rank || 1;
        var h = Math.max(18, 100 - (r - 1) * 22);      /* 1위일수록 높다 */
        var on = c.date === (cols[cols.length - 1] || {}).date;
        return '<div class="c854-col' + (on ? ' on' : '') + '">' +
          '<i style="height:' + h + '%"></i>' +
          '<b>' + r + '</b>' +
          '<span>' + (c.day || '') + '</span>' +
          '<em>' + esc(String(c.title || '').slice(0, 12)) + '</em></div>';
      }).join('');
      var box = document.createElement('div');
      box.className = 'yh854-chart';
      box.innerHTML = '<div class="c854-hd"><b>이번 주 1위 흐름</b><span>차트인 분석 · 최근 ' + cols.length + '일</span></div>' +
        '<div class="c854-bars">' + bars + '</div>' +
        '<div class="c854-ft">막대 = 그날 차트에 새로 든 곡의 순위 (높을수록 위)</div>';
      var host = root.querySelector('.wpc-cd') || root.firstChild;
      if (host && host.parentNode) host.parentNode.insertBefore(box, host);
      else root.insertBefore(box, root.firstChild);
    };
    if (COLJSON) { draw(); return; }
    fetch('data/worldpop-column.json').then(function (r) { return r.json(); }).then(draw).catch(function () { /* 오프라인 */ });
  }

  /* ======================================================================
     7) 점수 획득 팡파레 — 모든 점수 자리에서 같은 연출 + 악기 소리
     ====================================================================== */
  var AC = null;
  function audio() {
    try {
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
    } catch (e) { AC = null; }
    return AC;
  }
  /* 고급스러운 3음 팡파레 (벨·마림바 느낌) */
  function fanfare() {
    var ac = audio(); if (!ac) return;
    var t0 = ac.currentTime + 0.02;
    var notes = [784.0, 987.8, 1174.7];   /* G5 · B5 · D6 */
    notes.forEach(function (f, i) {
      var t = t0 + i * 0.085;
      var o = ac.createOscillator(), g = ac.createGain(), o2 = ac.createOscillator();
      o.type = 'sine'; o.frequency.value = f;
      o2.type = 'triangle'; o2.frequency.value = f * 2.002;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(i === 2 ? 0.16 : 0.11, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (i === 2 ? 0.85 : 0.5));
      var g2 = ac.createGain(); g2.gain.value = 0.18;
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(ac.destination);
      o.start(t); o2.start(t); o.stop(t + 0.9); o2.stop(t + 0.9);
    });
  }
  function coinsFx() {
    var ac = audio(); if (!ac) return;
    var t0 = ac.currentTime + 0.02;
    [1318.5, 1568.0, 2093.0].forEach(function (f, i) {
      var t = t0 + 0.10 + i * 0.05;
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.34);
    });
  }
  function wrapAward() {
    var A = window.YHAward;
    if (!A || A.__v854 || !A.play) return;
    var play = A.play;
    A.play = function (o) {
      o = o || {};
      try { fanfare(); } catch (e) { /* noop */ }
      return play.apply(this, arguments);
    };
    A.__v854 = 1;
  }
  /* 읽을거리 +3 같은 곳: 토스트 대신 같은 팡파레 팝업 */
  function hookPoints() {
    document.addEventListener('yh:points', function (e) {
      var n = (e.detail && e.detail.n) || 3;
      var kind = (e.detail && e.detail.kind) || 'read';
      var where = kind === 'comic' ? '음악 역사 연재 만화' : '오늘의 읽을거리';
      if (window.YHAward && window.YHAward.play && !window.YHAward.isOpen()) {
        try {
          window.YHAward.play({ points: n, sub: where, tag: '포인트 획득', cta: '계속' });
          e.stopImmediatePropagation();
        } catch (er) { /* 아래 토스트로 */ }
      }
    }, true);
  }
  /* 작은 점수 획득(퀴즈 한 문제) — 화면 가운데 작은 +N */
  var gainT = 0;
  function smallGain(label, pts) {
    var el = $('#yh854Gain');
    if (!el) {
      el = document.createElement('div');
      el.id = 'yh854Gain';
      el.className = 'yh854-gain';
      document.body.appendChild(el);
    }
    el.innerHTML = '<i class="sp s1">✦</i><i class="sp s2">✧</i><i class="sp s3">✦</i>' +
      '<b>+' + pts + '</b><span>' + esc(label) + '</span>';
    el.classList.add('on');
    clearTimeout(gainT);
    gainT = setTimeout(function () { el.classList.remove('on'); }, 1150);
    coinsFx();
  }

  /* ======================================================================
     8) 랩 박자 훈련소 — 드럼 이모지 → 아이콘, 테마 컬러 칩
     ====================================================================== */
  function tidyRap() {
    /* 「🥁 연습」 제목의 이모지를 단색 아이콘으로 */
    $$('.rap-sec').forEach(function (h) {
      if (h.getAttribute('data-v854') === '1') return;
      h.setAttribute('data-v854', '1');
      var b = h.querySelector('b');
      if (b && /🥁/.test(b.textContent)) {
        b.innerHTML = ico('drum') + ' <span>연습</span>';
        b.classList.add('rfl-title854');
      }
      var fold = h.querySelector('.rfl-fold');
      if (fold) fold.classList.add('rfl-fold854');
      var prog = h.querySelector('#rflProg');
      if (prog) prog.classList.add('rfl-cnt');
    });
    /* 「🎚️ 연습 속도」 같은 다른 이모지 제목도 아이콘으로 */
    $$('.rap-sec').forEach(function (h) {
      if (h.getAttribute('data-ico854') === '1') return;
      var b = h.querySelector('b');
      if (!b || b.querySelector('.yhi854')) return;
      h.setAttribute('data-ico854', '1');
      var t = b.textContent.replace(/^[^\s]+\s*/, '');
      b.innerHTML = ico('musicNote') + ' <span>' + (t || '연습') + '</span>';
    });
    /* 레벨 칩(Lv1/Lv2/Lv3/전체) 도 테마 컬러 */
    $$('#rflChips button').forEach(function (b) { b.classList.add('rfl-chip854'); });

    /* 랩 화면 안의 이모지 아이콘들도 아이콘 세트로 */
    var prof = $('#rapProfBtn');
    if (prof && prof.getAttribute('data-v854') !== '1') {
      prof.setAttribute('data-v854', '1');
      prof.innerHTML = ico('user') + ' 프로필';
    }
    $$('#rapRoot .rap-lv .lvm').forEach(function (e) {
      if (/^[?]|LV\.?/i.test(e.textContent.trim())) return;
    });
  }
  function tidyRapDrum() {
    /* 「📳 연습 0/27 완료」 줄의 이모지 제거 + 숫자 강조 */
    $$('.rfl-tool, .rfl-head, .rfl-bar').forEach(function (row) {
      $$('b, span', row).forEach(function (el) {
        if (el.getAttribute('data-v854')) return;
        var t = el.textContent.trim();
        if (/^📳|^🥁|^🎧/.test(t)) { el.setAttribute('data-v854', '1'); el.textContent = t.replace(/^[^\s]+\s*/, ''); }
        if (/\d+\s*\/\s*\d+\s*완료/.test(t)) { el.setAttribute('data-v854', '1'); el.classList.add('rfl-cnt'); }
        if (t === '완료 접기' || t === '완료 펼치기') { el.setAttribute('data-v854', '1'); el.classList.add('rfl-fold'); }
      });
    });
  }

  /* ======================================================================
     9) 프로듀싱 — 세로 흐름 안내
     ====================================================================== */
  function tidyProduce() {
    var root = $('#produceRoot');
    if (!root || root.getAttribute('data-v854') === '1') return;
    root.setAttribute('data-v854', '1');
    var host = root.querySelector('#pdChoice, .pd-choice, #pdCards, .pd-cards');
    var first = host || root.querySelector('.pd-intro, .sec, .card');
    if (!first || root.querySelector('.pd854-intro')) return;
    var box = document.createElement('div');
    box.className = 'pd854-intro';
    box.innerHTML = '<b>여기는 앨범이 나오는 과정을 아주 간단히 겪어 보는 곳이에요</b>' +
      '작곡 → 자켓 → 가사·자세 순서로 내려가며 한 단계씩 눌러 보세요. ' +
      '실제로 음원이 발매되거나 저장되는 건 아니고, 만든 자켓은 그림 파일로만 이 기기에 저장돼요.';
    if (first.parentNode) first.parentNode.insertBefore(box, first);
    /* 세 단계에 번호를 붙여 세로 흐름을 보이게 */
    var cards = $$('.pd-card', root);
    cards.forEach(function (c, i) {
      if (c.querySelector('.pd854-step')) return;
      var em = document.createElement('span');
      em.className = 'pd854-step';
      em.textContent = ['① 첫 단계', '② 두 번째', '③ 마무리'][i] || '';
      c.appendChild(em);
    });
  }

  /* ======================================================================
     9.5) 뒤로가기 — 지면(신문)·캐릭터 미리보기 카드도 한 번에 닫히게
     ====================================================================== */
  function holdBack(el) {
    if (!el || el.getAttribute('data-back854') === '1') return;
    el.setAttribute('data-back854', '1');
    try { if (window.YHNav && YHNav.push) YHNav.push(); } catch (e) { /* noop */ }
  }
  function armOverlays() {
    var paper = document.querySelector('.yhnp-backdrop');
    if (paper) holdBack(paper);
    var cp = document.getElementById('chrPick');
    if (cp) holdBack(cp);
  }
  function wireBack() {
    /* 캐릭터 미리보기 카드는 YHNav 가 모르는 팝업이라 여기서 먼저 닫는다 */
    window.addEventListener('popstate', function (e) {
      var cp = document.getElementById('chrPick');
      if (!cp) return;
      var x = cp.querySelector('.cpick-x');
      if (x) { try { x.click(); } catch (er) { /* noop */ } }
      try { if (window.YHNav && YHNav.push) YHNav.push(); } catch (er) { /* noop */ }
      e.stopImmediatePropagation();
    }, true);
  }

  /* ======================================================================
     10) 부팅 · 화면이 바뀔 때마다 필요한 것만 다시 손본다
     ====================================================================== */
  var paintT = 0, busy = false;
  function paint() {
    /* 화면이 계속 바뀌어도 80ms 에 한 번만 (타이머를 되감으면 영영 안 돈다) */
    if (paintT) return;
    paintT = setTimeout(function () {
      paintT = 0;
      if (busy) return;
      busy = true;
      window.__YH854_PAINT = (window.__YH854_PAINT || 0) + 1;
      try { readAxisScores();
      paintPentaLabels();
      tidyTopbar();
      tidyFocus();
      paintCoin();
      wireModalProfile();
      watchRead();
      tidyRap();
      tidyRapDrum();
      tidyProduce();
      armOverlays();
      /* 지면(신문)이 떠 있으면 장식을 한 번 더 확인 */
      var paper = document.querySelector('.yhnp-paper');
      if (paper) {
        var art = paper.querySelector('.yhnp-article');
        if (art && !art.querySelector('.yh854-swipe')) decorateArticle(art, { swipe: '손가락으로 옆으로 밀면 다른 기사로 넘어가요' });
      }
      } finally { setTimeout(function () { busy = false; }, 30); }
    }, 60);
  }

  window.__YH854_PAINTNOW = function(){ paint(); };
  function boot() {
    window.__YH854_BOOT = 1;
    bootTex();
    hookPoints();
    wrapAward();
    watchPaper();
    wireBack();
    paint();
    /* 화면 전환·팝업 열림을 가로채지 않고, 바뀐 뒤에만 손본다 */
    new MutationObserver(function () { if (!busy) paint(); }).observe(document.body, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'aria-pressed']
    });
    document.addEventListener('DOMContentLoaded', paint);
    window.addEventListener('load', paint);
    /* 한 곡 재생은 기존 코드가 글자를 다시 넣는다 — 누를 때마다 아이콘으로 되돌린다 */
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('#oneLoopBtn')) setTimeout(paintLoop, 0);
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
