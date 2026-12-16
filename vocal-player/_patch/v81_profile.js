/* =====================================================================
   v8.1 · 👤 내 프로필 — 오리지널 싱어 8종 + 🎸 밴드 5명 무대
   · 기기 안(localStorage)에만 저장 — 서버로 아무것도 안 보낸다
   · 메인 뷰는 밴드 무대 + 프로필 전환 + 메뉴 4개 (모두 팝업)
   ===================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function clamp(n, a, b) { n = Math.round(Number(n) || 0); return n < a ? a : (n > b ? b : n); }

  /* ==================================================================
     🎤 캐릭터 — 오리지널 8등신 싱어 8종 + 아기 호랑이
     ================================================================== */
  var CHAR = [
    { id: 'tiger',  name: '아기 호랑이', tag: '스튜디오 마스코트', img: 'img/pet-tiger.webp' },
    { id: 'noah',   name: '노아 Noah',  tag: '감성 팝 보컬',      img: 'img/singers/noah.webp' },
    { id: 'roa',    name: '로아 Roa',   tag: '시크 K-POP 싱어',   img: 'img/singers/roa.webp' },
    { id: 'leo',    name: '레오 Leo',   tag: '댄스 보컬',         img: 'img/singers/leo.webp' },
    { id: 'sera',   name: '세라 Sera',  tag: '파워풀 디바',       img: 'img/singers/sera.webp' },
    { id: 'fred',   name: '프레드 Fred', tag: '록 스타',          img: 'img/singers/fred.webp' },
    { id: 'julian', name: '줄리안 Julian', tag: '로큰롤 퍼포머',  img: 'img/singers/julian.webp' },
    { id: 'soul',   name: '소울 Soul',  tag: '맑은 보컬 소녀',    img: 'img/singers/soul.webp' },
    { id: 'eden',   name: '이든 Eden',  tag: '리듬 보컬',         img: 'img/singers/eden.webp' }
  ];
  /* 예전 동물 아바타 저장은 아기 호랑이로 잇는다 */
  var ALIAS = {
    cat: 'tiger', dog: 'tiger', bunny: 'tiger', capybara: 'tiger', panda: 'tiger',
    quokka: 'tiger', redpanda: 'tiger', otter: 'tiger', penguin: 'tiger', alpaca: 'tiger',
    rabbit: 'tiger', fox: 'tiger', bear: 'tiger', rat: 'tiger'
  };
  function charOf(id) {
    id = ALIAS[id] || id;
    for (var i = 0; i < CHAR.length; i++) { if (CHAR[i].id === id) return CHAR[i]; }
    return CHAR[0];
  }
  function chrImg(id, cls) {
    var c = charOf(id);
    return '<span class="chr' + (cls ? ' ' + cls : '') + '"><img src="' + c.img + '" alt="' + esc(c.name) + '" decoding="async"></span>';
  }

  /* 🎸 밴드 멤버 5명 */
  var BAND = [
    { id: 'drummer',     name: '드러머 카일',      em: '🥁', pos: 'drummer', price: 120, d: '무대 뒤에서 박자를 잡아요' },
    { id: 'guitarist',   name: '기타리스트 제이',  em: '🎸', pos: 'guitar',  price: 90,  d: '리프로 무대를 채워요' },
    { id: 'bassist',     name: '베이시스트 빈',    em: '🎸', pos: 'bass',    price: 90,  d: '저음을 단단히 받쳐요' },
    { id: 'keyboardist', name: '키보디스트 유나',  em: '🎹', pos: 'key',     price: 80,  d: '화음과 분위기를 얹어요' },
    { id: 'chorus',      name: '코러스 하린',      em: '🎤', pos: 'chorus',  price: 70,  d: '옆에서 화음을 받쳐요' }
  ];
  function bandOf(id) {
    for (var i = 0; i < BAND.length; i++) { if (BAND[i].id === id) return BAND[i]; }
    return null;
  }

  /* ---------------- 3단계 진화 (아기 · 연습생 · 마스터) ---------------- */
  var STAGES = [
    { n: 1, em: '🐣', name: '아기', min: 0, max: 150, tip: '첫 발성 중' },
    { n: 2, em: '🎧', name: '연습생', min: 150, max: 300, tip: '매일 연습 중' },
    { n: 3, em: '👑', name: '마스터', min: 300, max: 500, tip: '무대 위의 어른' }
  ];
  function stageOf(total) {
    if (total >= 300) return STAGES[2];
    if (total >= 150) return STAGES[1];
    return STAGES[0];
  }

  /* ==================================================================
     저장소 — 프로필 (기기 안)
     ================================================================== */
  var KEY = 'yhProfV74';
  var NS = ['yhDailyV6', 'yhRapV73', 'yhFavV72', 'vpRhythmV24', 'yhOtlV74', 'yhFlowV80'];
  var DB = { v: 1, active: '', list: [], data: {} };
  try {
    var raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (raw && Array.isArray(raw.list)) {
      DB.v = 1;
      DB.active = raw.active || '';
      DB.list = raw.list.filter(function (p) { return p && p.id && p.name; });
      DB.data = (raw.data && typeof raw.data === 'object') ? raw.data : {};
    }
  } catch (e) { /* noop */ }
  function saveDB() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { /* noop */ } }

  function readJSON(k) {
    try { var v = localStorage.getItem(k); return v == null ? null : JSON.parse(v); } catch (e) { return null; }
  }
  function snapshotKeys() {
    var o = {};
    NS.forEach(function (k) {
      try { var v = localStorage.getItem(k); if (v != null) o[k] = v; } catch (e) { /* noop */ }
    });
    return o;
  }

  /* ---------------- 지금 기록 읽기 ---------------- */
  function readDaily() {
    var o = readJSON('yhDailyV6') || {};
    function c(t) { var m = o[t] || {}; return Object.keys(m).filter(function (k) { return !!m[k]; }).length; }
    return { r: Math.min(6, c('rhythm')), h: Math.min(6, c('harmony')), w: Math.min(6, c('world')) };
  }
  function readFlow() {
    var o = readJSON('yhFlowV80') || {};
    var st = o.st || {}, pats = 0, tests = 0, stars = 0, best = 0;
    Object.keys(st).forEach(function (k) {
      var r = st[k] || {};
      if (!r.stars) return;
      if (k.charAt(0) === 't') tests++; else pats++;
      stars += Math.min(3, +r.stars || 0);
      if (+r.best > best) best = +r.best;
    });
    return {
      pats: pats, tests: tests, stars: stars, best: clamp(best, 0, 100),
      lv: o.place ? clamp(o.place.lv, 1, 3) : 0,
      ms: o.place ? clamp(o.place.ms, 0, 999) : 999,
      placed: !!o.place
    };
  }
  function readRap() {
    var o = readJSON('yhRapV73') || {};
    var train = 0, lyric = 0, bestTap = 0, bestEar = 0;
    var d = o.done || {};
    Object.keys(d).forEach(function (k) {
      ['tap', 'lyric', 'ear'].forEach(function (m) {
        if (d[k] && d[k][m]) { train++; if (m === 'lyric') lyric++; }
      });
    });
    var sc = o.sc || {};
    Object.keys(sc).forEach(function (k) {
      var x = sc[k] || {};
      if (+x.tap > bestTap) bestTap = +x.tap;
      if (+x.ear > bestEar) bestEar = +x.ear;
    });
    var place = o.place || null;
    var fl = readFlow();
    var lvOld = place ? clamp(place.lv, 1, 6) : 0;
    var lvNew = fl.lv ? fl.lv * 2 : 0;
    var ms = 999;
    if (place) ms = Math.min(ms, clamp(place.ms, 0, 999));
    if (fl.placed) ms = Math.min(ms, fl.ms);
    return {
      train: Math.min(18, Math.max(train, fl.pats + fl.tests)), lyric: Math.min(18, lyric),
      lv: Math.max(lvOld, lvNew), ms: ms === 999 ? 0 : ms,
      bestTap: Math.max(clamp(bestTap, 0, 100), fl.best), bestEar: clamp(bestEar, 0, 100),
      tested: !!(place || fl.placed)
    };
  }
  function readFav() { var a = readJSON('yhFavV72'); return Array.isArray(a) ? a : []; }
  function readPractice() {
    var o = readJSON('vpRhythmV24') || {}, n = 0;
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (v && (v.s1 || v.s2 || v.s3)) n++;
    });
    return n;
  }
  function readOtl() {
    var o = readJSON('yhOtlV74') || {};
    return { best: clamp(o.best, 0, 100), runs: clamp(o.runs, 0, 999) };
  }

  /* ---------------- 5축 점수 ---------------- */
  function axes() {
    var d = readDaily(), rap = readRap(), fav = readFav(), prac = readPractice(), otl = readOtl();
    var favHarm = 0;
    fav.forEach(function (x) { if (x && (x.kind === 'harmony' || x.kind === 'melisma')) favHarm++; });
    var r = 100 * (0.40 * Math.min(1, d.r / 6) + 0.25 * (rap.bestTap / 100) +
                   0.20 * (otl.best / 100) + 0.15 * Math.min(1, prac / 6));
    var f = 100 * (0.28 * Math.min(1, rap.lv / 6) + 0.27 * (rap.train / 18) +
                   0.25 * (otl.best / 100) + 0.20 * (rap.ms ? Math.max(0, 1 - Math.min(rap.ms, 200) / 200) : 0));
    var p = 100 * (0.72 * Math.min(1, d.h / 6) + 0.28 * Math.min(1, favHarm / 3));
    var v = 100 * (0.40 * Math.min(1, rap.lyric / 12) + 0.22 * Math.min(1, favHarm / 3) +
                   0.20 * Math.min(1, otl.runs / 6) + 0.18 * Math.min(1, prac / 6));
    var w = 100 * (0.55 * Math.min(1, d.w / 6) + 0.25 * (rap.train / 18) + 0.20 * Math.min(1, fav.length / 8));
    return { r: clamp(r, 0, 100), f: clamp(f, 0, 100), p: clamp(p, 0, 100), v: clamp(v, 0, 100), w: clamp(w, 0, 100) };
  }
  function totalOf(a) { return a.r + a.f + a.p + a.v + a.w; }

  /* ==================================================================
     🎵 코인 — 연습 기록에서 계산 (소급 포함)
     ================================================================== */
  var COIN_START = 120;
  function earnedCoins() {
    var n = 0;
    var rap = readJSON('yhRapV73') || {};
    var d = rap.done || {}, done = 0, full = 0;
    Object.keys(d).forEach(function (k) {
      var x = d[k] || {}, c = (x.tap ? 1 : 0) + (x.lyric ? 1 : 0) + (x.ear ? 1 : 0);
      done += c;
      if (c === 3) full++;
    });
    n += done * 8 + full * 25;
    if (rap.place) n += 20;
    var flow = readJSON('yhFlowV80') || {};
    var fst = flow.st || {}, fn = 0, fstars = 0;
    Object.keys(fst).forEach(function (k) {
      var r = fst[k] || {};
      if (!r.stars) return;
      fn += (k.charAt(0) === 't') ? 2 : 1;
      fstars += Math.min(3, +r.stars || 0);
    });
    n += fn * 9 + fstars * 2;
    if (flow.place) n += 20;
    var otl = readJSON('yhOtlV74') || {};
    n += clamp(otl.runs, 0, 500) * 15;
    if (+otl.best >= 80) n += 30;
    var daily = readJSON('yhDailyV6') || {};
    ['rhythm', 'harmony', 'world'].forEach(function (t) {
      var m = daily[t] || {};
      n += Object.keys(m).filter(function (k) { return !!m[k]; }).length * 5;
    });
    return n;
  }

  /* ==================================================================
     🛍️ 무대 · 조명 · 밴드 상태
     ================================================================== */
  var STAGE_LIST = [
    { id: 'room', em: '🏠', name: '방구석 연습실', price: 0, d: '이불 위에서도 무대는 무대', cls: 'st-room' },
    { id: 'club', em: '🌃', name: '홍대 인디 클럽', price: 60, d: '보라 조명 · 좁고 뜨거운 무대', cls: 'st-club' },
    { id: 'festival', em: '🎪', name: '야외 페스티벌', price: 140, d: '밤하늘 아래 큰 무대', cls: 'st-festival' },
    { id: 'dome', em: '🏟️', name: '돔 스타디움', price: 260, d: '수만 명 앞 — 마지막 무대', cls: 'st-dome' }
  ];
  var LIGHT_LIST = [
    { id: 'basic', em: '💡', name: '기본 조명', price: 0, d: '따뜻한 연습실 불빛', cls: 'l-basic' },
    { id: 'pin', em: '🔦', name: '네온 핀조명', price: 40, d: '보라·핑크 두 줄기', cls: 'l-pin' },
    { id: 'laser', em: '🌀', name: '무빙 레이저', price: 90, d: '좌우로 흔들리는 빔', cls: 'l-laser' },
    { id: 'gold', em: '🌟', name: '골든 스포트라이트', price: 160, d: '머리 위 한 줄기 금빛', cls: 'l-gold' }
  ];

  var SHOP_KEY = 'yhCoinsV75';
  var SDB = { spent: 0, own: {}, eq: { stage: 'room', light: 'basic', members: [] } };
  (function loadShop() {
    try {
      var o = JSON.parse(localStorage.getItem(SHOP_KEY) || '{}');
      if (o && typeof o === 'object') {
        SDB.spent = Math.max(0, +o.spent || 0);
        SDB.own = (o.own && typeof o.own === 'object') ? o.own : {};
        if (o.eq) {
          SDB.eq.stage = o.eq.stage || 'room';
          SDB.eq.light = o.eq.light || 'basic';
          SDB.eq.members = Array.isArray(o.eq.members) ? o.eq.members.slice(0, 5) : [];
        }
      }
    } catch (e) { /* noop */ }
    SDB.own.stage = Array.isArray(SDB.own.stage) ? SDB.own.stage : ['room'];
    SDB.own.light = Array.isArray(SDB.own.light) ? SDB.own.light : ['basic'];
    SDB.own.member = Array.isArray(SDB.own.member) ? SDB.own.member : [];
    if (SDB.own.stage.indexOf('room') < 0) SDB.own.stage.push('room');
    if (SDB.own.light.indexOf('basic') < 0) SDB.own.light.push('basic');
    SDB.eq.members = SDB.eq.members.filter(function (id) { return SDB.own.member.indexOf(id) >= 0; });
  })();
  function saveShop() { try { localStorage.setItem(SHOP_KEY, JSON.stringify(SDB)); } catch (e) { /* noop */ } }

  function coinTotal() { return Math.max(0, COIN_START + earnedCoins() - SDB.spent); }
  function findIn(list, id) {
    for (var i = 0; i < list.length; i++) { if (list[i].id === id) return list[i]; }
    return null;
  }
  function owns(kind, id) { return (SDB.own[kind] || []).indexOf(id) >= 0; }
  function stageDef() { return findIn(STAGE_LIST, SDB.eq.stage) || STAGE_LIST[0]; }
  function lightDef() { return findIn(LIGHT_LIST, SDB.eq.light) || LIGHT_LIST[0]; }
  function bandOnStage() {
    return BAND.filter(function (b) { return SDB.eq.members.indexOf(b.id) >= 0; });
  }

  /* ==================================================================
     프로필 만들기 · 바꾸기
     ================================================================== */
  function uid() { return 'p' + Date.now().toString(36) + Math.floor(Math.random() * 90 + 10); }
  function current() {
    for (var i = 0; i < DB.list.length; i++) { if (DB.list[i].id === DB.active) return DB.list[i]; }
    return DB.list[0] || null;
  }
  function ensure() {
    if (!DB.list.length) {
      var id = uid();
      DB.list.push({ id: id, name: '연호', av: 'tiger', at: Date.now() });
      DB.data[id] = { keys: snapshotKeys(), base: axes(), at: Date.now() };
      DB.active = id;
      saveDB();
    }
    if (!current()) { DB.active = DB.list[0].id; saveDB(); }
    if (!DB.data[DB.active]) DB.data[DB.active] = { keys: snapshotKeys(), base: null, at: Date.now() };
    var p = current();
    if (p && ALIAS[p.av]) p.av = ALIAS[p.av];
    if (p && !charOf(p.av)) p.av = 'tiger';
  }
  function saveActive() {
    if (!DB.active || !DB.data[DB.active]) return;
    DB.data[DB.active].keys = snapshotKeys();
    saveDB();
  }
  function activate(id) {
    if (!DB.data[id]) return;
    if (id === DB.active) { saveActive(); paint(); return; }
    saveActive();
    var target = DB.data[id];
    NS.forEach(function (k) {
      try {
        if (target.keys && target.keys[k] != null) localStorage.setItem(k, target.keys[k]);
        else localStorage.removeItem(k);
      } catch (e) { /* noop */ }
    });
    DB.active = id;
    saveDB();
    location.reload();
  }
  function addProfile(name) {
    saveActive();
    var id = uid();
    DB.list.push({ id: id, name: name || ('프로필 ' + (DB.list.length + 1)), av: CHAR[DB.list.length % CHAR.length].id, at: Date.now() });
    DB.data[id] = { keys: {}, base: { r: 0, f: 0, p: 0, v: 0, w: 0 }, at: Date.now() };
    DB.active = id;
    saveDB();
    NS.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { /* noop */ } });
    location.reload();
  }
  function setChar(cid) {
    var p = current();
    if (!p) return;
    if (!charOf(cid)) return;
    p.av = charOf(cid).id;
    saveDB();
    paint();
    if (MODAL === 'char') refreshModal();
    syncHome();
    toast('🎤 ' + charOf(cid).name + ' — 무대에 섰어요');
  }
  function setBase() {
    if (!DB.data[DB.active]) return;
    DB.data[DB.active].base = axes();
    DB.data[DB.active].baseAt = Date.now();
    saveDB();
    paint();
    if (MODAL === 'radar') refreshModal();
    toast('📸 지금 실력을 기준점으로 저장했어요');
  }

  /* ---------------- 5축 오각형 ---------------- */
  var CX = 180, CY = 153, R = 82;
  var AX = [
    { k: 'r', em: '🥁', name: '박자·리듬', a: -90, anchor: 'middle', dx: 0, dy: -22 },
    { k: 'f', em: '🎤', name: '랩·플로우', a: -18, anchor: 'start', dx: 15, dy: -1 },
    { k: 'p', em: '🎹', name: '음정·화음', a: 54, anchor: 'start', dx: 12, dy: 13 },
    { k: 'v', em: '🗣️', name: '발성·호흡', a: 126, anchor: 'end', dx: -12, dy: 13 },
    { k: 'w', em: '📚', name: '세계관·꾸준함', a: 198, anchor: 'end', dx: -15, dy: -1 }
  ];
  function pt(i, val) {
    var a = AX[i].a * Math.PI / 180;
    var rad = R * Math.max(0, Math.min(100, val)) / 100;
    return [CX + Math.cos(a) * rad, CY + Math.sin(a) * rad];
  }
  function ptsOf(v) {
    var out = [];
    for (var i = 0; i < AX.length; i++) {
      var q = pt(i, v[AX[i].k]);
      out.push(q[0].toFixed(1) + ',' + q[1].toFixed(1));
    }
    return out.join(' ');
  }
  function radar(cur, base) {
    var grid = '';
    [20, 40, 60, 80, 100].forEach(function (g) {
      var pts = [];
      for (var i = 0; i < AX.length; i++) {
        var q = pt(i, g);
        pts.push(q[0].toFixed(1) + ',' + q[1].toFixed(1));
      }
      grid += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="#eee6fa" stroke-width="1"/>';
    });
    var spokes = '';
    for (var i = 0; i < AX.length; i++) {
      var q2 = pt(i, 100);
      spokes += '<line x1="' + CX + '" y1="' + CY + '" x2="' + q2[0].toFixed(1) + '" y2="' + q2[1].toFixed(1) +
        '" stroke="#efe7fb" stroke-width="1"/>';
    }
    var labels = '';
    AX.forEach(function (ax) {
      var a = ax.a * Math.PI / 180;
      var lx = CX + Math.cos(a) * (R + 10) + ax.dx;
      var ly = CY + Math.sin(a) * (R + 10) + ax.dy;
      labels += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + ax.anchor +
        '" font-size="10" font-weight="900" fill="#3b2a63">' + ax.em + ' ' + esc(ax.name) + '</text>';
      var val = cur[ax.k];
      labels += '<text x="' + lx.toFixed(1) + '" y="' + (ly + 14).toFixed(1) + '" text-anchor="' + ax.anchor +
        '" font-size="12.5" font-weight="900" fill="' + (val ? '#7c3aed' : '#b9b0cd') + '">' +
        (val ? val : '준비') + (val ? '<tspan font-size="7.5" fill="#a79dc2">/100</tspan>' : '') + '</text>';
    });
    var dots = '';
    for (var j = 0; j < AX.length; j++) {
      var q3 = pt(j, cur[AX[j].k]);
      dots += '<circle cx="' + q3[0].toFixed(1) + '" cy="' + q3[1].toFixed(1) + '" r="3.4" fill="#fff" stroke="#7c3aed" stroke-width="2.2"/>';
    }
    var zero = [];
    for (var z = 0; z < AX.length; z++) zero.push(CX + ',' + CY);
    return '<svg viewBox="0 0 360 274" role="img" aria-label="5축 오각형 실력 그래프 — 박자·리듬, 랩·플로우, 음정·화음, 발성·호흡, 세계관·꾸준함">' +
      '<defs><radialGradient id="pfFill" cx="50%" cy="46%" r="60%">' +
      '<stop offset="0%" stop-color="#a855f7" stop-opacity=".62"/><stop offset="100%" stop-color="#7c3aed" stop-opacity=".34"/>' +
      '</radialGradient></defs>' +
      grid + spokes +
      (base ? '<polygon points="' + ptsOf(base) + '" fill="none" stroke="#b9b0cd" stroke-width="1.7" stroke-dasharray="5 4"/>' : '') +
      '<polygon id="pfCurPoly" points="' + zero.join(' ') + '" data-to="' + ptsOf(cur) + '" fill="url(#pfFill)" ' +
      'stroke="#7c3aed" stroke-width="2.1" stroke-linejoin="round" opacity="0"/>' +
      dots + labels + '</svg>';
  }
  function stat(em, name, val, diff) {
    var d = diff ? (diff > 0 ? '+' + diff : diff < 0 ? String(diff) : '') : '';
    return '<div class="pf-stat"><span class="ps-e">' + em + '</span><span class="ps-t"><b>' + name + '</b>' +
      '<span class="pf-meter"><i style="width:' + clamp(val, 0, 100) + '%"></i></span></span>' +
      '<span class="ps-v">' + val + (d ? '<i class="' + (d.charAt(0) === '-' ? 'dn' : '') + '">' + d + '</i>' : '') + '</span></div>';
  }
  function row(em, title, sub, val) {
    return '<div class="pf-row"><span class="pr-e">' + em + '</span><span class="pr-t"><b>' + title + '</b><span>' + sub + '</span></span>' +
      '<span class="pr-v">' + val + '</span></div>';
  }

  /* ==================================================================
     메인 화면
     ================================================================== */
  var UI = { renaming: false, adding: false, from: 'home' };
  var MODAL = '';

  function bandFigureHtml() {
    var on = bandOnStage();
    if (!on.length) {
      return '<span class="pf-emptyband">🛍️ 밴드 멤버를 영입해 무대를 채워 보세요</span>';
    }
    return on.map(function (b) {
      return '<span class="pf-fig bm-' + b.pos + '"><img src="img/band/' + b.id + '.webp" alt="' + esc(b.name) + '" decoding="async"></span>';
    }).join('');
  }

  function paint() {
    var host = $('#profBody');
    if (!host) return;
    ensure();
    var p = current();
    var cur = axes();
    var base = (DB.data[p.id] && DB.data[p.id].base) || null;
    var d = readDaily(), rap = readRap(), fav = readFav(), otl = readOtl();
    var tot = totalOf(cur);
    var st = stageOf(tot);
    var baseTot = base ? totalOf({ r: base.r, f: base.f, p: base.p, v: base.v || 0, w: base.w }) : 0;
    var span = st.max - st.min;
    var prog = st.n === 3 ? 100 : clamp((tot - st.min) / span * 100, 0, 100);
    var toNext = st.n === 3 ? 0 : Math.max(0, st.max - tot);
    var sd = stageDef(), ld = lightDef();
    var bal = coinTotal();
    var cnt = bandOnStage().length;
    var c = charOf(p.av);

    var html = '';

    /* 히어로 — 밴드 무대 */
    html += '<div class="pf-bandcard">' +
      '<div class="pf-stage pf-band ' + sd.cls + '" id="pfStage">' +
      '<div class="pf-lights ' + ld.cls + '" id="pfLights"></div>' +
      bandFigureHtml() +
      '<div class="pf-lead" id="pfAv"><img src="' + c.img + '" alt="' + esc(c.name) + '" decoding="async">' +
      '<i class="pf-stg" aria-hidden="true">' + st.em + '</i></div>' +
      '<span class="pf-coin" id="pfCoin">🎵 ' + bal + '</span>' +
      '</div>' +
      '<div class="pf-hf2"><b>' + esc(p.name) + '</b>' +
      '<span>' + esc(c.name) + ' · ' + st.em + ' ' + st.name + ' 단계 · 밴드 ' + cnt + '/5</span>' +
      '<span class="pf-evo"><i style="width:' + prog.toFixed(0) + '%"></i></span>' +
      '<span class="pf-evotx">' + (st.n === 3 ? '👑 마스터 완성! · 총 ' + tot + '점' : '다음 진화까지 <span class="ev-n">' + toNext + '점</span> · 총 ' + tot + '점') + '</span>' +
      '</div></div>';

    /* 프로필 전환 */
    html += '<div class="pf-switch">' + DB.list.map(function (x) {
      return '<button class="pf-chip' + (x.id === p.id ? ' on' : '') + '" type="button" data-pf="pick" data-id="' + x.id + '">' +
        '<span class="pc-av">' + chrImg(x.av) + '</span>' + esc(x.name) + '</button>';
    }).join('') + '<button class="pf-chip add" type="button" data-pf="add">＋ 새 프로필</button></div>';

    if (UI.adding) {
      html += '<div class="pf-form"><input id="pfNewName" type="text" maxlength="10" placeholder="이름 (예: 민정)" aria-label="새 프로필 이름">' +
        '<button class="pf-btn primary" type="button" data-pf="addgo" style="flex:none;padding:11px 14px">만들기</button></div>';
    }

    /* 메뉴 4개 */
    html += '<div class="pf-menu4">' +
      '<button class="pf-mbtn prim" type="button" data-pfmodal="char"><em>🎤</em><b>캐릭터 바꾸기</b><span>싱어 8종 + 아기 호랑이</span></button>' +
      '<button class="pf-mbtn" type="button" data-pfmodal="shop"><em>🛍️</em><b>무대 · 조명 · 밴드 샵</b><span>🎵 코인으로 영입</span></button>' +
      '<button class="pf-mbtn" type="button" data-pfmodal="radar"><em>💎</em><b>5축 실력 오각형</b><span>지난 기록 → 지금</span></button>' +
      '<button class="pf-mbtn" type="button" data-pfmodal="log"><em>📋</em><b>레슨 기록판</b><span>데일리 · 랩 · OTL</span></button>' +
      '</div>';

    html += '<p class="otl-note">이 기록은 이 기기(브라우저 저장소)에만 남아요 · 로그인 없이 쓰는 앱이라 서버로 보내지 않아요</p>';

    host.innerHTML = html;
    animateRadar();
  }

  function animateRadar() {
    var poly = $('#pfCurPoly');
    if (!poly) return;
    var to = (poly.getAttribute('data-to') || '').split(' ').filter(function (x) { return x; });
    if (!to.length) return;
    var t0 = performance.now(), dur = 620;
    poly.setAttribute('opacity', '1');
    function step(now) {
      var k = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      var pts = to.map(function (pair) {
        var xy = pair.split(',');
        return (CX + (parseFloat(xy[0]) - CX) * e).toFixed(1) + ',' + (CY + (parseFloat(xy[1]) - CY) * e).toFixed(1);
      });
      poly.setAttribute('points', pts.join(' '));
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ==================================================================
     팝업 내용
     ================================================================== */
  function charModalBody() {
    var p = current();
    var h = '<div class="chr-grid">' + CHAR.map(function (c) {
      return '<button class="chr-cell' + (c.id === p.av ? ' on' : '') + '" type="button" data-char="' + c.id + '" aria-pressed="' + (c.id === p.av ? 'true' : 'false') + '">' +
        '<span class="ck">✓</span><span class="ci">' + chrImg(c.id) + '</span>' +
        '<b>' + esc(c.name) + '</b><span>' + esc(c.tag) + '</span></button>';
    }).join('') + '</div>' +
      '<p class="yhm-note">고른 캐릭터가 홈 화면과 무대의 <b>메인 보컬</b>이 돼요. 오리지널 캐릭터 8종 + 아기 호랑이.</p>';
    if (UI.renaming) {
      h += '<div class="pf-form"><input id="pfRename" type="text" maxlength="10" value="' + esc(p.name) + '" aria-label="이름 바꾸기">' +
        '<button class="pf-btn primary" type="button" data-pf="renamego" style="flex:none;padding:11px 14px">저장</button></div>';
    } else {
      h += '<button class="pf-btn" type="button" data-pf="rename" style="padding:12px">✏️ 프로필 이름 바꾸기 — ' + esc(p.name) + '</button>';
    }
    return h;
  }

  /* ---------------- 🛍️ 샵 ---------------- */
  var SHOP_TAB = 'stage';
  function shopTabCount(kind) {
    return kind === 'stage' ? STAGE_LIST.length : kind === 'light' ? LIGHT_LIST.length : BAND.length;
  }
  function shopBody() {
    var bal = coinTotal();
    var tabs = [['stage', '🏟️ 무대'], ['light', '💡 조명'], ['member', '🎸 밴드 멤버']].map(function (t) {
      return '<button class="shop-tab' + (SHOP_TAB === t[0] ? ' on' : '') + '" type="button" data-shop="tab" data-k="' + t[0] + '">' + t[1] + '</button>';
    }).join('');
    var inner = '';
    if (SHOP_TAB === 'member') {
      inner = BAND.map(function (b) {
        var own = owns('member', b.id);
        var eq = SDB.eq.members.indexOf(b.id) >= 0;
        var btn;
        if (eq) btn = '<button class="sm-b eq" type="button" data-shop="uneq" data-k="member" data-id="' + b.id + '">✓ 무대에 있음</button>';
        else if (own) btn = '<button class="sm-b own" type="button" data-shop="eq" data-k="member" data-id="' + b.id + '">무대에 세우기</button>';
        else if (bal >= b.price) btn = '<button class="sm-b" type="button" data-shop="buy" data-k="member" data-id="' + b.id + '">🎵 ' + b.price + ' 영입</button>';
        else btn = '<button class="sm-b no" type="button" data-shop="buy" data-k="member" data-id="' + b.id + '">🎵 ' + b.price + ' · 코인 부족</button>';
        return '<div class="shop-mem' + (eq ? ' on' : '') + '">' +
          '<span class="sm-fig"><img src="img/band/' + b.id + '.webp" alt="" decoding="async"></span>' +
          '<span class="sm-tx"><b>' + b.em + ' ' + esc(b.name) + '</b><span>' + esc(b.d) + '</span></span>' + btn + '</div>';
      }).join('');
    } else {
      var list = SHOP_TAB === 'stage' ? STAGE_LIST : LIGHT_LIST;
      inner = '<div class="shop-grid">' + list.map(function (it) {
        var own = owns(SHOP_TAB, it.id);
        var eq = SDB.eq[SHOP_TAB] === it.id;
        var btn;
        if (eq) btn = '<button class="shop-b eq" type="button" data-shop="uneq" data-k="' + SHOP_TAB + '" data-id="' + it.id + '">✓ 사용 중</button>';
        else if (own) btn = '<button class="shop-b own" type="button" data-shop="eq" data-k="' + SHOP_TAB + '" data-id="' + it.id + '">장착하기</button>';
        else if (bal >= it.price) btn = '<button class="shop-b" type="button" data-shop="buy" data-k="' + SHOP_TAB + '" data-id="' + it.id + '">🎵 ' + it.price + ' 사기</button>';
        else btn = '<button class="shop-b no" type="button" data-shop="buy" data-k="' + SHOP_TAB + '" data-id="' + it.id + '">🎵 ' + it.price + ' · 코인 부족</button>';
        var sw = SHOP_TAB === 'stage'
          ? '<div class="shop-sw ' + it.cls + '"><span class="sw-stage"><i></i></span></div>'
          : '<div class="shop-sw st-club"><span class="sw-light ' + it.cls + '"></span></div>';
        return '<div class="shop-c' + (eq ? ' on' : '') + '">' + sw +
          '<span class="shop-n">' + it.em + ' ' + esc(it.name) + '</span>' +
          '<span class="shop-d">' + esc(it.d) + '</span>' + btn + '</div>';
      }).join('') + '</div>';
    }
    return '<div class="shop-legend"><span class="sl-n">' + (SHOP_TAB === 'member' ? '영입한 멤버는 무대에 함께 서요' : '무대·조명은 한 번에 하나') + '</span>' +
      '<span class="sl-coin">🎵 ' + bal + '</span></div>' +
      '<div class="pf-card"><div class="shop-tabs">' + tabs + '</div>' + inner +
      '<p class="shop-hint">🎵 코인은 랩 박자 훈련소 · 사전 레벨 테스트 · 데일리 레슨으로 쌓여요.<br>' +
      '이미 한 기록도 소급해서 들어갔어요. 밴드 멤버는 최대 5명까지 무대에 세울 수 있어요.</p></div>';
  }

  function radarBody() {
    var cur = axes(), p = current();
    var base = (DB.data[p.id] && DB.data[p.id].base) || null;
    var diff = base ? {
      r: cur.r - base.r, f: cur.f - base.f, p: cur.p - base.p,
      v: cur.v - (base.v || 0), w: cur.w - base.w
    } : null;
    var grow = diff ? (diff.r + diff.f + diff.p + diff.v + diff.w) : 0;
    var baseTot = base ? totalOf({ r: base.r, f: base.f, p: base.p, v: base.v || 0, w: base.w }) : 0;
    return '<div class="pf-card pf-dia">' +
      '<span class="pf-badge ' + (grow > 0 ? '' : 'zero') + '">' +
      (baseTot === 0 && grow > 0 ? '💪 첫 기록!' :
        (grow > 0 ? '+' + grow + '점 성장!' : (base ? '기준점과 같아요' : '기준점 없음'))) + '</span>' +
      radar(cur, base) +
      '<div class="pf-legend"><span><i class="solid"></i>지금 내 실력</span><span><i></i>지난 기록</span></div>' +
      '<div class="pf-stats">' +
      stat('🥁', '박자·리듬', cur.r, diff ? diff.r : 0) +
      stat('🎤', '랩·플로우', cur.f, diff ? diff.f : 0) +
      stat('🎹', '음정·화음', cur.p, diff ? diff.p : 0) +
      stat('🗣️', '발성·호흡', cur.v, diff ? diff.v : 0) +
      stat('📚', '세계관·꾸준함', cur.w, diff ? diff.w : 0) +
      '</div>' +
      '<p class="pf-voice">🗣️ <b>발성·호흡</b>은 랩 가사의 숨·호흡 훈련, 화음·멜리즈마 즐겨찾기, OTL 도전으로 자라요.</p>' +
      '</div>' +
      '<button class="pf-btn primary" type="button" data-pf="base" style="padding:13px">📸 현재 실력을 기준점으로 저장</button>';
  }

  function logBody() {
    var cur = axes(), d = readDaily(), rap = readRap(), fav = readFav(), otl = readOtl();
    return '<div class="pf-card">' +
      row('📚', '데일리 레슨', '리듬 ' + d.r + '/6 · 화음 ' + d.h + '/6 · 세계관 ' + d.w + '/6', (d.r + d.h + d.w) + '/18') +
      row('🥁', '랩 박자 훈련소', '시작 레벨 LV.' + Math.ceil((rap.lv || 2) / 2) + ' · 완료 ' + rap.train + '/27', rap.tested ? '±' + rap.ms + 'ms' : '테스트 전') +
      row('🏆', 'OTL 실전 미션', otl.best ? '최고 정확도 ' + otl.best + '% · ' + otl.runs + '회 도전' : '루피 〈OTL〉 24마디', otl.best ? otl.best + '%' : '미도전') +
      row('🗣️', '발성·호흡', '가사(숨·호흡) 훈련 ' + rap.lyric + '/12 · 화음 기록 ' + (fav.length ? '있음' : '없음'), cur.v ? cur.v + '점' : '준비') +
      row('⭐', '즐겨찾기', '리듬 · 화음 · 필인 모아 두기', fav.length + '개') +
      '</div>';
  }

  function modalBody(kind) {
    if (kind === 'char') return charModalBody();
    if (kind === 'shop') return shopBody();
    if (kind === 'radar') return radarBody();
    if (kind === 'log') return logBody();
    return '';
  }
  var MODAL_TITLE = {
    char: '🎤 캐릭터 바꾸기',
    shop: '🛍️ 무대 · 조명 · 밴드 샵',
    radar: '💎 5축 실력 오각형',
    log: '📋 레슨 기록판'
  };
  function openModal(kind) {
    if (!window.YHModal) return;
    MODAL = kind;
    window.YHModal.open({
      title: MODAL_TITLE[kind] || '', body: modalBody(kind), ok: '✅ OK',
      onClose: function () { MODAL = ''; UI.renaming = false; },
      onMount: function () {
        if (kind === 'radar') animateRadar();
        if (kind === 'char' && UI.renaming) { var i = $('#pfRename'); if (i) setTimeout(function () { i.focus(); }, 120); }
      }
    });
  }
  function refreshModal() {
    if (!MODAL || !window.YHModal) return;
    window.YHModal.setBody(modalBody(MODAL), function () {
      if (MODAL === 'radar') animateRadar();
      if (MODAL === 'char' && UI.renaming) { var i = $('#pfRename'); if (i) i.focus(); }
    });
  }

  /* ---------------- 🛍️ 사기 · 장착 ---------------- */
  function shopBuy(kind, id) {
    var it = kind === 'member' ? bandOf(id) : findIn(kind === 'stage' ? STAGE_LIST : LIGHT_LIST, id);
    if (!it || owns(kind, id)) return;
    var bal = coinTotal();
    if (bal < it.price) { toast('🎵 코인이 ' + (it.price - bal) + '개 모자라요 — 연습하면 쌓여요!'); return; }
    SDB.spent += it.price;
    SDB.own[kind] = SDB.own[kind] || [];
    SDB.own[kind].push(id);
    if (kind === 'member') {
      if (SDB.eq.members.length < 5) SDB.eq.members.push(id);
    } else {
      SDB.eq[kind] = id;
    }
    saveShop();
    toast(kind === 'member' ? '🎸 ' + it.name + ' 영입! 무대에 섰어요' : '🛍️ ' + it.name + ' 샀어요! (-' + it.price + ' 🎵)');
    paint();
    refreshModal();
  }
  function shopEquip(kind, id) {
    if (!owns(kind, id)) return;
    if (kind === 'member') {
      if (SDB.eq.members.indexOf(id) >= 0) return;
      if (SDB.eq.members.length >= 5) { toast('무대에는 5명까지 설 수 있어요'); return; }
      SDB.eq.members.push(id);
    } else {
      SDB.eq[kind] = id;
    }
    saveShop();
    paint();
    refreshModal();
  }
  function shopUnequip(kind, id) {
    if (kind === 'member') {
      SDB.eq.members = SDB.eq.members.filter(function (x) { return x !== id; });
    } else if (kind === 'stage' && id !== 'room') {
      SDB.eq.stage = 'room';
    } else if (kind === 'light' && id !== 'basic') {
      SDB.eq.light = 'basic';
    }
    saveShop();
    paint();
    refreshModal();
  }

  /* ---------------- 홈 ---------------- */
  var LINES = [
    '비트 준비됐어. 편하게 가자 🥁',
    '목 풀렸으면 바로 가자 🎤',
    'Mic check. Ready? 🎤',
    'Feel the groove. 🎧',
    "Let's lock in. 🥁",
    'Your stage, your pace. 🎶',
    'On the mic. 🎙️',
    'Ready when you are. ✨'
  ];
  var lineIdx = -1;
  function pickLine() {
    var i = Math.floor(Math.random() * LINES.length);
    if (LINES.length > 1 && i === lineIdx) i = (i + 1) % LINES.length;
    lineIdx = i;
    return LINES[i];
  }
  function showLine() {
    var el = $('#hmBubbleTx');
    if (!el) return;
    var b = $('#hmBubble');
    el.textContent = pickLine();
    if (b) {
      b.style.animation = 'none';
      void b.offsetWidth;
      b.style.animation = '';
    }
  }
  function syncHome() {
    ensure();
    var p = current();
    var cur = axes();
    var st = stageOf(totalOf(cur));
    var tot = Math.round(totalOf(cur) / 5);
    var c = charOf(p.av);
    var img = $('#hmMascot');
    if (img) {
      if (img.getAttribute('src') !== c.img) img.setAttribute('src', c.img);
      img.alt = '연호 스튜디오 메인 캐릭터 — ' + c.name;
    }
    var el = $('#hmProf');
    if (el) {
      el.innerHTML = '<span class="hp-av">' + chrImg(p.av) + '</span>' +
        '<span class="hp-tx"><b>' + esc(p.name) + ' · ' + st.em + ' ' + st.name + '</b><span>' +
        esc(c.name) + ' · 실력 ' + tot + '/100</span></span>' +
        '<span class="hp-go">프로필 ›</span>';
    }
  }

  /* ---------------- 토스트 ---------------- */
  function toast(msg) {
    var t = $('#yhToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'yhToast';
      t.className = 'yh-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(function () { t.classList.add('on'); });
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove('on'); }, 2100);
  }

  /* ---------------- 열기 · 닫기 ---------------- */
  function open() {
    var r = $('#profRoot');
    if (!r) return;
    ensure();
    UI.from = (window.YHNav && YHNav.key) ? YHNav.key() : 'home';
    try { if (window.VP && VP.rap && VP.rap.stop) VP.rap.stop(); } catch (e) { /* noop */ }
    ['#homeScreen'].forEach(function (s) { var el = $(s); if (el) el.hidden = true; });
    ['#rhythmRoot', '#harmonyRoot', '#produceRoot', '#dailyRoot', '#rapRoot'].forEach(function (s) {
      var el = $(s); if (el) el.hidden = true;
    });
    r.hidden = false;
    try { if (window.YHNav && YHNav.push) YHNav.push('profile'); } catch (e) { /* noop */ }
    UI.renaming = false; UI.adding = false;
    paint();
    var b = $('#profBody'); if (b) b.scrollTop = 0;
  }
  function close() {
    var r = $('#profRoot');
    if (r) r.hidden = true;
    var from = UI.from || 'home';
    if (window.YHNav && YHNav.force && from !== 'profile') {
      YHNav.force(from);
    } else {
      var h = $('#homeScreen');
      if (h) h.hidden = false;
    }
    syncHome();
    if (window.YHNav && YHNav.dropProfile) YHNav.dropProfile();
  }

  /* ---------------- 이벤트 ---------------- */
  function onProf(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var mb = t.closest('[data-pfmodal]');
    if (mb) { openModal(mb.getAttribute('data-pfmodal')); return; }
    var el = t.closest('[data-pf]');
    if (!el) return;
    var act = el.getAttribute('data-pf');
    if (act === 'pick') { activate(el.getAttribute('data-id')); return; }
    if (act === 'base') { setBase(); return; }
    if (act === 'add') { UI.adding = true; UI.renaming = false; paint(); var i = $('#pfNewName'); if (i) i.focus(); return; }
    if (act === 'addgo') {
      var inp = $('#pfNewName');
      var nm = inp ? inp.value.trim() : '';
      if (!nm) { toast('이름을 적어 주세요'); if (inp) inp.focus(); return; }
      addProfile(nm);
      return;
    }
    if (act === 'rename') { UI.renaming = true; refreshModal(); return; }
    if (act === 'renamego') {
      var inp2 = $('#pfRename');
      var nm2 = inp2 ? inp2.value.trim() : '';
      var p = current();
      if (nm2 && p) { p.name = nm2; saveDB(); }
      UI.renaming = false;
      paint();
      refreshModal();
      return;
    }
  }

  /* 팝업 안 클릭 */
  function onModal(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var ch = t.closest('[data-char]');
    if (ch) { setChar(ch.getAttribute('data-char')); return; }
    var sh = t.closest('[data-shop]');
    if (sh) {
      var act = sh.getAttribute('data-shop');
      var kind = sh.getAttribute('data-k');
      var id = sh.getAttribute('data-id');
      if (act === 'tab') { SHOP_TAB = kind || 'stage'; refreshModal(); return; }
      if (act === 'buy') { shopBuy(kind, id); return; }
      if (act === 'eq') { shopEquip(kind, id); return; }
      if (act === 'uneq') { shopUnequip(kind, id); return; }
    }
  }

  function init() {
    var root = $('#profRoot');
    if (root) root.addEventListener('click', onProf);
    var mBody = $('#yhModalBody');
    if (mBody) mBody.addEventListener('click', onModal);
    $$('[data-prof-open]').forEach(function (b) { b.addEventListener('click', open); });
    var closeBtn = $('#profClose');
    if (closeBtn) closeBtn.addEventListener('click', close);
    var playerBtn = $('#profPlayer');
    if (playerBtn) playerBtn.addEventListener('click', function () {
      close();
      var b = $('#modeVocal'); if (b) b.click();
    });
    var bub = $('#hmBubble');
    if (bub) bub.addEventListener('click', showLine);
    ensure();
    syncHome();
    showLine();
    /* 홈이 다시 보일 때마다 인사 한 줄 새로 */
    var homeEl = $('#homeScreen');
    if (homeEl && window.MutationObserver) {
      new MutationObserver(function () {
        if (!homeEl.hidden) showLine();
      }).observe(homeEl, { attributes: true, attributeFilter: ['hidden', 'class'] });
    }
  }

  window.YHProfile = {
    open: open,
    close: close,
    paint: paint,
    syncHome: syncHome,
    toast: toast,
    axes: axes,
    avatar: chrImg,
    chars: CHAR,
    band: BAND,
    state: function () {
      ensure();
      var p = current();
      var a = axes();
      var st = stageOf(totalOf(a));
      return {
        active: p.id, name: p.name, av: p.av,
        list: DB.list.map(function (x) { return { id: x.id, name: x.name, av: x.av }; }),
        axes: a, total: totalOf(a), stage: st.n, stageName: st.name,
        base: DB.data[p.id] ? DB.data[p.id].base : null,
        band: SDB.eq.members.slice(), coins: coinTotal()
      };
    },
    refresh: function () {
      if ($('#profRoot') && !$('#profRoot').hidden) paint();
      syncHome();
    }
  };

  /* 다른 화면에서 코인만 읽어 갈 때 */
  window.YHShop = {
    html: function () { return shopBody(); },
    decorate: function () { /* v8.1 — 무대는 paint()가 그린다 */ },
    total: coinTotal,
    earned: earnedCoins,
    sync: function () { return 0; },
    state: function () {
      return { bal: coinTotal(), spent: SDB.spent, own: SDB.own, eq: SDB.eq, tab: SHOP_TAB, members: bandOnStage() };
    },
    buy: shopBuy, equip: shopEquip, unequip: shopUnequip,
    stages: STAGE_LIST, lights: LIGHT_LIST, band: BAND
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
