/* ==========================================================================
   v8.46 · 📚 음악 역사 연재 만화
   · data/music-comics.json 하나로 화면·도감·관계도·추천곡·카드가 모두 만들어진다
   · 새 화는 JSON episodes 에 한 칸 추가하면 자동으로 최신 화가 된다 (앱 본체 수정 없음)
   --------------------------------------------------------------------------
   v9.01 (2026-12-14 · 정현호 님 실시간 요청 3건)
   · 📱 갤럭시 뒤로가기 한 번에 만화만 닫고 홈으로 → YHComics.isOpen/close/closeCard 공개
   · 👆 좌우 스와이프는 한 번에 «한 컷»만 (paint() 마다 리스너가 쌓여 +2·+3 컷씩
         건너뛰던 문제 — 리스너는 뷰어를 열 때 한 번만 붙인다)
   · 🇰🇷 만화 화면 영어 걷어내기 — 컷 아래 영문 번역(p.en)·카드 팝업 영문 이름 제거
   ========================================================================== */
(function () {
  'use strict';
  var KEY = 'yhComicV1';
  var D = null, ST = { ep: 0, panel: 0, tab: 'read' }, MASK = null, LOADING = false;

  function loadS() {
    var o = {};
    try { o = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { o = {}; }
    o.seen = o.seen || {}; o.done = o.done || {}; o.cards = o.cards || {}; o.draws = o.draws || {};
    o.paid = o.paid || {};   /* v8.49 — 화별 완료 포인트(중복 수령 방지) */
    o.badges = o.badges || {};   /* v8.50 — 힙합 4대 요소 골든 배지 점등 상태 */
    return o;
  }
  var S = loadS();
  function saveS() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* noop */ } }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function eps() {
    if (!D || !D.episodes) return [];
    return D.episodes.slice().sort(function (a, b) { return (a.no || 0) - (b.no || 0); });
  }
  function latestIdx() { var a = eps(); return a.length ? a.length - 1 : 0; }
  function seriesOf(id) {
    var s = (D && D.series) || [];
    for (var i = 0; i < s.length; i++) if (s[i].id === id) return s[i];
    return s[0] || null;
  }
  function codexOf(id) {
    var c = (D && D.codex) || [];
    for (var i = 0; i < c.length; i++) if (c[i].id === id) return c[i];
    return null;
  }
  function trackOf(id) {
    var t = (D && D.tracks) || [];
    for (var i = 0; i < t.length; i++) if (t[i].id === id) return t[i];
    return null;
  }
  function cardOf(id) {
    var c = (D && D.cards) || [];
    for (var i = 0; i < c.length; i++) if (c[i].id === id) return c[i];
    return null;
  }


  /* ---------------------------------------------------------------- 아이콘 (v8.49)
     이모지(📚 📖 🃏 🕸️ 🎧 🎴) 대신 아이폰(SF Symbols) 감성 단색 SVG.
     모두 currentColor — 다크/라이트·활성/비활성 색이 그대로 따라간다. */
  var SV = ' viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"';
  var ICO = {
    /* 책 — 뷰어 상단 헤더·홈 진입 카드 (15px에서도 책으로 읽히게 펴진 책으로 통일) */
    book: '<svg class="mc-ico"' + SV + '>' +
      '<path d="M12 6.6C10.4 5.2 8.3 4.5 5.4 4.5c-.8 0-1.4.6-1.4 1.4v11.2c0 .8.6 1.4 1.4 1.4 2.9 0 5 .7 6.6 2.1 1.6-1.4 3.7-2.1 6.6-2.1.8 0 1.4-.6 1.4-1.4V5.9c0-.8-.6-1.4-1.4-1.4-2.9 0-5 .7-6.6 2.1z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
      '<path d="M12 6.6v14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    /* 만화 — 펼친 책 */
    read: '<svg class="mc-ico"' + SV + '>' +
      '<path d="M12 6.6C10.4 5.2 8.3 4.5 5.4 4.5c-.8 0-1.4.6-1.4 1.4v11.2c0 .8.6 1.4 1.4 1.4 2.9 0 5 .7 6.6 2.1 1.6-1.4 3.7-2.1 6.6-2.1.8 0 1.4-.6 1.4-1.4V5.9c0-.8-.6-1.4-1.4-1.4-2.9 0-5 .7-6.6 2.1z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
      '<path d="M12 6.6v14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    /* 인물 도감 — 인물 카드 */
    codex: '<svg class="mc-ico"' + SV + '>' +
      '<rect x="3" y="4.6" width="18" height="14.8" rx="3.2" stroke="currentColor" stroke-width="1.7"/>' +
      '<circle cx="8.6" cy="10" r="2.1" stroke="currentColor" stroke-width="1.6"/>' +
      '<path d="M5.4 16.4c.5-1.7 1.7-2.6 3.2-2.6s2.7.9 3.2 2.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M14.6 9.6h3.7M14.6 13.2h3.7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".6"/></svg>',
    /* 관계도 — 점 3개 연결 */
    rel: '<svg class="mc-ico"' + SV + '>' +
      '<path d="M7.1 8.4 16.9 8.4M7.9 9.8l3.2 5.6M16.1 9.8l-3.2 5.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
      '<circle cx="6" cy="7.4" r="2.3" stroke="currentColor" stroke-width="1.7"/>' +
      '<circle cx="18" cy="7.4" r="2.3" stroke="currentColor" stroke-width="1.7"/>' +
      '<circle cx="12" cy="17.4" r="2.3" stroke="currentColor" stroke-width="1.7"/></svg>',
    /* 추천곡 — 음표 목록 */
    track: '<svg class="mc-ico"' + SV + '>' +
      '<path d="M9.3 17.1V6.6l8.3-1.9v10.4" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
      '<ellipse cx="6.9" cy="17.6" rx="2.5" ry="2" stroke="currentColor" stroke-width="1.7"/>' +
      '<ellipse cx="15.2" cy="15.7" rx="2.5" ry="2" stroke="currentColor" stroke-width="1.7"/></svg>',
    /* 지역 — 핀 꽂힌 지도 */
    map: '<svg class="mc-ico"' + SV + '>' +
      '<path d="M3.6 6.2 9 4.2l6 2 5.4-2v13.6L15 19.8l-6-2-5.4 2z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
      '<path d="M9 4.2v13.6M15 6.2v13.6" stroke="currentColor" stroke-width="1.5" opacity=".6"/>' +
      '<circle cx="15" cy="9.4" r="2.1" fill="currentColor" opacity=".9"/></svg>',
    /* 카드 — 겹친 카드 (화투·고스톱 느낌 없이) */
    card: '<svg class="mc-ico"' + SV + '>' +
      '<rect x="7.4" y="4.2" width="12.2" height="15.6" rx="2.8" stroke="currentColor" stroke-width="1.7"/>' +
      '<path d="M17.2 3.9H7.1A2.6 2.6 0 0 0 4.5 6.5v11.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" opacity=".55"/></svg>'
  };

  /* ---------------------------------------------------------------- 입구 */
  function shortTitle(ep) { return (ep.label_ko ? ep.label_ko + ' · ' : '') + ep.title_ko; }

  function mkEntry(id) {
    var ep = eps()[latestIdx()]; if (!ep) return null;
    var se = seriesOf(ep.series) || {};
    var b = document.createElement('button');
    b.type = 'button'; b.id = id || 'mcEntryHome'; b.className = 'mc-entry';
    b.innerHTML = '<span class="mc-e-em">' + ICO.book + '</span>' +
      '<span class="mc-e-tx"><b>음악 역사 연재 만화</b>' +
      '<span>' + esc(shortTitle(ep)) + '</span>' +
      '<em>' + esc(se.title_ko || '시리즈 1') + ' · ' + (ep.no || 1) + '/' + (se.plan_total || 16) + '화</em></span>' +
      /* v9.00 — 정현호 님: 그 화를 다 읽고 「완료」를 누르면 카드 아래쪽에 ✓ 완독 표시 */
      '<i class="mc-e-done" aria-label="완독">✓ 완독</i>' +
      '<span class="mc-e-go">읽기 ›</span>';
    markDone(b, ep);
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(latestIdx()); });
    return b;
  }
  /* 그 화를 다 읽었거나 「완료」를 눌렀으면 카드에 완독 표시 */
  function isEpDone(ep) {
    if (!ep) return false;
    try {
      ensurePaidField();
      return (+S.paid[ep.id] || 0) > 0 || !!(S.done && S.done[ep.id]);
    } catch (e) { return false; }
  }
  function markDone(btn, ep) {
    if (!btn) return;
    btn.classList.toggle('is-done', isEpDone(ep));
  }
  function paintDone() {
    var ep = eps()[latestIdx()];
    ['mcEntryRead', 'mcEntryHome'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) markDone(b, ep);
    });
  }
  function mkBand() {
    var ep = eps()[latestIdx()]; if (!ep) return null;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'mcEntryWorld'; b.className = 'mc-band';
    b.innerHTML = '<b class="mc-band-t">' + ICO.book + '음악 역사 연재 만화</b><span>' + esc(ep.label_ko || '') + ' 열기 ›</span>';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(latestIdx()); });
    return b;
  }
  function inject() {
    /* ① 데일리 레슨 · 오늘의 읽을거리 바로 아래 */
    var host = document.getElementById('yh35Read');
    if (host && !document.getElementById('mcEntryRead')) {
      var row = document.getElementById('yh35ReadRow');
      var el = mkEntry('mcEntryRead');
      if (el) {
        if (row && row.parentNode === host) host.insertBefore(el, row.nextSibling);
        else host.appendChild(el);
      }
    }
    /* ② 홈 — 차트인 분석 바 아래 (홈에서 바로 열기) */
    var wpc = document.getElementById('wpcBar');
    if (wpc && wpc.parentNode && !document.getElementById('mcEntryWpc')) {
      var el2 = mkEntry('mcEntryWpc');
      if (el2) wpc.parentNode.insertBefore(el2, wpc.nextSibling);
    }
    var wv = document.getElementById('dlRead');
    if (wv && !document.getElementById('mcEntryWorld')) {
      var nav = wv.querySelector('.dlr-nav');
      var band = mkBand();
      if (band) { if (nav && nav.parentNode === wv) wv.insertBefore(band, nav); else wv.appendChild(band); }
    }
  }

  /* ---------------------------------------------------------------- 포인트 (v8.49)
     만화를 끝까지 읽고 「완료」를 누르면 실제 포인트가 오른다.
     앱의 포인트(YHShop.earned)는 기록에서 계산하므로, 여기서는 '받은 기록'만 남긴다
     (index.html earnedCoins 가 yhComicV1.paid 를 읽어 합산 → 중복 수령 불가). */
  function paidOf(ep) { S.paid = S.paid || {}; return Math.max(0, Math.round(+S.paid[ep.id] || 0)); }
  function rewardOf(ep) { return Math.max(0, Math.round(+ep.points_reward || 0)); }
  function grant(ep) {
    if (paidOf(ep) > 0) return 0;
    var n = rewardOf(ep);
    if (!n) return 0;
    S.paid[ep.id] = n;
    saveS();
    try {
      document.dispatchEvent(new CustomEvent('yh:points', { detail: { kind: 'comic', n: n } }));
    } catch (e) { /* noop */ }
    return n;
  }
  function ensurePaidField() { S.paid = S.paid || {}; }

  /* ---------------------------------------------------------------- 뷰어 */
  function open(idx) {
    if (!D) return;
    ST.ep = (typeof idx === 'number') ? idx : latestIdx();
    ST.panel = 0; ST.tab = 'read';
    if (MASK) { MASK.parentNode && MASK.parentNode.removeChild(MASK); }
    MASK = document.createElement('div');
    MASK.className = 'mc-mask';
    MASK.setAttribute('role', 'dialog');
    MASK.setAttribute('aria-modal', 'true');
    MASK.innerHTML =
      '<div class="mc-hd">' +
        '<button class="mc-x" type="button" aria-label="닫기">←</button>' +
        '<div class="mc-hd-tx"><b id="mcHdTop"></b><span id="mcHdTitle"></span></div>' +
        '<div class="mc-prog" id="mcProg"></div>' +
      '</div>' +
      '<div class="mc-body" id="mcBody"></div>' +
      '<div class="mc-tabs" id="mcTabs"></div>';
    document.body.appendChild(MASK);
    MASK.querySelector('.mc-x').addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    paint();
  }
  function onKey(e) { if (e.key === 'Escape' && MASK) close(); }
  function close() {
    if (!MASK) return;
    document.removeEventListener('keydown', onKey);
    MASK.parentNode && MASK.parentNode.removeChild(MASK);
    MASK = null;
    inject();
  }
  /* v9.01 — 📱 갤럭시 뒤로가기(YHNav)가 만화를 한 겹으로 알아볼 수 있게 상태·닫기를 연다 */
  function isOpen() { return !!MASK; }
  function closeCardPop() {
    var f = document.querySelector('.mc-flipmask');
    if (!f) return false;
    var x = f.querySelector('.mc-flip-x');
    if (x) { try { x.click(); } catch (e) { /* noop */ } }
    else if (f.parentNode) f.parentNode.removeChild(f);
    return true;
  }

  /* v8.49 — 탭 아이콘도 모두 단색 SVG (만화·인물 도감·관계도·추천곡·카드) */
  /* ---------------------------------------------------------------- v8.50
     🥇 힙합 4대 요소 골든 배지 — DJing 턴테이블 · MCing 마이크 ·
     Breakdance 비보잉 · Graffiti 그래피티. 만화를 읽고 완료를 누르거나
     각 파트(도감·관계도·카드)를 끝낼 때마다 해당 배지에 금빛 불이 들어온다. */
  var BADGES = [
    { id: 'dj', ko: 'DJing', sub: '턴테이블',
      svg: '<svg class="mc-bd-svg"' + SV + '>' +
        '<circle cx="9.4" cy="13.2" r="5.6" stroke="currentColor" stroke-width="1.6"/>' +
        '<circle cx="9.4" cy="13.2" r="1.25" fill="currentColor" stroke="none"/>' +
        '<path d="M14.9 8.1l3.4-.9.9 3.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M14.6 11.3L9.4 13.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>' +
        '</svg>' },
    { id: 'mc', ko: 'MCing', sub: '마이크',
      svg: '<svg class="mc-bd-svg"' + SV + '>' +
        '<rect x="9" y="3.1" width="6" height="9.5" rx="3" stroke="currentColor" stroke-width="1.6"/>' +
        '<path d="M9.9 5.9h4.2M9.9 8h4.2M9.9 10.1h4.2" stroke="currentColor" stroke-width="1.05" stroke-linecap="round"/>' +
        '<path d="M12 12.6v3.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M8.3 18.9c1.1.9 2.3 1.3 3.7 1.3s2.6-.4 3.7-1.3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
        '</svg>' },
    /* v8.50 — 비보이 프리즈(한 손으로 몸을 세우고 다리를 위로 뻗은 자세) 실루엣 */
    { id: 'bboy', ko: 'Breakdance', sub: '비보잉',
      svg: '<svg class="mc-bd-svg"' + SV + '>' +
        '<circle cx="16.6" cy="6.4" r="2.05" stroke="currentColor" stroke-width="1.55"/>' +
        '<path d="M15.2 8.1 12.4 12.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' +
        '<path d="M12.4 12.6 6.6 14.9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' +
        '<path d="M12.4 12.6 15.8 17.9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' +
        '<path d="M15.8 17.9 20.2 15.4" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>' +
        '<path d="M12.9 13.9 8.9 18.6" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>' +
        '<path d="M4.6 15.2c.5-.7 1.3-1 2.1-.8" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>' +
        '</svg>' },
    { id: 'graffiti', ko: 'Graffiti', sub: '그래피티',
      svg: '<svg class="mc-bd-svg"' + SV + '>' +
        '<rect x="8.3" y="8.3" width="7.4" height="11.9" rx="2.1" stroke="currentColor" stroke-width="1.6"/>' +
        '<path d="M10.2 8.3V5.6h3.6v2.7" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M11.3 3.4h1.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M13.6 4.1l3.4-1.1M13.9 4.8l3.4.9" stroke="currentColor" stroke-width="1.15" stroke-linecap="round"/>' +
        '<circle cx="11.6" cy="13.4" r=".85" fill="currentColor" stroke="none"/>' +
        '<path d="M9.6 17.6c1.2-.7 2.4-.2 3.6 0" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>' +
        '</svg>' }
  ];
  var JUST = {};   /* 방금 켜진 배지 — 한 번만 '딱' 들어오는 애니메이션 */
  function badgeHtml(ep) {
    S.badges = S.badges || {};
    var on = BADGES.filter(function (b) { return !!S.badges[b.id]; }).length;
    return '<div class="mc-badges' + (on >= 4 ? ' all' : '') + '" aria-label="힙합 4대 요소 배지 ' + on + ' / 4">' +
      '<div class="mc-bd-hd"><b>힙합 4대 요소</b><span>' + on + ' / 4</span></div>' +
      '<div class="mc-bd-row">' + BADGES.map(function (b) {
        var lit = !!S.badges[b.id];
        var just = lit && JUST[b.id];
        if (just) delete JUST[b.id];
        return '<button class="mc-bd' + (lit ? ' on' : '') + (just ? ' just' : '') + '" type="button" data-mcbd="' + b.id +
          '" aria-pressed="' + (lit ? 'true' : 'false') + '" aria-label="' + b.ko + ' ' + b.sub + (lit ? ' 배지 점등' : ' 아직') + '">' +
          '<span class="mc-bd-ic">' + b.svg + '</span>' +
          '<span class="mc-bd-tx"><b>' + b.ko + '</b><i>' + b.sub + '</i></span></button>';
      }).join('') + '</div></div>';
  }
  /* 배지 점등 — 처음 켜질 때만 금빛이 '딱' 들어오는 애니메이션 */
  function lightBadge(id, why) {
    S.badges = S.badges || {};
    if (S.badges[id]) return false;
    S.badges[id] = 1;
    JUST[id] = 1;
    saveS();
    var b = BADGES.filter(function (x) { return x.id === id; })[0] || {};
    try {
      if (window.YHProfile && YHProfile.toast) YHProfile.toast('🥇 ' + (b.ko || id) + ' 배지 점등 — ' + (why || '완료') + ' · 힙합 ' + BADGES.filter(function (x) { return S.badges[x.id]; }).length + '/4');
    } catch (e) { /* noop */ }
    return true;
  }

  var TABS = [
    { id: 'read', ic: 'read', label: '만화' },
    { id: 'codex', ic: 'codex', label: '인물 도감' },
    { id: 'rel', ic: 'rel', label: '관계도' },
    { id: 'map', ic: 'map', label: '지역' },
    { id: 'track', ic: 'track', label: '추천곡' },
    { id: 'card', ic: 'card', label: '카드' }
  ];

  function paint() {
    if (!MASK) return;
    var list = eps(), ep = list[ST.ep]; if (!ep) return;
    var se = seriesOf(ep.series) || {};
    MASK.querySelector('#mcHdTop').innerHTML = ICO.book + '<span class="mc-hd-top-t">' + esc(se.title_ko || '음악 역사 연재 만화') + '</span>';
    MASK.querySelector('#mcHdTitle').textContent = shortTitle(ep);
    MASK.querySelector('#mcProg').textContent = (ep.no || 1) + ' / ' + (se.plan_total || 16);
    var tabs = MASK.querySelector('#mcTabs');
    tabs.innerHTML = TABS.map(function (t) {
      return '<button type="button" data-mctab="' + t.id + '"' + (ST.tab === t.id ? ' class="on"' : '') + '>' +
        '<i class="mc-ti">' + ICO[t.ic] + '</i>' + esc(t.label) + '</button>';
    }).join('');
    tabs.querySelectorAll('[data-mctab]').forEach(function (b) {
      b.addEventListener('click', function () {
        ST.tab = b.getAttribute('data-mctab');
        /* v8.83 — 만화에서 「인물 도감」을 열면 오늘 화에 나온 인물로 바로 스크롤 */
        if (ST.tab === 'codex') ST.jumpCodex = ep.id;
        if (S.done[ep.id]) {
          if (ST.tab === 'codex') lightBadge('mc', '인물 도감');
          else if (ST.tab === 'rel') lightBadge('bboy', '관계도');
        }
        paint();
      });
    });
    var body = MASK.querySelector('#mcBody');
    if (ST.tab === 'read') body.innerHTML = vRead(ep);
    else if (ST.tab === 'codex') body.innerHTML = vCodex(ep);
    else if (ST.tab === 'rel') body.innerHTML = vRel();
    else if (ST.tab === 'map') body.innerHTML = vMap(ep);
    else if (ST.tab === 'track') body.innerHTML = vTrack(ep);
    else body.innerHTML = vCard(ep);
    wire(ep, body);
    body.scrollTop = 0;
    /* v8.83 — 인물 도감: 오늘 화에 나온 인물 카드가 화면 가운데로 */
    if (ST.tab === 'codex' && ST.jumpCodex === ep.id) {
      ST.jumpCodex = '';
      setTimeout(function () { jumpCodex(body, ep); }, 70);
    }
  }

  /* v8.83 — 오늘 화에 등장한 인물 카드로 스크롤 + 금빛 테두리 */
  function jumpCodex(body, ep) {
    if (!body) return;
    var cast = ep.codex_unlock || ep.cast || [];
    var cards = Array.prototype.slice.call(body.querySelectorAll('.mc-cd-card'));
    cards.forEach(function (c) {
      if (cast.indexOf(c.getAttribute('data-cid')) >= 0) c.classList.add('today');
    });
    var hit = null;
    for (var i = 0; i < cast.length && !hit; i++) {
      hit = body.querySelector('.mc-cd-card[data-cid="' + cast[i] + '"]');
    }
    if (!hit) return;
    var top = 0, n = hit;
    while (n && n !== body) { top += n.offsetTop || 0; n = n.offsetParent; }
    var to = Math.max(0, top - 84);
    try { body.scrollTo({ top: to, behavior: 'smooth' }); } catch (e) { body.scrollTop = to; }
  }

  /* --- 만화 컷 --- */
  function vRead(ep) {
    var ps = ep.panels || [];
    if (!ps.length) return '<p class="mc-lead">아직 컷이 없습니다.</p>';
    var i = Math.max(0, Math.min(ST.panel, ps.length - 1));
    ST.panel = i;
    var p = ps[i];
    S.seen[ep.id] = S.seen[ep.id] || [];
    if (S.seen[ep.id].indexOf(i) < 0) { S.seen[ep.id].push(i); saveS(); }
    var allSeen = (S.seen[ep.id].length >= ps.length);
    if (allSeen && !S.done[ep.id]) { S.done[ep.id] = true; saveS(); try { paintDone(); } catch (err) { /* noop */ } }
    var dots = ps.map(function (_, n) { return '<i class="' + (n === i ? 'on' : '') + '"></i>'; }).join('');
    return '' +
      '<div class="mc-panel">' +
        '<span class="mc-no">' + (i + 1) + ' / ' + ps.length + '</span>' +
        '<img src="' + esc(p.img) + '" alt="' + esc(ep.title_ko) + ' ' + (i + 1) + '컷" decoding="async">' +
        '<div class="mc-nav"><button type="button" data-mcp="prev" aria-label="이전 컷"></button>' +
        '<button type="button" data-mcp="next" aria-label="다음 컷"></button></div>' +
      '</div>' +
      '<div class="mc-say"><p>' + esc(p.ko) + '</p>' +
        /* v9.01 — 만화 화면은 한국어만 (정현호 님: "만화책에서 영어 빼기") */
        '<p class="mc-hint">화면을 <b>좌우로 밀면</b> 다음·이전 컷 — 왼쪽을 누르면 이전, 오른쪽을 누르면 다음이에요.</p></div>' +
      '<div class="mc-move">' +
        '<button type="button" data-mcp="prev"' + (i === 0 ? ' disabled' : '') + '>← 이전 컷</button>' +
        '<button type="button" class="pri" data-mcp="next"' + (i === ps.length - 1 ? ' disabled' : '') + '>다음 컷 →</button>' +
      '</div>' +
      '<div class="mc-dots">' + dots + '</div>' +
      badgeHtml(ep) +
      (i === ps.length - 1 ? vDone(ep) : '') +
      (allSeen ? '<p class="mc-lead" style="margin-top:12px">✅ 이번 화를 끝까지 읽었어요. <b>카드</b> 탭에서 뽑기를 해 보세요.</p>' :
        '<p class="mc-lead" style="margin-top:12px">' + (ep.points_reward ? '끝까지 읽으면 <b>' + ep.points_reward + 'P</b>와 카드 뽑기 1장이 열립니다.' : '') + '</p>');
  }

  /* --- 마지막 컷의 「완료」 — 누르면 실제 포인트가 적립된다 (v8.49) --- */
  function vDone(ep) {
    var got = paidOf(ep), n = rewardOf(ep);
    if (got > 0) {
      return '<div class="mc-done on">' +
        '<p class="mc-done-tx"><b>' + got + '점</b>을 받았습니다</p>' +
        '<span class="mc-done-sub">이번 화 포인트 적립 완료 · 처음 한 번만 지급돼요</span>' +
      '</div>';
    }
    if (!n) return '';
    return '<div class="mc-done">' +
      '<button class="mc-btn mc-done-btn" type="button" id="mcDone">완료 — ' + n + '점 받기</button>' +
      '<span class="mc-done-sub">끝까지 읽었어요. 완료를 누르면 포인트가 쌓입니다.</span>' +
    '</div>';
  }

  /* --- 인물 도감 --- */
  /* v8.58 — 읽은 화까지의 인물은 계속 열려 있다 (누적 해금).
     예전엔 지금 화의 codex_unlock 만 봐서, 1화에서 해금한 인물이 2화로 넘어가면 다시 잠겼다. */
  function readUpTo() {
    var list = eps(), maxNo = 0;
    list.forEach(function (e) {
      if (S.done[e.id] || (S.seen[e.id] && S.seen[e.id].length)) maxNo = Math.max(maxNo, e.no || 0);
    });
    return maxNo;
  }
  function vCodex(ep) {
    var unlocked = ep.codex_unlock || ep.cast || [];
    var all = (D.codex || []);
    var latestNo = Math.max(ep.no || 1, readUpTo());
    var html = '<p class="mc-lead">읽은 화까지의 인물은 모두 열려 있어요. 아직 나오지 않은 인물만 잠겨 있습니다.</p><div class="mc-cd">';
    all.forEach(function (c) {
      var isOpen = (unlocked.indexOf(c.id) >= 0) || ((c.from_ep || 99) <= latestNo);
      html += '<div class="mc-cd-card' + (isOpen ? '' : ' locked') + '" data-cid="' + esc(c.id) + '">' +
        '<div class="mc-cd-pic">' +
          (c.img ? '<img src="' + esc(c.img) + '" alt="' + esc(c.name_ko) + '"' + (isOpen ? '' : ' style="filter:grayscale(1) brightness(.42)"') + ' loading="lazy">' : '') +
          (isOpen ? '' : '<div class="mc-cd-lock">🔒<b>제' + (c.from_ep || '?') + '화에서 해금</b></div>') +
        '</div>' +
        '<div class="mc-cd-tx"><b>' + esc(c.name_ko) + '</b>' +
          '<span>' + esc(c.role_ko) + '</span>' +
          (isOpen ? '<p>' + esc(c.bio_ko) + '</p>' : '<p>' + esc((D.ui || {}).lock_note_ko || '') + '</p>') +
        '</div></div>';
    });
    html += '</div>';
    return html;
  }

  /* --- 미니 관계도 --- */
  function vRel() {
    var R = D.relations || {};
    var nodes = R.nodes || [], edges = R.edges || [];
    var pos = {};
    nodes.forEach(function (n) { pos[n.id] = n; });
    var svg = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">';
    edges.forEach(function (e) {
      var a = pos[e.from], b = pos[e.to]; if (!a || !b) return;
      svg += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" ' +
        'stroke="rgba(233,199,102,.55)" stroke-width="0.55" stroke-dasharray="2 1.4" vector-effect="non-scaling-stroke"/>';
    });
    svg += '</svg>';
    var labels = edges.map(function (e) {
      var a = pos[e.from], b = pos[e.to]; if (!a || !b) return '';
      var t = (typeof e.lt === 'number') ? e.lt : 0.5;
      var mx = a.x + (b.x - a.x) * t, my = a.y + (b.y - a.y) * t;
      return '<span class="mc-edge-lb" style="position:absolute;left:' + mx + '%;top:' + my + '%;transform:translate(-50%,-50%);' +
        'font-size:8px;font-weight:800;color:#d8c79a;background:rgba(12,9,18,.82);padding:2px 5px;border-radius:6px;' +
        'border:1px solid rgba(201,162,39,.28);white-space:nowrap">' + esc(e.label_ko || '') + '</span>';
    }).join('');
    var nd = nodes.map(function (n) {
      return '<div class="mc-node' + (n.state === 'locked' ? ' locked' : '') + '" style="left:' + n.x + '%;top:' + n.y + '%">' +
        '<b>' + esc(n.label_ko) + '</b><span>' + esc(n.sub_ko || '') + '</span></div>';
    }).join('');
    return '<p class="mc-lead">' + esc(R.title_ko || '핵심 연결') + '</p>' +
      '<div class="mc-rel">' + svg + labels + nd + '</div>' +
      '<p class="mc-note">' + esc(R.note_ko || '') + '</p>';
  }

  /* --- 추천곡 --- */
  function vTrack(ep) {
    var ids = ep.track_ids || [];
    var html = '<p class="mc-lead">오늘 화와 바로 이어지는 곡만 골랐어요. 버튼을 누르면 <b>새 탭</b>에서 유튜브가 열립니다.</p><div class="mc-tr">';
    ids.forEach(function (id) {
      var t = trackOf(id); if (!t) return;
      html += '<div class="mc-tr-item">' +
        '<div class="mc-tr-hd"><b>' + esc(t.title_ko) + '</b><span>' + esc(t.artist) + (t.year ? ' · ' + t.year : '') + '</span></div>' +
        '<p>' + esc(t.why_ko) + '</p>' +
        '<a class="mc-yt" href="' + esc(t.youtube) + '" target="_blank" rel="noopener noreferrer">▶ 유튜브에서 듣기</a>' +
        '</div>';
    });
    html += '</div>';
    return html;
  }

  /* --- 카드 뽑기 --- */
  function vCard(ep) {
    var ids = ep.card_ids || [];
    var got = S.cards, drawn = S.draws[ep.id] || 0;
    var done = !!S.done[ep.id];
    var last = S.lastCard || '';
    var lc = last ? cardOf(last) : null;
    var stage = lc
      ? '<img src="' + esc(lc.img) + '" alt="' + esc(lc.name_ko) + '"><span class="mc-g-rarity">' + esc(lc.rarity) + '</span>'
      : '<span class="mc-g-back">' + ICO.card + '</span>';
    var html = '<p class="mc-lead">' + esc((D.ui || {}).reward_note_ko || '') + '</p>' +
      '<div class="mc-gacha">' +
        '<div class="mc-g-stage" id="mcGStage">' + stage + '</div>' +
        '<button class="mc-btn" type="button" id="mcDraw"' + ((!done || drawn >= 1) ? ' disabled' : '') + '>' +
          (done ? (drawn >= 1 ? '오늘 뽑기 완료' : '카드 1장 뽑기') : '1화를 끝까지 읽으면 열려요') + '</button>' +
        '<p>' + (done ? '이번 화 보상 뽑기 1회' : '아직 다 읽지 않았어요') + ' · 보유 카드 ' + Object.keys(got).length + '장</p>' +
      '</div>';
    var own = (D.cards || []).filter(function (c) { return got[c.id]; });
    if (own.length) {
      /* v8.76 — 카드를 누르면 내 앞으로 당겨지며 3D 로 뒤집혀 인물 도감 상세가 열린다 */
      html += '<div class="mc-own">' + own.map(function (c) {
        return '<figure data-mccard="' + esc(c.id) + '" role="button" tabindex="0" aria-label="' + esc(c.name_ko) + ' 카드 뒤집어 보기">' +
          '<img src="' + esc(c.img) + '" alt="' + esc(c.name_ko) + '"><figcaption>' + esc(c.name_ko) + '</figcaption></figure>';
      }).join('') + '</div>' +
        '<p class="mc-note">카드를 누르면 뒤집혀서 인물 도감이 열려요.</p>';
    }
    return html;
  }

  /* --- 이벤트 --- */
  function wire(ep, body) {
    /* v8.76 — 보유 카드 → 뒤집기 팝업 */
    Array.prototype.forEach.call(body.querySelectorAll('[data-mccard]'), function (f) {
      var go = function (e) { e.preventDefault(); e.stopPropagation(); openCardPop(f.getAttribute('data-mccard')); };
      f.addEventListener('click', go);
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') go(e); });
    });
    /* v8.58 — 지역 탭: 핀 위치 계산 + 핀을 누르면 그 화로 */
    if (body.querySelector('.mc-mapsvg')) {
      placePins(body);
      mapIntro(body, ep);
      body.querySelectorAll('[data-mczoom]').forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.preventDefault(); e.stopPropagation();
          var svg = body.querySelector('.mc-mapsvg');
          if (!svg) return;
          clearMapT();
          if (b.getAttribute('data-mczoom') === 'all') animateVB(svg, baseVB(svg), 700);
          else { var tb = regionBox(svg, ep); if (tb) animateVB(svg, tb, 700); }
        });
      });
      body.querySelectorAll('[data-mcmapgo]').forEach(function (g) {
        g.addEventListener('click', function (e) {
          e.preventDefault(); e.stopPropagation();
          var id = g.getAttribute('data-mcmapgo');
          var list = eps(), k = -1;
          for (var i = 0; i < list.length; i++) if (list[i].id === id) k = i;
          if (k < 0) return;
          ST.ep = k; ST.panel = 0; ST.tab = 'read';
          paint();
        });
      });
      return;
    }
    /* v8.83 — 만화 좌우 스와이프 (왼쪽으로 밀면 다음 컷, 오른쪽으로 밀면 이전 컷)
       v9.01 — 한 번 밀면 «딱 한 컷»만.
       예전엔 paint() 가 돌 때마다 같은 #mcBody 에 리스너를 또 붙여서,
       세 번째 컷부터는 한 번 밀어도 +2, +3 컷씩 슥슥 날아갔다 (정현호 님 제보).
       → 리스너는 뷰어를 열 때 한 번만 붙이고(body._mcSwipe), 컷 수·탭은 그때그때 읽는다. */
    if (!body._mcSwipe) {
      body._mcSwipe = 1;
      var bx = 0, by = 0, bl = '', bt = 0;
      body.addEventListener('touchstart', function (e) {
        if (ST.tab !== 'read' || e.touches.length !== 1) return;
        var tg = e.target;
        if (tg && tg.closest && tg.closest('button,a,input,textarea')) return;
        bx = e.touches[0].clientX; by = e.touches[0].clientY; bl = ''; bt = Date.now();
      }, { passive: true });
      body.addEventListener('touchmove', function (e) {
        if (ST.tab !== 'read' || e.touches.length !== 1) return;
        var dx = e.touches[0].clientX - bx, dy = e.touches[0].clientY - by;
        if (!bl && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) bl = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';
      }, { passive: true });
      body.addEventListener('touchend', function (e) {
        if (ST.tab !== 'read' || bl !== 'x') return;
        var t = e.changedTouches && e.changedTouches[0]; if (!t) return;
        var dx = t.clientX - bx;
        if (Math.abs(dx) < 44 || Date.now() - bt > 1400) return;
        var list = eps(), cur = list[ST.ep]; if (!cur) return;
        var n = (cur.panels || []).length;
        if (n < 2) return;
        /* 한 제스처 = 한 컷 (±1) — 이벤트가 겹쳐 들어와도 더는 넘기지 않는다 */
        var k = (ST.panel || 0) + (dx < 0 ? 1 : -1);
        k = Math.max(0, Math.min(n - 1, k));
        if (k === ST.panel) return;
        ST.panel = k; paint();
      }, { passive: true });
    }
    body.querySelectorAll('[data-mcp]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var dir = b.getAttribute('data-mcp');
        var n = (ep.panels || []).length;
        if (dir === 'next' && ST.panel < n - 1) ST.panel++;
        else if (dir === 'prev' && ST.panel > 0) ST.panel--;
        paint();
      });
    });
    var done = body.querySelector('#mcDone');
    if (done) {
      done.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var n = grant(ep);
        if (n > 0) lightBadge('dj', '만화 완료');
        paint();
        var box = MASK && MASK.querySelector('.mc-done.on .mc-done-tx');
        if (box && n > 0) box.classList.add('pop');
        try { paintDone(); } catch (err) { /* noop */ }
        /* v8.50 — 캐릭터 동그라미 대신 YH STUDIO 폭죽 점수 획득 연출 */
        if (n > 0 && window.YHAward && window.YHAward.play) {
          window.YHAward.play({
            points: n,
            sub: '음악 역사 연재 만화 · 시리즈 1 힙합 ' + (ep.no || 1) + '화',
            tag: '연재 만화 완료',
            cta: '계속 읽기'
          });
        } else {
          try {
            if (window.YHProfile && YHProfile.toast) YHProfile.toast('이미 받은 포인트예요');
          } catch (err) { /* noop */ }
        }
        if (box && n > 0) { try { box.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (err) { /* noop */ } }
      });
    }
    var draw = body.querySelector('#mcDraw');
    if (draw) {
      draw.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        if (draw.disabled) return;
        var ids = ep.card_ids || []; if (!ids.length) return;
        var pick = ids[Math.floor(Math.random() * ids.length)];
        S.cards[pick] = true;
        S.draws[ep.id] = (S.draws[ep.id] || 0) + 1;
        S.lastCard = pick;
        saveS();
        lightBadge('graffiti', '카드 뽑기');
        paint();
        var st = MASK && MASK.querySelector('#mcGStage');
        if (st) { st.classList.add('flip'); }
      });
    }
  }

  /* ---------------------------------------------------------------- 🗺️ 지역
     미국 지도(라이트업 잉글리시와 같은 50개 주 경로) 위에 이 만화의 사건을 핀으로 꽂는다.
     읽은 화의 핀은 금빛, 아직 안 읽은 화는 흐린 회색. 핀을 누르면 그 화로 돌아간다. */
  function vMap(ep) {
    var shapes = window.YH_US_SHAPES || '';
    if (!shapes) return '<p class="mc-lead">지도를 불러오는 중…</p>';
    var list = eps().filter(function (e) { return e.place && e.place.st; });
    var vb = window.YH_US_VIEWBOX || '0 0 340 208';
    var pins = list.map(function (e) {
      var pl = e.place, open = !!S.done[e.id];
      return '<g class="mc-pin' + (open ? ' on' : '') + (e.id === ep.id ? ' cur' : '') + '" data-mcmapgo="' + e.id + '" ' +
        'data-no="' + (e.no || 1) + '" data-cur="' + (e.id === ep.id ? '1' : '0') + '" ' +
        'data-st="' + esc(pl.st) + '" data-fx="' + (pl.cx || 0.5) + '" data-fy="' + (pl.cy || 0.5) + '"' +
        (pl.lat != null && pl.lon != null ? ' data-lat="' + pl.lat + '" data-lon="' + pl.lon + '"' : '') + '>' +
        '<g class="mc-pin-ring"><circle r="8" fill="none" stroke="#ffd979" stroke-width="1.6"></circle>' +
          '<circle r="8" fill="none" stroke="#ffd979" stroke-width="1.6"></circle>' +
          '<circle r="8" fill="none" stroke="#ffd979" stroke-width="1.6"></circle></g>' +
        '<circle class="mc-pin-h" r="9"></circle>' +
        '<circle class="mc-pin-d" r="3.4"></circle>' +
        '<text class="mc-pin-t" y="-11" text-anchor="middle">' + (e.no || 1) + '화</text>' +
      '</g>';
    }).join('');
    var cur = ep.place || {};
    return '<p class="mc-lead">이 시리즈의 사건이 일어난 곳 — 핀을 누르면 그 화로 돌아갑니다.</p>' +
      '<div class="mc-map"><svg viewBox="' + vb + '" class="mc-mapsvg" data-vb="' + vb + '" role="img" aria-label="미국 지도 — 사건이 일어난 지역">' +
        '<defs><linearGradient id="mcPinG" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#ffe9ae"/><stop offset="1" stop-color="#e0a83c"/></linearGradient></defs>' +
        '<g class="mc-zoom">' +
          '<g class="mc-states">' + shapes + '</g>' +
          '<g class="mc-pins">' + pins + '</g>' +
        '</g>' +
      '</svg>' +
      '<span class="mc-map-hint" id="mcMapHint">' + esc(cur.city_ko || '') + ' 으로 줌인 중…</span></div>' +
      '<div class="mc-mapbtns"><button class="mc-btn" type="button" data-mczoom="all">🇺🇸 전체 지도 보기</button>' +
      '<button class="mc-btn" type="button" data-mczoom="cur">📍 이번 화 지역</button></div>' +
      (cur.city_ko ? '<div class="mc-mapcard"><b>' + esc(cur.city_ko) + '</b>' +
        '<span>' + esc(cur.spot_ko || '') + '</span><p>' + esc(cur.summary_ko || '') + '</p>' +
        '<em>지금 화 · ' + esc(ep.label_ko || '') + '</em></div>' : '') +
      '<p class="mc-note">핀이 흐린 화는 아직 안 읽은 화예요 — 읽고 완료하면 금빛으로 바뀝니다.</p>';
  }
  /* v8.80 — 주(州)의 실제 위·경도 경계 (GeoJSON 50개 주 + DC·PR)
     핀은 화의 장소 위·경도(lat·lon)를 그 주의 경계 상자 안 비율로 바꿔 꽂는다.
     예전에는 손으로 적은 fx·fy 라서 1화가 캐나다, 2화가 대서양에 떠 있었다. */
  var ST_LL = {
    AL: [-88.47, 30.25, -84.89, 35.00], AR: [-94.62, 33.00, -89.73, 36.50],
    AZ: [-114.82, 31.33, -109.04, 37.01], CA: [-124.41, 32.54, -114.14, 42.01],
    CO: [-109.06, 36.99, -102.04, 41.00], CT: [-73.73, 40.99, -71.80, 42.05],
    DC: [-77.12, 38.79, -76.91, 38.99], DE: [-75.79, 38.45, -75.05, 39.83],
    FL: [-87.63, 25.12, -80.03, 31.00], GA: [-85.61, 30.36, -80.89, 35.00],
    IA: [-96.63, 40.38, -90.14, 43.50], ID: [-117.24, 42.00, -111.05, 49.00],
    IL: [-91.51, 36.98, -87.50, 42.51], IN: [-88.06, 37.79, -84.80, 41.76],
    KS: [-102.05, 36.99, -94.61, 40.00], KY: [-89.42, 36.50, -81.97, 39.10],
    LA: [-94.04, 29.01, -89.00, 33.02], MA: [-73.51, 41.50, -69.94, 42.89],
    MD: [-79.49, 37.91, -75.05, 39.72], ME: [-71.08, 43.06, -66.98, 47.46],
    MI: [-90.42, 41.69, -82.41, 48.17], MN: [-97.23, 43.50, -89.62, 49.38],
    MO: [-95.77, 36.00, -89.13, 40.62], MS: [-91.64, 30.18, -88.10, 35.00],
    MT: [-116.05, 44.39, -104.04, 49.00], NC: [-84.32, 33.85, -75.72, 36.59],
    ND: [-104.05, 45.93, -96.56, 49.00], NE: [-104.05, 40.00, -95.31, 43.00],
    NH: [-72.54, 42.70, -70.70, 45.30], NJ: [-75.56, 38.99, -73.90, 41.36],
    NM: [-109.05, 31.33, -103.00, 37.00], NV: [-120.00, 35.00, -114.04, 42.00],
    NY: [-79.76, 40.54, -72.10, 45.02], OH: [-84.82, 38.42, -80.52, 41.98],
    OK: [-103.00, 33.64, -94.43, 37.00], OR: [-124.55, 41.99, -116.46, 46.26],
    PA: [-80.52, 39.72, -74.70, 42.27], RI: [-71.86, 41.32, -71.12, 42.02],
    SC: [-83.34, 32.03, -78.54, 35.20], SD: [-104.06, 42.49, -96.43, 45.94],
    TN: [-90.31, 34.98, -81.68, 36.68], TX: [-106.64, 25.89, -93.53, 36.50],
    UT: [-114.05, 37.00, -109.04, 42.00], VA: [-83.67, 36.54, -75.24, 39.46],
    VT: [-73.44, 42.73, -71.49, 45.01], WA: [-124.71, 45.55, -116.92, 49.00],
    WI: [-92.89, 42.49, -87.03, 46.96], WV: [-82.62, 37.20, -77.72, 40.64],
    WY: [-111.05, 41.00, -104.05, 45.00]
  };
  /* 위·경도 → 그 주의 경계 상자 안 비율(0~1). 상자가 없으면 null */
  function llFrac(st, lat, lon) {
    var B = ST_LL[st];
    if (!B || !isFinite(lat) || !isFinite(lon)) return null;
    var fx = (lon - B[0]) / (B[2] - B[0]);
    var fy = (B[3] - lat) / (B[3] - B[1]);
    if (!isFinite(fx) || !isFinite(fy)) return null;
    return [Math.max(0, Math.min(1, fx)), Math.max(0, Math.min(1, fy))];
  }
  /* 핀 자리 — 주 경로의 실제 경계 상자 안에, 화의 위·경도대로 놓는다 */
  function placePins(root) {
    var svg = root.querySelector('.mc-mapsvg');
    if (!svg) return;
    var taken = [];
    Array.prototype.forEach.call(svg.querySelectorAll('[data-mcmapgo]'), function (g) {
      var st = g.getAttribute('data-st');
      var path = svg.querySelector('.mc-states path[data-st="' + st + '"]');
      if (!path) return;
      var b = null;
      try { b = path.getBBox(); } catch (e) { b = null; }
      if (!b) return;
      var fr = llFrac(st, parseFloat(g.getAttribute('data-lat')), parseFloat(g.getAttribute('data-lon')));
      var fx = fr ? fr[0] : (parseFloat(g.getAttribute('data-fx')) || 0.5);
      var fy = fr ? fr[1] : (parseFloat(g.getAttribute('data-fy')) || 0.5);
      var x = b.x + b.width * fx, y = b.y + b.height * fy;
      /* 같은 동네에 화가 겹치면 — 지도에서 몇 km 안쪽으로만 살짝 비켜 놓는다 */
      var guard = 0;
      while (guard++ < 18 && taken.some(function (q) { return Math.abs(q[0] - x) < 5 && Math.abs(q[1] - y) < 4; })) {
        var ang = 2.399 * guard;                      /* 황금각 — 규칙적으로 퍼진다 */
        x += Math.cos(ang) * 4;
        y += Math.sin(ang) * 3;
      }
      taken.push([x, y]);
      g.__pos = [x, y];
      g.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')');
    });
  }

  /* ======================================================================
     v8.76 — 🗺️ 지역 탭 연출
       · 들어가면 미국 전체 지도 → 그 화의 지역(동부/서부…)으로 부드럽게 줌인
       · 이전 화 핀부터 짧은 시차로 톡톡 꽂히고(팅팅), 마지막에 현재 화 핀이 반짝반짝
       · 아직 안 온 화 핀은 맨 뒤에 흐리게
     ====================================================================== */
  var MAPT = [];
  function clearMapT() { for (var i = 0; i < MAPT.length; i++) clearTimeout(MAPT[i]); MAPT = []; }
  function setVB(svg, vb) { svg.setAttribute('viewBox', vb.map(function (v) { return Math.round(v * 100) / 100; }).join(' ')); }
  function baseVB(svg) {
    var v = (svg.getAttribute('data-vb') || '0 0 340 208').trim().split(/\s+/).map(Number);
    if (v.length !== 4 || !isFinite(v[2]) || !v[2]) return [0, 0, 340, 208];
    return v;
  }
  function animateVB(svg, to, dur, done) {
    var from = (svg.getAttribute('viewBox') || '').trim().split(/\s+/).map(Number);
    if (from.length !== 4) from = baseVB(svg);
    var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
    function step(t) {
      var now = (window.performance && performance.now) ? t : Date.now();
      var k = Math.min(1, Math.max(0, (now - t0) / dur));
      var e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      setVB(svg, [0, 1, 2, 3].map(function (i) { return from[i] + (to[i] - from[i]) * e; }));
      if (k < 1) requestAnimationFrame(step); else if (done) done();
    }
    requestAnimationFrame(step);
  }
  function regionBox(svg, ep) {
    var full = baseVB(svg);
    var st = (ep.place || {}).st;
    var p = st ? svg.querySelector('.mc-states path[data-st="' + st + '"]') : null;
    var b = null;
    if (p) { try { b = p.getBBox(); } catch (e) { b = null; } }
    /* 이 화의 주(州) 경계 + 핀이 모두 들어오는 상자 */
    var xs = [], ys = [];
    if (b && b.width) { xs.push(b.x, b.x + b.width); ys.push(b.y, b.y + b.height); }
    Array.prototype.forEach.call(svg.querySelectorAll('[data-mcmapgo]'), function (g) {
      var pos = g.__pos;
      if (pos) { xs.push(pos[0]); ys.push(pos[1]); }
    });
    if (!xs.length) return b && b.width ? [b.x - 40, b.y - 40, b.width + 80, b.height + 80] : null;
    var minx = Math.min.apply(null, xs), maxx = Math.max.apply(null, xs);
    var miny = Math.min.apply(null, ys), maxy = Math.max.apply(null, ys);
    var w = maxx - minx, h = maxy - miny;
    var pad = Math.max(w, h) * 0.55 + 12;
    var box = [minx - pad, miny - pad, w + pad * 2, h + pad * 2];
    /* 너무 당겨서 확대하지 않는다 — 최소 창은 전체 지도의 34% */
    var minW = full[2] * 0.34, minH = full[3] * 0.34;
    if (box[2] < minW) { box[0] -= (minW - box[2]) / 2; box[2] = minW; }
    if (box[3] < minH) { box[1] -= (minH - box[3]) / 2; box[3] = minH; }
    if (box[2] > full[2]) { box[0] = full[0]; box[2] = full[2]; }
    if (box[3] > full[3]) { box[1] = full[1]; box[3] = full[3]; }
    if (box[0] < full[0]) box[0] = full[0];
    if (box[1] < full[1]) box[1] = full[1];
    if (box[0] + box[2] > full[0] + full[2]) box[0] = full[0] + full[2] - box[2];
    if (box[1] + box[3] > full[1] + full[3]) box[1] = full[1] + full[3] - box[3];
    return box;
  }
  /* 겹친 핀은 작은 원 위에 나눠 놓는다 — 같은 지점에 화가 겹치지 않게 */
  function spreadPins(svg) {
    var pins = Array.prototype.slice.call(svg.querySelectorAll('[data-mcmapgo]')).filter(function (g) { return !!g.__pos; });
    var items = pins.map(function (g) { return { g: g, x: g.__pos[0], y: g.__pos[1], done: 0 }; });
    items.forEach(function (it) {
      if (it.done) return;
      it.done = 1;
      var grp = [it];
      items.forEach(function (o) {
        if (o.done) return;
        if (Math.abs(o.x - it.x) < 7 && Math.abs(o.y - it.y) < 6) { grp.push(o); o.done = 1; }
      });
      if (grp.length < 2) return;
      var cx = 0, cy = 0;
      grp.forEach(function (g) { cx += g.x; cy += g.y; });
      cx /= grp.length; cy /= grp.length;
      var R = 4 + grp.length * 1.3;
      grp.forEach(function (g, i) {
        var a = -Math.PI / 2 + (i * 2 * Math.PI / grp.length);
        var nx = cx + Math.cos(a) * R, ny = cy + Math.sin(a) * R * 0.82;
        g.x = nx; g.y = ny;
        g.g.__pos = [nx, ny];
        g.g.setAttribute('transform', 'translate(' + nx.toFixed(2) + ' ' + ny.toFixed(2) + ')');
      });
    });
  }
  function mapIntro(root, ep) {
    clearMapT();
    var svg = root.querySelector('.mc-mapsvg');
    if (!svg) return;
    spreadPins(svg);
    var full = baseVB(svg);
    var pins = Array.prototype.slice.call(svg.querySelectorAll('[data-mcmapgo]'));
    if (!pins.length) return;
    pins.forEach(function (g) { g.classList.add('mc-off'); g.classList.remove('mc-pop', 'mc-ping'); });
    setVB(svg, full);
    var target = regionBox(svg, ep) || full;
    var curNo = +(ep.no || 1);
    var cur = pins.filter(function (g) { return g.getAttribute('data-cur') === '1'; })[0] || null;
    var past = pins.filter(function (g) { return g !== cur && +g.getAttribute('data-no') < curNo; })
      .sort(function (a, b) { return +a.getAttribute('data-no') - +b.getAttribute('data-no'); });
    var future = pins.filter(function (g) { return g !== cur && +g.getAttribute('data-no') > curNo; });
    MAPT.push(setTimeout(function () { animateVB(svg, target, 950); }, 200));
    var t = 560;
    past.forEach(function (g) {
      MAPT.push(setTimeout(function () {
        g.classList.remove('mc-off'); g.classList.add('mc-pop');
      }, t));
      t += 175;
    });
    if (cur) {
      MAPT.push(setTimeout(function () {
        cur.classList.remove('mc-off'); cur.classList.add('mc-pop');
      }, t));
      MAPT.push(setTimeout(function () {
        cur.classList.add('mc-ping');
        var hint = root.querySelector('#mcMapHint');
        if (hint) hint.textContent = ((ep.place || {}).city_ko || '') + ' · ' + (ep.label_ko || '') + ' 핀';
      }, t + 320));
      t += 340;
    }
    future.forEach(function (g, i) {
      MAPT.push(setTimeout(function () {
        g.classList.remove('mc-off'); g.classList.add('mc-future');
      }, t + 120 + i * 60));
    });
  }

  /* ======================================================================
     v8.76 — 🃏 보유 카드 3D 뒤집기 팝업 (인물 도감 상세 그대로)
     ====================================================================== */
  function codexByCard(c) {
    var list = (D && D.codex) || [];
    for (var i = 0; i < list.length; i++) {
      var x = list[i];
      if (x.img && c.img && x.img === c.img) return x;
      if (x.id && c.id && (c.id === x.id || c.id.indexOf(x.id) === 0)) return x;
    }
    return null;
  }
  function openCardPop(id) {
    var c = cardOf(id);
    if (!c) return;
    var x = codexByCard(c) || {};
    var ep = null, all = eps();
    for (var i = 0; i < all.length; i++) if (+(all[i].no || 0) === +(c.from_ep || 0)) ep = all[i];
    var mask = document.createElement('div');
    mask.className = 'mc-flipmask';
    mask.innerHTML =
      '<div class="mc-flip" role="dialog" aria-modal="true" aria-label="' + esc(c.name_ko) + ' 카드">' +
        '<button class="mc-flip-x" type="button" aria-label="닫기">✕</button>' +
        '<div class="mc-flip-in">' +
          '<div class="mc-flip-face mc-flip-front"><img src="' + esc(c.img) + '" alt=""></div>' +
          '<div class="mc-flip-face mc-flip-back">' +
            '<div class="mc-flip-ph"><img src="' + esc(c.img) + '" alt="' + esc(c.name_ko) + '"></div>' +
            '<span class="mc-flip-rar">' + esc(c.rarity || '') + '</span>' +
            '<div class="mc-flip-b">' +
              '<h4>' + esc(x.name_ko || c.name_ko) + '</h4>' +
              /* v9.01 — 카드 팝업도 한국어만 */
              (x.role_ko ? '<span class="role">' + esc(x.role_ko) + '</span>' : '') +
              '<p>' + esc(x.bio_ko || c.sub_ko || '') + '</p>' +
              ((x.tags && x.tags.length) ? '<div class="mc-flip-tags">' + x.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
              (ep ? '<p class="from">' + esc(ep.label_ko || '') + ' 「' + esc(ep.title_ko) + '」에서 해금</p>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(mask);
    requestAnimationFrame(function () { mask.querySelector('.mc-flip').classList.add('open'); });
    function close() {
      var f = mask.querySelector('.mc-flip');
      if (f) f.classList.remove('open');
      setTimeout(function () { if (mask.parentNode) mask.parentNode.removeChild(mask); }, 300);
      document.removeEventListener('keydown', onEsc);
    }
    function onEsc(e) { if (e.key === 'Escape') close(); }
    mask.addEventListener('click', function (e) { if (e.target === mask) close(); });
    var xb = mask.querySelector('.mc-flip-x');
    if (xb) xb.addEventListener('click', function (e) { e.stopPropagation(); close(); });
    document.addEventListener('keydown', onEsc);
  }

  /* ---------------------------------------------------------------- 시작 */
  function boot() {
    if (D || LOADING) return;
    LOADING = true;
    fetch('data/music-comics.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (j) {
        D = j; LOADING = false;
        inject();
        setInterval(inject, 2000);
      })
      .catch(function () { LOADING = false; setTimeout(boot, 4000); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.YHComics = { open: function () { if (D) open(latestIdx()); else boot(); },
    data: function () { return D; },
    /* v9.01 — YHNav(뒤로가기)용: 만화가 떠 있는지 / 만화만 닫기 / 인물 카드만 닫기 */
    isOpen: isOpen, close: close, closeCard: closeCardPop };
})();
