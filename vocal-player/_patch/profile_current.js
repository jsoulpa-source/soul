/* =====================================================================
   v7.4 · 👤 내 프로필 & 레슨 기록판
   · 기기 안(localStorage)에만 저장 — 서버로 아무것도 안 보낸다
   · 프로필마다 데일리·랩·즐겨찾기·OTL 기록을 따로 담는다
   · 4축 다이아몬드: 지난 기록(점선) vs 지금 내 실력(보라)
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

  /* ---------------- 동물 아바타 6종 (파스텔 SVG) ---------------- */
  var AV = [
    {
      id: 'tiger', name: '아기 호랑이',
      svg: '<svg viewBox="0 0 72 72" aria-hidden="true">' +
        '<rect x="1" y="1" width="70" height="70" rx="22" fill="#FFF1E1"/>' +
        '<circle cx="20.6" cy="24.6" r="9" fill="#F7B96E"/><circle cx="51.4" cy="24.6" r="9" fill="#F7B96E"/>' +
        '<circle cx="20.6" cy="24.6" r="4.4" fill="#F6A5A0"/><circle cx="51.4" cy="24.6" r="4.4" fill="#F6A5A0"/>' +
        '<circle cx="36" cy="40.4" r="18.8" fill="#F8BC72"/>' +
        '<path d="M36 22.4c1.6 3.6 1.6 5.6-.1 8.2" stroke="#7A4A1E" stroke-width="2.3" fill="none" stroke-linecap="round"/>' +
        '<path d="M28.6 25.6c1.1 2.6.7 4.8-.7 6.4M43.4 25.6c-1.1 2.6-.7 4.8.7 6.4" stroke="#7A4A1E" stroke-width="2.1" fill="none" stroke-linecap="round"/>' +
        '<path d="M17.6 33.6c2.6 1.2 4.6 1.2 6.6.4M54.4 33.6c-2.6 1.2-4.6 1.2-6.6.4M16.8 40.4c2.4.6 4.2.3 5.8-.4M55.2 40.4c-2.4.6-4.2.3-5.8-.4" stroke="#7A4A1E" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="36" cy="47" rx="10.6" ry="8" fill="#FFF5E8"/>' +
        '<circle cx="29.8" cy="37.8" r="2.5" fill="#3E2A17"/><circle cx="42.2" cy="37.8" r="2.5" fill="#3E2A17"/>' +
        '<circle cx="30.6" cy="37" r=".9" fill="#fff"/><circle cx="43" cy="37" r=".9" fill="#fff"/>' +
        '<path d="M33.9 44.6h4.2l-2.1 2.9z" fill="#D97C6A"/>' +
        '<path d="M36 47.5v2M36 49.5c-1.3 1.5-3.1 1.5-4.2.2M36 49.5c1.3 1.5 3.1 1.5 4.2.2" stroke="#8A5A2B" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="23.4" cy="44.6" rx="3.4" ry="2.2" fill="#F6A5A0" opacity=".5"/>' +
        '<ellipse cx="48.6" cy="44.6" rx="3.4" ry="2.2" fill="#F6A5A0" opacity=".5"/></svg>'
    },
    {
      id: 'rabbit', name: '토끼',
      svg: '<svg viewBox="0 0 72 72" aria-hidden="true">' +
        '<rect x="1" y="1" width="70" height="70" rx="22" fill="#FFF0F7"/>' +
        '<ellipse cx="26" cy="22" rx="5.4" ry="13" fill="#FFFDFE" stroke="#F3D3E4" stroke-width="1.4" transform="rotate(-9 26 22)"/>' +
        '<ellipse cx="46" cy="22" rx="5.4" ry="13" fill="#FFFDFE" stroke="#F3D3E4" stroke-width="1.4" transform="rotate(9 46 22)"/>' +
        '<ellipse cx="26" cy="22" rx="2.6" ry="8.6" fill="#FBD5E6" transform="rotate(-9 26 22)"/>' +
        '<ellipse cx="46" cy="22" rx="2.6" ry="8.6" fill="#FBD5E6" transform="rotate(9 46 22)"/>' +
        '<circle cx="36" cy="42" r="18" fill="#FFFDFE" stroke="#F3D3E4" stroke-width="1.4"/>' +
        '<circle cx="30" cy="40" r="2.4" fill="#4A3350"/><circle cx="42" cy="40" r="2.4" fill="#4A3350"/>' +
        '<circle cx="30.8" cy="39.2" r=".85" fill="#fff"/><circle cx="42.8" cy="39.2" r=".85" fill="#fff"/>' +
        '<path d="M34.6 45.6h2.8l-1.4 2z" fill="#EF8FAF"/>' +
        '<path d="M36 47.6v1.6M36 49.2c-1.1 1.3-2.7 1.3-3.6.1M36 49.2c1.1 1.3 2.7 1.3 3.6.1" stroke="#C98AA4" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="23.4" cy="46.4" rx="3.4" ry="2.2" fill="#F9BBD3" opacity=".7"/>' +
        '<ellipse cx="48.6" cy="46.4" rx="3.4" ry="2.2" fill="#F9BBD3" opacity=".7"/></svg>'
    },
    {
      id: 'cat', name: '고양이',
      svg: '<svg viewBox="0 0 72 72" aria-hidden="true">' +
        '<rect x="1" y="1" width="70" height="70" rx="22" fill="#F4EEFF"/>' +
        '<path d="M18 30l1.6-13 11 6.6z" fill="#E4D6FA"/><path d="M54 30l-1.6-13-11 6.6z" fill="#E4D6FA"/>' +
        '<path d="M21.4 28.4l.9-7.4 6.2 3.8z" fill="#F7C6DA"/><path d="M50.6 28.4l-.9-7.4-6.2 3.8z" fill="#F7C6DA"/>' +
        '<circle cx="36" cy="41" r="18" fill="#FBF7FF" stroke="#E4D6FA" stroke-width="1.4"/>' +
        '<path d="M28 35.6c.9-1.6 3.1-1.6 4 0M40 35.6c.9-1.6 3.1-1.6 4 0" stroke="#4A3A63" stroke-width="1.9" fill="none" stroke-linecap="round"/>' +
        '<path d="M34.6 43.6h2.8l-1.4 2z" fill="#EFA3BE"/>' +
        '<path d="M33.4 47.4c1 1.4 4.2 1.4 5.2 0" stroke="#B79DC9" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
        '<path d="M18.6 42.2l6.4 1M18.8 46l6.2.6M53.4 42.2l-6.4 1M53.2 46l-6.2.6" stroke="#C9B6E4" stroke-width="1.5" stroke-linecap="round"/>' +
        '<ellipse cx="25.6" cy="39.2" rx="3.2" ry="2" fill="#F9BBD3" opacity=".65"/>' +
        '<ellipse cx="46.4" cy="39.2" rx="3.2" ry="2" fill="#F9BBD3" opacity=".65"/></svg>'
    },
    {
      id: 'fox', name: '여우',
      svg: '<svg viewBox="0 0 72 72" aria-hidden="true">' +
        '<rect x="1" y="1" width="70" height="70" rx="22" fill="#FFF3EA"/>' +
        '<path d="M17.6 31L20 12.6l13 8.4z" fill="#F6B27E"/><path d="M54.4 31L52 12.6l-13 8.4z" fill="#F6B27E"/>' +
        '<path d="M20.4 28.6l1-6.8 6.6 4.2z" fill="#FFE7D6"/><path d="M51.6 28.6l-1-6.8-6.6 4.2z" fill="#FFE7D6"/>' +
        '<path d="M36 23.4c10.4 0 18.6 7.8 18.6 17.4S46.4 58.6 36 58.6 17.4 50.4 17.4 40.8 25.6 23.4 36 23.4z" fill="#F9C69B"/>' +
        '<path d="M36 46.6c5.6 0 10.4 3.2 10.4 7.4S41.6 60.4 36 60.4 25.6 57.6 25.6 54s4.8-7.4 10.4-7.4z" fill="#FFF3E8"/>' +
        '<circle cx="29.6" cy="39" r="2.5" fill="#4A3320"/><circle cx="42.4" cy="39" r="2.5" fill="#4A3320"/>' +
        '<circle cx="30.4" cy="38.2" r=".9" fill="#fff"/><circle cx="43.2" cy="38.2" r=".9" fill="#fff"/>' +
        '<path d="M33.9 47.4h4.2l-2.1 2.7z" fill="#4A3320"/>' +
        '<path d="M36 50.1c-1.2 1.6-3 1.6-4.1.2M36 50.1c1.2 1.6 3 1.6 4.1.2" stroke="#A8794E" stroke-width="1.7" fill="none" stroke-linecap="round"/></svg>'
    },
    {
      id: 'panda', name: '판다',
      svg: '<svg viewBox="0 0 72 72" aria-hidden="true">' +
        '<rect x="1" y="1" width="70" height="70" rx="22" fill="#EFF2F9"/>' +
        '<circle cx="20.6" cy="26" r="8.4" fill="#3B3A44"/><circle cx="51.4" cy="26" r="8.4" fill="#3B3A44"/>' +
        '<circle cx="20.6" cy="26" r="4.2" fill="#6A6878"/><circle cx="51.4" cy="26" r="4.2" fill="#6A6878"/>' +
        '<circle cx="36" cy="41" r="18.4" fill="#FDFDFF" stroke="#E2E5EE" stroke-width="1.3"/>' +
        '<ellipse cx="29" cy="38.6" rx="5.4" ry="6.2" fill="#3B3A44" transform="rotate(-14 29 38.6)"/>' +
        '<ellipse cx="43" cy="38.6" rx="5.4" ry="6.2" fill="#3B3A44" transform="rotate(14 43 38.6)"/>' +
        '<circle cx="29.6" cy="38.8" r="2.4" fill="#fff"/><circle cx="42.4" cy="38.8" r="2.4" fill="#fff"/>' +
        '<circle cx="30" cy="39.4" r="1.3" fill="#2A2933"/><circle cx="42" cy="39.4" r="1.3" fill="#2A2933"/>' +
        '<ellipse cx="36" cy="47.6" rx="3" ry="2.3" fill="#3B3A44"/>' +
        '<path d="M36 49.9c-1.2 1.6-3 1.6-4 .2M36 49.9c1.2 1.6 3 1.6 4 .2" stroke="#9A98A8" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="23.4" cy="45.6" rx="3.2" ry="2" fill="#F9BBD3" opacity=".55"/>' +
        '<ellipse cx="48.6" cy="45.6" rx="3.2" ry="2" fill="#F9BBD3" opacity=".55"/></svg>'
    },
    {
      id: 'bear', name: '곰돌이',
      svg: '<svg viewBox="0 0 72 72" aria-hidden="true">' +
        '<rect x="1" y="1" width="70" height="70" rx="22" fill="#FBF2E6"/>' +
        '<circle cx="21" cy="25.4" r="8.2" fill="#E7C6A2"/><circle cx="51" cy="25.4" r="8.2" fill="#E7C6A2"/>' +
        '<circle cx="21" cy="25.4" r="4" fill="#F2D9BF"/><circle cx="51" cy="25.4" r="4" fill="#F2D9BF"/>' +
        '<circle cx="36" cy="41" r="18.2" fill="#EFD2B4"/>' +
        '<ellipse cx="36" cy="47.4" rx="9.4" ry="6.8" fill="#FBEEDF"/>' +
        '<circle cx="30" cy="38.4" r="2.4" fill="#4A3320"/><circle cx="42" cy="38.4" r="2.4" fill="#4A3320"/>' +
        '<circle cx="30.8" cy="37.6" r=".85" fill="#fff"/><circle cx="42.8" cy="37.6" r=".85" fill="#fff"/>' +
        '<ellipse cx="36" cy="44.6" rx="2.6" ry="2" fill="#6B4B2E"/>' +
        '<path d="M36 46.6v1.6M36 48.2c-1.1 1.4-2.7 1.4-3.6.1M36 48.2c1.1 1.4 2.7 1.4 3.6.1" stroke="#8A6A4C" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="23.4" cy="44.6" rx="3.4" ry="2.2" fill="#EFAFA6" opacity=".55"/>' +
        '<ellipse cx="48.6" cy="44.6" rx="3.4" ry="2.2" fill="#EFAFA6" opacity=".55"/></svg>'
    }
  ];
  function avatar(id) {
    for (var i = 0; i < AV.length; i++) { if (AV[i].id === id) return AV[i]; }
    return AV[0];
  }

  /* ---------------- 저장소 (기기 안) ---------------- */
  var KEY = 'yhProfV74';
  var NS = ['yhDailyV6', 'yhRapV73', 'yhFavV72', 'vpRhythmV24', 'yhOtlV74'];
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
  function readRap() {
    var o = readJSON('yhRapV73') || {};
    var train = 0, bestTap = 0, bestEar = 0;
    var d = o.done || {};
    Object.keys(d).forEach(function (k) {
      ['tap', 'lyric', 'ear'].forEach(function (m) { if (d[k] && d[k][m]) train++; });
    });
    var sc = o.sc || {};
    Object.keys(sc).forEach(function (k) {
      var x = sc[k] || {};
      if (+x.tap > bestTap) bestTap = +x.tap;
      if (+x.ear > bestEar) bestEar = +x.ear;
    });
    var place = o.place || null;
    return {
      train: Math.min(18, train),
      lv: place ? clamp(place.lv, 1, 6) : 0,
      ms: place ? clamp(place.ms, 0, 999) : 0,
      bestTap: clamp(bestTap, 0, 100),
      bestEar: clamp(bestEar, 0, 100),
      tested: !!place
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

  /* ---------------- 4축 점수 ---------------- */
  function axes() {
    var d = readDaily(), rap = readRap(), fav = readFav(), prac = readPractice(), otl = readOtl();
    var favHarm = 0;
    fav.forEach(function (x) { if (x && (x.kind === 'harmony' || x.kind === 'melisma')) favHarm++; });
    var r = 100 * (0.40 * Math.min(1, d.r / 6) + 0.25 * (rap.bestTap / 100) +
                   0.20 * (otl.best / 100) + 0.15 * Math.min(1, prac / 6));
    var f = 100 * (0.28 * Math.min(1, rap.lv / 6) + 0.27 * (rap.train / 18) +
                   0.25 * (otl.best / 100) + 0.20 * (rap.ms ? Math.max(0, 1 - Math.min(rap.ms, 200) / 200) : 0));
    var p = 100 * (0.72 * Math.min(1, d.h / 6) + 0.28 * Math.min(1, favHarm / 3));
    var w = 100 * (0.55 * Math.min(1, d.w / 6) + 0.25 * (rap.train / 18) + 0.20 * Math.min(1, fav.length / 8));
    return { r: clamp(r, 0, 100), f: clamp(f, 0, 100), p: clamp(p, 0, 100), w: clamp(w, 0, 100) };
  }

  /* ---------------- 프로필 만들기 · 바꾸기 ---------------- */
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
    DB.list.push({ id: id, name: name || ('프로필 ' + (DB.list.length + 1)), av: AV[DB.list.length % AV.length].id, at: Date.now() });
    DB.data[id] = { keys: {}, base: { r: 0, f: 0, p: 0, w: 0 }, at: Date.now() };
    DB.active = id;
    saveDB();
    NS.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { /* noop */ } });
    location.reload();
  }
  function setAvatar(aid) {
    var p = current();
    if (!p) return;
    p.av = aid;
    saveDB();
    paint();
    if (window.YHProfile) window.YHProfile.syncHome();
  }
  function setBase() {
    if (!DB.data[DB.active]) return;
    DB.data[DB.active].base = axes();
    DB.data[DB.active].baseAt = Date.now();
    saveDB();
    paint();
    toast('📸 지금 실력을 기준점으로 저장했어요');
  }

  /* ---------------- 다이아몬드 SVG ---------------- */
  function diamond(cur, base) {
    var cx = 168, cy = 148, R = 86;
    var L = [['🥁', '박자', 'top'], ['🎤', '랩', 'right'], ['🎹', '음정', 'bottom'], ['📚', '세계관', 'left']];
    var keys = ['r', 'f', 'p', 'w'];
    function pt(i, v) {
      var a = (-90 + i * 90) * Math.PI / 180;
      var rad = R * Math.max(0, Math.min(100, v)) / 100;
      return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
    }
    function ptsOf(v) {
      var out = [];
      for (var i = 0; i < 4; i++) {
        var q = pt(i, v[keys[i]]);
        out.push(q[0].toFixed(1) + ',' + q[1].toFixed(1));
      }
      return out.join(' ');
    }
    var grid = '';
    [25, 50, 75, 100].forEach(function (g) {
      var pts = [];
      for (var i = 0; i < 4; i++) { var q = pt(i, g); pts.push(q[0].toFixed(1) + ',' + q[1].toFixed(1)); }
      grid += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="#eee6fa" stroke-width="1"/>';
    });
    var spokes = '';
    for (var i = 0; i < 4; i++) {
      var q2 = pt(i, 100);
      spokes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + q2[0].toFixed(1) + '" y2="' + q2[1].toFixed(1) +
        '" stroke="#efe7fb" stroke-width="1"/>';
    }
    var labels = '';
    L.forEach(function (l, k) {
      var x, y, anchor, dy;
      if (k === 0) { x = cx; y = cy - R - 26; anchor = 'middle'; dy = 0; }
      else if (k === 2) { x = cx; y = cy + R + 26; anchor = 'middle'; dy = 12; }
      else if (k === 1) { x = cx + R + 16; y = cy + 4; anchor = 'start'; dy = 0; }
      else { x = cx - R - 16; y = cy + 4; anchor = 'end'; dy = 0; }
      labels += '<text x="' + x.toFixed(1) + '" y="' + (y + dy).toFixed(1) + '" text-anchor="' + anchor +
        '" font-size="11" font-weight="900" fill="#3b2a63">' + l[0] + ' ' + esc(l[1]) + '</text>';
      var v = cur[keys[k]];
      labels += '<text x="' + x.toFixed(1) + '" y="' + (y + dy + 16).toFixed(1) + '" text-anchor="' + anchor +
        '" font-size="13" font-weight="900" fill="#7c3aed">' + v + '<tspan font-size="8" fill="#a79dc2">/100</tspan></text>';
    });
    var dots = '';
    for (var j = 0; j < 4; j++) {
      var q3 = pt(j, cur[keys[j]]);
      dots += '<circle cx="' + q3[0].toFixed(1) + '" cy="' + q3[1].toFixed(1) + '" r="3.6" fill="#fff" stroke="#7c3aed" stroke-width="2.4"/>';
    }
    var zero = [cx + ',' + cy, cx + ',' + cy, cx + ',' + cy, cx + ',' + cy].join(' ');
    return '<svg viewBox="0 0 336 306" role="img" aria-label="4축 다이아몬드 실력 그래프">' +
      '<defs><radialGradient id="pfFill" cx="50%" cy="46%" r="60%">' +
      '<stop offset="0%" stop-color="#a855f7" stop-opacity=".62"/><stop offset="100%" stop-color="#7c3aed" stop-opacity=".34"/>' +
      '</radialGradient></defs>' +
      grid + spokes +
      (base ? '<polygon points="' + ptsOf(base) + '" fill="none" stroke="#b9b0cd" stroke-width="1.8" stroke-dasharray="5 4"/>' : '') +
      '<polygon id="pfCurPoly" points="' + zero + '" data-to="' + ptsOf(cur) + '" fill="url(#pfFill)" ' +
      'stroke="#7c3aed" stroke-width="2.2" stroke-linejoin="round" opacity="0"/>' +
      dots + labels + '</svg>';
  }

  /* ---------------- 화면 그리기 ---------------- */
  var UI = { renaming: false, adding: false };
  function paint() {
    var host = $('#profBody');
    if (!host) return;
    ensure();
    var p = current();
    var cur = axes();
    var base = (DB.data[p.id] && DB.data[p.id].base) || null;
    var d = readDaily(), rap = readRap(), fav = readFav(), otl = readOtl();
    var diff = base ? { r: cur.r - base.r, f: cur.f - base.f, p: cur.p - base.p, w: cur.w - base.w } : null;
    var grow = diff ? (diff.r + diff.f + diff.p + diff.w) : 0;

    var html = '';

    /* 히어로 */
    html += '<div class="pf-hero"><div class="pf-av">' + avatar(p.av).svg + '</div>' +
      '<div class="hf-tx"><b>' + esc(p.name) + '</b>' +
      '<span>' + esc(avatar(p.av).name) + ' · 이 기기에만 저장돼요</span>' +
      '<em>' + (rap.tested ? 'LV.' + rap.lv + ' · 훈련 ' + rap.train + '/18' : '입장 테스트 전 · 훈련 ' + rap.train + '/18') + '</em></div></div>';

    /* 프로필 전환 */
    html += '<div class="pf-switch">' + DB.list.map(function (x) {
      return '<button class="pf-chip' + (x.id === p.id ? ' on' : '') + '" type="button" data-pf="pick" data-id="' + x.id + '">' +
        '<span class="pc-av">' + avatar(x.av).svg + '</span>' + esc(x.name) + '</button>';
    }).join('') + '<button class="pf-chip add" type="button" data-pf="add">＋ 새 프로필</button></div>';

    if (UI.adding) {
      html += '<div class="pf-form"><input id="pfNewName" type="text" maxlength="10" placeholder="이름 (예: 민정)" aria-label="새 프로필 이름">' +
        '<button class="pf-btn primary" type="button" data-pf="addgo" style="flex:none;padding:11px 14px">만들기</button></div>';
    }

    /* 아바타 고르기 */
    html += '<div class="pf-sec"><b>🐾 내 아바타</b><span>6마리 중에 골라요</span></div>' +
      '<div class="pf-avs">' + AV.map(function (a) {
        return '<button class="' + (a.id === p.av ? 'on' : '') + '" type="button" data-pf="av" data-av="' + a.id + '" aria-label="' + esc(a.name) + '">' +
          '<span class="av-i">' + a.svg + '</span><span class="av-n">' + esc(a.name) + '</span></button>';
      }).join('') + '</div>';

    /* 다이아몬드 */
    html += '<div class="pf-sec"><b>💎 4축 실력 다이아몬드</b><span>지난 기록 → 지금</span></div>' +
      '<div class="pf-card pf-dia">' +
      '<span class="pf-badge ' + (grow > 0 ? '' : 'zero') + '">' +
        (base && (base.r + base.f + base.p + base.w) === 0 && grow > 0 ? '💪 첫 기록!' :
          (grow > 0 ? '+' + grow + '점 성장!' : (base ? '기준점과 같아요' : '기준점 없음'))) + '</span>' +
      diamond(cur, base) +
      '<div class="pf-legend"><span><i class="solid"></i>지금 내 실력</span><span><i></i>지난 기록</span></div>' +
      '<div class="pf-stats">' +
      stat('🥁', '박자·리듬', cur.r, diff ? diff.r : 0) +
      stat('🎤', '랩·플로우', cur.f, diff ? diff.f : 0) +
      stat('🎹', '음정·화음', cur.p, diff ? diff.p : 0) +
      stat('📚', '세계관·꾸준함', cur.w, diff ? diff.w : 0) +
      '</div></div>';

    /* 레슨 기록 */
    html += '<div class="pf-sec"><b>📋 레슨 기록</b><span>' + (rap.tested ? 'LV.' + rap.lv + ' 시작 레벨' : '테스트 전') + '</span></div>' +
      '<div class="pf-card">' +
      row('📚', '데일리 레슨', '리듬 ' + d.r + '/6 · 화음 ' + d.h + '/6 · 세계관 ' + d.w + '/6', (d.r + d.h + d.w) + '/18') +
      row('🎤', '랩 아카데미', '현재 레벨 LV.' + (rap.lv || 1) + ' · 훈련 ' + rap.train + '/18', rap.tested ? '±' + rap.ms + 'ms' : '테스트 전') +
      row('🏆', 'OTL 실전 미션', otl.best ? '최고 정확도 ' + otl.best + '% · ' + otl.runs + '회 도전' : '루피 〈OTL〉 24마디', otl.best ? otl.best + '%' : '미도전') +
      row('⭐', '즐겨찾기', '리듬 · 화음 · 필인 모아 두기', fav.length + '개') +
      '</div>';

    /* 버튼 */
    html += '<div class="pf-acts">' +
      '<button class="pf-btn primary" type="button" data-pf="base">📸 현재 실력을 기준점으로 저장</button>' +
      '<button class="pf-btn" type="button" data-pf="rename" style="flex:none;padding:11px 12px">✏️ 이름</button>' +
      '</div>';
    if (UI.renaming) {
      html += '<div class="pf-form"><input id="pfRename" type="text" maxlength="10" value="' + esc(p.name) + '" aria-label="이름 바꾸기">' +
        '<button class="pf-btn primary" type="button" data-pf="renamego" style="flex:none;padding:11px 14px">저장</button></div>';
    }
    html += '<p class="otl-note">이 기록은 이 기기(브라우저 저장소)에만 남아요 · 로그인 없이 쓰는 앱이라 서버로 보내지 않아요</p>';

    host.innerHTML = html;
    animatePoly(cur);
    syncHome();
  }

  function stat(em, name, v, dv) {
    var badge = dv ? '<i class="' + (dv < 0 ? 'dn' : '') + '">' + (dv > 0 ? '+' : '') + dv + '</i>' : '';
    return '<div class="pf-stat"><span class="ps-e">' + em + '</span><span class="ps-t"><b>' + esc(name) + '</b>' +
      '<span class="pf-meter"><i style="width:' + v + '%"></i></span></span>' +
      '<span class="ps-v">' + v + badge + '</span></div>';
  }
  function row(em, title, sub, val) {
    return '<div class="pf-row"><span class="pr-e">' + em + '</span><span class="pr-t"><b>' + esc(title) + '</b>' +
      '<span>' + esc(sub) + '</span></span><span class="pr-v">' + esc(val) + '</span></div>';
  }

  /* 다이아몬드가 가운데에서 자라나듯 */
  function animatePoly(cur) {
    var poly = $('#pfCurPoly');
    if (!poly) return;
    var to = (poly.getAttribute('data-to') || '').split(' ');
    if (!to.length || to[0] === '') return;
    var t0 = performance.now(), dur = 620;
    poly.setAttribute('opacity', '1');
    function step(now) {
      var k = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      var pts = to.map(function (pair, i) {
        var xy = pair.split(',');
        var bx = 158, by = 140;
        return (bx + (parseFloat(xy[0]) - bx) * e).toFixed(1) + ',' + (by + (parseFloat(xy[1]) - by) * e).toFixed(1);
      });
      poly.setAttribute('points', pts.join(' '));
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------------- 홈 프로필 칩 ---------------- */
  function syncHome() {
    var el = $('#hmProf');
    if (!el) return;
    ensure();
    var p = current();
    var cur = axes();
    var tot = Math.round((cur.r + cur.f + cur.p + cur.w) / 4);
    el.innerHTML = '<span class="hp-av">' + avatar(p.av).svg + '</span>' +
      '<span class="hp-tx"><b>' + esc(p.name) + '</b><span>' + esc(avatar(p.av).name) + ' · 실력 ' + tot + '/100</span></span>' +
      '<span class="hp-go">프로필 ›</span>';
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
    /* 어디서 왔는지 기억해 두고, 닫으면 그 자리로 정확히 돌아간다 */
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
    var el = t.closest('[data-pf]');
    if (!el) return;
    var act = el.getAttribute('data-pf');
    if (act === 'pick') { activate(el.getAttribute('data-id')); return; }
    if (act === 'av') { setAvatar(el.getAttribute('data-av')); return; }
    if (act === 'base') { setBase(); return; }
    if (act === 'add') { UI.adding = true; UI.renaming = false; paint(); var i = $('#pfNewName'); if (i) i.focus(); return; }
    if (act === 'addgo') {
      var inp = $('#pfNewName');
      var nm = inp ? inp.value.trim() : '';
      if (!nm) { toast('이름을 적어 주세요'); if (inp) inp.focus(); return; }
      addProfile(nm);
      return;
    }
    if (act === 'rename') { UI.renaming = true; UI.adding = false; paint(); var j = $('#pfRename'); if (j) j.focus(); return; }
    if (act === 'renamego') {
      var inp2 = $('#pfRename');
      var nm2 = inp2 ? inp2.value.trim() : '';
      var p = current();
      if (nm2 && p) { p.name = nm2; saveDB(); }
      UI.renaming = false;
      paint();
      return;
    }
  }

  function init() {
    var root = $('#profRoot');
    if (root) root.addEventListener('click', onProf);
    var openers = $$('[data-prof-open]');
    openers.forEach(function (b) { b.addEventListener('click', open); });
    var closeBtn = $('#profClose');
    if (closeBtn) closeBtn.addEventListener('click', close);
    var playerBtn = $('#profPlayer');
    if (playerBtn) playerBtn.addEventListener('click', function () {
      close();
      var b = $('#modeVocal'); if (b) b.click();
    });
    ensure();
    syncHome();
  }

  window.YHProfile = {
    open: open,
    close: close,
    paint: paint,
    syncHome: syncHome,
    toast: toast,
    axes: axes,
    state: function () {
      ensure();
      var p = current();
      return {
        active: p.id, name: p.name, av: p.av, list: DB.list.map(function (x) { return { id: x.id, name: x.name, av: x.av }; }),
        axes: axes(), base: DB.data[p.id] ? DB.data[p.id].base : null
      };
    },
    /** 랩·OTL 이 기록을 남긴 뒤 다이아몬드를 새로 그린다 */
    refresh: function () { if ($('#profRoot') && !$('#profRoot').hidden) paint(); syncHome(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

