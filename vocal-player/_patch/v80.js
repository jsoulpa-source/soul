/* =====================================================================
   v8.0 · 🥁 랩 박자 훈련소 (Rap Rhythm Gym)
   · 김민정 님의 「랩 박자 훈련소」 — 패턴 22종 · 중간 테스트 5종 · 악보(SVG) ·
     Web Audio 힙합 비트 엔진(붐뱁·트랩·로파이) · 흐르는 노트 · ±ms 판정을 그대로 가져왔어요.
   · 연호 스튜디오 안으로 — 🎯 사전 레벨 판정 테스트, 👤 프로필·🎵 코인 연결,
     🌍 힙합 세계관(확장) + 🎤 레전드 아티스트(접기/펼치기 · 사진 팝업)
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
  var clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };

  /* ==================================================================
     0. 저장 (이 기기 안에서만)
     ================================================================== */
  var KEY = 'yhFlowV80';
  var DB = {
    bpm: 90, beat: 'boombap', beatVol: 65, guide: 'wood', scroll: 'fall',
    lyric: 'ko', click: false, st: {}, place: null, days: {}, plays: 0, filter: 1
  };
  (function load() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (!o || typeof o !== 'object') return;
      if (o.bpm) DB.bpm = clamp(Math.round(o.bpm), 60, 150);
      if (o.beat) DB.beat = String(o.beat);
      if (o.beatVol != null) DB.beatVol = clamp(Math.round(o.beatVol), 0, 100);
      if (o.guide) DB.guide = String(o.guide);
      if (o.scroll) DB.scroll = String(o.scroll);
      if (o.lyric) DB.lyric = String(o.lyric);
      DB.click = !!o.click;
      if (o.st && typeof o.st === 'object') DB.st = o.st;
      if (o.place && typeof o.place === 'object') DB.place = o.place;
      if (o.days && typeof o.days === 'object') DB.days = o.days;
      DB.plays = Math.max(0, +o.plays || 0);
      DB.filter = o.filter == null ? 1 : +o.filter;
      if (o.xp) DB.xpLegacy = +o.xp || 0;
    } catch (e) { /* noop */ }
  })();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { /* noop */ } }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { var x = d || new Date(); return x.getFullYear() + '-' + pad2(x.getMonth() + 1) + '-' + pad2(x.getDate()); }
  function streakOf(days) {
    var n = 0, d = new Date();
    if (!days[dayKey(d)]) d.setDate(d.getDate() - 1);
    while (days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function dayTick() { var k = dayKey(); DB.days[k] = (DB.days[k] || 0) + 1; }

  /* ==================================================================
     1. 패턴 22종 — 김민정 님 「랩 박자 훈련소」 그대로
        p: 박 위치(0=1박) · acc: 강세 · o: 밀고 당김(ms) · subs: 박마다 칸 수
     ================================================================== */
  var n = function (p, acc, o) { return { p: p, acc: acc == null ? 0.75 : acc, o: o || 0 }; };
  function sixteenths(bars, accFn) {
    var out = [];
    for (var i = 0; i < bars * 16; i++) {
      var p = i / 4;
      out.push(n(p, accFn ? accFn(i, p) : (i % 4 === 0 ? 0.95 : 0.42)));
    }
    return out;
  }
  var P = [];
  function add(o) { P.push(o); }

  /* ---------------- Lv1 · 기초 ---------------- */
  add({
    id: 'p01', no: 1, lv: 1, ko: '정박 4분음표', en: 'Quarter', bars: 1,
    subs: [4, 4, 4, 4], tip: '1·2·3·4 네 번만, 크게',
    lyric: { ko: '하 나 둘 셋', en: 'one two three four' },
    notes: [n(0, 1), n(1, 0.72), n(2, 0.9), n(3, 0.72)]
  });
  add({
    id: 'p02', no: 2, lv: 1, ko: '8분음표', en: '8th Notes', bars: 1,
    subs: [2, 2, 2, 2], tip: '한 박에 두 번, 똑같이 나눠서',
    lyric: { ko: '박 자 에 맞 춰 서 가 자', en: 'one and a two and a three four' },
    notes: [n(0, 1), n(0.5, 0.58), n(1, 0.9), n(1.5, 0.58), n(2, 0.9), n(2.5, 0.58), n(3, 0.9), n(3.5, 0.58)]
  });
  add({
    id: 'p03', no: 3, lv: 1, ko: '8분 엇박', en: 'Off-beat 8th', bars: 1,
    subs: [2, 2, 2, 2], tip: '정박은 비우고 「&」에만',
    lyric: { ko: '엇 박 을 타', en: 'and off and off' },
    notes: [n(0.5, 0.88), n(1.5, 0.88), n(2.5, 0.88), n(3.5, 0.88)]
  });
  add({
    id: 'p04', no: 4, lv: 1, ko: '16분음표', en: '16th Notes', bars: 1,
    subs: [4, 4, 4, 4], tip: '1-e-&-a 또박또박',
    lyric: { ko: '빠 르 게 달 려 가 멈 추 지 말 고 끝 까 지 가 자', en: 'run it fast and ne-ver stop the flow to-night on the beat go now' },
    notes: sixteenths(1)
  });
  add({
    id: 'p05', no: 5, lv: 1, ko: '16분 강약', en: '16th Accent', bars: 1,
    subs: [4, 4, 4, 4], tip: '네 칸 중 한 칸만 세게',
    lyric: { ko: '강 하 게 약 하 게 강 하 게 약 하 게 두 번 두 번', en: 'loud and soft and loud and soft on the beat yeah now do it twice go' },
    notes: sixteenths(1, function (i) { return ([0, 5, 10, 15].indexOf(i) >= 0 ? 1 : 0.32); })
  });
  add({
    id: 'p06', no: 6, lv: 1, ko: '8분 싱코페이션', en: '8th Syncopation', bars: 1,
    subs: [2, 2, 2, 2], tip: '2·4박 앞을 먼저 찍고 들어가기',
    lyric: { ko: '박 자 를 밀 어 서', en: 'push the beat a-head now' },
    notes: [n(0, 1), n(0.5, 0.55), n(1.5, 0.95), n(2, 0.82), n(2.5, 0.55), n(3.5, 0.95)]
  });

  /* ---------------- Lv2 · 중급 ---------------- */
  add({
    id: 'p07', no: 7, lv: 2, ko: '16분 싱코페이션', en: '16th Push', bars: 1,
    subs: [4, 4, 4, 4], tip: '각 박의 마지막 칸(a)만',
    lyric: { ko: '밀 어 서 가 자', en: 'push it for-ward now' },
    notes: [n(0, 1), n(0.75, 0.9), n(1.75, 0.86), n(2.75, 0.86), n(3.75, 0.9)]
  });
  add({
    id: 'p08', no: 8, lv: 2, ko: '16분 바운스', en: '16th Bounce', bars: 1,
    subs: [4, 4, 4, 4], tip: '1-e-(쉼)-a로 굴리기',
    lyric: { ko: '붐 뱁 바 운 스 를 타 고 가 자', en: 'bounce with the kick and the snare on the top' },
    notes: [n(0, 1), n(0.25, 0.45), n(0.75, 0.62), n(1, 0.9), n(1.5, 0.6), n(2, 0.9), n(2.25, 0.45), n(2.75, 0.62), n(3, 0.88), n(3.5, 0.7)]
  });
  add({
    id: 'p09', no: 9, lv: 2, ko: '3연음 기본', en: 'Triplet 8th', bars: 1,
    subs: [3, 3, 3, 3], tip: '한 박을 셋으로 다-다-다',
    lyric: { ko: '리 듬 을 셋 으 로 나 눠 서 천 천 히', en: 'split it in three and roll it out slow and tight now' },
    notes: (function () {
      var out = [];
      for (var b = 0; b < 4; b++) out.push(n(b, 1), n(b + 1 / 3, 0.55), n(b + 2 / 3, 0.66));
      return out;
    })()
  });
  add({
    id: 'p10', no: 10, lv: 2, ko: '3연음 스킵', en: 'Triplet Skip', bars: 1,
    subs: [3, 3, 3, 3], tip: '셋 중 가운데를 빼고 1-3',
    lyric: { ko: '스 킵 하 면 서 가 자 요', en: 'skip it and bounce on the beat now' },
    notes: [n(0, 1), n(2 / 3, 0.8), n(1, 0.9), n(1 + 2 / 3, 0.8), n(2, 0.9), n(2 + 2 / 3, 0.8), n(3, 0.9), n(3 + 2 / 3, 0.85)]
  });
  add({
    id: 'p11', no: 11, lv: 2, ko: '16분 → 3연음', en: '16th to Triplet', bars: 1,
    subs: [4, 4, 3, 3], tip: '앞 두 박 16분, 뒤 두 박 3연음',
    lyric: { ko: '앞 은 십 육 분 뒤 는 셋 잇 단 으 로 가 자', en: 'six-teen notes then trip-let rolls all the way through the bar now' },
    notes: [n(0, 1), n(0.25, 0.45), n(0.5, 0.55), n(0.75, 0.45), n(1, 0.95), n(1.25, 0.45), n(1.5, 0.55), n(1.75, 0.45),
      n(2, 0.95), n(2 + 1 / 3, 0.55), n(2 + 2 / 3, 0.66), n(3, 0.95), n(3 + 1 / 3, 0.55), n(3 + 2 / 3, 0.66)]
  });
  add({
    id: 'p12', no: 12, lv: 2, ko: '스윙 8분', en: 'Swing 8th', bars: 1,
    subs: [3, 3, 3, 3], tip: '두 번째 8분을 살짝 늦게',
    lyric: { ko: '스 윙 을 타 고 가 자 요', en: 'swing it and ride on the beat now' },
    notes: [n(0, 1), n(2 / 3, 0.6), n(1, 0.9), n(1 + 2 / 3, 0.6), n(2, 0.9), n(2 + 2 / 3, 0.6), n(3, 0.9), n(3 + 2 / 3, 0.65)]
  });
  add({
    id: 'p13', no: 13, lv: 2, ko: '3-3-2 트레실로', en: 'Tresillo 3+3+2', bars: 1,
    subs: [4, 4, 4, 4], tip: '3칸+3칸+2칸, 랩에서 제일 많이 쓰는 리듬',
    lyric: { ko: '세 칸 세 칸 두 칸', en: 'three three two and then one' },
    notes: [n(0, 1), n(0.75, 0.8), n(1.5, 0.95), n(2, 0.95), n(2.75, 0.8), n(3.5, 0.95)]
  });

  /* ---------------- Lv3 · 실전 ---------------- */
  add({
    id: 'p14', no: 14, lv: 3, ko: '3:4 폴리리듬', en: 'Polyrhythm 3 over 4', bars: 2,
    subs: [3, 3, 3, 3, 3, 3, 3, 3], tip: '4박 위에 3개씩, 마디를 넘어 겹치기',
    lyric: { ko: '셋 이 네 박 위 로', en: 'three o-ver four on top' },
    notes: [n(0, 1), n(4 / 3, 0.85), n(8 / 3, 0.85), n(4, 1), n(16 / 3, 0.85), n(20 / 3, 0.85)]
  });
  add({
    id: 'p15', no: 15, lv: 3, ko: '5연음', en: 'Quintuplet', bars: 1,
    subs: [5, 5, 5, 5], tip: '한 박에 다섯 번, 아주 촘촘하게',
    lyric: { ko: '다 섯 씩 나 눠 서 굴 려 가 자 지 금 부 터 끝 까 지 가 자 요', en: 'roll it in five and keep it tight from the ve-ry first bar to the end right now go' },
    notes: (function () {
      var out = [];
      for (var b = 0; b < 4; b++) for (var k = 0; k < 5; k++) out.push(n(b + k / 5, k === 0 ? 1 : (k === 2 ? 0.7 : 0.42)));
      return out;
    })()
  });
  add({
    id: 'p16', no: 16, lv: 3, ko: '점8분 스태거', en: 'Dotted 8th', bars: 1,
    subs: [4, 4, 4, 4], tip: '0.75박씩 밀려나는 간격',
    lyric: { ko: '점 음 표 로 밀 어', en: 'dot-ted eighths push it now' },
    notes: [n(0, 1), n(0.75, 0.7), n(1.5, 0.9), n(2.25, 0.7), n(3, 0.9), n(3.75, 0.72)]
  });
  add({
    id: 'p17', no: 17, lv: 3, ko: '더블타임 스위치', en: 'Double Time', bars: 2,
    subs: [2, 2, 2, 2, 4, 4, 4, 4], tip: '1마디 8분 → 2마디 16분 급가속',
    lyric: { ko: '처 음 은 느 리 게 다 음 은 두 배 로 달 려 가 자 멈 추 지 말 고 끝 까 지', en: 'start it slow then go dou-ble time keep it run-ning fast all the way to the ve-ry end now go yeah' },
    notes: (function () {
      var out = [];
      for (var i = 0; i < 8; i++) out.push(n(i * 0.5, i % 2 === 0 ? 0.95 : 0.55));
      for (var j = 0; j < 16; j++) out.push(n(4 + j / 4, j % 4 === 0 ? 0.95 : 0.45));
      return out;
    })()
  });
  add({
    id: 'p18', no: 18, lv: 3, ko: '하프타임 레이백', en: 'Half Time', bars: 1,
    subs: [4, 4, 4, 4], tip: '1·3박만, 살짝 뒤로 눕혀서',
    lyric: { ko: '천 천 히', en: 'slow it down' },
    notes: [n(0, 1, 0), n(2, 0.95, 45), n(3.5, 0.5, 60)]
  });
  add({
    id: 'p19', no: 19, lv: 3, ko: '스탑 앤 고', en: 'Stop & Go', bars: 1,
    subs: [2, 2, 4, 4], tip: '3박 비우고 4박에 몰아치기',
    lyric: { ko: '멈 추 고 다 시 몰 아 쳐', en: 'stop then rush it all a-gain now' },
    notes: [n(0, 1), n(0.5, 0.62), n(1, 0.9), n(1.5, 0.62), n(3, 1), n(3.25, 0.72), n(3.5, 0.8), n(3.75, 0.86)]
  });
  add({
    id: 'p20', no: 20, lv: 3, ko: '실전 콤보 (2마디)', en: 'Pro Combo', bars: 2,
    subs: [2, 4, 2, 4, 3, 2, 4, 2], tip: '8분·16분·3연음·3-3-2를 2마디로',
    lyric: { ko: '붐 뱁 위 에 서 리 듬 을 타 고 셋 잇 단 으 로 넘 어', en: 'ride the boom bap and then roll in-to trip-lets all through the bar now go' },
    notes: [n(0, 1), n(0.5, 0.6), n(1, 0.9), n(1.5, 0.6), n(1.75, 0.7), n(2.5, 0.85), n(3, 0.9), n(3.25, 0.6), n(3.5, 0.7), n(3.75, 0.8),
      n(4, 1), n(4 + 1 / 3, 0.6), n(4 + 2 / 3, 0.7), n(5.5, 0.8), n(6, 0.95), n(6.75, 0.75), n(7.5, 0.85)]
  });
  add({
    id: 'p21', no: 21, lv: 2, ko: '8분 → 16분 빌드', en: 'Build Up', bars: 1,
    subs: [2, 4, 4, 2], tip: '8분으로 시작해 16분으로 조여들기',
    lyric: { ko: '여 덟 분 에 서 십 육 분 으 로', en: 'eighths to six-teenths build it up let it go' },
    notes: [n(0, 1), n(0.5, 0.6), n(1, 0.9), n(1.25, 0.5), n(1.5, 0.62), n(1.75, 0.5), n(2.5, 0.85), n(3, 0.9), n(3.25, 0.5), n(3.5, 0.62)]
  });
  add({
    id: 'p22', no: 22, lv: 3, ko: '트랩 햇 롤', en: 'Trap Hat Roll', bars: 1,
    subs: [2, 2, 3, 3], tip: '후반 두 박을 3연음으로 굴리기',
    lyric: { ko: '트 랩 처 럼 달 려 가 자 요 요', en: 'trap it out and ride the hats all night now' },
    notes: [n(0, 1), n(0.5, 0.62), n(1, 0.9), n(1.5, 0.62), n(2, 0.95), n(2 + 1 / 3, 0.5), n(2 + 2 / 3, 0.6), n(3, 0.95), n(3 + 1 / 3, 0.5), n(3 + 2 / 3, 0.6)]
  });

  var LV_LABEL = { 1: 'Lv1 기초', 2: 'Lv2 중급', 3: 'Lv3 실전' };
  var LV_NAME = { 1: '기초', 2: '중급', 3: '실전' };
  var tok = function (s) { return String(s || '').split(/[\s\-]+/).filter(Boolean); };

  P.forEach(function (p) {
    p.notes.sort(function (a, b) { return a.p - b.p; });
    p.durBeats = p.bars * 4;
    p.lvLabel = LV_LABEL[p.lv];
    p.count = p.notes.length;
    p.byBar = [];
    for (var b = 0; b < p.bars; b++) p.byBar[b] = [];
    p.notes.forEach(function (nt, i) {
      var bi = Math.floor(nt.p / 4 + 1e-9);
      (p.byBar[bi] || p.byBar[p.bars - 1]).push({ note: nt, i: i, pInBar: nt.p - bi * 4 });
    });
    p.byBar.forEach(function (items) {
      items.forEach(function (it, k) {
        it.dur = k + 1 < items.length ? items[k + 1].pInBar - it.pInBar : Math.max(0.2, 4 - it.pInBar);
      });
    });
    p.lyric = { ko: tok(p.lyric && p.lyric.ko), en: tok(p.lyric && p.lyric.en) };
    p.lyricByBar = { ko: [], en: [] };
    ['ko', 'en'].forEach(function (lang) {
      var arr = p.lyric[lang], k = 0;
      for (var b2 = 0; b2 < p.bars; b2++) {
        var cnt = p.byBar[b2].length;
        p.lyricByBar[lang][b2] = arr.slice(k, k + cnt);
        k += cnt;
      }
    });
  });

  /* ---------------- 중간 테스트 (콤보) ---------------- */
  function byId(id) {
    for (var i = 0; i < P.length; i++) if (P[i].id === id) return P[i];
    for (var j = 0; j < T.length; j++) if (T[j].id === id) return T[j];
    return null;
  }
  var T = [
    { id: 't1', no: 1, ko: '기초 콤보', en: 'Basics Combo', ids: ['p01', 'p02', 'p03', 'p04'], tip: '정박 → 8분 → 엇박 → 16분' },
    { id: 't2', no: 2, ko: '받아치기 콤보', en: 'Accent Combo', ids: ['p02', 'p05', 'p06', 'p03'], tip: '강약과 싱코페이션 섞기' },
    { id: 't3', no: 3, ko: '중급 싱코 콤보', en: 'Syncopation Combo', ids: ['p07', 'p08', 'p13', 'p06'], tip: '밀어치기와 3-3-2' },
    { id: 't4', no: 4, ko: '트립릿 콤보', en: 'Triplet Combo', ids: ['p09', 'p10', 'p11', 'p12'], tip: '3연음과 스윙' },
    { id: 't5', no: 5, ko: '실전 콤보', en: 'Pro Combo', ids: ['p13', 'p16', 'p20'], tip: '실전 리듬을 4마디로' }
  ];
  T.forEach(function (t) {
    t.slots = [];
    t.ids.forEach(function (id) {
      var p = byId(id);
      for (var b = 0; b < p.bars; b++) t.slots.push({ pat: p, idx: b });
    });
    t.bars = t.slots.length;
    t.count = t.slots.reduce(function (s, sl) { return s + sl.pat.byBar[sl.idx].length; }, 0);
    t.lv = t.ids.reduce(function (m, id) { return Math.max(m, byId(id).lv); }, 1);
  });
  var ITEMS = P.concat(T);

  /* 패턴별 색 (악보 · 노트 · 카드) */
  var PATC = ['#7b5cd6', '#2e8f88', '#c0577f', '#8a8b2e', '#b06a38', '#5a6b8c'];
  function patColor(pat) { return PATC[((pat && pat.no ? pat.no : 1) - 1) % PATC.length]; }
  function hex2rgb(h) { var v = parseInt(String(h).replace('#', ''), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; }
  function rgbaOf(hex, a) { var c = hex2rgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function inkOf(hex, t) {
    var c = hex2rgb(hex), k = [36, 29, 49];
    return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(c[i] * (1 - t) + k[i] * t); }).join(',') + ')';
  }
  function paintAccent(el, hex) {
    el.style.setProperty('--pc', hex);
    el.style.setProperty('--pct', rgbaOf(hex, 0.14));
    el.style.setProperty('--pcb', rgbaOf(hex, 0.52));
    el.style.setProperty('--pcd', inkOf(hex, 0.3));
  }

  /* ==================================================================
     2. 악보 (SVG) — 4분·8분·16분·쉼표·점음표·3연음 + 가사 1:1
     ================================================================== */
  var NOTE = (function () {
    var NS = 'http://www.w3.org/2000/svg';
    var W = 360, H = 84, STAFF = [20, 26, 32, 38, 44], MID = 32;
    var X0 = 46, XEND = 350, STEM = 23;
    function el(name, attrs) {
      var e = document.createElementNS(NS, name);
      if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
      return e;
    }
    function xOf(beat) { return X0 + (beat / 4) * (XEND - X0); }
    function kindOf(dur) {
      if (dur >= 1.35) return 'hd';
      if (dur >= 0.95) return 'q';
      if (dur >= 0.62) return 'qd';
      if (dur >= 0.42) return 'e8';
      if (dur >= 0.19) return 's16';
      return 's32';
    }
    function renderBar(bar, opts) {
      var o = opts || {}, pat = bar.pat, bi = bar.idx;
      var list = (pat.byBar[bi] || []);
      var svg = el('svg', {
        viewBox: '0 0 ' + W + ' ' + H, class: 'staff-svg' + (o.small ? ' small' : ''),
        role: 'img', 'aria-label': pat.ko + ' ' + (bi + 1) + '마디 악보'
      });
      if (o.color) svg.style.setProperty('--pc', o.color);

      var gStaff = el('g', { class: 'st-lines' });
      STAFF.forEach(function (y) { gStaff.appendChild(el('line', { x1: 36, y1: y, x2: 352, y2: y })); });
      svg.appendChild(gStaff);
      svg.appendChild(el('rect', { x: 9, y: 24, width: 2.2, height: 16, rx: 1, class: 'clef' }));
      svg.appendChild(el('rect', { x: 14.4, y: 24, width: 2.2, height: 16, rx: 1, class: 'clef' }));
      var ts = el('text', { x: 23, y: 31, class: 'ts' }); ts.textContent = '4';
      var tb = el('text', { x: 23, y: 42, class: 'ts' }); tb.textContent = '4';
      svg.appendChild(ts); svg.appendChild(tb);
      for (var b = 1; b < 4; b++) svg.appendChild(el('line', { x1: xOf(b), y1: 20, x2: xOf(b), y2: 44, class: 'beat-tick' }));

      /* 쉼표 */
      var rests = [];
      for (var bb = 0; bb < 4; bb++) {
        var inBeat = list.filter(function (x) { return x.pInBar >= bb - 1e-6 && x.pInBar < bb + 1 - 1e-6; });
        if (!inBeat.length) rests.push({ b: bb, kind: 'q' });
        else if (inBeat[0].pInBar - bb > 0.15 && inBeat[0].pInBar - bb >= 0.4) rests.push({ b: bb, kind: 'e' });
      }
      rests.forEach(function (r) {
        var x = xOf(r.b) + (r.kind === 'q' ? 6 : 4);
        if (r.kind === 'q') {
          svg.appendChild(el('path', { d: 'M' + (x - 1) + ',19.5 l5,3.6 -3.6,2.6 4.4,3.4 -3.6,2.8 4,3.2', class: 'rest' }));
        } else {
          svg.appendChild(el('circle', { cx: x + 1.6, cy: 30.5, r: 1.9, class: 'rest-fill' }));
          svg.appendChild(el('path', { d: 'M' + (x + 3) + ',19.5 q5.4,3.4 1.4,7 q-1.6,1.4 -0.4,3', class: 'rest' }));
        }
      });

      /* 음표 */
      var noteEls = [], groups = [];
      for (var b2 = 0; b2 < 4; b2++) {
        var items = list.filter(function (x) { return x.pInBar >= b2 - 1e-6 && x.pInBar < b2 + 1 - 1e-6; });
        if (items.length) groups.push({ b: b2, items: items });
      }
      groups.forEach(function (gr) {
        var triple = (pat.subs[bi * 4 + gr.b] === 3) && gr.items.length >= 2;
        var gaps = [];
        for (var i = 1; i < gr.items.length; i++) gaps.push(gr.items[i].pInBar - gr.items[i - 1].pInBar);
        var minGap = gaps.length ? Math.min.apply(null, gaps) : 1;
        var beamed = gr.items.length >= 2 && minGap < 0.6;
        var beams = beamed ? (minGap < 0.4 ? 2 : 1) : 0;
        gr.items.forEach(function (item) {
          var nt = item.note;
          var dur = item.dur != null ? item.dur : 1;
          var kind = triple ? 'e8' : kindOf(dur);
          var x = xOf(item.pInBar);
          var g = el('g', { class: 'nt g-' + (o.grades ? (o.grades[item.i] || 'none') : 'none') });
          g.appendChild(el('ellipse', {
            cx: x, cy: MID, rx: 4.5, ry: 3.3, transform: 'rotate(-20 ' + x + ' ' + MID + ')',
            class: 'nh' + (nt.acc >= 0.9 ? ' acc' : '')
          }));
          g.appendChild(el('line', { x1: x + 3.9, y1: MID - 1, x2: x + 3.9, y2: MID - STEM, class: 'stem' }));
          if (kind === 'qd' || kind === 'hd') g.appendChild(el('circle', { cx: x + 8.2, cy: MID, r: 1.5, class: 'dot' }));
          if (!beamed && (kind === 'e8' || kind === 's16' || kind === 's32')) {
            var fy = MID - STEM;
            g.appendChild(el('path', { d: 'M' + (x + 3.9) + ',' + fy + ' q7,5 1.6,12.5', class: 'flag' }));
            if (kind === 's16' || kind === 's32') g.appendChild(el('path', { d: 'M' + (x + 3.9) + ',' + (fy + 5) + ' q7,5 1.6,12.5', class: 'flag' }));
          }
          svg.appendChild(g);
          noteEls[item.i] = { g: g, head: null };
        });
        if (beamed) {
          var first = gr.items[0], last = gr.items[gr.items.length - 1];
          var xa = xOf(first.pInBar) + 3.9, xb = xOf(last.pInBar) + 3.9;
          for (var k = 0; k < beams; k++) {
            svg.appendChild(el('rect', {
              x: xa, y: MID - STEM + k * 4.4, width: Math.max(2, xb - xa), height: 2.7, rx: 1, class: 'beam'
            }));
          }
          if (triple) {
            var t3 = el('text', { x: (xa + xb) / 2, y: MID - STEM - 3, class: 'tri' });
            t3.textContent = '3';
            svg.appendChild(t3);
          }
        }
      });

      /* 가사 / 박 번호 */
      var lyric = o.lyric ? (pat.lyricByBar[o.lyric] || [])[bi] || [] : null;
      if (lyric && lyric.length) {
        var kk = 0;
        list.forEach(function (item) {
          var syl = lyric[kk++];
          if (!syl) return;
          var t = el('text', { x: xOf(item.pInBar), y: 66, class: 'lyr' });
          t.textContent = syl;
          svg.appendChild(t);
        });
      } else if (o.showBeats) {
        for (var b3 = 0; b3 < 4; b3++) {
          var tn = el('text', { x: xOf(b3) + 18, y: 60, class: 'beatnum' });
          tn.textContent = String(b3 + 1);
          svg.appendChild(tn);
        }
      }
      if (o.barLabel) {
        var lb = el('text', { x: 2, y: 11, class: 'barlbl' });
        lb.textContent = o.barLabel;
        svg.appendChild(lb);
      }
      return {
        svg: svg, noteEls: noteEls,
        setActive: function (idx) {
          if (this._active === idx) return;
          if (this._active != null && this.noteEls[this._active]) this.noteEls[this._active].g.classList.remove('on');
          this._active = idx;
          if (idx != null && this.noteEls[idx]) this.noteEls[idx].g.classList.add('on');
        }
      };
    }
    /* 홈 카드용 미니 리듬 줄 */
    function mini(pat) {
      var w = 300, h = 16;
      var svg = el('svg', { viewBox: '0 0 ' + w + ' ' + h, class: 'mini-svg', 'aria-hidden': 'true' });
      svg.appendChild(el('line', { x1: 0, y1: h / 2, x2: w, y2: h / 2, class: 'mini-line' }));
      for (var b = 1; b < 4; b++) svg.appendChild(el('line', { x1: (b / 4) * w, y1: 3, x2: (b / 4) * w, y2: h - 3, class: 'mini-beat' }));
      pat.notes.forEach(function (nt) {
        svg.appendChild(el('circle', {
          cx: 3 + (nt.p / 4) * (w - 6), cy: h / 2,
          r: nt.acc >= 0.9 ? 3.1 : 2.1, class: 'mini-nt' + (nt.acc >= 0.9 ? ' acc' : '')
        }));
      });
      return svg;
    }
    var BARC = ['#7b5cd6', '#2e8f88', '#c0577f', '#8a8b2e', '#b06a38', '#5a6b8c'];
    function barsMini(slots) {
      var w = 300, h = 22, barW = w / slots.length;
      var svg = el('svg', { viewBox: '0 0 ' + w + ' ' + h, class: 'mini-svg bars', 'aria-hidden': 'true' });
      slots.forEach(function (sl, si) {
        var x = si * barW;
        var col = BARC[((sl.pat.no || 1) - 1) % BARC.length];
        if (si) svg.appendChild(el('line', { x1: x, y1: 4, x2: x, y2: h - 4, class: 'mini-bar' }));
        (sl.pat.byBar[sl.idx] || []).forEach(function (it) {
          var c = el('circle', {
            cx: x + 2 + (it.pInBar / 4) * (barW - 4), cy: h / 2,
            r: it.note.acc >= 0.9 ? 2.9 : 1.9, class: 'mini-nt' + (it.note.acc >= 0.9 ? ' acc' : '')
          });
          c.style.fill = col;
          c.style.opacity = it.note.acc >= 0.9 ? '.95' : '.5';
          svg.appendChild(c);
        });
        var t = el('text', { x: x + 3, y: h - 1, class: 'mini-lb' });
        t.textContent = String(si + 1);
        svg.appendChild(t);
      });
      return svg;
    }
    return { renderBar: renderBar, mini: mini, barsMini: barsMini };
  })();

  /* ==================================================================
     3. 비트 엔진 — Web Audio 합성 (붐뱁 · 트랩 · 로파이) + 고정밀 스케줄러
     ================================================================== */
  function syncMs() {
    try {
      var v = localStorage.getItem('yhRapSyncMs');
      if (v == null) return null;
      var x = parseFloat(v);
      return isFinite(x) ? x : null;
    } catch (e) { return null; }
  }
  var E = {
    ctx: null, master: null, comp: null,
    tGain: null, drumBus: null, beatGain: null, guideGain: null, clickGain: null, tapGain: null, uiGain: null,
    noiseBuf: null, nodes: null, vinyl: null,
    bpm: 90, loop: false, beatOn: true, beatVol: 0.65, beatStyle: 'boombap', guideSound: 'wood', click: false,
    show: null, slots: [], sectionBars: 1, t0: 0, nextBar: 0, running: false, cycles: [], timer: 0, latency: 0,

    beatSec: function () { return 60 / this.bpm; },
    barSec: function () { return 240 / this.bpm; },
    barTime: function (bar) { return this.t0 + bar * this.barSec(); },
    nowBar: function () { return this.ctx ? (this.ctx.currentTime - this.t0) / this.barSec() : 0; },
    tapTime: function () { return this.ctx ? this.ctx.currentTime - this.latency : 0; },

    ensure: function () {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(function () { });
        return this.ctx;
      }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      var ctx = new AC({ latencyHint: 'interactive' });
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 24; comp.ratio.value = 3.2;
      comp.attack.value = 0.004; comp.release.value = 0.22;
      var limiter = ctx.createWaveShaper();
      var curve = new Float32Array(2048);
      for (var i = 0; i < 2048; i++) curve[i] = Math.tanh((i / 1024 - 1) * 1.1);
      limiter.curve = curve;
      var master = ctx.createGain();
      master.gain.value = 0.9;
      comp.connect(limiter); limiter.connect(master); master.connect(ctx.destination);

      var tGain = ctx.createGain(); tGain.gain.value = 1;
      var drumBus = ctx.createGain(); drumBus.gain.value = 0.9;
      var beatGain = ctx.createGain(); beatGain.gain.value = this.beatVol;
      var guideGain = ctx.createGain(); guideGain.gain.value = 0.85;
      var clickGain = ctx.createGain(); clickGain.gain.value = 0.4;
      var tapGain = ctx.createGain(); tapGain.gain.value = 0.9;
      var uiGain = ctx.createGain(); uiGain.gain.value = 0.5;
      drumBus.connect(beatGain); beatGain.connect(tGain);
      guideGain.connect(tGain); clickGain.connect(tGain); tapGain.connect(tGain);
      tGain.connect(comp); uiGain.connect(comp);

      var len = Math.floor(ctx.sampleRate * 1.0);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = buf.getChannelData(0);
      for (var j = 0; j < len; j++) d[j] = Math.random() * 2 - 1;

      this.ctx = ctx; this.master = master; this.comp = comp;
      this.tGain = tGain; this.drumBus = drumBus; this.beatGain = beatGain;
      this.guideGain = guideGain; this.clickGain = clickGain; this.tapGain = tapGain; this.uiGain = uiGain;
      this.noiseBuf = buf;
      this.nodes = new Set();
      this.updateLatency();
      return ctx;
    },
    updateLatency: function () {
      var c = this.ctx;
      if (!c) { this.latency = 0; return 0; }
      var s = syncMs();
      if (s != null) {
        /* 🎯 싱크 맞추기로 잰 기기 보정값이 있으면 그것을 우선 */
        this.latency = clamp(s / 1000, -0.25, 0.3);
        return this.latency;
      }
      var l = c.outputLatency;
      if (typeof l !== 'number' || !isFinite(l) || l <= 0) l = c.baseLatency || 0;
      if (!isFinite(l) || l < 0) l = 0;
      /* 안드로이드 크롬은 실제보다 크게 보고하기도 해서 35ms 로 상한 */
      this.latency = Math.min(0.035, l);
      return this.latency;
    },
    _track: function (node, stopAt) {
      var self = this;
      this.nodes.add(node);
      node.onended = function () { self.nodes.delete(node); };
      if (stopAt != null) { try { node.stop(stopAt); } catch (e) { } }
      return node;
    },
    _osc: function (type, freq, t, dur, peak, dest) {
      var ctx = this.ctx;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      if (dest) g.connect(dest);
      o.start(t);
      return this._track(o, t + dur + 0.02);
    },
    _noise: function (t, dur, type, freq, q, peak, dest) {
      var ctx = this.ctx;
      var s = ctx.createBufferSource();
      s.buffer = this.noiseBuf;
      var f = ctx.createBiquadFilter();
      f.type = type; f.frequency.value = freq;
      if (q) f.Q.value = q;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g);
      if (dest) g.connect(dest);
      s.start(t, Math.random() * 0.4);
      return this._track(s, t + dur + 0.02);
    },
    kick: function (t, v, deep) {
      var ctx = this.ctx;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(deep ? 120 : 150, t);
      o.frequency.exponentialRampToValueAtTime(deep ? 38 : 47, t + (deep ? 0.22 : 0.1));
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime((deep ? 0.88 : 0.85) * v, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (deep ? 0.75 : 0.3));
      o.connect(g); g.connect(this.drumBus);
      o.start(t);
      this._track(o, t + (deep ? 0.8 : 0.35));
      this._noise(t, 0.016, 'highpass', 2200, 0, 0.1 * v, this.drumBus);
    },
    snare: function (t, v) {
      this._noise(t, 0.16, 'bandpass', 1900, 0.9, 0.46 * v, this.drumBus);
      var o = this._osc('triangle', 195, t, 0.1, 0.2 * v, this.drumBus);
      o.frequency.exponentialRampToValueAtTime(155, t + 0.09);
    },
    clap: function (t, v) {
      for (var i = 0; i < 3; i++) {
        this._noise(t + i * 0.011, i === 2 ? 0.11 : 0.02, 'bandpass', 1500, 1.2, (i === 2 ? 0.24 : 0.15) * v, this.drumBus);
      }
    },
    hat: function (t, v, open) {
      this._noise(t, open ? 0.18 : 0.035, 'highpass', open ? 7200 : 8600, 0.6, 0.085 * v, this.drumBus);
      this._noise(t, open ? 0.14 : 0.028, 'bandpass', 11000, 0.9, 0.04 * v, this.drumBus);
    },
    bass: function (t, freq, dur, v) {
      var ctx = this.ctx;
      var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
      var f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 420; f.Q.value = 0.8;
      o.type = 'sine'; o.frequency.setValueAtTime(freq, t);
      o2.type = 'triangle'; o2.frequency.setValueAtTime(freq * 2, t);
      var g2 = ctx.createGain(); g2.gain.value = 0.35;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.55 * v, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(f); f.connect(this.drumBus);
      o.start(t); o2.start(t);
      this._track(o, t + dur + 0.05);
      this._track(o2, t + dur + 0.05);
    },
    sub808: function (t, freq, dur, v) {
      var ctx = this.ctx;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq * 1.7, t);
      o.frequency.exponentialRampToValueAtTime(freq, t + 0.09);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.55 * v, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.drumBus);
      o.start(t);
      this._track(o, t + dur + 0.05);
      this._osc('sine', freq * 2, t, dur * 0.7, 0.14 * v, this.drumBus);
    },
    chord: function (t, freqs, dur, v) {
      var ctx = this.ctx, self = this;
      var g = ctx.createGain(), f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 1500; f.Q.value = 0.5;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.05 * v, t + 0.06);
      g.gain.setValueAtTime(0.05 * v, t + dur * 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      g.connect(f); f.connect(this.drumBus);
      freqs.forEach(function (fr, i) {
        var o = ctx.createOscillator(), og = ctx.createGain();
        o.type = i === 0 ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(fr, t);
        o.detune.value = (i - 1) * 4;
        og.gain.value = i === 0 ? 0.5 : 0.32;
        o.connect(og); og.connect(g);
        o.start(t);
        self._track(o, t + dur + 0.05);
      });
    },
    /* 가이드 타격음 */
    guide: function (t, acc) {
      var kind = this.guideSound;
      var v = acc ? 1 : 0.72;
      if (kind === 'rim') {
        this._noise(t, acc ? 0.07 : 0.05, 'bandpass', 2500, 1.4, (acc ? 0.5 : 0.34) * v, this.guideGain);
        this._osc('square', acc ? 980 : 760, t, 0.035, 0.09 * v, this.guideGain);
      } else if (kind === 'pluck') {
        var ctx = this.ctx;
        var o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
        f.type = 'lowpass'; f.frequency.setValueAtTime(3400, t);
        f.frequency.exponentialRampToValueAtTime(900, t + 0.16);
        o.type = 'triangle';
        o.frequency.setValueAtTime(acc ? 880 : 660, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime((acc ? 0.5 : 0.34) * v, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (acc ? 0.3 : 0.2));
        o.connect(g); g.connect(f); f.connect(this.guideGain);
        o.start(t);
        this._track(o, t + 0.34);
        this._osc('sine', acc ? 1760 : 1320, t, 0.06, 0.06 * v, this.guideGain);
      } else {
        this._osc('sine', acc ? 1180 : 900, t, acc ? 0.09 : 0.06, (acc ? 0.5 : 0.34) * v, this.guideGain);
        this._osc('sine', acc ? 3080 : 2350, t, acc ? 0.05 : 0.04, (acc ? 0.12 : 0.08) * v, this.guideGain);
        this._noise(t, acc ? 0.03 : 0.02, 'bandpass', 2600, 1.4, 0.09 * v, this.guideGain);
      }
    },
    metro: function (t, strong, v) {
      this._osc('sine', strong ? 1400 : 1000, t, strong ? 0.05 : 0.035, (strong ? 0.22 : 0.13) * v, this.clickGain);
    },
    countCue: function (t, strong) {
      this._osc('sine', strong ? 1240 : 940, t, 0.08, strong ? 0.42 : 0.28, this.clickGain);
      this._osc('sine', strong ? 3240 : 2460, t, 0.045, 0.08, this.clickGain);
    },
    ui: function () {
      var ctx = this.ensure();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume().catch(function () { });
      this.marimba(ctx.currentTime + 0.001, 880, 0.12);
    },
    marimba: function (t, f, v) {
      var ctx = this.ctx;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      g.connect(this.uiGain);
      var self = this;
      [1, 3.9, 9.2].forEach(function (mult, i) {
        var o = ctx.createOscillator(), og = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f * mult, t);
        og.gain.value = i === 0 ? 1 : (i === 1 ? 0.24 : 0.07);
        o.connect(og); og.connect(g);
        o.start(t);
        self._track(o, t + 0.36);
      });
    },
    tapHit: function (v) {
      var ctx = this.ctx;
      if (!ctx) return;
      var t = ctx.currentTime + 0.001;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(56, t + 0.08);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.45 * (v || 1), t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
      o.connect(g); g.connect(this.tapGain);
      o.start(t);
      this._track(o, t + 0.2);
      this._noise(t, 0.012, 'lowpass', 900, 0, 0.05, this.tapGain);
    },
    /* 비트 한 마디 */
    beatBar: function (t, bar) {
      if (!this.beatOn || this.beatStyle === 'none') return;
      var bs = this.beatSec();
      var at = function (b) { return t + b * bs; };
      var prog = PROG[bar % 4];
      var self = this;
      if (this.beatStyle === 'trap') {
        [0, 0.75, 2.5].forEach(function (b, i) { self.kick(at(b), i === 0 ? 0.95 : 0.8, true); });
        this.snare(at(2), 0.85);
        if (bar % 4 === 3) this.snare(at(3.5), 0.5);
        for (var b = 0; b < 4; b++) {
          for (var s = 0; s < 4; s++) {
            if (bar % 4 === 3 && b === 3) continue;
            this.hat(at(b + s / 4), s === 0 ? 0.95 : (s === 2 ? 0.6 : 0.3), false);
          }
        }
        if (bar % 4 === 3) {
          for (var k = 0; k < 3; k++) this.hat(at(3 + k / 3), 0.55);
          for (var k2 = 0; k2 < 3; k2++) this.hat(at(3 + 2 / 3 + k2 / 6), 0.4);
        }
        this.sub808(at(0), prog.root, 1.6 * bs, 1);
        this.sub808(at(2.5), prog.root * 1.5, 1.2 * bs, 0.8);
        return;
      }
      if (this.beatStyle === 'lofi') {
        this.kick(at(0), 0.9);
        this.kick(at(2.5), 0.7);
        this.snare(at(1), 0.5);
        this.snare(at(3), 0.52);
        for (var b2 = 0; b2 < 4; b2++) {
          this.hat(at(b2), 0.55, false);
          this.hat(at(b2 + 0.5), 0.34, false);
        }
        this.bass(at(0), prog.root * 2, 2 * bs, 0.75);
        this.bass(at(2.5), prog.root * 2, 1.2 * bs, 0.5);
        this.chord(at(0), prog.notes, 3.4 * bs, 1);
        return;
      }
      /* 붐뱁 */
      var kicks = [0, 1.75, 2.5];
      if (bar % 4 === 3) kicks.push(3.75);
      kicks.forEach(function (b, i) { self.kick(at(b), i === 0 ? 1 : 0.78); });
      this.snare(at(1), 0.85);
      this.snare(at(3), 0.88);
      if (bar % 2 === 1) this.snare(at(2.75), 0.22);
      for (var b3 = 0; b3 < 4; b3++) {
        this.hat(at(b3), 0.85, false);
        this.hat(at(b3 + 0.5 + 0.055), 0.5, false);
      }
      if (bar % 2 === 1) this.hat(at(3.5), 0.4, true);
      this.bass(at(0), prog.root * 2, 1.6 * bs, 0.85);
      this.bass(at(2.5), prog.root * 2, 1.1 * bs, 0.6);
      this.chord(at(0), prog.notes, 3.6 * bs, bar % 2 === 0 ? 1 : 0.6);
    },
    _pushCycle: function (countIn) {
      var prev = this.cycles[this.cycles.length - 1];
      var startBar = prev ? prev.endBar : 0;
      var ci = countIn ? 1 : 0;
      var n2 = this.sectionBars;
      var cyc = {
        index: this.cycles.length, startBar: startBar, countInBars: ci,
        callStart: startBar + ci, respStart: startBar + ci + n2, endBar: startBar + ci + n2 + n2,
        dispatched: false, targets: null, result: null
      };
      this.cycles.push(cyc);
      if (this.cycles.length > 4) this.cycles.splice(0, this.cycles.length - 4);
      return cyc;
    },
    _cycleFor: function (bar) {
      for (var i = 0; i < this.cycles.length; i++) {
        var c = this.cycles[i];
        if (bar >= c.startBar && bar < c.endBar) return c;
      }
      var last = this.cycles[this.cycles.length - 1];
      if (!last) return null;
      if (bar >= last.endBar) {
        if (!this.loop) return null;
        return this._pushCycle(false);
      }
      return null;
    },
    _scheduleBar: function (bar, cyc, t) {
      var bs = this.beatSec();
      this.beatBar(t, bar);
      var inCycle = bar - cyc.startBar;
      if (inCycle < cyc.countInBars) {
        for (var b = 0; b < 4; b++) this.countCue(t + b * bs, b === 0);
        return;
      }
      if (this.click) for (var b2 = 0; b2 < 4; b2++) this.metro(t + b2 * bs, b2 === 0, b2 === 0 ? 0.9 : 0.65);
      var inCall = bar < cyc.respStart;
      if (!inCall) return;
      var si = (bar - cyc.callStart) % this.sectionBars;
      var slot = this.slots[si];
      if (!slot) return;
      var now = this.ctx.currentTime;
      var items = slot.pat.byBar[slot.idx] || [];
      for (var i = 0; i < items.length; i++) {
        var nt = items[i].note;
        var when = t + items[i].pInBar * bs + (nt.o || 0) / 1000;
        if (when < now - 0.03) continue;
        this.guide(when, nt.acc >= 0.8);
      }
    },
    _schedule: function () {
      if (!this.running || !this.ctx) return;
      var horizon = this.ctx.currentTime + 0.7, guard = 0;
      while (guard++ < 64) {
        var t = this.barTime(this.nextBar);
        if (t > horizon) break;
        var cyc = this._cycleFor(this.nextBar);
        if (!cyc) break;
        this._scheduleBar(this.nextBar, cyc, t);
        this.nextBar++;
      }
    },
    start: function (show, opts) {
      opts = opts || {};
      var ctx = this.ensure();
      if (!ctx) return null;
      this._halt(0.06);
      this.show = show;
      this.slots = show.slots;
      this.sectionBars = show.slots.length;
      if (opts.bpm) this.bpm = clamp(opts.bpm, 55, 150);
      if (opts.loop != null) this.loop = !!opts.loop;
      this.updateLatency();
      var now = ctx.currentTime;
      this.tGain.gain.cancelScheduledValues(now);
      this.tGain.gain.setValueAtTime(0.0001, now);
      this.tGain.gain.linearRampToValueAtTime(1, now + (opts.lead != null ? opts.lead : 0.5));
      this.beatGain.gain.value = this.beatOn ? this.beatVol : 0;
      this.t0 = now + (opts.lead != null ? opts.lead : 0.55);
      this.cycles = [];
      this.nextBar = 0;
      this.running = true;
      this._pushCycle(true);
      this._startVinyl();
      clearInterval(this.timer);
      this.timer = setInterval(function () { E._schedule(); }, 25);
      this._schedule();
      return this.cycles[0];
    },
    _startVinyl: function () {
      if (this.beatStyle !== 'lofi' || !this.beatOn) return;
      var ctx = this.ctx;
      var s = ctx.createBufferSource();
      s.buffer = this.noiseBuf;
      s.loop = true;
      var f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 780;
      var g = ctx.createGain(); g.gain.value = 0.018;
      s.connect(f); f.connect(g); g.connect(this.drumBus);
      s.start(this.t0);
      this.vinyl = s;
    },
    _halt: function (fade) {
      clearInterval(this.timer);
      this.timer = 0;
      if (!this.ctx || !this.tGain) return;
      var now = this.ctx.currentTime, g = this.tGain.gain, self = this;
      try {
        g.cancelScheduledValues(now);
        g.setValueAtTime(g.value, now);
        g.linearRampToValueAtTime(0.0001, now + (fade || 0.12));
      } catch (e) { /* noop */ }
      if (this.nodes) {
        this.nodes.forEach(function (nd) {
          try { if (nd.stop) nd.stop(now + (fade || 0.12) + 0.02); } catch (e) { /* noop */ }
        });
      }
      if (this.vinyl) {
        try { this.vinyl.stop(now + 0.05); } catch (e) { /* noop */ }
        this.vinyl = null;
      }
    },
    stop: function () {
      this.running = false;
      this._halt(0.14);
      this.cycles = [];
      this.nextBar = 0;
    },
    targetsFor: function (cyc) {
      if (cyc.targets) return cyc.targets;
      var bs = this.beatSec(), out = [], self = this;
      this.slots.forEach(function (slot, si) {
        var base = self.barTime(cyc.respStart + si);
        var items = slot.pat.byBar[slot.idx] || [];
        items.forEach(function (item) {
          var nt = item.note;
          out.push({
            i: out.length, slot: si, bar: si, noteIdx: item.i, pInBar: item.pInBar,
            acc: nt.acc, o: nt.o || 0,
            t: base + item.pInBar * bs + (nt.o || 0) / 1000,
            grade: null, d: null
          });
        });
      });
      cyc.targets = out;
      return out;
    },
    cycleAt: function (barF) {
      for (var i = this.cycles.length - 1; i >= 0; i--) {
        var c = this.cycles[i];
        if (barF >= c.startBar && barF < c.endBar) return c;
      }
      return null;
    },
    setBeats: function (o) {
      if (o.bpm != null) this.bpm = clamp(o.bpm, 55, 150);
      if (o.beatOn != null) this.beatOn = !!o.beatOn;
      if (o.beatVol != null) this.beatVol = clamp(o.beatVol, 0, 1);
      if (o.beatStyle) this.beatStyle = o.beatStyle;
      if (o.guideSound) this.guideSound = o.guideSound;
      if (o.click != null) this.click = !!o.click;
      if (this.beatGain) this.beatGain.gain.value = this.beatOn ? this.beatVol : 0;
    }
  };
  var PROG = [
    { root: 55.00, notes: [220.00, 261.63, 329.63] },
    { root: 43.65, notes: [174.61, 220.00, 261.63] },
    { root: 65.41, notes: [261.63, 329.63, 392.00] },
    { root: 49.00, notes: [196.00, 246.94, 293.66] }
  ];

  /* ==================================================================
     4. 상태
     ================================================================== */
  var S = {
    playing: false, show: null, cycle: null, phase: '', slotIdx: -1,
    notation: null, laneEls: [], barMarks: [], targets: null, raf: 0,
    extraTaps: 0, result: null, wasTest: false, testMode: false, testDone: null,
    cdN: -1, tapGuard: 0, view: 'home', stage: null, filter: DB.filter || 1,
    legendOpen: false
  };
  var W = { perfect: 1, good: 0.72, fast: 0.3, slow: 0.3, miss: 0 };
  var GRADE_KO = { perfect: 'PERFECT', good: 'GOOD', fast: '빠름', slow: '늦음', miss: '놓침' };

  function starsFor(acc) { return acc >= 96 ? 3 : acc >= 88 ? 2 : acc >= 80 ? 1 : 0; }
  function starsHtml(k) {
    var s = '';
    for (var i = 0; i < 3; i++) s += '<i class="' + (i < k ? 'on' : '') + '">★</i>';
    return '<span class="stars">' + s + '</span>';
  }
  function recOf(id) { return DB.st[id] || null; }
  function cleared(id) { var r = DB.st[id]; return !!(r && r.stars > 0); }
  function xpOf() {
    var c = 0, t = 0;
    Object.keys(DB.st).forEach(function (k) {
      var r = DB.st[k];
      if (!r || !r.stars) return;
      if (k.charAt(0) === 't') t++; else c++;
    });
    return c * 60 + t * 80 + (DB.place ? 50 : 0);
  }

  /* ==================================================================
     5. 홈
     ================================================================== */
  function toast(msg) {
    if (window.YHProfile && YHProfile.toast) { YHProfile.toast(msg); return; }
    var t = $('#yhToast');
    if (!t) { t = document.createElement('div'); t.id = 'yhToast'; t.className = 'yh-toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.className = 'yh-toast on';
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.className = 'yh-toast'; }, 2000);
  }
  function coinNow() { try { return (window.YHShop && YHShop.total) ? YHShop.total() : 0; } catch (e) { return 0; } }
  function coinDelta(before) { var now = coinNow(); return Math.max(0, now - before); }

  function renderLvCard() {
    var card = $('#rflLvCard');
    if (!card) return;
    var p = DB.place, xp = xpOf(), coin = coinNow();
    var head;
    if (p) {
      head = '<span class="lvm">LV.' + p.lv + '</span>' +
        '<span class="lvt"><b>내 시작 레벨 LV.' + p.lv + ' · ' + (LV_NAME[p.lv] || '') + '</b>' +
        '<span>정확도 ' + p.acc + '% · 평균 ±' + p.ms + 'ms · ⭐ XP ' + xp + ' · 🎵 ' + coin + '</span></span>';
    } else {
      head = '<span class="lvm">?</span>' +
        '<span class="lvt"><b>아직 사전 레벨 테스트를 안 했어요</b>' +
        '<span>1분 30초 · 다섯 리듬이면 내 시작 레벨이 정해져요</span></span>';
    }
    card.innerHTML = head +
      '<button class="lvb' + (p ? '' : ' go') + '" type="button" data-rfl="test">' +
      (p ? '다시' : '테스트') + '</button>';
  }

  function renderList() {
    var host = $('#rflList');
    if (!host) return;
    var lv = S.filter;
    var levels = lv ? [lv] : [1, 2, 3];
    var html = '';
    levels.forEach(function (l) {
      var pats = P.filter(function (p) { return p.lv === l; });
      var tests = T.filter(function (t) { return t.lv === l; });
      if (!pats.length && !tests.length) return;
      var done = pats.filter(function (p) { return cleared(p.id); }).length;
      html += '<div class="rfl-lvhead"><b>Lv' + l + '</b><span>' + LV_NAME[l] + '</span>' +
        '<em>' + done + '/' + pats.length + ' 완료</em></div>';
      pats.forEach(function (p) { html += patternCard(p); });
      if (tests.length) {
        html += '<div class="rfl-grp"><b>🔥 중간 테스트</b><span>배운 패턴을 이어서</span></div>';
        tests.forEach(function (t) { html += testCard(t); });
      }
    });
    host.innerHTML = html;
    $$('#rflChips button').forEach(function (b) {
      b.classList.toggle('on', Number(b.getAttribute('data-v')) === S.filter);
    });
    var done = ITEMS.filter(function (it) { return cleared(it.id); }).length;
    var pr = $('#rflProg');
    if (pr) pr.textContent = done + ' / ' + ITEMS.length + ' 완료';
  }

  function patternCard(p) {
    var rec = recOf(p.id);
    var skip = !!(DB.place && p.lv < DB.place.lv && !cleared(p.id));
    var recmd = !!(DB.place && p.lv === DB.place.lv && !cleared(p.id));
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'rfl-p' + (cleared(p.id) ? ' cl' : '') + (skip ? ' skip' : '');
    b.setAttribute('data-rfl', 'pat');
    b.setAttribute('data-id', p.id);
    paintAccent(b, patColor(p));
    b.innerHTML =
      '<span class="rfl-p-h"><span class="rfl-p-no">' + p.no + '</span>' +
      '<span class="rfl-p-tx"><b>' + esc(p.ko) + '</b><span>' + esc(p.en) + ' · ' + p.count + '타 · ' + p.lvLabel + '</span></span>' +
      '<span class="rfl-p-st">' + starsHtml(rec ? rec.stars : 0) +
      (rec && rec.best ? '<em>' + Math.round(rec.best) + '%</em>' : '') + '</span></span>' +
      '<span class="rfl-p-mini"></span>' +
      '<span class="rfl-p-b"><span class="tip">' + esc(p.tip) + '</span>' +
      (cleared(p.id) ? '<span class="mk">✓ 완료</span>' : skip ? '<span class="mk go">건너뜀</span>'
        : recmd ? '<span class="mk go">추천</span>' : '') + '</span>';
    var mw = b.querySelector('.rfl-p-mini');
    mw.appendChild(NOTE.mini(p));
    return b.outerHTML;
  }

  function testCard(t) {
    var rec = recOf(t.id);
    var lyTxt = t.slots.slice(0, 3).map(function (sl) {
      return (sl.pat.lyricByBar[DB.lyric][sl.idx] || []).join(' ');
    }).join('  ·  ');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'rfl-t';
    b.setAttribute('data-rfl', 'ttest');
    b.setAttribute('data-id', t.id);
    b.innerHTML =
      '<span class="rfl-t-h"><span class="rfl-t-no">' + t.no + '</span><b>' + esc(t.ko) + '</b>' +
      '<span>' + t.bars + '마디' + (rec && rec.stars ? ' · ' + Math.round(rec.best) + '%' : '') + '</span></span>' +
      '<span class="rfl-t-bars"></span>' +
      '<span class="rfl-t-ly">' + esc(lyTxt) + (t.slots.length > 3 ? ' …' : '') + '</span>';
    b.querySelector('.rfl-t-bars').appendChild(NOTE.barsMini(t.slots));
    return b.outerHTML;
  }

  function syncSettingsUI() {
    var v = $('#rflBpmVal'), r = $('#rflBpmRange'), lbl = $('#rflBpmLbl');
    if (v) v.textContent = DB.bpm;
    if (r) r.value = DB.bpm;
    if (lbl) lbl.textContent = DB.bpm + ' BPM';
    var vol = $('#rflBeatVol');
    if (vol) vol.value = DB.beatVol;
    $$('#rflBeatSeg button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-v') === (DB.beat === 'none' ? 'none' : DB.beat));
    });
    $$('#rflGuideSeg button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === DB.guide); });
    $$('#rflScrollSeg button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === DB.scroll); });
    var cb = $('#rflClickBtn');
    if (cb) cb.classList.toggle('on', !!DB.click);
    var sl = $('#rflSyncLbl');
    if (sl) { var s = syncMs(); sl.textContent = s == null ? '' : '(' + (s > 0 ? '+' : '') + s + 'ms)'; }
  }

  function renderHome() {
    renderLvCard();
    renderList();
    syncSettingsUI();
    pushBeats();
  }
  function pushBeats() {
    E.setBeats({
      bpm: DB.bpm, beatOn: DB.beat !== 'none', beatVol: DB.beatVol / 100,
      beatStyle: DB.beat === 'none' ? 'none' : DB.beat, guideSound: DB.guide, click: !!DB.click
    });
  }

  /* ==================================================================
     6. 재생
     ================================================================== */
  function showForPattern(p) {
    var slots = [];
    for (var b = 0; b < p.bars; b++) slots.push({ pat: p, idx: b });
    return { kind: 'pattern', id: p.id, title: p.ko, meta: p.lvLabel + ' · ' + p.count + '타', slots: slots };
  }
  function showForTest(t) {
    return { kind: 'test', id: t.id, title: t.ko, meta: '중간 테스트 · ' + t.bars + '마디', slots: t.slots.slice() };
  }

  function launch(show, opts) {
    opts = opts || {};
    E.ensure();
    S.show = show;
    S.wasTest = show.kind === 'test';
    S.playing = true;
    S.cycle = null;
    S.phase = '';
    S.slotIdx = -1;
    S.notation = null;
    S.extraTaps = 0;
    S.laneEls = [];
    S.barMarks = [];
    S.cdN = -1;
    S.result = null;
    S.testMode = !!opts.testMode;
    S.testDone = opts.onDone || null;

    $('#rflPName').textContent = show.title;
    $('#rflPMeta').textContent = show.meta;
    $('#rflBpm2').textContent = DB.bpm;
    $('#rflLoopBtn').classList.toggle('on', !!DB.loop);
    $('#rflLyBtn').textContent = DB.lyric === 'ko' ? '가사 KO' : '가사 EN';
    $('#rflJudge').className = 'rfl-judge';
    $('#rflJudge').innerHTML = '';
    $('#rflLaneNotes').innerHTML = '';
    $('#rflFx').innerHTML = '';
    $('#rflPhase').textContent = '준비';
    $('#rflPhase').className = 'rfl-phase';
    $('#rflCountDown').classList.remove('show');
    $('#rflLane').classList.toggle('flow', DB.scroll === 'flow');
    $('#rflRes').hidden = true;

    buildBarStrip();
    renderNotation(0);
    $('#rflPlay').hidden = false;

    pushBeats();
    if (opts.bpm) E.bpm = clamp(opts.bpm, 55, 150);
    E.start(show, { bpm: opts.bpm || DB.bpm, loop: !!DB.loop && !opts.testMode, lead: 0.5 });
    $('#rflBpm2').textContent = E.bpm;
    cancelAnimationFrame(S.raf);
    S.raf = requestAnimationFrame(frame);
  }

  function buildBarStrip() {
    var strip = $('#rflBars');
    if (!strip) return;
    strip.innerHTML = '';
    S.show.slots.forEach(function (sl) {
      var d = document.createElement('i');
      d.className = 'sg';
      d.title = sl.pat.ko;
      strip.appendChild(d);
    });
  }

  function renderNotation(si) {
    if (!S.show) return;
    var n2 = S.show.slots.length;
    var slot = S.show.slots[si] || S.show.slots[0];
    var wrap = $('#rflNotation');
    if (!wrap) return;
    wrap.innerHTML = '';
    var nb = NOTE.renderBar({ pat: slot.pat, idx: slot.idx }, {
      lyric: DB.lyric, color: patColor(slot.pat), barLabel: n2 > 1 ? (si + 1) + '/' + n2 : null
    });
    wrap.appendChild(nb.svg);
    wrap.classList.remove('swap');
    void wrap.offsetWidth;
    wrap.classList.add('swap');
    S.notation = nb;
    S.slotIdx = si;
    renderStaffHead(si);
    $$('#rflBars .sg').forEach(function (d, i) {
      d.className = 'sg' + (i === si ? ' on' : (i < si ? ' past' : ''));
    });
  }

  function renderStaffHead(si) {
    var el = $('#rflStaffHead');
    if (!el || !S.show) return;
    var n2 = S.show.slots.length;
    var cur = S.show.slots[si];
    if (!cur) { el.innerHTML = ''; return; }
    var nx = S.show.slots[(si + 1) % n2];
    el.innerHTML =
      '<span class="b" style="--pc:' + patColor(cur.pat) + '"><i></i><b>' + (si + 1) + '마디</b>' +
      esc(cur.pat.ko) + '</span>' +
      (n2 > 1 ? '<span class="b nx" style="--pc:' + patColor(nx.pat) + '"><i></i>다음 <b>' +
        (((si + 1) % n2) + 1) + '마디</b> ' + esc(nx.pat.ko) + '</span>' : '');
  }

  function buildLane(cyc) {
    var box = $('#rflLaneNotes');
    if (!box) return;
    box.innerHTML = '';
    S.laneEls = [];
    S.barMarks = [];
    var targets = E.targetsFor(cyc);
    S.targets = targets;
    targets.forEach(function (tg) {
      var slot = S.show.slots[tg.slot];
      var lines = slot.pat.lyricByBar[DB.lyric] || [];
      var idxInBar = slot.pat.byBar[slot.idx].findIndex(function (it) { return it.i === tg.noteIdx; });
      var syl = (lines[slot.idx] || [])[idxInBar] || '';
      var el = document.createElement('i');
      el.className = 'rfl-n' + (tg.acc >= 0.9 ? ' acc' : '');
      el.setAttribute('data-i', String(tg.i));
      el.innerHTML = '<b>' + esc(syl) + '</b>';
      paintAccent(el, patColor(slot.pat));
      box.appendChild(el);
      S.laneEls[tg.i] = el;
    });
    S.show.slots.forEach(function (sl, si) {
      var m = document.createElement('i');
      m.className = 'rfl-mark';
      m.innerHTML = '<b>' + (si + 1) + '마디</b>';
      paintAccent(m, patColor(sl.pat));
      m.style.color = patColor(sl.pat);
      box.appendChild(m);
      S.barMarks[si] = m;
    });
  }

  function lookSec() {
    var n2 = Math.max(1, S.show ? S.show.slots.length : 1);
    var barSec = E.barSec();
    return Math.max(0.7, Math.min(barSec * 0.92, n2 * barSec - 0.45));
  }
  function dispTime(tResp, now, look, n2) {
    return (tResp - now > look) ? tResp - n2 * E.barSec() : tResp;
  }
  function updateLane(cyc, barF, phase) {
    var lane = $('#rflLane');
    if (!lane) return;
    var H = lane.clientHeight, Wd = lane.clientWidth;
    var now = E.tapTime();
    var n2 = Math.max(1, S.show.slots.length);
    var look = lookSec();
    var fall = DB.scroll !== 'flow';
    for (var i = 0; i < S.laneEls.length; i++) {
      var tg = S.targets[i], el = S.laneEls[i];
      if (!el || !tg) continue;
      var dt = dispTime(tg.t, now, look, n2) - now;
      if (dt > look + 0.08 || dt < -0.13) {
        if (el.style.display !== 'none') el.style.display = 'none';
        continue;
      }
      if (el.style.display === 'none') el.style.display = '';
      var prog = clamp(1 - dt / look, 0, 1);
      el.style.opacity = dt < 0 ? String(Math.max(0, 1 + dt / 0.13).toFixed(2)) : '';
      el.classList.toggle('past', dt < -0.04);
      if (fall) {
        var y = 12 + prog * (H - 34);
        el.style.transform = 'translate3d(' + (Wd / 2) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-50%)';
      } else {
        var x = 16 + prog * (Wd - 34);
        el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + (H * 0.55).toFixed(1) + 'px,0) translate(-50%,-50%)';
      }
      el.classList.toggle('near', Math.abs(dt) < 0.1 && phase === 'resp');
      el.classList.toggle('dim', phase !== 'resp');
    }
    (S.barMarks || []).forEach(function (m, si) {
      if (!m) return;
      var dt = dispTime(E.barTime(cyc.respStart + si), now, look, n2) - now;
      if (dt > look + 0.08 || dt < -0.13) { m.style.display = 'none'; return; }
      m.style.display = '';
      var prog = clamp(1 - dt / look, 0, 1);
      m.style.transform = fall
        ? 'translate3d(6px,' + (12 + prog * (H - 34)).toFixed(1) + 'px,0)'
        : 'translate3d(' + (16 + prog * (Wd - 34)).toFixed(1) + 'px,6px,0)';
    });
  }
  function resetLane() {
    S.laneEls.forEach(function (el, i) {
      if (!el) return;
      var tg = S.targets && S.targets[i];
      el.className = 'rfl-n' + (tg && tg.acc >= 0.9 ? ' acc' : '');
    });
  }

  function frame() {
    if (!S.playing) return;
    var barF = E.nowBar();
    var cyc = E.cycleAt(barF);
    if (cyc) {
      if (!S.cycle || S.cycle !== cyc) {
        S.cycle = cyc;
        S.targets = E.targetsFor(cyc);
        buildLane(cyc);
        S.phase = '';
      }
      paint(cyc, barF);
    } else if (barF < 0) {
      var ph = $('#rflPhase');
      if (ph) ph.textContent = '준비';
    }
    for (var i = 0; i < E.cycles.length; i++) {
      var c = E.cycles[i];
      if (!c.dispatched && barF >= c.endBar + 0.12) {
        c.dispatched = true;
        finishCycle(c);
        if (!S.playing) return;
      }
    }
    S.raf = requestAnimationFrame(frame);
  }

  function paint(cyc, barF) {
    var n2 = S.show.slots.length;
    var inCount = barF < cyc.callStart;
    var inCall = barF >= cyc.callStart && barF < cyc.respStart;
    var phase = inCount ? 'count' : (inCall ? 'call' : 'resp');
    if (phase !== S.phase) {
      S.phase = phase;
      var chip = $('#rflPhase');
      if (chip) {
        chip.textContent = phase === 'count' ? '준비' : phase === 'call' ? '듣기' : '따라 치기';
        chip.className = 'rfl-phase ' + phase;
      }
      if (phase === 'resp') { resetLane(); S.extraTaps = 0; }
    }
    var baseBar = phase === 'resp' ? cyc.respStart : cyc.callStart;
    var si = Math.floor(barF - baseBar);
    var slotIdx = phase === 'count' ? 0 : ((si % n2) + n2) % n2;
    if (slotIdx !== S.slotIdx) renderNotation(slotIdx);
    updateLane(cyc, barF, phase);
    updateBeats(barF);
    updateCountdown(cyc, barF, phase);
    updateNotation(phase, barF, slotIdx);
  }

  function updateCountdown(cyc, barF, phase) {
    var box = $('#rflCountDown');
    if (!box) return;
    var n2 = 0;
    if (phase === 'call') {
      var left = (cyc.respStart - barF) * 4;
      if (left <= 3.02 && left > 0.002) n2 = Math.ceil(left - 1e-6);
    }
    if (n2 <= 0) {
      if (S.cdN !== 0) { box.classList.remove('show'); S.cdN = 0; }
      return;
    }
    if (n2 !== S.cdN) {
      S.cdN = n2;
      var b = $('#rflCdNum');
      b.textContent = String(n2);
      b.classList.remove('pop');
      void b.offsetWidth;
      b.classList.add('pop');
      box.classList.add('show');
    }
  }
  function updateBeats(barF) {
    var beat = Math.floor((barF - Math.floor(barF)) * 4 + 1e-9);
    var dots = $('#rflBeats') ? $('#rflBeats').children : [];
    for (var i = 0; i < dots.length; i++) dots[i].classList.toggle('on', i === beat);
    var cn = $('#rflCountNum');
    if (!cn) return;
    if (S.phase === 'count') { cn.textContent = String(beat + 1); cn.classList.add('show'); }
    else cn.classList.remove('show');
  }
  function updateNotation(phase, barF, slotIdx) {
    if (!S.notation) return;
    var slot = S.show.slots[slotIdx];
    var items = slot.pat.byBar[slot.idx] || [];
    var beatInBar = (barF - Math.floor(barF)) * 4;
    var active = null;
    for (var i = 0; i < items.length; i++) if (items[i].pInBar <= beatInBar + 1e-6) active = items[i].i;
    if (phase === 'count') active = null;
    S.notation.setActive(active);
  }

  /* ---------------- 입력 판정 ---------------- */
  function posLabel(pInBar) {
    var beat = Math.floor(pInBar + 1e-6) + 1;
    var frac = pInBar - Math.floor(pInBar + 1e-6);
    if (frac < 0.02) return beat + '박';
    if (Math.abs(frac - 0.5) < 0.03) return beat + '박 &';
    if (Math.abs(frac - 0.25) < 0.03) return beat + '박 e';
    if (Math.abs(frac - 0.75) < 0.03) return beat + '박 a';
    if (Math.abs(frac - 1 / 3) < 0.04) return beat + '박 두 번째';
    if (Math.abs(frac - 2 / 3) < 0.04) return beat + '박 세 번째';
    return beat + '박';
  }

  function tap(x, y) {
    if (!S.playing || !S.cycle || !E.ctx) return;
    if (E.ctx.state === 'suspended') E.ctx.resume().catch(function () { });
    var nowMs = Date.now();
    if (nowMs - S.tapGuard < 60) return;
    S.tapGuard = nowMs;
    var cyc = S.cycle;
    var tNow = E.tapTime();
    var respT0 = E.barTime(cyc.respStart);
    if (tNow < respT0 - 0.05) { flashJudge('wait'); return; }
    var targets = E.targetsFor(cyc);
    var best = null, bd = 1e9;
    for (var i = 0; i < targets.length; i++) {
      var tg = targets[i];
      if (tg.grade) continue;
      var d = (tNow - tg.t) * 1000;
      if (Math.abs(d) <= 175 && Math.abs(d) < Math.abs(bd)) { bd = d; best = tg; }
    }
    E.tapHit(1);
    ripple(x, y);
    padFlash();
    if (!best) { S.extraTaps++; flashJudge('extra'); return; }
    var ad = Math.abs(bd);
    var grade = ad <= 35 ? 'perfect' : ad <= 70 ? 'good' : (bd < 0 ? 'fast' : 'slow');
    best.d = Math.round(bd);
    best.grade = grade;
    var el = S.laneEls[best.i];
    if (el) {
      el.classList.add('hit', 'g-' + grade);
      setTimeout(function () { if (el) el.classList.remove('hit'); }, 260);
    }
    showJudge(grade, bd);
  }

  function showJudge(grade, d) {
    var el = $('#rflJudge');
    if (!el) return;
    var ms = (d > 0 ? '+' : '') + Math.round(d) + 'ms';
    el.innerHTML = '<b>' + (GRADE_KO[grade] || '') + '</b><small>' + ms + '</small>';
    el.className = 'rfl-judge g-' + grade + ' show';
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.className = 'rfl-judge g-' + grade; }, 620);
  }
  function flashJudge(kind) {
    var el = $('#rflJudge');
    if (!el) return;
    el.innerHTML = '<small>' + (kind === 'wait' ? '아직 듣는 중' : '여분 타격') + '</small>';
    el.className = 'rfl-judge extra show';
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.className = 'rfl-judge extra'; }, 520);
  }
  function ripple(x, y) {
    var lane = $('#rflLane'), fx = $('#rflFx');
    if (!lane || !fx) return;
    var r = lane.getBoundingClientRect();
    var d = document.createElement('i');
    d.className = 'rfl-ripple';
    d.style.left = (x - r.left) + 'px';
    d.style.top = (y - r.top) + 'px';
    fx.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 440);
  }
  function padFlash() {
    var p = $('#rflPad');
    if (!p) return;
    p.classList.remove('hit');
    void p.offsetWidth;
    p.classList.add('hit');
  }

  /* ---------------- 채점 ---------------- */
  function scoreCycle(cyc) {
    var targets = E.targetsFor(cyc);
    var counts = { perfect: 0, good: 0, fast: 0, slow: 0, miss: 0 };
    var sum = 0, hits = 0, dsum = 0;
    targets.forEach(function (tg) {
      var g = tg.grade || 'miss';
      counts[g] = (counts[g] || 0) + 1;
      sum += W[g];
      if (tg.grade) { hits++; dsum += tg.d; }
    });
    var acc = targets.length ? (sum / targets.length) * 100 : 0;
    var accR = Math.round(acc);
    return {
      acc: acc, accR: accR, avg: hits ? dsum / hits : 0, hits: hits,
      counts: counts, total: targets.length, targets: targets, extra: S.extraTaps,
      pass: accR >= 80, stars: starsFor(accR)
    };
  }

  function finishCycle(cyc) {
    var r = scoreCycle(cyc);
    cyc.result = r;
    if (S.testMode) {
      S.playing = false;
      E.stop();
      cancelAnimationFrame(S.raf);
      var done = S.testDone;
      S.testDone = null;
      S.testMode = false;
      $('#rflPlay').hidden = true;
      if (typeof done === 'function') done(r);
      return;
    }
    if (DB.loop) {
      toast((r.pass ? '🎉 PASS' : '다시') + ' · ' + r.accR + '%');
      S.phase = '';
      S.slotIdx = -1;
      resetLane();
      renderNotation(0);
      return;
    }
    S.playing = false;
    E.stop();
    cancelAnimationFrame(S.raf);
    var before = coinNow();
    recordRun(S.show.id, r);
    var coin = coinDelta(before);
    if (window.YHProfile) { try { YHProfile.refresh(); } catch (e) { /* noop */ } }
    showResult(r, coin);
  }

  function recordRun(id, r) {
    if (!id) return;
    var x = DB.st[id] || { best: 0, stars: 0, clears: 0 };
    x.best = Math.max(x.best || 0, Math.round(r.acc * 10) / 10);
    x.stars = Math.max(x.stars || 0, r.stars);
    if (r.pass) x.clears = (x.clears || 0) + 1;
    x.at = Date.now();
    DB.st[id] = x;
    DB.plays = (DB.plays || 0) + 1;
    dayTick();
    save();
  }

  /* ---------------- 결과 ---------------- */
  function avgText(avg, hits) {
    if (!hits) return '한 번도 맞추지 못했어요';
    var a = Math.round(avg);
    if (Math.abs(a) <= 12) return '평균 ' + (a > 0 ? '+' : '') + a + 'ms · 박자에 딱 붙었어요';
    if (Math.abs(a) <= 32) return '평균 ' + (a > 0 ? '+' : '') + a + 'ms · 안정적이에요';
    return '평균 ' + (a > 0 ? '+' : '') + a + 'ms · ' + (a > 0 ? '조금 늦어요' : '조금 빨라요');
  }

  function showResult(r, coin) {
    var host = $('#rflRes');
    if (!host) return;
    var isT = S.wasTest;
    var next = isT ? T.filter(function (t) {
      var me = T.filter(function (x) { return x.id === S.show.id; })[0];
      return me && t.no === me.no + 1;
    })[0] : nextPattern(S.show.id);
    var order = ['perfect', 'good', 'fast', 'slow', 'miss'];
    var xp = 10 + r.stars * 15;
    var html =
      '<div class="rfl-hero-res">' +
      '<span class="rfl-verdict ' + (r.pass ? 'pass' : 'fail') + '">' + (r.pass ? 'PASS' : '한 번 더') + '</span>' +
      '<div class="rfl-big-acc">' + r.accR + '<small>%</small></div>' +
      '<div class="rfl-stars">' + starsHtml(r.stars) + '</div>' +
      '<p class="rfl-avg">' + avgText(r.avg, r.hits) + '</p>' +
      '<p class="rfl-nm">' + (isT ? '🔥 ' : '') + esc(S.show.title) + ' · ' + E.bpm + ' BPM</p>' +
      '<div class="rfl-counts">' + order.map(function (k) {
        return '<div class="rfl-cnt ' + k + '"><b>' + r.counts[k] + '</b><span>' + GRADE_KO[k] + '</span></div>';
      }).join('') + '</div>' +
      '<div class="rfl-xp"><span>⭐ XP +' + xp + '</span>' + (coin > 0 ? '<span>🎵 +' + coin + '</span>' : '') + '</div>' +
      '</div>';

    html += '<div class="rfl-an"><div class="rfl-an-h"><b>어디가 맞고 틀렸나</b>' +
      '<span class="lg"><i class="ok"></i>맞음<i class="no"></i>틀림</span></div><div id="rflAnBars"></div>' +
      '<div id="rflAnIss"></div></div>';

    html += '<div class="rfl-res-acts">' +
      (next ? '<button class="rap-btn primary' + (r.pass ? '' : '') + ' wide" type="button" data-rfl="next" data-id="' + next.id + '" data-kind="' + (isT ? 'test' : 'pat') + '">▶ 다음' +
        ' <span style="font-weight:800;opacity:.85">' + esc(next.ko) + '</span></button>' : '') +
      '<button class="rap-btn" type="button" data-rfl="retry">↺ 한 번 더</button>' +
      '<button class="rap-btn" type="button" data-rfl="close">목록</button>' +
      '</div>';
    host.innerHTML = html;
    host.hidden = false;
    host.scrollTop = 0;
    renderAnalysis(r);
    if (window.YHProfile && YHProfile.toast) {
      YHProfile.toast('⭐ XP +' + xp + (coin > 0 ? ' · 🎵 코인 +' + coin : ''));
    }
  }

  function renderAnalysis(r) {
    var wrap = $('#rflAnBars');
    if (!wrap) return;
    wrap.innerHTML = '';
    var bySlot = {};
    r.targets.forEach(function (tg) { (bySlot[tg.slot] = bySlot[tg.slot] || []).push(tg); });
    var barsAcc = [];
    S.show.slots.forEach(function (slot, si) {
      var list = bySlot[si] || [];
      var grades = {};
      list.forEach(function (tg) { grades[tg.noteIdx] = tg.grade || 'miss'; });
      var sum = list.reduce(function (s, tg) { return s + W[tg.grade || 'miss']; }, 0);
      var acc = list.length ? Math.round((sum / list.length) * 100) : 0;
      barsAcc.push(acc);
      var row = document.createElement('div');
      row.className = 'rfl-bar';
      paintAccent(row, patColor(slot.pat));
      row.innerHTML = '<div class="rfl-bar-h">' + (S.show.slots.length > 1 ? '<b>' + (si + 1) + '마디</b>' : '') +
        '<span>' + esc(slot.pat.ko) + '</span><em class="' + (acc >= 80 ? '' : 'no') + '">' + acc + '%</em></div>';
      row.appendChild(NOTE.renderBar({ pat: slot.pat, idx: slot.idx }, { lyric: DB.lyric, small: true, grades: grades }).svg);
      wrap.appendChild(row);
    });

    var issues = [];
    r.targets.forEach(function (tg) {
      var g = tg.grade || 'miss';
      if (g === 'fast' || g === 'slow' || g === 'miss') {
        issues.push({ slot: tg.slot, label: (tg.slot + 1) + '마디 ' + posLabel(tg.pInBar), grade: g, d: tg.d });
      }
    });
    var box = $('#rflAnIss');
    if (!box) return;
    box.innerHTML = '';
    var head = document.createElement('div');
    head.className = 'rfl-iss-h';
    head.textContent = issues.length ? '고칠 곳' : (r.counts.good ? '놓치거나 밀린 곳은 없어요' : '모두 PERFECT!');
    box.appendChild(head);
    if (issues.length) {
      var ul = document.createElement('ul');
      ul.className = 'rfl-iss';
      issues.slice(0, 8).forEach(function (is) {
        var li = document.createElement('li');
        li.className = is.grade;
        li.innerHTML = '<b>' + esc(is.label) + '</b><span>' +
          (is.grade === 'miss' ? '놓침' : (is.grade === 'fast' ? '빠름 ' : '늦음 ') + (is.d > 0 ? '+' : '') + is.d + 'ms') + '</span>';
        ul.appendChild(li);
      });
      box.appendChild(ul);
      if (issues.length > 8) {
        var more = document.createElement('p');
        more.className = 'rfl-tip';
        more.textContent = '외 ' + (issues.length - 8) + '곳';
        box.appendChild(more);
      }
      var tips = [], avg = Math.round(r.avg);
      if (r.counts.miss) tips.push('놓친 음표 ' + r.counts.miss + '개 — 노트가 판정선에 닿는 순간을 보고 치세요');
      if (r.counts.fast > r.counts.slow && r.counts.fast >= 2) tips.push('빠른 편이에요 — 반 박 더 기다렸다 치기');
      if (r.counts.slow > r.counts.fast && r.counts.slow >= 2) tips.push('늦은 편이에요 — 손을 조금 먼저 들어 두기');
      if (avg > 30) tips.push('전체적으로 늦어요 (평균 +' + avg + 'ms) — 속도를 0.7x로 낮춰 보세요');
      if (avg < -30) tips.push('전체적으로 빨라요 (평균 ' + avg + 'ms)');
      if (barsAcc.length > 1) {
        var worst = barsAcc.indexOf(Math.min.apply(null, barsAcc));
        if (barsAcc[worst] < 85) tips.push((worst + 1) + '마디가 가장 약해요 — 한 번만 다시 들어보세요');
      }
      if (tips.length) {
        var p = document.createElement('p');
        p.className = 'rfl-tip';
        p.innerHTML = tips.slice(0, 2).map(function (t) { return '· ' + esc(t); }).join('<br>');
        box.appendChild(p);
      }
    } else {
      var p2 = document.createElement('p');
      p2.className = 'rfl-tip';
      p2.textContent = r.counts.perfect === r.total ? '· 모든 음표를 PERFECT로 맞췄어요!' : '· GOOD ' + r.counts.good + '개 — 조금만 더 붙이면 별 3개예요';
      box.appendChild(p2);
    }
  }

  function nextPattern(id) {
    for (var i = 0; i < P.length; i++) if (P[i].id === id && i + 1 < P.length) return P[i + 1];
    return null;
  }

  /* ==================================================================
     7. 🎯 사전 레벨 판정 테스트
     ================================================================== */
  var PT_STEPS = [
    { pid: 'p01', bpm: 84, name: '정박 4분', sub: '1 · 2 · 3 · 4 네 번', why: '박에 정확히 앉는지' },
    { pid: 'p02', bpm: 88, name: '8분음표', sub: '한 박에 두 번', why: '박을 반으로 나누는 감각' },
    { pid: 'p04', bpm: 84, name: '16분음표', sub: '한 박에 네 번', why: '쪼개도 흔들리지 않는지' },
    { pid: 'p09', bpm: 96, name: '3연음', sub: '한 박에 셋', why: '트랩·스윙의 기본 결' },
    { pid: 'p13', bpm: 88, name: '3-3-2 트레실로', sub: '셋 · 셋 · 둘', why: '랩에서 제일 많이 쓰는 싱코페이션' }
  ];
  var PT = { i: 0, runs: [], started: false, res: null };   /* res — 방금 끝난 단계의 결과(다시 하기·다음 단계) */

  function openTest() {
    PT.i = 0; PT.runs = []; PT.started = false; PT.res = null;
    renderTest();
    showView('test');
  }

  function testDots(pos) {
    var out = '';
    for (var i = 0; i < PT_STEPS.length; i++) {
      out += '<i class="' + (i < pos ? 'done' : i === pos ? 'on' : '') + '"></i>';
    }
    return '<div class="rap-prog">' + out + '</div>';
  }

  function renderTest() {
    var host = $('#rapTest');
    if (!host) return;
    if (!PT.started) {
      /* 소개 */
      host.innerHTML =
        '<div class="rap-thd"><b>🎯 사전 레벨 판정 테스트</b><span>1분 30초 · 5단계</span></div>' +
        '<div class="rap-tcard fill" style="margin-top:9px">' +
        '<div class="rfl-tsteps">' +
        '<div class="rap-tstep"><span class="n">0</span><div><b>🎧 기기 싱크 (선택)</b>' +
        '<span>이어폰·블루투스를 쓰면 소리가 늦게 들려요. 재 두면 판정이 정확해져요.</span></div></div>' +
        '<div class="rap-tstep"><span class="n">1</span><div><b>리듬 5단계</b>' +
        '<span>정박 → 8분 → 16분 → 3연음 → 3-3-2. 시범 1마디 뒤 <b>내 차례</b> 두 마디</span></div></div>' +
        '<div class="rap-tstep"><span class="n">2</span><div><b>정확도와 ms로 판정</b>' +
        '<span>PERFECT ±35ms · GOOD ±70ms — 손으로 톡톡 치는 것만으로 재요</span></div></div>' +
        '<div class="rap-tstep"><span class="n">3</span><div><b>시작 레벨 결정</b>' +
        '<span>이미 되는 단계는 <b>건너뜀</b>으로 표시하고 그 레벨부터 시작해요</span></div></div>' +
        '</div>' +
        '<div class="rap-tfill" style="margin-top:9px"><span class="em" aria-hidden="true">🥁</span>' +
        '<b>지금 실력만 보면 돼요</b>' +
        '<span class="tx">긴장 안 해도 괜찮아요. 결과로 <b>LV.1~LV.3</b> 중 시작점을 정해 드려요.<br>' +
        '⭐ XP와 🎵 코인도 함께 들어와요.</span>' +
        '<span class="rap-tpills"><i>🥁 리듬 5단계</i><i>🎯 시작 레벨</i><i>⭐ XP +50</i></span></div>' +
        '<button class="rap-btn primary wide" type="button" data-rfl="ptstart" style="margin-top:11px">▶ 테스트 시작</button>' +
        '<button class="rap-btn wide" type="button" data-rfl="ptskip" style="margin-top:6px">건너뛰고 LV.1부터</button>' +
        '<button class="rap-btn wide" type="button" data-rfl="sync" style="margin-top:6px">🎯 기기 싱크부터 맞추기</button>' +
        '</div>';
      return;
    }
    if (PT.i >= PT_STEPS.length) { renderTestResult(); return; }
    var st = PT_STEPS[PT.i], p = byId(st.pid);
    var res = PT.res;
    if (res) { renderTestStageResult(st, res); return; }
    var prev = PT.runs[PT.i - 1];
    host.innerHTML =
      '<div class="rap-thd"><b>리듬 ' + (PT.i + 1) + ' / ' + PT_STEPS.length + '</b><span>' + st.bpm + ' BPM</span></div>' +
      testDots(PT.i) +
      '<div class="rap-tcard" style="margin-top:9px">' +
      '<div class="rfl-tstepname"><b>' + esc(st.name) + '</b><span>' + esc(st.sub) + ' · ' + esc(st.why) + '</span></div>' +
      '<div class="rfl-no" id="rflTestStaff"></div>' +
      '<div class="rfl-hintline">👂 <b>시범</b> → <b>1·2·3·4</b> → <b>내 차례 2마디</b></div>' +
      '<button class="rap-btn primary wide" type="button" data-rfl="ptstep" style="margin-top:9px">▶ 시작</button>' +
      '<button class="rap-btn again wide" type="button" data-rfl="ptagain" style="margin-top:6px">🔄 이 단계 다시 하기</button>' +
      '<div class="rap-score" style="margin-top:8px" id="rflTestScore">' +
      (prev
        ? '<div class="rap-sc-in"><div class="rap-sc">' +
          '<span class="p"><b>' + prev.perfect + '</b>Perfect</span>' +
          '<span class="g"><b>' + prev.good + '</b>Good</span>' +
          '<span class="e"><b>' + prev.fast + '</b>빠름</span>' +
          '<span class="l"><b>' + prev.slow + '</b>늦음</span>' +
          '<span class="a"><b>±' + prev.ms + 'ms</b>평균</span></div>' +
          '<div class="rap-acc">앞 단계 <b>' + prev.acc + '%</b> · ' + (prev.acc >= 80 ? '좋아요!' : '천천히 가요') + '</div></div>'
        : '<div class="rap-sc-in"><div class="rap-sc-ready"><span class="sr-em" aria-hidden="true">🎯</span>' +
          '<b>긴장 안 해도 돼요</b><span>카운트 <b>1·2·3·4</b> 뒤에 두 마디 — 지금 실력만 보면 돼요.</span></div></div>') +
      '</div></div>' +
      '<p class="rfl-hintline" style="margin-top:10px">🎯 5단계 중 <b>' + (PT.i + 1) + '단계</b> — 다 끝나면 시작 레벨과 함께 ⭐ XP·🎵 코인이 들어와요</p>' +
      planList();
    var sc = $('#rflTestStaff');
    if (sc) sc.appendChild(NOTE.renderBar({ pat: p, idx: 0 }, { lyric: DB.lyric, color: patColor(p), showBeats: false }).svg);
  }

  /* v8.0.1 — 한 단계가 끝나면 바로 다음으로 넘어가지 않고, 이 단계 결과를 먼저 보여 준다.
     시작을 놓쳤거나 손이 미끄러졌으면 여기서 바로 '다시 하기'로 그 단계만 다시 한다. */
  function renderTestStageResult(st, r) {
    var host = $('#rapTest');
    if (!host) return;
    var last = PT.i + 1 >= PT_STEPS.length;
    var nxt = PT_STEPS[PT.i + 1];
    var em = r.acc >= 86 ? '🎉' : r.acc >= 70 ? '👏' : '🥁';
    host.innerHTML =
      '<div class="rap-thd"><b>리듬 ' + (PT.i + 1) + ' / ' + PT_STEPS.length + '</b><span>' + esc(st.name) + ' 끝!</span></div>' +
      testDots(PT.i + 1) +
      '<div class="rap-tcard" style="margin-top:9px">' +
      '<div class="rfl-tstepname"><b>' + esc(st.name) + '</b><span>' + esc(st.sub) + ' · ' + esc(st.why) + '</span></div>' +
      '<div class="rap-sres">' +
      '<span class="em" aria-hidden="true">' + em + '</span>' +
      '<b>이 단계 정확도 <em>' + r.acc + '%</em></b>' +
      '<span>Perfect ' + r.perfect + ' · Good ' + r.good + ' · 빠름 ' + r.fast + ' · 늦음 ' + r.slow + '<br>평균 ±' + (r.ms >= 999 ? '—' : r.ms + 'ms') + ' · ' +
      (r.acc >= 86 ? '아주 좋아요!' : r.acc >= 70 ? '좋아요, 이대로 가요' : '천천히 해도 괜찮아요') + '</span>' +
      '</div>' +
      '<button class="rap-btn primary wide" type="button" data-rfl="ptnext" style="margin-top:9px">' +
      (last ? '🏁 결과 보기' : '▶ 다음 단계 — ' + esc(nxt.name)) + '</button>' +
      '<button class="rap-btn again wide" type="button" data-rfl="ptagain" style="margin-top:6px">🔄 이 단계 다시 하기</button>' +
      '</div>' +
      planList();
  }

  function planList() {
    return '<div class="rfl-plan" style="margin-top:12px">' + PT_STEPS.map(function (s, i) {
      var r = PT.runs[i];
      var cls = r ? 'done' : (i === PT.i ? 'on' : '');
      return '<div class="' + cls + '"><i>' + (i + 1) + '</i>' + esc(s.name) +
        '<em>' + (r ? r.acc + '%' : s.bpm + ' BPM') + '</em></div>';
    }).join('') + '</div>';
  }

  function startTestStep() {
    var st = PT_STEPS[PT.i], p = byId(st.pid);
    var slots = [];
    for (var b = 0; b < 2; b++) slots.push({ pat: p, idx: b % p.bars });
    var show = { kind: 'test', id: 'pt', title: st.name, meta: '사전 레벨 테스트 · ' + (PT.i + 1) + '/' + PT_STEPS.length, slots: slots };
    launch(show, {
      bpm: st.bpm, testMode: true, onDone: function (r) {
        PT.runs[PT.i] = {
          acc: r.accR, ms: r.hits ? Math.round(Math.abs(r.avg)) : 999,
          hit: r.total ? Math.round((r.hits / r.total) * 100) : 0,
          perfect: r.counts.perfect, good: r.counts.good, fast: r.counts.fast, slow: r.counts.slow
        };
        PT.res = PT.runs[PT.i];          /* 단계 결과 화면 → 다음 / 다시 하기 */
        renderTest();
        showView('test');
      }
    });
  }

  function decideLevel(runs) {
    if (!runs.length) return 1;
    var acc = runs.map(function (r) { return r.acc; });
    var ms = runs.map(function (r) { return r.ms; });
    var basic = (acc[0] + (acc[1] || acc[0]) + (acc[2] || 0)) / 3;
    var adv = ((acc[3] || 0) + (acc[4] || 0)) / 2;
    var lv = 1;
    if (basic >= 78 && ms[0] <= 110) lv = 2;
    if (basic >= 86 && acc[2] >= 80 && adv >= 70) lv = 3;
    if (basic >= 93 && adv >= 86) lv = 3;
    return clamp(lv, 1, 3);
  }

  function renderTestResult() {
    var host = $('#rapTest');
    if (!host) return;
    var runs = PT.runs;
    var lv = decideLevel(runs);
    var accAvg = Math.round(runs.reduce(function (s, r) { return s + r.acc; }, 0) / Math.max(1, runs.length));
    var msAvg = Math.round(runs.reduce(function (s, r) { return s + r.ms; }, 0) / Math.max(1, runs.length));
    var before = coinNow();
    DB.place = { lv: lv, acc: accAvg, ms: msAvg, hit: Math.round(runs.reduce(function (s, r) { return s + r.hit; }, 0) / Math.max(1, runs.length)), at: Date.now() };
    if (DB.filter && lv > DB.filter) DB.filter = lv;
    S.filter = DB.filter;
    save();
    var coin = coinDelta(before);
    if (window.YHProfile) { try { YHProfile.refresh(); } catch (e) { /* noop */ } }
    var tone = runs.map(function (r, i) {
      var cls = r.acc >= 88 ? 'ok' : r.acc >= 72 ? 'mid' : 'no';
      return '<span class="rfl-tone ' + cls + '"><b>' + (i + 1) + '</b>' + PT_STEPS[i].name + ' ' + r.acc + '%</span>';
    }).join('');
    host.innerHTML =
      '<div class="rap-thd"><b>🎯 시작 레벨</b><span>준비 끝!</span></div>' +
      '<div class="rap-result" style="margin-top:9px">' +
      '<span class="em">🥁</span>' +
      '<b>내 시작 레벨은 <em>LV.' + lv + ' ' + (LV_NAME[lv] || '') + '</em></b>' +
      '<span>정확도 ' + accAvg + '% · 평균 ±' + msAvg + 'ms · ⭐ XP +50' + (coin > 0 ? ' · 🎵 +' + coin : '') + '</span>' +
      '<div class="rfl-tones">' + tone + '</div>' +
      '<p>' + (lv >= 3 ? 'Lv1·Lv2는 <b>건너뜀</b>으로 표시했어요 — 실전 리듬부터 가요.' :
        lv === 2 ? 'Lv1은 <b>건너뜀</b>으로 표시했어요. 언제든 다시 열 수 있어요.' :
          '기초부터 차근차근 — 22개면 충분해요.') +
      '<br>속도는 <b>' + DB.bpm + ' BPM</b>에서 시작해요. 언제든 바꿀 수 있어요.</p>' +
      '<button class="rap-btn primary wide" type="button" data-rfl="ptgo" data-lv="' + lv + '">LV.' + lv + '부터 시작</button>' +
      '<button class="rap-btn wide" type="button" data-rfl="ptall" style="margin-top:6px">LV.1부터 모두 보기</button>' +
      '<button class="rap-btn wide" type="button" data-rfl="ptretry" style="margin-top:6px">🎯 테스트 다시</button>' +
      '</div>';
  }

  /* ==================================================================
     8. 화면 전환
     ================================================================== */
  function showView(name) {
    S.view = name;
    $('#rapHome').hidden = name !== 'home';
    $('#rapTest').hidden = name !== 'test';
    $('#rapWorld').hidden = name !== 'world';
    var body = $('#rapBody');
    if (body) body.scrollTop = 0;
    paintSub();
  }
  /* 지금 덮고 있는 화면 — 안드로이드 뒤로가기·복원이 읽어요 */
  function curView() {
    var play = $('#rflPlay'), res = $('#rflRes');
    if ((play && !play.hidden) || (res && !res.hidden)) return 'play';
    return S.view;
  }
  function paintSub() {
    var s = $('#rapSub');
    if (!s) return;
    if (S.view === 'test') s.textContent = '사전 레벨 판정 테스트 · 1분 30초';
    else if (S.view === 'world') s.textContent = '힙합 세계관 · 레전드 아티스트';
    else s.textContent = '사전 레벨 테스트 · 22개 리듬 · 힙합 세계관';
  }
  function openRap() {
    var r = $('#rapRoot');
    if (!r) return;
    try { if (window.VP && VP.rhythm && VP.rhythm.stop) VP.rhythm.stop(); } catch (e) { /* noop */ }
    ['#rhythmRoot', '#harmonyRoot', '#produceRoot', '#dailyRoot'].forEach(function (sel) {
      var el = $(sel); if (el) el.hidden = true;
    });
    var h = $('#homeScreen'); if (h) h.hidden = true;
    r.hidden = false;
    $('#rflPlay').hidden = true;
    $('#rflRes').hidden = true;
    $('#rflSync').hidden = true;
    $('#rflArt').hidden = true;
    renderHome();
    showView('home');
  }
  function closeRap() {
    stopAll();
    var r = $('#rapRoot');
    if (r) r.hidden = true;
    var b = $('#homeBtn');
    if (b) { try { b.click(); } catch (e) { /* noop */ } }
  }
  function stopAll() {
    S.playing = false;
    S.testMode = false;
    cancelAnimationFrame(S.raf);
    E.stop();
    closeSyncUi();
    $('#rflPlay').hidden = true;
    $('#rflRes').hidden = true;
    $('#rflArt').hidden = true;
    resetLane();
  }

  /* ==================================================================
     9. 🌍 힙합 세계관 + 🎤 레전드 아티스트
     ================================================================== */
  var TIMELINE = [
    { era: '1970s', t: '브롱크스의 브레이크비트', d: 'DJ 쿨 허크가 드럼 브레이크만 길게 이어 붙이고, MC가 그 위에 말을 얹었어요. 랩의 1박이 여기서 태어났어요.' },
    { era: '1980s', t: '녹음과 라임의 시대', d: '런-DMC · 그랜드마스터 플래시 — 스튜디오에 들어가고, 라임이 기술이 됐어요.' },
    { era: '90s 동부', t: '골든에라 · 붐뱁', d: 'NAS · 제이지 · 노토리어스 B.I.G. — 샘플을 잘게 썰고, 라임을 촘촘히 쌓았어요. LV.1의 뿌리.' },
    { era: '90s 서부', t: 'G-펑크', d: '2Pac · 닥터 드레 · 스눕 독 — 신스와 느긋한 그루브, 훅이 큰 노래. 레이백의 원류.' },
    { era: '2000s', t: '믹스테이프 · 싱잉랩', d: '50 Cent · 릴 웨인 — 랩이 멜로디를 타고, 인터넷으로 퍼졌어요.' },
    { era: '2010s', t: '트랩 · 3연음', d: 'Migos · 퓨처 · 트래비스 스콧 — 808, 하이햇 롤, 셋으로 쪼개는 플로우.' },
    { era: '한국', t: '한국 힙합 계보', d: '서태지와 아이들 → 드렁큰타이거 → 다이나믹 듀오 · 에픽하이 → 비와이 · 지코 · 창모 · 루피.' }
  ];
  var LINES = [
    {
      em: '🧬', t: '프로듀서 직계', sub: '서부 · 디트로이트에서 이어지는 라인',
      chain: ['Dr. Dre', 'Snoop Dogg', 'Eminem', 'Kendrick Lamar'],
      note: '닥터 드레가 스눕을 데뷔시키고, 스눕과 에미넴이 한 레이블에서 — 켄드릭은 그 라인의 다음 세대예요.'
    },
    {
      em: '⚔️', t: '90s 동부 vs 서부', sub: '같은 시대, 다른 결', vs: true,
      left: { k: '동부 · 라임 밀도', v: 'NAS · 제이지 · 노토리어스 B.I.G.' },
      right: { k: '서부 · 그루브', v: '2Pac · 닥터 드레' },
      note: '동부는 라임과 샘플의 밀도, 서부는 신스와 느긋한 그루브. 지금도 이 두 결이 플로우를 나눠요.'
    },
    {
      em: '🔺', t: '트랩 · 3연음 세대', sub: '2010s 애틀랜타에서',
      chain: ['Migos', 'Future', 'Travis Scott'],
      note: 'Migos의 3연음 플로우가 기준이 되고, 퓨처의 808 위에 트래비스가 공간을 얹었어요.'
    },
    {
      em: '🇰🇷', t: '한국 힙합 계보', sub: '플로우 계승', kr: true,
      chain: ['드렁큰타이거', '다이나믹 듀오', '비와이 · 지코 · 루피 · 창모'],
      note: '드렁큰타이거가 한국어 랩의 박자를 열고, 다이나믹 듀오가 대중화 — 그 위에서 각자의 플로우가 나왔어요.'
    }
  ];
  var ELEMS = [
    { em: '🎤', t: 'MCing (랩)', d: '비트 위에 말을 얹기 — 라임·플로우·스토리' },
    { em: '🎧', t: 'DJing', d: '두 장의 레코드를 이어 붙여 끊김 없는 그루브 만들기' },
    { em: '🎨', t: '그래피티', d: '도시의 벽에서 이름을 남기는 글씨 예술' },
    { em: '🌀', t: '브레이크댄스', d: '드럼 브레이크 구간에서 추는 비보잉' },
    { em: '📚', t: '지식 (5번째 요소)', d: '왜 이 소리가 나왔는지 아는 것 — 아프리카 밤바타가 더한 요소' }
  ];
  var CONCEPTS = [
    { t: '플로우', d: '가사를 박 위에 <b>어떤 모양으로 배치</b>하는가. 같은 BPM·같은 가사도 배치가 다르면 다른 랩이 돼요. 한 마디에 몇 음절을 넣는지가 첫 감각이에요.', tag: '이 앱: 16분·3연음·더블타임' },
    { t: '라임', d: '줄 끝만 맞추는 것이 아니라 <b>줄 안쪽</b>에서도 소리를 겹치는 것(내부 라임). Rakim 이후 라임은 기술이 됐어요.', tag: '이 앱: 강세(●) 표시를 보며' },
    { t: '그루브', d: '박을 정확히 치면서도 <b>몸이 앞뒤로 흔들리는</b> 느낌. 킥·스네어 위치가 그루브의 뼈대예요.', tag: '이 앱: Lv1 정박·바운스' },
    { t: '레이백', d: '박보다 <b>아주 조금 늦게</b> 앉히는 것(+25ms). 늦는 게 아니라 여유 있게 뒤에 앉는 결이에요.', tag: '이 앱: 하프타임 레이백' }
  ];

  function renderWorld() {
    var host = $('#rapWorld');
    if (!host) return;
    var deep = window.__RAP_DEEP || {};
    var html =
      '<div class="rap-thd"><b>🌍 힙합 세계관</b><span>1970s → 지금</span></div>' +
      '<div class="rap-tcard" style="margin-top:9px; padding:11px 12px">' +
      '<p style="margin:0; font-size:10.5px; font-weight:700; color:#6b6088; line-height:1.62; word-break:keep-all">' +
      '힙합은 1970년대 뉴욕 브롱크스의 <b>블록 파티</b>에서 시작했어요. DJ가 드럼만 이어 붙이고 MC가 그 위에 말을 얹었고, ' +
      '그 말이 <b>랩</b>이 됐어요. 오늘 배우는 박자는 그 파티의 1박에서 그대로 이어져 내려온 거예요.</p></div>' +

      '<div class="rap-wsec"><b>🔑 <em>4대 요소</em> + 하나</b>' +
      '<div class="rfl-4">' + ELEMS.map(function (e) {
        return '<div class="rfl-4c"><em>' + e.em + '</em><b>' + e.t + '</b><span>' + e.d + '</span></div>';
      }).join('') + '</div></div>' +

      '<div class="rap-wsec"><b>🕰️ <em>시대</em> 흐름</b>' +
      '<div class="rap-tl">' + TIMELINE.map(function (x, ix) {
        var dp = deep[ix];
        return '<div class="rap-tlrow"><span class="era">' + esc(x.era) + '</span>' +
          '<span class="rail"><i class="dot"></i></span>' +
          '<div class="rap-tlbody"><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span>' +
          (dp && dp.length ? '<div class="deep"><button class="deep-btn" type="button" data-deep-toggle aria-expanded="false">📖 더 깊이 알기 <i>▾</i></button>' +
            '<div class="deep-body" hidden>' + dp.map(function (d) {
              return '<div class="deep-sec"><b>' + d[0] + '</b><p>' + d[1] + '</p></div>';
            }).join('') + '</div></div>' : '') +
          '</div></div>';
      }).join('') + '</div></div>' +

      '<div class="rap-wsec"><b>⚖️ 붐뱁 vs 트랩</b>' +
      '<div class="rfl-two">' +
      '<div class="col"><b>붐뱁 (Boom Bap)</b><span>90s 동부. 킥·스네어가 또렷하고 여백이 있어요. 라임을 촘촘히 쌓기 좋아요.</span></div>' +
      '<div class="col"><b>트랩 (Trap)</b><span>2010s 남부. 808 저음과 하이햇 롤, 3연음 플로우. 같은 4박이 훨씬 촘촘하게 들려요.</span></div>' +
      '</div></div>' +

      '<div class="rap-wsec"><b>🧠 <em>개념</em> 네 가지</b>' +
      '<div class="rap-lines">' + CONCEPTS.map(function (c) {
        return '<div class="rap-line"><b>' + c.t + '</b><span>' + c.tag + '</span><p>' + c.d + '</p></div>';
      }).join('') + '</div></div>' +

      '<div class="rap-wsec"><b>🕸️ <em>관계도</em> 래퍼 계보</b>' +
      '<div class="rap-lines">' + LINES.map(function (L) {
        var body;
        if (L.vs) {
          body = '<div class="rap-vs"><span class="col"><b>' + esc(L.left.k) + '</b><span>' + esc(L.left.v) + '</span></span>' +
            '<span class="mid">↔</span>' +
            '<span class="col"><b>' + esc(L.right.k) + '</b><span>' + esc(L.right.v) + '</span></span></div>';
        } else {
          body = '<div class="rap-chain">' + L.chain.map(function (nm, i) {
            return (i ? '<span class="rap-ar">→</span>' : '') + '<span class="rap-nd' + (L.kr ? ' kr' : '') + '">' + esc(nm) + '</span>';
          }).join('') + '</div>';
        }
        return '<div class="rap-line"><b><em>' + L.em + '</em>' + esc(L.t) + '</b><span>' + esc(L.sub) + '</span>' + body +
          '<p>' + esc(L.note) + '</p></div>';
      }).join('') + '</div></div>' +

      legendsHtml() +

      '<div class="rap-note" style="margin-top:10px">이름과 사진만 소개해요 — 실제 곡 가사는 담지 않았어요.<br>' +
      '사진: Wikimedia Commons (CC · 퍼블릭 도메인) · 자세한 사진 정보는 각 팝업 아래에 있어요.</div>' +
      '<div class="rap-nextrow"><button class="rap-btn wide" type="button" data-rfl="worldback">← 랩 박자 훈련소로</button></div>';
    host.innerHTML = html;
  }

  function legendsHtml() {
    var open = S.legendOpen;
    return '<div class="rfl-acc' + (open ? ' open' : '') + '" id="rflLegend">' +
      '<button class="rfl-acc-h" type="button" data-rfl="legendtoggle" aria-expanded="' + (open ? 'true' : 'false') + '">' +
      '<span class="em" aria-hidden="true">🎤</span>' +
      '<span class="tx"><b>레전드 아티스트</b>' +
      '<span>꼭 들어야 하는 ' + ARTISTS.length + '명 — 누르면 사진·플로우 해설</span></span>' +
      '<span class="cv">▼</span></button>' +
      '<div class="rfl-acc-b"><div class="rfl-agrid">' +
      ARTISTS.map(function (a) {
        return '<button class="rfl-acard' + (a.kr ? ' kr' : '') + '" type="button" data-rfl="artist" data-id="' + a.id + '">' +
          '<span class="ph' + (a.img ? '' : ' noimg') + '">' +
          (a.img ? '<img src="' + a.img + '" alt="' + esc(a.ko) + '" loading="lazy" ' +
            'onerror="this.parentNode.classList.add(\'noimg\');this.remove()">' : '') +
          '<span class="iv">' + esc(a.ini) + '</span></span>' +
          '<span class="tx"><b>' + esc(a.name) + '</b><span>' + esc(a.ko) + '</span></span></button>';
      }).join('') +
      '</div></div></div>';
  }

  function openArtist(id) {
    var a = null;
    for (var i = 0; i < ARTISTS.length; i++) if (ARTISTS[i].id === id) a = ARTISTS[i];
    if (!a) return;
    var card = $('#rflArtCard');
    if (!card) return;
    card.innerHTML =
      '<div class="rfl-am-top">' +
      '<div class="rfl-am-ph' + (a.img ? '' : ' noimg') + '">' +
      (a.img ? '<img src="' + a.img + '" alt="' + esc(a.ko) + '" ' +
        'onerror="this.parentNode.classList.add(\'noimg\');this.remove()">' : '') +
      '<span class="vb"><i>💿</i><b>' + esc(a.ini) + '</b><span>' + esc(a.name.toUpperCase()) + '</span></span></div>' +
      '<div class="rfl-am-id"><h3>' + esc(a.name) + '</h3><div class="ko">' + esc(a.ko) + ' · ' + esc(a.where) + '</div>' +
      '<div class="tm"><i class="' + (a.kr ? 'kr' : '') + '">' + esc(a.era) + '</i>' +
      '<i class="' + (a.kr ? 'kr' : '') + '">' + esc(a.tag) + '</i></div></div>' +
      '<button class="rfl-am-x" type="button" data-rfl="artclose" aria-label="닫기">✕</button>' +
      '</div>' +
      '<div class="rfl-am-sec"><b>🎧 대표곡</b><div class="rfl-am-songs">' +
      a.songs.map(function (s) { return '<i>' + esc(s) + '</i>'; }).join('') + '</div></div>' +
      '<div class="rfl-am-sec"><b>🎤 플로우 · 박자 특징</b><p>' + a.flow + '</p></div>' +
      '<div class="rfl-am-sec"><b>💡 왜 꼭 들어야 하나</b><p>' + a.why + '</p></div>' +
      '<div class="rfl-am-sec"><b>🥁 이 앱에서는</b><p>' + a.train + '</p></div>' +
      '<p class="rfl-am-cred">사진 · ' + esc(a.credit) + '</p>';
    $('#rflArt').hidden = false;
    card.scrollTop = 0;
  }

  /* ==================================================================
     10. 🎯 싱크 맞추기
     ================================================================== */
  var SY = { on: false, cnt: false, done: false, c0: 0, t0: 0, clicks: [], taps: [], timer: 0, to: 0, lastTap: 0 };
  function openSyncUi() {
    var m = $('#rflSync');
    if (!m) return;
    stopAll();
    S.playing = false;
    SY.on = false; SY.cnt = false; SY.done = false; SY.taps = [];
    m.hidden = false;
    paintSync('준비! <b>1 · 2 · 3 · 4</b> 카운트 뒤 6번 똑똑<small>아래 큰 버튼을 누르면 시작해요</small>', true);
    var go = $('#rflSyncGo');
    if (go) { go.className = 'go'; go.textContent = '▶ 카운트 · 6번 똑똑 시작'; }
    var pad = $('#rflSyncPad');
    if (pad) pad.classList.remove('on');
    var tx = $('#rflSyncPadTx'), em = $('#rflSyncPadEm');
    if (tx) tx.textContent = '탭';
    if (em) em.textContent = '카운트 뒤, 들리는 순간 눌러요';
    paintSyncOff();
  }
  function closeSyncUi() {
    if (SY.timer) { clearInterval(SY.timer); SY.timer = 0; }
    if (SY.to) { clearTimeout(SY.to); SY.to = 0; }
    SY.on = false; SY.cnt = false;
    var m = $('#rflSync');
    if (m) m.hidden = true;
  }
  function paintSyncOff() {
    var off = $('#rflSyncOff');
    if (!off) return;
    var ms = syncMs();
    off.innerHTML = '지금 보정 <b>' + (ms == null ? '+0' : (ms > 0 ? '+' : '') + ms) + 'ms</b>';
  }
  function paintSync(msg, idle) {
    var big = $('#rflSyncBig');
    if (big && msg) { big.className = 'rfl-sync-big' + (idle ? ' idle' : ''); big.innerHTML = msg; }
    var dots = $('#rflSyncDots');
    if (dots) {
      var h = '';
      for (var i = 0; i < 6; i++) h += '<i class="' + (SY.taps.length > i ? 'on' : '') + '"></i>';
      dots.innerHTML = h;
    }
    paintSyncOff();
  }
  function startSync() {
    var A = E.ensure();
    if (!A) return;
    E.stop();
    var now = A.currentTime;
    var cb = 0.5;               /* 120 BPM 카운트 */
    var bd = 0.6;               /* 100 BPM 똑똑 */
    var t0 = now + 0.35;
    var c0 = t0 + 4 * cb + 0.55;
    SY.on = true; SY.cnt = true; SY.done = false; SY.t0 = t0; SY.c0 = c0;
    SY.clicks = []; SY.taps = []; SY.lastTap = 0;
    for (var q = 0; q < 4; q++) {
      E.countCue(t0 + q * cb, q === 0);
      E.kick(t0 + q * cb, q === 0 ? 1.1 : 0.8);
    }
    for (var i = 0; i < 6; i++) {
      var t = c0 + i * bd;
      SY.clicks.push(t);
      E.guide(t, true);
    }
    var go = $('#rflSyncGo');
    if (go) { go.className = 'go'; go.textContent = '⏹ 그만두기'; }
    if (SY.timer) clearInterval(SY.timer);
    SY.timer = setInterval(function () {
      if (!SY.on) return;
      var c = A.currentTime;
      if (c < SY.t0) return;
      if (c < SY.t0 + 4 * cb) {
        var k = Math.min(4, Math.floor((c - SY.t0) / cb) + 1);
        paintSync('준비! <b>' + k + '</b><small>1 · 2 · 3 · 4 — 곧 소리가 나요</small>');
      } else if (SY.cnt) {
        SY.cnt = false;
        paintSync('이제 소리에 맞춰 눌러요!<small>똑 · 똑 · 똑 — 들리는 순간</small>');
        var pad = $('#rflSyncPad'); if (pad) pad.classList.add('on');
        var tx = $('#rflSyncPadTx'); if (tx) tx.textContent = '탭!';
        var em = $('#rflSyncPadEm'); if (em) em.textContent = '지금 — 소리에 맞춰';
      }
    }, 60);
    if (SY.to) clearTimeout(SY.to);
    SY.to = setTimeout(endSync, Math.round((4 * cb + 0.55 + 6 * bd + 0.7) * 1000));
  }
  function tapSync() {
    if (!SY.on || SY.cnt) return;
    var A = E.ensure();
    if (!A) return;
    var t = A.currentTime;
    if (SY.lastTap && Math.abs(t - SY.lastTap) < 0.09) return;
    SY.lastTap = t;
    var bi = -1, bd = 9;
    for (var i = 0; i < SY.clicks.length; i++) {
      var d = t - SY.clicks[i];
      if (Math.abs(d) < Math.abs(bd)) { bd = d; bi = i; }
    }
    if (bi < 0 || Math.abs(bd) > 0.5) return;
    SY.taps.push({ i: bi, ms: bd * 1000 });
    paintSync((bd * 1000 > 0 ? '+' : '') + Math.round(bd * 1000) + 'ms' +
      (SY.taps.length <= 2 ? ' <small>워밍업</small>' : ''));
  }
  function endSync() {
    if (!SY.on) return;
    SY.on = false; SY.cnt = false;
    if (SY.timer) { clearInterval(SY.timer); SY.timer = 0; }
    if (SY.to) { clearTimeout(SY.to); SY.to = 0; }
    var pad = $('#rflSyncPad'); if (pad) pad.classList.remove('on');
    var tx = $('#rflSyncPadTx'); if (tx) tx.textContent = '탭';
    var go = $('#rflSyncGo');
    var arr = SY.taps.slice(2).map(function (x) { return x.ms; });
    if (!arr.length) arr = SY.taps.map(function (x) { return x.ms; });
    if (!arr.length) {
      SY.done = false;
      paintSync('한 번도 못 셌어요<small>▶ 를 다시 눌러 한 번 더 해 볼까요?</small>', true);
      if (go) { go.className = 'go'; go.textContent = '▶ 다시 해 보기'; }
      return;
    }
    var sum = arr.reduce(function (a, b) { return a + b; }, 0);
    var val = clamp(Math.round(sum / arr.length), -250, 300);
    try { localStorage.setItem('yhRapSyncMs', String(val)); } catch (e) { /* noop */ }
    SY.done = true;
    E.updateLatency();
    paintSync('보정 <b>' + (val > 0 ? '+' : '') + val + 'ms</b>' +
      '<small>' + (val > 0 ? '소리가 늦게 들려서 그만큼 미리 당겨요' : val < 0 ? '조금 일러 들려서 살짝 늦춰요' : '딱 맞았어요') +
      ' · 이제 0ms에 맞춰요!</small>');
    if (go) { go.className = 'go done'; go.textContent = '✅ 보정 완료 · 돌아가기'; }
    syncSettingsUI();
    toast('🎯 기기 보정 ' + (val > 0 ? '+' : '') + val + 'ms');
  }
  function syncAdjust(d) {
    var cur = syncMs();
    if (cur == null) cur = 0;
    var val = clamp(cur + d, -250, 300);
    try { localStorage.setItem('yhRapSyncMs', String(val)); } catch (e) { /* noop */ }
    E.updateLatency();
    paintSyncOff();
    syncSettingsUI();
  }
  function syncReset() {
    try { localStorage.removeItem('yhRapSyncMs'); } catch (e) { /* noop */ }
    SY.done = false;
    E.updateLatency();
    paintSync('보정을 지웠어요 (0ms)');
    syncSettingsUI();
  }

  /* ==================================================================
     11. 레전드 아티스트 데이터
     ================================================================== */
  var ARTISTS = [
    {
      id: 'nas', name: 'Nas', ko: '나스', where: '퀸스브리지, 뉴욕', era: '1991~', tag: '골든에라 · 붐뱁',
      ini: 'N', img: 'img/artists/nas.webp',
      songs: ['N.Y. State of Mind', 'The World Is Yours', 'One Love'],
      flow: '8분음표를 <b>또박또박</b> 밟으며 문장을 길게 끌고 가요. 강세를 앞에 두고 라임을 문장 안쪽에 심는 <b>내부 라임</b>의 교과서.',
      why: '〈Illmatic〉(1994) 한 장이면 랩의 <b>문장 쓰는 법</b>을 배워요. 박자를 세지 않아도 박이 들리는 랩.',
      train: '<b>Lv1 정박 4분·8분음표</b>로 나스의 결을 먼저 몸에 넣어 보세요.',
      credit: 'Wikimedia Commons · CC BY-SA'
    },
    {
      id: 'tupac', name: 'Tupac Shakur', ko: '투팍 (2Pac)', where: '이스트할렘 → 오클랜드', era: '1991–1996', tag: '서부 · 감정의 랩',
      ini: '2P', img: 'img/artists/tupac.webp',
      songs: ['Dear Mama', 'California Love', 'Changes'],
      flow: '박을 정확히 밟으면서 <b>감정의 강세</b>로 밀어붙여요. 4분·8분 위주라 따라 하기 쉽지만, 강세 위치가 계속 바뀌어 지루할 틈이 없어요.',
      why: '랩이 <b>말의 힘</b>이라는 걸 보여 준 사람. 가사 한 줄이 SNS 캡션보다 오래 남는 이유를 알게 돼요.',
      train: '<b>Lv1 16분 강약</b>에서 강세만 세게 치는 감각을 먼저 잡아 보세요.',
      credit: 'Wikimedia Commons · CC BY-SA'
    },
    {
      id: 'biggie', name: 'The Notorious B.I.G.', ko: '노토리어스 B.I.G. (BIG)', where: '브루클린, 뉴욕', era: '1994–1997', tag: '동부 · 레이백',
      ini: 'BIG', img: '',
      songs: ['Juicy', 'Big Poppa', 'Hypnotize'],
      flow: '낮고 두꺼운 목소리로 <b>살짝 뒤에 앉는</b> 레이백. 16분을 흘리듯 굴리다가 문장 끝을 뚝 끊어요. 이 여유가 붐뱁의 표준이 됐어요.',
      why: '빠르지 않은데도 <b>가장 촘촘하게 들리는</b> 랩. 여백과 타이밍만으로 플로우를 만드는 법을 보여 줘요.',
      train: '<b>하프타임 레이백</b> — 1·3박만 살짝 뒤로 눕혀 보세요.',
      credit: '자유 이용 사진이 없어 소개의 상징(레코드 배지)으로 표시했어요'
    },
    {
      id: 'eminem', name: 'Eminem', ko: '에미넴', where: '디트로이트', era: '1996~', tag: '16분 · 내부 라임',
      ini: 'EM', img: 'img/artists/eminem.webp',
      songs: ['Lose Yourself', 'Stan', 'Rap God'],
      flow: '한 마디를 <b>16분으로 폭격</b>하면서 자음을 또렷하게 끊어요. 줄 안쪽에서 소리를 겹치는 내부 라임이 촘촘해서, 가사가 리듬처럼 들려요.',
      why: '속도가 아니라 <b>발음과 배치</b>가 빠르게 들리게 한다는 걸 몸으로 배워요. 영어 발음 연습에도 가장 좋은 교재.',
      train: '<b>Lv2 16분 싱코페이션·16분 바운스</b>로 쪼개는 감각을 만든 뒤 속도를 올려요.',
      credit: 'Wikimedia Commons · CC BY-SA'
    },
    {
      id: 'kendrick', name: 'Kendrick Lamar', ko: '켄드릭 라마', where: '콤프턴, LA', era: '2011~', tag: '싱코페이션 · 캐릭터',
      ini: 'KL', img: 'img/artists/kendrick.webp',
      songs: ['Alright', 'HUMBLE.', 'DNA.'],
      flow: '정박을 <b>일부러 비켜서</b> 들어가고, 목소리를 캐릭터처럼 바꿔요. 같은 마디 안에서도 박에 붙었다 떨어지는 대비가 커요.',
      why: '힙합이 <b>연극</b>이 될 수 있다는 걸 보여 줘요. 박자를 "지키는 것"과 "가지고 노는 것"의 차이를 알게 돼요.',
      train: '<b>Lv2 8분 싱코페이션</b> — 정박은 미끼, &에 들어가 1박에 착지.',
      credit: 'Wikimedia Commons · CC BY-SA'
    },
    {
      id: 'jayz', name: 'Jay-Z', ko: '제이지', where: '브루클린, 뉴욕', era: '1996~', tag: '여유 · 정박',
      ini: 'JZ', img: 'img/artists/jayz.webp',
      songs: ['99 Problems', 'Empire State of Mind', 'Hard Knock Life'],
      flow: '힘을 빼고 <b>정박 위에 담담하게</b> 얹어요. 라임을 줄 끝이 아니라 조금 뒤에 두는 결이라, 듣다 보면 문장이 미끄러지듯 이어져요.',
      why: '큰 소리로 치지 않아도 <b>박을 지배하는</b> 방법을 보여 줘요. 힘 조절이 곧 플로우예요.',
      train: '<b>Lv1 정박</b>을 가장 작은 힘으로 4마디 — 힘 빼기 연습.',
      credit: 'Wikimedia Commons · CC BY'
    },
    {
      id: 'snoop', name: 'Snoop Dogg', ko: '스눕 독', where: '롱비치, LA', era: '1992~', tag: 'G-펑크 · 레이백',
      ini: 'SD', img: 'img/artists/snoop.webp',
      songs: ['Gin and Juice', 'Still D.R.E.', 'Drop It Like It\'s Hot'],
      flow: '모음을 <b>길게 늘여</b> 박 뒤에 앉히는 레이백의 표본. 한 마디에 음절 수가 적고, 여백이 리듬처럼 들려요.',
      why: '레이백이 "게으름"이 아니라 <b>여유</b>라는 걸 귀로 배워요.',
      train: '<b>Lv3 하프타임 레이백(+25ms)</b>가 스눕의 결이에요.',
      credit: 'Wikimedia Commons · CC BY-SA'
    },
    {
      id: 'drdre', name: 'Dr. Dre', ko: '닥터 드레', where: '콤프턴, LA', era: '1986~', tag: '프로듀서 · G-펑크',
      ini: 'DR', img: 'img/artists/drdre.webp',
      songs: ['Still D.R.E.', 'Nuthin\' but a \'G\' Thang', 'Forgot About Dre'],
      flow: '래퍼라기보다 <b>비트를 설계하는 사람</b>. 킥과 스네어 사이를 비워 두고, 그 여백에 랩이 들어오게 만들어요.',
      why: '내가 치는 박자가 <b>어떤 여백 위에</b> 놓이는지 듣는 귀가 열려요. 이 앱의 비트 선택(붐뱁·트랩·로파이)을 직접 비교해 보세요.',
      train: '<b>연습 설정 → 비트</b>를 로파이/붐뱁으로 바꿔 같은 패턴을 비교해 보세요.',
      credit: 'Wikimedia Commons · CC BY-SA'
    },
    {
      id: 'laurynhill', name: 'Lauryn Hill', ko: '로린 힐', where: '이스트오렌지, 뉴저지', era: '1993~', tag: '멜로디 · 플로우',
      ini: 'LH', img: 'img/artists/laurynhill.webp',
      songs: ['Doo Wop (That Thing)', 'Everything Is Everything', 'Killing Me Softly'],
      flow: '랩과 노래의 <b>경계를 지워요</b>. 말하듯 시작해 어느 순간 멜로디로 넘어가는데, 박은 한 번도 안 흔들려요.',
      why: '플로우가 곧 <b>멜로디</b>라는 걸 보여 줘요. 발성·화음 연습과 바로 이어지는 래퍼.',
      train: '가사 탭의 <b>🔈 읽어 주기</b>로 먼저 말하고, 같은 리듬을 노래해 보세요.',
      credit: 'Wikimedia Commons · CC BY-SA'
    },
    {
      id: 'jcole', name: 'J. Cole', ko: '제이 콜', where: '페이엣빌, 노스캐롤라이나', era: '2007~', tag: '스토리텔링',
      ini: 'JC', img: 'img/artists/jcole.webp',
      songs: ['No Role Modelz', 'Middle Child', 'Wet Dreamz'],
      flow: '말하듯 <b>담담하게</b> 시작해 문장이 쌓이면 조여들어요. 속도보다 이야기의 호흡으로 박을 끌고 가요.',
      why: '빠르지 않아도 <b>집중하게 만드는</b> 랩. 내가 쓴 가사를 어떤 박에 놓을지 고민하게 돼요.',
      train: '<b>Lv1 8분음표</b>로 한 줄씩 — 가사 탭에서 직접 읽어 보세요.',
      credit: 'Wikimedia Commons · CC BY-SA'
    },
    {
      id: 'rakim', name: 'Rakim', ko: '라킴', where: '롱아일랜드, 뉴욕', era: '1986~', tag: '내부 라임의 시작',
      ini: 'RK', img: 'img/artists/rakim.webp',
      songs: ['Paid in Full', 'I Ain\'t No Joke', 'Eric B. Is President'],
      flow: '줄 끝만 맞추던 라임을 <b>줄 안쪽</b>으로 가져왔어요. 힘을 빼고 정박에 정확히 앉히는데 문장이 촘촘하게 엮여요.',
      why: '라임이 <b>기술</b>이 된 지점. 이 앱의 강세(●) 표시가 왜 중요한지 알게 돼요.',
      train: '<b>Lv2 16분 → 3연음</b>에서 강세 자리만 세게 쳐 보세요.',
      credit: 'Wikimedia Commons · CC BY-SA'
    },
    {
      id: 'tigerjk', name: 'Tiger JK', ko: '타이거 JK', where: '서울 · LA', era: '1999~', tag: '한국 힙합의 문',
      ini: 'JK', img: 'img/artists/tigerjk.webp', kr: true,
      songs: ['너희가 힙합을 아느냐', 'Good Life'],
      flow: '한국어의 <b>받침</b>을 다음 음절로 넘기며 영어 랩의 밀도를 한국어로 옮겼어요. 8분·16분을 또렷하게 밟는 결.',
      why: '한국어로 랩을 한다는 게 <b>번역이 아니라 새로 짜는 일</b>이라는 걸 시작한 사람.',
      train: '<b>Lv1 16분음표</b>의 한국어 가사를 소리 내어 — 받침 연음에 주목.',
      credit: 'Wikimedia Commons · CC BY-SA'
    },
    {
      id: 'dynamicduo', name: 'Dynamic Duo', ko: '다이나믹 듀오 (개코 · 최자)', where: '서울', era: '2000~', tag: '라임 · 대중화',
      ini: 'DD', img: 'img/artists/dynamicduo.webp', kr: true,
      songs: ['고백', '출첵'],
      flow: '두 사람이 <b>주고받듯</b> 박을 나눠 써요. 라임을 촘촘히 엮으면서도 말하듯 편안한 톤이라 귀에 잘 붙어요.',
      why: '한국 힙합이 <b>대중의 언어</b>가 된 지점. 두 명이 한 마디를 나누는 감각은 이 앱의 콤보 훈련과 닮았어요.',
      train: '<b>중간 테스트(콤보)</b>로 마디를 이어 붙이는 연습을 해 보세요.',
      credit: 'Wikimedia Commons · CC BY'
    },
    {
      id: 'beenzino', name: 'Beenzino', ko: '빈지노', where: '서울', era: '2010년대~', tag: '레이백 · 한·영',
      ini: 'BZ', img: 'img/artists/beenzino.webp', kr: true,
      songs: ['Aqua Man', 'Dali, Van, Picasso'],
      flow: '낮고 여유 있는 톤으로 <b>뒤에 앉는</b> 플로우. 한국어와 영어를 한 문장 안에서 자연스럽게 섞어요.',
      why: '한국어로도 <b>레이백</b>이 가능하다는 걸 보여 줘요. 언어를 바꿔도 박이 유지되는 감각.',
      train: '<b>Lv3 하프타임 레이백</b> + 가사 KO/EN 전환으로 비교해 보세요.',
      credit: 'Wikimedia Commons · CC BY'
    },
    {
      id: 'loopy', name: 'Loopy', ko: '루피', where: 'MKIT RAIN', era: '2016~', tag: '트랩 · 멜로디',
      ini: 'LP', img: 'img/artists/loopy.webp', kr: true,
      songs: ['OTL', '1 Time'],
      flow: '808 위에 <b>레이백으로 얹고</b>, 끝음을 살짝 멜로디로 흘려요. 한국어와 영어를 섞어 16분을 굴리는 결.',
      why: '지금 한국 랩의 <b>현재형</b>. 트랩 위에서 한국어가 어떻게 굴러가는지 가장 잘 들려요.',
      train: '<b>Lv3 트랩 햇 롤</b>과 비트를 트랩으로 바꿔 3연음 굴리기를 해 보세요.',
      credit: 'Wikimedia Commons · CC BY'
    }
  ];

  /* ==================================================================
     12. 이벤트
     ================================================================== */
  function setBpm(v) {
    DB.bpm = clamp(Math.round(v), 60, 150);
    save();
    syncSettingsUI();
    E.setBeats({ bpm: DB.bpm });
    if (S.playing) {
      var lead = 0.35;
      E.start(S.show, { bpm: DB.bpm, loop: !!DB.loop && !S.testMode, lead: lead });
      S.cycle = null;
      S.phase = '';
      S.slotIdx = -1;
      S.extraTaps = 0;
      $('#rflBpm2').textContent = DB.bpm;
      $('#rflLaneNotes').innerHTML = '';
      $('#rflFx').innerHTML = '';
    } else {
      var b2 = $('#rflBpm2');
      if (b2) b2.textContent = DB.bpm;
    }
  }

  function openPattern(id) {
    var p = null;
    for (var i = 0; i < P.length; i++) if (P[i].id === id) p = P[i];
    if (!p) return;
    S.stage = p;
    launch(showForPattern(p));
  }
  function openTestPattern(id) {
    var t = null;
    for (var i = 0; i < T.length; i++) if (T[i].id === id) t = T[i];
    if (!t) return;
    S.stage = t;
    launch(showForTest(t));
  }

  function onRfl(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var el = t.closest('[data-rfl]');
    if (!el) return;
    var act = el.getAttribute('data-rfl');
    switch (act) {
      case 'profile': if (window.YHProfile) YHProfile.open(); return;
      case 'player':
        stopAll();
        var r = $('#rapRoot'); if (r) r.hidden = true;
        var mv = $('#modeVocal'); if (mv) mv.click();
        return;
      case 'world': renderWorld(); showView('world'); return;
      case 'worldback': renderHome(); showView('home'); return;
      case 'legends':
        S.legendOpen = true;
        renderWorld(); showView('world');
        setTimeout(function () {
          var lg = $('#rflLegend');
          if (lg) lg.scrollIntoView({ block: 'center' });
        }, 60);
        return;
      case 'legendtoggle':
        S.legendOpen = !S.legendOpen;
        var acc = $('#rflLegend');
        if (acc) {
          acc.classList.toggle('open', S.legendOpen);
          el.setAttribute('aria-expanded', S.legendOpen ? 'true' : 'false');
        }
        return;
      case 'artist': openArtist(el.getAttribute('data-id')); return;
      case 'artclose': $('#rflArt').hidden = true; return;
      case 'test': openTest(); return;
      case 'testgo': openTest(); return;
      case 'settoggle': {
        var set = $('#rflSet');
        var open = set.hidden;
        set.hidden = !open;
        $('#rflSetBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
        $('#rflSetBtn').innerHTML = '⚙️ 연습 설정 <i>' + (open ? '▴' : '▾') + '</i>';
        return;
      }
      case 'beat':
        DB.beat = el.getAttribute('data-v');
        save(); syncSettingsUI(); pushBeats();
        return;
      case 'guide':
        DB.guide = el.getAttribute('data-v');
        save(); syncSettingsUI(); pushBeats();
        E.ensure();
        if (E.ctx) E.guide(E.ctx.currentTime + 0.03, true);
        return;
      case 'scroll':
        DB.scroll = el.getAttribute('data-v');
        save(); syncSettingsUI();
        $('#rflLane').classList.toggle('flow', DB.scroll === 'flow');
        return;
      case 'click':
        DB.click = !DB.click;
        save(); syncSettingsUI(); pushBeats();
        return;
      case 'sync': openSyncUi(); return;
      case 'syncclose': closeSyncUi(); return;
      case 'syncgo':
        if (SY.on) { endSync(); return; }
        if (SY.done) { closeSyncUi(); return; }
        startSync();
        return;
      case 'syncm10': syncAdjust(-10); return;
      case 'syncp10': syncAdjust(10); return;
      case 'syncreset': syncReset(); return;
      case 'filter':
        S.filter = Number(el.getAttribute('data-v'));
        DB.filter = S.filter; save();
        renderList();
        return;
      case 'pat': openPattern(el.getAttribute('data-id')); return;
      case 'ttest': openTestPattern(el.getAttribute('data-id')); return;
      case 'bpmdown': setBpm(DB.bpm - 5); return;
      case 'bpmup': setBpm(DB.bpm + 5); return;
      case 'quit':
        stopAll();
        renderHome();
        showView('home');
        return;
      case 'restart':
        if (S.show) launch(S.show, { testMode: false });
        return;
      case 'loop':
        DB.loop = !DB.loop;
        save();
        $('#rflLoopBtn').classList.toggle('on', !!DB.loop);
        E.loop = !!DB.loop;
        toast('반복 ' + (DB.loop ? '켜짐' : '꺼짐'));
        return;
      case 'lyric':
        DB.lyric = DB.lyric === 'ko' ? 'en' : 'ko';
        save();
        $('#rflLyBtn').textContent = DB.lyric === 'ko' ? '가사 KO' : '가사 EN';
        renderNotation(S.slotIdx < 0 ? 0 : S.slotIdx);
        if (S.cycle) buildLane(S.cycle);
        resetLane();
        return;
      case 'next': {
        var kind = el.getAttribute('data-kind'), id = el.getAttribute('data-id');
        if (kind === 'test') openTestPattern(id); else openPattern(id);
        return;
      }
      case 'retry':
        if (S.show) launch(S.show, { testMode: false });
        return;
      case 'close':
        stopAll();
        renderHome();
        showView('home');
        return;
      case 'ptstart': PT.started = true; PT.i = 0; PT.runs = []; PT.res = null; renderTest(); return;
      case 'ptnext':
        PT.res = null;
        PT.i++;
        renderTest();
        showView('test');
        return;
      case 'ptagain': {
        /* 그 단계만 처음부터 — 기록도 지우고 바로 다시 시작 */
        try { delete PT.runs[PT.i]; } catch (e) { PT.runs.length = PT.i; }
        PT.res = null;
        renderTest();
        startTestStep();
        return;
      }
      case 'ptstep': startTestStep(); return;
      case 'ptskip':
        DB.place = null; save(); renderTest(); showView('home'); renderHome();
        openPattern('p01');
        return;
      case 'ptgo': {
        var lv = Number(el.getAttribute('data-lv')) || 1;
        var first = P.filter(function (p) { return p.lv === lv; })[0] || P[0];
        S.filter = lv; DB.filter = lv; save();
        showView('home'); renderHome();
        openPattern(first.id);
        return;
      }
      case 'ptall':
        S.filter = 0; DB.filter = 0; save();
        showView('home'); renderHome();
        return;
      case 'ptretry': openTest(); return;
    }
  }

  function wire() {
    var root = $('#rapRoot');
    if (!root) return;
    root.addEventListener('click', onRfl);

    /* 재생 화면 — 판정선/패드를 누르면 바로 타격 (지연 없이 pointerdown) */
    var play = $('#rflPlay');
    if (play) {
      play.addEventListener('pointerdown', function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('button')) return;
        if (!S.playing) return;
        e.preventDefault();
        tap(e.clientX, e.clientY);
      }, { passive: false });
      play.addEventListener('keydown', function (e) {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tap(window.innerWidth / 2, window.innerHeight * 0.8); }
      });
    }

    /* 싱크 탭 */
    var sp = $('#rflSyncPad');
    if (sp) {
      sp.addEventListener('pointerdown', function (e) { e.preventDefault(); tapSync(); }, { passive: false });
      sp.addEventListener('keydown', function (e) {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tapSync(); }
      });
    }
    /* 아티스트 팝업 바깥 누르면 닫기 */
    var art = $('#rflArt');
    if (art) art.addEventListener('click', function (e) {
      if (e.target === art) art.hidden = true;
    });

    var home = $('#rapHomeBtn');
    if (home) home.addEventListener('click', closeRap);
    var entry = $('#modeRap');
    if (entry) entry.addEventListener('click', openRap);

    /* 속도 슬라이더 */
    var range = $('#rflBpmRange');
    if (range) {
      range.addEventListener('input', function () {
        DB.bpm = clamp(Number(range.value) || 90, 60, 150);
        var v = $('#rflBpmVal'); if (v) v.textContent = DB.bpm;
        var l = $('#rflBpmLbl'); if (l) l.textContent = DB.bpm + ' BPM';
        E.setBeats({ bpm: DB.bpm });
      });
      range.addEventListener('change', function () { save(); });
    }
    var vol = $('#rflBeatVol');
    if (vol) {
      vol.addEventListener('input', function () {
        DB.beatVol = clamp(Number(vol.value) || 0, 0, 100);
        E.setBeats({ beatVol: DB.beatVol / 100 });
      });
      vol.addEventListener('change', function () { save(); });
    }

    /* 모든 버튼 = 작은 마림바 */
    root.addEventListener('pointerdown', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('button, [data-rfl]') && !t.closest('#rflPad') && !t.closest('#rflPlay')) {
        try { E.ui(); } catch (er) { /* noop */ }
      }
    }, true);

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        S.playing = false;
        E.stop();
        closeSyncUi();
      }
    });
  }

  /* ==================================================================
     13. 부트 · 바깥에 열어 주는 API
     ================================================================== */
  function init() {
    wire();
    renderHome();
    showView('home');
    /* ?go=rap — 홈 화면에 추가해 두고 누르면 바로 훈련소로 (플레이어 ?go=player 와 같은 결) */
    try {
      var go = (new URLSearchParams(location.search).get('go') || '').toLowerCase();
      if (go === 'rap' || go === 'flow' || go === 'trainer') setTimeout(openRap, 60);
    } catch (e) { /* noop */ }
  }

  window.VP = window.VP || {};
  window.VP.rap = {
    open: openRap,
    close: closeRap,
    home: function () { stopAll(); renderHome(); showView('home'); },
    test: openTest,
    stage: function (n2) { openPattern('p' + pad2(clamp(n2 | 0, 1, 22))); },
    view: function (v) {
      if (v === 'world') { renderWorld(); showView('world'); return; }
      if (v === 'test') { openTest(); return; }
      if (v === 'play') {
        if (S.stage && S.stage.id) {
          if (S.stage.id.charAt(0) === 't') openTestPattern(S.stage.id); else openPattern(S.stage.id);
        } else { renderHome(); showView('home'); }
        return;
      }
      renderHome();
      showView('home');
    },
    /* 예전 랩 아카데미 API 자리 — 다른 화면이 부를 수 있어 안전한 빈 동작을 둡니다 */
    dockShow: function () { }, dockHide: function () { }, syncDock: function () { },
    focusOpen: function () { }, focusClose: function () { }, focusOn: function () { return false; },
    focusMain: function () { }, tl2Html: function () { return ''; },
    sync: function () { openSyncUi(); },
    start: function () { if (S.stage) openPattern(S.stage.id || 'p01'); },
    stop: stopAll,
    preview: function () { return null; },
    /* 검수용 — 남은 노트를 지정 오차로 자동 타격 (음수=빠름, 양수=늦음) */
    auto: function (offset) {
      var cyc = S.cycle;
      if (!cyc) return 0;
      var now = E.tapTime();
      var targets = E.targetsFor(cyc);
      var n = 0;
      targets.forEach(function (tg, i) {
        if (tg.grade) return;
        var off = (offset || 0) + Math.sin(i * 1.7) * 25;
        var delay = (tg.t - now) * 1000 - off;
        if (delay < -150) return;
        n++;
        setTimeout(function () {
          if (S.cycle !== cyc) return;
          tap(window.innerWidth / 2, window.innerHeight * 0.8);
        }, Math.max(0, delay));
      });
      return n;
    },
    state: function () {
      return {
        view: curView(), stage: S.stage ? S.stage.id : '', playing: S.playing,
        lv: DB.place ? DB.place.lv : 0, place: DB.place,
        done: Object.keys(DB.st).length, xp: xpOf()
      };
    },
    data: function () { return { patterns: P, tests: T, artists: ARTISTS }; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
