/* ==========================================================================
   v8.46 · 📚 음악 역사 연재 만화
   · data/music-comics.json 하나로 화면·도감·관계도·추천곡·카드가 모두 만들어진다
   · 새 화는 JSON episodes 에 한 칸 추가하면 자동으로 최신 화가 된다 (앱 본체 수정 없음)
   ========================================================================== */
(function () {
  'use strict';
  var KEY = 'yhComicV1';
  var D = null, ST = { ep: 0, panel: 0, tab: 'read' }, MASK = null, LOADING = false;

  function loadS() {
    var o = {};
    try { o = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { o = {}; }
    o.seen = o.seen || {}; o.done = o.done || {}; o.cards = o.cards || {}; o.draws = o.draws || {};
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

  /* ---------------------------------------------------------------- 입구 */
  function shortTitle(ep) { return (ep.label_ko ? ep.label_ko + ' · ' : '') + ep.title_ko; }

  function mkEntry(id) {
    var ep = eps()[latestIdx()]; if (!ep) return null;
    var se = seriesOf(ep.series) || {};
    var b = document.createElement('button');
    b.type = 'button'; b.id = id || 'mcEntryHome'; b.className = 'mc-entry';
    b.innerHTML = '<span class="mc-e-em">📚</span>' +
      '<span class="mc-e-tx"><b>음악 역사 연재 만화</b>' +
      '<span>' + esc(shortTitle(ep)) + '</span>' +
      '<em>' + esc(se.title_ko || '시리즈 1') + ' · ' + (ep.no || 1) + '/' + (se.plan_total || 16) + '화</em></span>' +
      '<span class="mc-e-go">읽기 ›</span>';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(latestIdx()); });
    return b;
  }
  function mkBand() {
    var ep = eps()[latestIdx()]; if (!ep) return null;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'mcEntryWorld'; b.className = 'mc-band';
    b.innerHTML = '<b>📚 음악 역사 연재 만화</b><span>' + esc(ep.label_ko || '') + ' 열기 ›</span>';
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

  var TABS = [
    { id: 'read', em: '📖', label: '만화' },
    { id: 'codex', em: '🃏', label: '인물 도감' },
    { id: 'rel', em: '🕸️', label: '관계도' },
    { id: 'track', em: '🎧', label: '추천곡' },
    { id: 'card', em: '🎴', label: '카드' }
  ];

  function paint() {
    if (!MASK) return;
    var list = eps(), ep = list[ST.ep]; if (!ep) return;
    var se = seriesOf(ep.series) || {};
    MASK.querySelector('#mcHdTop').textContent = '📚 ' + (se.title_ko || '음악 역사 연재 만화');
    MASK.querySelector('#mcHdTitle').textContent = shortTitle(ep);
    MASK.querySelector('#mcProg').textContent = (ep.no || 1) + ' / ' + (se.plan_total || 16);
    var tabs = MASK.querySelector('#mcTabs');
    tabs.innerHTML = TABS.map(function (t) {
      return '<button type="button" data-mctab="' + t.id + '"' + (ST.tab === t.id ? ' class="on"' : '') + '>' +
        '<em>' + t.em + '</em>' + esc(t.label) + '</button>';
    }).join('');
    tabs.querySelectorAll('[data-mctab]').forEach(function (b) {
      b.addEventListener('click', function () { ST.tab = b.getAttribute('data-mctab'); paint(); });
    });
    var body = MASK.querySelector('#mcBody');
    if (ST.tab === 'read') body.innerHTML = vRead(ep);
    else if (ST.tab === 'codex') body.innerHTML = vCodex(ep);
    else if (ST.tab === 'rel') body.innerHTML = vRel();
    else if (ST.tab === 'track') body.innerHTML = vTrack(ep);
    else body.innerHTML = vCard(ep);
    wire(ep, body);
    body.scrollTop = 0;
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
    if (allSeen && !S.done[ep.id]) { S.done[ep.id] = true; saveS(); }
    var dots = ps.map(function (_, n) { return '<i class="' + (n === i ? 'on' : '') + '"></i>'; }).join('');
    return '' +
      '<div class="mc-panel">' +
        '<span class="mc-no">' + (i + 1) + ' / ' + ps.length + '</span>' +
        '<img src="' + esc(p.img) + '" alt="' + esc(ep.title_ko) + ' ' + (i + 1) + '컷" decoding="async">' +
        '<div class="mc-nav"><button type="button" data-mcp="prev" aria-label="이전 컷"></button>' +
        '<button type="button" data-mcp="next" aria-label="다음 컷"></button></div>' +
      '</div>' +
      '<div class="mc-say"><p>' + esc(p.ko) + '</p>' +
        (p.en ? '<p class="mc-en">' + esc(p.en) + '</p>' : '') +
        '<p class="mc-hint">화면 왼쪽을 누르면 이전 컷, 오른쪽을 누르면 다음 컷이에요.</p></div>' +
      '<div class="mc-move">' +
        '<button type="button" data-mcp="prev"' + (i === 0 ? ' disabled' : '') + '>← 이전 컷</button>' +
        '<button type="button" class="pri" data-mcp="next"' + (i === ps.length - 1 ? ' disabled' : '') + '>다음 컷 →</button>' +
      '</div>' +
      '<div class="mc-dots">' + dots + '</div>' +
      (allSeen ? '<p class="mc-lead" style="margin-top:12px">✅ 이번 화를 끝까지 읽었어요. <b>카드</b> 탭에서 뽑기를 해 보세요.</p>' :
        '<p class="mc-lead" style="margin-top:12px">' + (ep.points_reward ? '끝까지 읽으면 <b>' + ep.points_reward + 'P</b>와 카드 뽑기 1장이 열립니다.' : '') + '</p>');
  }

  /* --- 인물 도감 --- */
  function vCodex(ep) {
    var unlocked = ep.codex_unlock || ep.cast || [];
    var all = (D.codex || []);
    var latestNo = ep.no || 1;
    var html = '<p class="mc-lead">이 만화에 나온 인물만 열립니다. 아직 나오지 않은 인물은 잠겨 있어요.</p><div class="mc-cd">';
    all.forEach(function (c) {
      var openNow = (unlocked.indexOf(c.id) >= 0) || ((c.from_ep || 99) <= latestNo && S.done[eps()[ST.ep].id]);
      var isOpen = (unlocked.indexOf(c.id) >= 0);
      html += '<div class="mc-cd-card' + (isOpen ? '' : ' locked') + '">' +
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
      : '<span class="mc-g-back">🎴</span>';
    var html = '<p class="mc-lead">' + esc((D.ui || {}).reward_note_ko || '') + '</p>' +
      '<div class="mc-gacha">' +
        '<div class="mc-g-stage" id="mcGStage">' + stage + '</div>' +
        '<button class="mc-btn" type="button" id="mcDraw"' + ((!done || drawn >= 1) ? ' disabled' : '') + '>' +
          (done ? (drawn >= 1 ? '오늘 뽑기 완료' : '🎴 카드 1장 뽑기') : '🔒 1화를 끝까지 읽으면 열려요') + '</button>' +
        '<p>' + (done ? '이번 화 보상 뽑기 1회' : '아직 다 읽지 않았어요') + ' · 보유 카드 ' + Object.keys(got).length + '장</p>' +
      '</div>';
    var own = (D.cards || []).filter(function (c) { return got[c.id]; });
    if (own.length) {
      html += '<div class="mc-own">' + own.map(function (c) {
        return '<figure><img src="' + esc(c.img) + '" alt="' + esc(c.name_ko) + '"><figcaption>' + esc(c.name_ko) + '</figcaption></figure>';
      }).join('') + '</div>';
    }
    return html;
  }

  /* --- 이벤트 --- */
  function wire(ep, body) {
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
        paint();
        var st = MASK && MASK.querySelector('#mcGStage');
        if (st) { st.classList.add('flip'); }
      });
    }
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
  window.YHComics = { open: function () { if (D) open(latestIdx()); else boot(); }, data: function () { return D; } };
})();
