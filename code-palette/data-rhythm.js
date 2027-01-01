/* CHORD PALETTE — data-rhythm.js
 * 리듬 연습: 12개 장르(16스텝 kick/snare/hat/ohat) + 다음 마디 후보(무난·살짝 변형·독특·강하게/필인)
 */
(function () {
  'use strict';
  var CP = (window.CP = window.CP || {});

  function make(kick, snare, hat, ohat) {
    function arr(idx) {
      var a = [], i;
      for (i = 0; i < 16; i++) a.push(0);
      (idx || []).forEach(function (n) { if (n >= 0 && n < 16) a[n] = 1; });
      return a;
    }
    return { kick: arr(kick), snare: arr(snare), hat: arr(hat), ohat: arr(ohat) };
  }
  function clone(p) {
    return { kick: p.kick.slice(), snare: p.snare.slice(), hat: p.hat.slice(), ohat: p.ohat.slice() };
  }

  var EIGHTHS = [0, 2, 4, 6, 8, 10, 12, 14];

  var GENRE_RAW = [
    { id: 'ballad',  name: '발라드',    bpm: 72,  kick: [0, 8],           snare: [4, 12],       hat: EIGHTHS },
    { id: 'pop',     name: '팝',        bpm: 104, kick: [0, 6, 8],        snare: [4, 12],       hat: EIGHTHS },
    { id: 'rock',    name: '록',        bpm: 128, kick: [0, 6, 8, 11],    snare: [4, 12],       hat: EIGHTHS },
    { id: 'funk',    name: '펑크',      bpm: 98,  kick: [0, 3, 6, 10, 13], snare: [4, 12],      hat: EIGHTHS, ohat: [2, 6, 10, 14] },
    { id: 'rnb',     name: 'R&B',       bpm: 82,  kick: [0, 7, 10],       snare: [4, 12],       hat: EIGHTHS, ohat: [10] },
    { id: 'hiphop',  name: '힙합',      bpm: 90,  kick: [0, 6, 10],       snare: [4, 12],       hat: EIGHTHS },
    { id: 'bossa',   name: '보사노바',  bpm: 132, kick: [0, 2, 8, 10],    snare: [4, 12],       hat: EIGHTHS },
    { id: 'swing',   name: '스윙',      bpm: 160, kick: [0, 8],           snare: [4, 12],       hat: [0, 3, 4, 7, 8, 11, 12, 15] },
    { id: 'house',   name: '하우스',    bpm: 124, kick: [0, 4, 8, 12],    snare: [4, 12],       hat: EIGHTHS, ohat: [2, 6, 10, 14] },
    { id: 'reggae',  name: '레게',      bpm: 76,  kick: [8],              snare: [8],           hat: [2, 6, 10, 14] },
    { id: 'shuffle', name: '셔플',      bpm: 96,  kick: [0, 8, 10],       snare: [4, 12],       hat: [0, 3, 4, 7, 8, 11, 12, 15] },
    { id: 'trot',    name: '트로트',    bpm: 122, kick: [0, 4, 6, 8, 12, 14], snare: [4, 12],   hat: EIGHTHS }
  ];

  var GENRES = GENRE_RAW.map(function (g) {
    return { id: g.id, name: g.name, bpm: g.bpm, base: make(g.kick, g.snare, g.hat, g.ohat) };
  });
  var GENRE_BY_ID = {};
  GENRES.forEach(function (g) { GENRE_BY_ID[g.id] = g; });

  function emptySteps() { return make([], [], [], []); }

  /* ---------- 변형 만들기 ---------- */
  function ghost(p) {                      /* 고스트 노트: 약한 스네어를 엇박에 살짝 */
    var c = clone(p);
    if (!c.snare[7]) c.snare[7] = 1;
    if (!c.snare[15]) c.snare[15] = 1;
    if (!c.snare[11] && !p.snare[11]) c.snare[11] = 0;
    return c;
  }
  function kickVar(p) {                    /* 킥 변형: 킥을 한 칸 옮기고 당김 */
    var c = clone(p);
    if (!c.kick[14]) c.kick[14] = 1; else c.kick[11] = 1;
    if (!c.kick[2]) c.kick[2] = 1;
    return c;
  }
  function hatOpen(p) {                    /* 햇 열기: 오픈 햇과 16분 햇으로 여백 채우기 */
    var c = clone(p);
    [2, 6, 10, 14].forEach(function (n) { c.ohat[n] = 1; c.hat[n] = 1; });
    [1, 5, 9, 13].forEach(function (n) { c.hat[n] = 1; });
    return c;
  }
  function breathe(p) {                    /* 숨 고르기: 3박을 비우기 */
    var c = clone(p);
    for (var i = 8; i < 12; i++) { c.kick[i] = 0; c.snare[i] = 0; c.hat[i] = 0; c.ohat[i] = 0; }
    c.hat[12] = 1;
    return c;
  }
  function halfTime(p) {                   /* 하프타임: 스네어를 3박에만 */
    var c = clone(p);
    c.snare = make([], [8], [], []).snare;
    c.kick = make([0, 6, 10], [], [], []).kick;
    c.hat = make(EIGHTHS, [], [], []).hat;
    c.ohat = make([], [], [], []).ohat;
    return c;
  }
  function push(p) {                       /* 밀어붙이기: 16분 햇 + 킥·스네어 추가 */
    var c = clone(p);
    for (var i = 0; i < 16; i++) c.hat[i] = 1;
    c.kick[2] = 1; c.kick[11] = 1;
    c.snare[15] = 1;
    return c;
  }
  function fill(p) {                       /* 필인: 마지막 한 박에 스네어 롤 */
    var c = clone(p);
    for (var i = 12; i < 16; i++) { c.hat[i] = 0; c.ohat[i] = 0; c.snare[i] = 0; }
    c.snare[10] = 1; c.snare[12] = 1; c.snare[13] = 1; c.snare[14] = 1; c.snare[15] = 1;
    c.kick[0] = 1; c.kick[8] = 1;
    return c;
  }

  /* ---------- 후보 카드 ---------- */
  var CATS = {
    blue:   { key: 'blue',   badge: '무난',     dots: 3, color: '#5A8AB0' },
    green:  { key: 'green',  badge: '살짝 변형', dots: 2, color: '#5B9A78' },
    red:    { key: 'red',    badge: '강하게',   dots: 1, color: '#BC5E62' },
    purple: { key: 'purple', badge: '독특',     dots: 1, color: '#8E72AD' }
  };

  function isFillBar(barIndex) { return (barIndex + 1) % 4 === 0; }

  /* barIndex번째 마디(0부터)의 후보 9장. prevSteps: 바로 앞 마디 스텝(없으면 null) */
  function candidates(genreId, barIndex, prevSteps) {
    var g = typeof genreId === 'string' ? GENRE_BY_ID[genreId] : genreId;
    if (!g) g = GENRES[0];
    var base = g.base;
    var again = prevSteps ? clone(prevSteps) : clone(base);
    var list = [
      { id: 'base',     cat: 'blue',   name: g.name + ' 기본 패턴', steps: clone(base) },
      { id: 'again',    cat: 'blue',   name: prevSteps ? '그대로 이어가기' : '기본 리듬 한 번 더', steps: again },
      { id: 'ghost',    cat: 'green',  name: '고스트 노트', steps: ghost(base) },
      { id: 'kickvar',  cat: 'green',  name: '킥 변형',     steps: kickVar(base) },
      { id: 'hatopen',  cat: 'green',  name: '햇 열기',     steps: hatOpen(base) },
      { id: 'breathe',  cat: 'purple', name: '숨 고르기',   steps: breathe(base) },
      { id: 'halftime', cat: 'purple', name: '하프타임',    steps: halfTime(base) },
      { id: 'push',     cat: 'red',    name: '밀어붙이기',  steps: push(base) },
      { id: 'fill',     cat: 'red',    name: '필인',        steps: fill(base), fill: true }
    ];
    list.forEach(function (c) {
      c.catInfo = CATS[c.cat];
      c.badge = (c.id === 'fill') ? '강하게 · 필인' : CATS[c.cat].badge;
      c.fillGlow = !!(c.fill && isFillBar(barIndex));
    });
    return list;
  }

  function barsFromGenre(genreId, n) {
    var g = GENRE_BY_ID[genreId] || GENRES[0];
    var out = [];
    for (var i = 0; i < n; i++) out.push(clone(g.base));
    return out;
  }

  CP.Rhythms = {
    GENRES: GENRES, GENRE_BY_ID: GENRE_BY_ID, CATS: CATS,
    emptySteps: emptySteps, clone: clone,
    candidates: candidates, isFillBar: isFillBar, barsFromGenre: barsFromGenre
  };
})();
