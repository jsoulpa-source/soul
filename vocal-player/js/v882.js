/* ==========================================================================
   연호 스튜디오 v8.83
   --------------------------------------------------------------------------
   ① 아이폰 감성 단색 '음각·양각' SVG 아이콘
      · 버튼·메뉴·카드에 남은 기본 이모지를 한 가지 결로 바꾼다 (⚙ 톱니바퀴 포함)
   ② 설정(옵션) 시트 신설 — 소리 · 화면 · 축하 · 정보
   ③ 고득점(80~85% 이상) 축하 폭죽 + 팡파레
   ④ 홈 「내 곡」 빈 상태 미니 안내 · 「내 프로필」 → 「스튜디오 꾸미기」
   ⑤ 발성·호흡 → 발성·공명 / 두루뭉술한 호흡 문구 → 4동굴·수치 기준 (안전망)
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH882) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function store(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* noop */ } }
  function toast(msg) {
    if (window.toast) { try { window.toast(msg); return; } catch (e) { /* noop */ } }
    if (window.YH862Toast) { try { window.YH862Toast(msg); } catch (e) { /* noop */ } }
  }

  /* ======================================================================
     0. 아이콘 — 24×24 · 1.6px · 둥근 끝. 몸통은 currentColor,
        양각은 아래로 밝은 테 / 위로 어두운 테(음각은 반대).
     ====================================================================== */
  function circ(cx, cy, r) {
    return 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + (r * 2) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-r * 2) + ' 0Z';
  }

  /* ⚙ 톱니바퀴 — 이빨 9개를 계산해 그린다 (이모지 ⚙ 대신) */
  function cogD(cx, cy, R, r, teeth) {
    var step = Math.PI * 2 / teeth, out = [];
    for (var i = 0; i < teeth; i++) {
      var a = i * step;
      [[-0.32, r], [-0.175, r], [-0.15, R], [0.15, R], [0.175, r], [0.32, r], [0.5, r]].forEach(function (p) {
        var ang = a + p[0] * step, rad = p[1];
        out.push([cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad]);
      });
    }
    var d = out.map(function (p, i) {
      return (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2);
    }).join(' ');
    return d + 'Z';
  }

  var COG = cogD(12, 12, 10.15, 6.9, 8);

  var D = {
    gear: [COG, circ(12, 12, 2.95)],
    home: ['M4.2 10.5 12 4.1l7.8 6.4V19a1.5 1.5 0 0 1-1.5 1.5h-3.6v-5.9H9.3v5.9H5.7A1.5 1.5 0 0 1 4.2 19z'],
    mic: ['M12 3.5a2.9 2.9 0 0 1 2.9 2.9v4.9a2.9 2.9 0 0 1-5.8 0V6.4A2.9 2.9 0 0 1 12 3.5Z',
      'M5.8 11.2a6.2 6.2 0 0 0 12.4 0', 'M12 17.4v3.2', 'M8.9 20.6h6.2'],
    micstand: ['M12 3.2a2.9 2.9 0 0 1 2.9 2.9v4.4a2.9 2.9 0 0 1-5.8 0V6.1A2.9 2.9 0 0 1 12 3.2Z',
      'M7.2 14.4h9.6', 'M12 15v5.4', 'M8.6 20.4h6.8'],
    note: ['M9.6 17.2V6.5l7.8-1.8v10.3', circ(7.2, 17.2, 2.4), circ(15, 15, 2.4)],
    notes: ['M6.4 17.4V8.9l6-1.4v8.5', circ(4, 17.4, 2.4), 'M12.4 7.5l6.2-1.4v8.2', circ(16.2, 14.3, 2.4)],
    headphone: ['M4.4 15.1v-2.7a7.6 7.6 0 0 1 15.2 0v2.7',
      'M4.4 14.3h1.6a1.7 1.7 0 0 1 1.7 1.7v3a1.7 1.7 0 0 1-1.7 1.7H4.4z',
      'M19.6 14.3h-1.6a1.7 1.7 0 0 0-1.7 1.7v3a1.7 1.7 0 0 0 1.7 1.7h1.6z'],
    score: ['M4.4 7.4h15.2M4.4 10.2h15.2M4.4 13h15.2M4.4 15.8h15.2',
      'M10.6 15.6V8.6l3.8-1.1v6.9', circ(8.8, 15.6, 1.9)],
    piano: ['M4.6 5.6h14.8v12.9H4.6z', 'M8.3 5.6v7.6M12 5.6v7.6M15.7 5.6v7.6', 'M4.6 13.2h14.8'],
    guitar: [circ(9.9, 14.3, 3.1), 'M9.9 14.3 19.1 5', 'M17.3 3.2l3.5 3.5', 'M12.3 11.9l1.7 1.7'],
    drum: ['M4.9 9.7h14.2v6.7a2.6 2.6 0 0 1-2.6 2.6H7.5a2.6 2.6 0 0 1-2.6-2.6z',
      'M4.9 9.7c0-1.4 3.2-2.6 7.1-2.6s7.1 1.2 7.1 2.6', 'M8.4 7 5.8 4.4', 'M15.6 7l2.6-2.6'],
    clap: ['M4 10.4h16v8.4H4z', 'M4 10.4l1.5-3.9 15.1 2.7-1.1 3.1z',
      'M7.7 7.5 9 10.1M11.3 8.1l1.3 2.7M14.9 8.7l1.3 2.7'],
    sliders: ['M4 8.2h16M4 12h16M4 15.8h16', circ(9, 8.2, 1.9), circ(15.2, 12, 1.9), circ(8, 15.8, 1.9)],
    level: ['M7.4 5.2v13.6M12 5.2v13.6M16.6 5.2v13.6', circ(7.4, 15.4, 1.9), circ(12, 8.8, 1.9), circ(16.6, 13.2, 1.9)],
    target: [circ(12, 12, 8.4), circ(12, 12, 4.5), circ(12, 12, 1.1)],
    bell: ['M12 3.6a4.9 4.9 0 0 0-4.9 4.9c0 3.3-.9 4.8-1.7 5.8-.4.5 0 1.2.6 1.2h12c.7 0 1-.7.6-1.2-.8-1-1.7-2.5-1.7-5.8A4.9 4.9 0 0 0 12 3.6Z',
      'M10.1 18.1a2 2 0 0 0 3.8 0'],
    repeat: ['M4.8 12a7.2 7.2 0 0 1 7.2-7.2h3.6', 'M13.4 2.6l2.4 2.2-2.4 2.2',
      'M19.2 12a7.2 7.2 0 0 1-7.2 7.2H8.4', 'M10.6 21.4 8.2 19.2l2.4-2.2'],
    repeat1: ['M4.8 12a7.2 7.2 0 0 1 7.2-7.2h3.6', 'M13.4 2.6l2.4 2.2-2.4 2.2',
      'M19.2 12a7.2 7.2 0 0 1-7.2 7.2H8.4', 'M10.6 21.4 8.2 19.2l2.4-2.2', 'M11.5 9.7l1.3-.8v5.4'],
    star: ['M12 3.5l2.7 5.6 6.1.8-4.5 4.2 1.2 6-5.5-3-5.5 3 1.2-6L3.2 9.9l6.1-.8z'],
    user: ['M12 4.3a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4ZM5.4 20c0-3.5 2.9-5.7 6.6-5.7s6.6 2.2 6.6 5.7'],
    users: ['M9.3 5.4a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6ZM3.3 19.4c0-3 2.7-4.9 6-4.9s6 1.9 6 4.9',
      'M16.3 6.2a3 3 0 0 1 0 5.4', 'M17.5 14.8c2.2.5 3.5 2 3.5 4.6'],
    folder: ['M3.8 7.7a1.6 1.6 0 0 1 1.6-1.6h3.3l1.9 2.2h8A1.6 1.6 0 0 1 20.2 10v7.4a1.6 1.6 0 0 1-1.6 1.6H5.4a1.6 1.6 0 0 1-1.6-1.6z'],
    file: ['M6.9 3.8h6.3l4.9 4.9v11.5H6.9z', 'M13.2 3.8v4.9h4.9', 'M9.4 13.2h5.2M9.4 16h5.2'],
    clipboard: ['M8.4 5.2h7.2v2.4H8.4z', 'M6.2 6.4h1.2v2.4h9.2V6.4h1.2a1.4 1.4 0 0 1 1.4 1.4V19a1.4 1.4 0 0 1-1.4 1.4H6.2A1.4 1.4 0 0 1 4.8 19V7.8a1.4 1.4 0 0 1 1.4-1.4Z',
      'M8.4 11.5h7.2M8.4 15h5'],
    news: ['M4.6 5.4h12.2v13.2H6.2a1.6 1.6 0 0 1-1.6-1.6z', 'M16.8 8.4h2.6v8.6a1.6 1.6 0 0 1-2.6 1.2',
      'M7.4 8.4h5.4v3.6H7.4z', 'M7.4 14.4h6.6M7.4 16.8h4.6'],
    chart: ['M4.4 19.6V5.6M4.4 19.6h15.2', 'M7.6 16.4l3.5-4.2 3 2.4 4.4-5.2'],
    notebook: ['M6.6 4.4h11v15.2h-11z', 'M6.6 8.2h2.6M6.6 12h2.6M6.6 15.8h2.6', 'M9.2 4.4v15.2'],
    book: ['M12 6.6C9.9 5 7.4 4.5 4.8 4.8v13.4c2.6-.3 5.1.2 7.2 1.8 2.1-1.6 4.6-2.1 7.2-1.8V4.8C16.6 4.5 14.1 5 12 6.6Z', 'M12 6.6V20'],
    books: ['M4.4 7.2h15.2', 'M5.8 4.4h12.4a1.2 1.2 0 0 1 0 2.4H5.8a1.2 1.2 0 0 1 0-2.4Z',
      'M5.2 9.8h13.6v3.4a1.2 1.2 0 0 1-1.2 1.2H6.4a1.2 1.2 0 0 1-1.2-1.2z',
      'M4.8 16.6h14.4v1.8a1.2 1.2 0 0 1-1.2 1.2H6a1.2 1.2 0 0 1-1.2-1.2z'],
    pencil: ['M4.6 19.4l.8-3.7L15.5 5.6l3.2 3.2L8.6 19.2z', 'M13.9 7.2l3.2 3.2', 'M4.6 19.4l3.7-.2'],
    pen: ['M4.4 19.6c2.4.3 4.2-.1 5.4-1.3L19 9.1l-4.1-4.1L5.7 14.1c-1.2 1.2-1.6 3-1.3 5.5Z', 'M13.6 6.2l4.1 4.1'],
    save: ['M5.4 4.8h10l3.2 3.2v11.2H5.4z', 'M8.4 4.8v5.4h7V4.8', 'M8.4 14.4h7.2v4.8H8.4z'],
    trash: ['M4.8 7.4h14.4', 'M9.4 7.4V4.8h5.2v2.6', 'M6.4 7.4l.9 11.4a1.4 1.4 0 0 0 1.4 1.3h6.6a1.4 1.4 0 0 0 1.4-1.3l.9-11.4',
      'M10.4 11v5.6M13.6 11v5.6'],
    search: [circ(11, 11, 6.4), 'M15.7 15.7 20 20'],
    lock: ['M6.6 10.6h10.8a1.2 1.2 0 0 1 1.2 1.2v7a1.2 1.2 0 0 1-1.2 1.2H6.6a1.2 1.2 0 0 1-1.2-1.2v-7a1.2 1.2 0 0 1 1.2-1.2Z',
      'M8.5 10.6V8a3.5 3.5 0 0 1 7 0v2.6', circ(12, 15.2, 1.2)],
    key: [circ(8.2, 15.8, 3.4), 'M10.6 13.4 19 5', 'M16.2 7.8l2.4 2.4', 'M13.8 10.2l2 2'],
    globe: [circ(12, 12, 8.4), 'M3.6 12h16.8', 'M12 3.6c2.4 2.3 3.6 5.2 3.6 8.4s-1.2 6.1-3.6 8.4c-2.4-2.3-3.6-5.2-3.6-8.4S9.6 5.9 12 3.6Z'],
    moon: ['M19.4 14.6a8 8 0 0 1-10-10 8.2 8.2 0 1 0 10 10Z'],
    sun: [circ(12, 12, 4.4), 'M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6'],
    sparkle: ['M12 3.3l1.8 5 5 1.8-5 1.8-1.8 5-1.8-5-5-1.8 5-1.8z', 'M18.7 15.1l.8 2.3 2.3.8-2.3.8-.8 2.3-.8-2.3-2.3-.8 2.3-.8z'],
    flame: ['M12 3.4c3.1 3.2 5.4 5.6 5.4 8.6a5.4 5.4 0 0 1-10.8 0c0-1.6.6-3 1.8-4.4.3 1.4 1 2.2 2 2.4-.4-2.4.4-4.6 1.6-6.6Z'],
    bulb: ['M9.2 16.4a5.6 5.6 0 1 1 5.6 0v1.4H9.2z', 'M9.8 20.4h4.4', 'M10.4 18.6v1.8M13.6 18.6v1.8'],
    camera: ['M3.8 8.6h3.4l1.5-2.2h6.6l1.5 2.2h3.4v9.6H3.8z', circ(12, 13, 3.6)],
    palette: ['M12 3.6a8.4 8.4 0 0 0 0 16.8c1.1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.3-.3-.4-.4-.8-.4-1.2 0-1 .8-1.7 1.8-1.7h1.6a4 4 0 0 0 4-4c0-3.8-3.7-6.9-8.2-6.9Z',
      circ(8.2, 10.2, 1), circ(12.4, 8, 1), circ(15.8, 10.4, 1)],
    party: ['M4.4 19.6 8.6 9.2l6.2 6.2z', 'M13.2 4.2l.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7z',
      'M18.4 11.2l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z', 'M8.2 5.4l.4 1.2 1.2.4-1.2.4-.4 1.2-.4-1.2-1.2-.4 1.2-.4z'],
    trophy: ['M8.2 4.4h7.6v4.2a3.8 3.8 0 0 1-7.6 0z', 'M8.2 5.6H5.4v1.6a2.6 2.6 0 0 0 2.8 2.6',
      'M15.8 5.6h2.8v1.6a2.6 2.6 0 0 1-2.8 2.6', 'M12 12.4v3.4', 'M8.6 19.6h6.8', 'M9.8 19.6c0-2 1-3.8 2.2-3.8s2.2 1.8 2.2 3.8'],
    check: [circ(12, 12, 8.4), 'M8.2 12.2l2.6 2.6 5-5.4'],
    stop: ['M6.4 6.4h11.2v11.2H6.4z'],
    timer: [circ(12, 13.4, 7), 'M12 9.8v3.6l2.4 1.6', 'M9.6 3.2h4.8', 'M12 3.2v3.2'],
    hourglass: ['M7.2 4.4h9.6', 'M7.2 19.6h9.6', 'M8.4 4.4c0 3 1.4 4.6 3.6 5.6-2.2 1-3.6 2.6-3.6 5.6',
      'M15.6 4.4c0 3-1.4 4.6-3.6 5.6 2.2 1 3.6 2.6 3.6 5.6'],
    chevD: ['M6.4 9.4 12 15l5.6-5.6'],
    chevU: ['M6.4 14.6 12 9l5.6 5.6'],
    pointer: ['M9.4 11.4V5.6a1.5 1.5 0 0 1 3 0v5.2V7.2a1.4 1.4 0 0 1 2.8 0v4.2V8.8a1.4 1.4 0 0 1 2.8 0v4.4V11a1.4 1.4 0 0 1 2.8 0v4.2c0 3.2-2.2 5.4-5.4 5.4h-2c-1.6 0-2.8-.7-3.7-2L6.4 13.9a1.5 1.5 0 0 1 2.2-2z'],
    ear: ['M8.6 20.4c-1.6-1.4-2.4-3-2.4-5.2 0-3.9 2.6-6.6 5.8-6.6 2.6 0 4.4 1.7 4.4 4 0 2-1.2 3.2-2.6 4-.9.5-1.3 1.1-1.3 2v1.2',
      'M9.8 15.4c0-2 1-3.2 2.4-3.2 1.1 0 1.9.8 1.9 1.8 0 1-.6 1.5-1.4 1.9'],
    volume: ['M4.6 9.4h3L12.2 5.6v12.8L7.6 14.6h-3z', 'M15.4 9.6a3.6 3.6 0 0 1 0 4.8', 'M17.9 7.2a7 7 0 0 1 0 9.6'],
    volLow: ['M4.6 9.4h3L12.2 5.6v12.8L7.6 14.6h-3z', 'M15.4 9.6a3.6 3.6 0 0 1 0 4.8'],
    mute: ['M4.6 9.4h3L12.2 5.6v12.8L7.6 14.6h-3z', 'M15.8 9.8l4.2 4.4M20 9.8l-4.2 4.4'],
    calendar: ['M4.8 6.6h14.4v12.6H4.8z', 'M4.8 10.4h14.4', 'M8.4 4.2v3.6M15.6 4.2v3.6', circ(9, 14, 1.1), circ(13.4, 14, 1.1)],
    clock: [circ(12, 12, 8.2), 'M12 7.6v4.8l3.2 2'],
    pin: ['M12 20.6s6-5.5 6-10a6 6 0 0 0-12 0c0 4.5 6 10 6 10Z', circ(12, 10.4, 2.2)],
    bolt: ['M13.4 3.4 6.6 13.2h4.6l-1 7.4 7.2-10.2h-4.8z'],
    seed: ['M12 20.4v-7.2', 'M12 13.2c-3.6 0-6-2-6-5.2 3.4 0 6 1.6 6 5.2Z', 'M12 13.2c3.6 0 6-2 6-5.2-3.4 0-6 1.6-6 5.2Z'],
    shield: ['M12 3.4 19 6v6.2c0 4.4-3 7.4-7 8.6-4-1.2-7-4.2-7-8.6V6z'],
    brick: ['M3.8 6.4h16.4v11.2H3.8z', 'M3.8 12h16.4', 'M9.6 6.4V12M15 12v5.6', 'M5.6 9.2h2.2M12.6 9.2h2.2M6.4 14.8h2.2M12.2 14.8h2.2'],
    chat: ['M4.4 6.4a1.6 1.6 0 0 1 1.6-1.6h12a1.6 1.6 0 0 1 1.6 1.6v8.2a1.6 1.6 0 0 1-1.6 1.6H9.4l-5 3.6z'],
    phone: ['M8.2 3.8h7.6a1.4 1.4 0 0 1 1.4 1.4v13.6a1.4 1.4 0 0 1-1.4 1.4H8.2a1.4 1.4 0 0 1-1.4-1.4V5.2a1.4 1.4 0 0 1 1.4-1.4Z',
      'M10.6 17.6h2.8'],
    heart: ['M12 20.2c-4.6-2.9-7.6-5.6-7.6-9.1a4.2 4.2 0 0 1 7.6-2.4 4.2 4.2 0 0 1 7.6 2.4c0 3.5-3 6.2-7.6 9.1Z'],
    gift: ['M4.6 9.6h14.8v9.8H4.6z', 'M3.6 6.4h16.8v3.2H3.6z', 'M12 6.4v13',
      'M12 6.4C10.6 3.8 8.6 3.2 7.6 4.2S7.4 6.4 12 6.4Zm0 0c1.4-2.6 3.4-3.2 4.4-2.2s.2 2.2-4.4 2.2Z'],
    game: ['M7.4 8.4h9.2c2.4 0 4 1.6 4.4 4.2l.6 3.6c.3 1.8-1 3.2-2.6 3.2-1.1 0-1.9-.5-2.6-1.4l-1.2-1.6H9.8l-1.2 1.6c-.7.9-1.5 1.4-2.6 1.4-1.6 0-2.9-1.4-2.6-3.2l.6-3.6C4.4 10 6 8.4 7.4 8.4Z',
      'M8.6 12.2v2.4M7.4 13.4h2.4', circ(15.6, 13.4, 1.1)],
    eye: ['M2.8 12S6.4 6.6 12 6.6 21.2 12 21.2 12 17.6 17.4 12 17.4 2.8 12 2.8 12Z', circ(12, 12, 2.9)],
    wave: ['M3.4 9.2c2.4-2.6 4.2-2.6 6.6 0s4.2 2.6 6.6 0 2.8-1.4 3.6-.6',
      'M3.8 15.2c2.4-2.6 4.2-2.6 6.6 0s4.2 2.6 6.6 0 2.8-1.4 3.4-.6'],
    hands: ['M3.2 10.2 7 6.4l4.4 4.4', 'M20.8 10.2 17 6.4l-4.4 4.4', 'M7.4 15.4 12 20l4.6-4.6'],
    dance: [circ(12, 4.8, 1.9), 'M12 6.9v5.4', 'M12 12.3 8.8 15.4M12 12.3l3.2 3.1', 'M8.8 15.4 7 20.4M15.2 15.4l1.8 5'],
    turtle: [circ(11.4, 13.6, 5), 'M16.4 13.6h2.4a1.6 1.6 0 0 1 0 3.2h-2.4', 'M7.6 18.2v1.6M11 18.6v1.6M15 18.2v1.6',
      'M8.6 10.2 12 13.6l3.4-3.4'],
    eraser: ['M4.2 15.4 12.6 7l4.6 4.6-8.4 8.4H6.6z', 'M11.2 19H20'],
    map: ['M3.6 6.8 9 4.8l6 2 5.4-2v12.4l-5.4 2-6-2-5.4 2z', 'M9 4.8v12.4M15 6.8v12.4'],
    foot: ['M8.2 4.6c1.4 0 2.2 1.2 2.2 3s-.6 3.4-.6 5.2c0 1.6.8 2.4.8 3.8 0 1.4-1 2.4-2.6 2.4H6.4a2.4 2.4 0 0 1 0-4.8',
      'M12.6 16.2h4.2a2 2 0 0 1 0 4H9.4'],
    bubbles: [circ(9.4, 14.6, 3.6), circ(15.8, 8.8, 2.4), circ(16.6, 15.8, 1.7)],
    image: ['M3.8 5.6h16.4v12.8H3.8z', circ(8.6, 9.8, 1.7), 'M4.6 17.2l5.2-5.2 3.4 3.4 2.6-2.6 4.2 4.2'],
    download: ['M12 3.8v10.4', 'M7.8 10.4 12 14.6l4.2-4.2', 'M4.4 18.4h15.2'],
    crown: ['M4.2 17.6 5.6 7.4l4 3.6 2.4-5 2.4 5 4-3.6 1.4 10.2z', 'M4.4 19.8h15.2'],
    check2: ['M4.8 12.6 9.6 17.4 19.4 6.6'],
    bag: ['M5.4 8.4h13.2l-1 10.6a1.6 1.6 0 0 1-1.6 1.4H8a1.6 1.6 0 0 1-1.6-1.4z',
      'M9 8.4V6.6a3 3 0 0 1 6 0v1.8'],
    gem: ['M8.4 4.4h7.2l4 4.6-7.6 10.6L4.4 9z', 'M4.4 9h15.2', 'M9.4 9 12 19 14.6 9', 'M9.4 9 12 4.6 14.6 9'],
    cap: ['M2.9 8.9 12 4.5l9.1 4.4-9.1 4.4z', 'M6.5 11.1v4.1c0 1.6 2.5 2.9 5.5 2.9s5.5-1.3 5.5-2.9v-4.1', 'M21.1 8.9v5'],
    close: ['M6.6 6.6 17.4 17.4M17.4 6.6 6.6 17.4'],
    dot: [circ(12, 12, 6.4)]
  };

  function svgOf(name, opt) {
    var d = D[name];
    if (!d) return '';
    var fill = (opt && opt.fill) ? 'currentColor' : 'none';
    var body = '';
    for (var i = 0; i < d.length; i++) {
      body += '<path d="' + d[i] + '"/>';
    }
    return '<svg viewBox="0 0 24 24" fill="' + fill + '" stroke="currentColor" stroke-width="' +
      ((opt && opt.w) || 1.62) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      body + '</svg>';
  }

  function ico(name, mode, opt) {
    var s = svgOf(name, opt);
    if (!s) return '';
    return '<span class="yh-ico ' + (mode || 'e') + '" data-yhi="' + name + '" aria-hidden="true">' + s + '</span>';
  }
  window.YH882ICO = ico;

  /* ======================================================================
     1. 설정(옵션) 시트
     ====================================================================== */
  var CAM = [['close', '가까이'], ['full', '무대 전체'], ['drone', '드론']];

  function sfxOn() { var b = $('#sfxBtn'); return !!(b && b.getAttribute('aria-pressed') === 'true'); }
  function loopOn() { var b = $('#oneLoopBtn'); return !!(b && b.getAttribute('aria-pressed') === 'true'); }
  function bgmOn() { var b = $('#v862BgmBtn'); return !!(b && b.classList.contains('on')); }
  function darkOn() { return document.documentElement.getAttribute('data-theme') !== 'light'; }
  function camNow() {
    var st = $('#hmStage') || $('.pf-stage');
    return (st && st.getAttribute('data-cam')) || 'full';
  }
  function celOn() { return store('yh882Cel', '1') !== '0'; }
  function celMin() { var v = +store('yh882CelMin', '80'); return v === 85 ? 85 : 80; }

  function rowSwitch(id, title, sub, on, dis) {
    return '<div class="yh-row">' +
      '<span class="yh-row-k"><b>' + title + '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</span>' +
      '<button class="yh-sw" id="' + id + '" type="button" role="switch" aria-pressed="' + (on ? 'true' : 'false') + '"' +
      (dis ? ' aria-disabled="true"' : '') + ' aria-label="' + title + '"><i></i></button></div>';
  }

  /* ======================================================================
     1-b. v9.32 — ⚙ 설정 안 「컬러 모드」 섹션
       · 홈 위쪽에 떠 있던 컬러 모드 알약(.cm-entry)이 설정 안으로 들어왔다
       · 색 선택은 기존과 똑같이 window.__YH_DIM.set(at, true) 한 경로로
         data-theme · data-cm · localStorage('yhDailyDim') 까지 모두 동기화된다
       · 🎄 크리스마스(YHXMAS) · 그래피티(YH883.graffiti) 도 여기서 켜고 끈다
     ====================================================================== */
  var CM_MODES = [
    { key: 'dark',   at: 0,   nm: '미드나잇 퍼플',   sw: '#171034', sub: '밤의 콘서트홀' },
    { key: 'cognac', at: 25,  nm: '코냑',            sw: '#3a2719', sub: '오래된 스튜디오' },
    { key: 'forest', at: 50,  nm: '에메랄드 버건디', sw: '#0f3d24', sub: '클래식 하우스' },
    { key: 'orange', at: 75,  nm: '테라코타 오렌지', sw: '#e8541a', sub: '크림 화이트' },
    { key: 'ivory',  at: 100, nm: '아이보리',        sw: '#f3efe4', sub: '가장 밝은 낮' }
  ];

  function cmBlocksHTML() {
    var src = (window.YHCM && window.YHCM.modes && window.YHCM.modes.length === 5) ? window.YHCM.modes : null;
    var out = CM_MODES.map(function (m) {
      var nm = m.nm, sw = m.sw;
      if (src) {
        for (var i = 0; i < src.length; i++) {
          if (src[i] && src[i].id === m.key) { nm = src[i].nm || nm; sw = src[i].sw || sw; }
        }
      }
      return '<button type="button" class="yh-cm-blk" data-cm-key="' + m.key + '" data-at="' + m.at + '" aria-pressed="false" style="--sw:' + sw + '">' +
        '<span class="yh-cm-sw" aria-hidden="true"></span>' +
        '<span class="yh-cm-tx"><b>' + nm + '</b><i>' + m.sub + '</i></span></button>';
    }).join('');
    out += '<button type="button" class="yh-cm-blk yh-cm-xmas" data-cm-key="xmas" aria-pressed="false">' +
      '<span class="yh-cm-sw" aria-hidden="true"></span>' +
      '<span class="yh-cm-tx"><b>🎄 크리스마스</b><i>딥 포레스트 · 버건디</i></span></button>';
    out += '<button type="button" class="yh-cm-blk yh-cm-grf" data-cm-key="grf" aria-pressed="false">' +
      '<span class="yh-cm-sw" aria-hidden="true"></span>' +
      '<span class="yh-cm-tx"><b>그래피티 모드</b><i>스트리트 스프레이</i></span></button>';
    return out;
  }

  function currentColorKey() {
    var r = document.documentElement;
    if (r.getAttribute('data-xmas') === '1') return 'xmas';
    if (r.getAttribute('data-grf') === '1') return 'grf';
    var th = r.getAttribute('data-theme');
    if (th === 'vip') return 'dark';
    if (th === 'light') return 'ivory';
    var cm = r.getAttribute('data-cm');
    if (cm === 'cognac' || cm === 'forest' || cm === 'orange') return cm;
    /* 예외 상태(질감 복귀 등)는 기존 시트과 같이 yhDailyDim 의 가장 가까운 색으로 */
    var v = (window.__YH_DIM && window.__YH_DIM.get) ? window.__YH_DIM.get() : 0;
    var best = CM_MODES[0], bd = 1e9;
    CM_MODES.forEach(function (m) { var d = Math.abs(v - m.at); if (d < bd) { bd = d; best = m; } });
    return best.key;
  }

  function cmTexNow() {
    try { if (window.YH854 && window.YH854.texNow) return window.YH854.texNow(); } catch (e) { /* noop */ }
    try { var v = localStorage.getItem('yh-tex'); return (v === 'leather' || v === 'paper') ? v : 'none'; } catch (e) { return 'none'; }
  }

  function syncColor() {
    var grid = document.getElementById('yhCmGrid');
    if (!grid) return;
    var cur = currentColorKey(), label = '';
    $$('#yhCmGrid .yh-cm-blk').forEach(function (b) {
      var on = b.getAttribute('data-cm-key') === cur;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on && !label) { var nn = b.querySelector('b'); label = nn ? nn.textContent : ''; }
    });
    var now = document.getElementById('yhCmNow');
    if (now) now.textContent = label;
    /* 질감(현재 · 가죽 · 신문지) — v854 와 같은 값(localStorage 'yh-tex') */
    var tv = cmTexNow();
    $$('#yhCmTex button[data-tex]').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-tex') === tv);
    });
  }

  function cmTap() {
    if (window.YH_SFX) { try { window.YH_SFX.play('tap'); } catch (e) { /* noop */ } }
  }

  function pickCmColor(at) {
    var r = document.documentElement;
    /* 다른 독립 테마(크리스마스 · 그래피티)가 켜져 있으면 끄고 고른 색으로 */
    if (r.getAttribute('data-xmas') === '1' && window.YHXMAS && window.YHXMAS.off) {
      try { window.YHXMAS.off(); } catch (e) { /* noop */ }
    }
    if (r.getAttribute('data-grf') === '1' && window.YH883 && window.YH883.graffiti) {
      try { window.YH883.graffiti(false); } catch (e) { /* noop */ }
    }
    if (window.__YH_DIM && window.__YH_DIM.set) {
      try { window.__YH_DIM.set(at, true); } catch (e) { /* noop */ }
    }
    try { if (window.YHCM && window.YHCM.paint) window.YHCM.paint(); } catch (e) { /* noop */ }
    cmTap();
    syncSheet();
  }

  function pickCmXmas() {
    if (window.YHXMAS && window.YHXMAS.toggle) { try { window.YHXMAS.toggle(); } catch (e) { /* noop */ } }
    try { if (window.YHCM && window.YHCM.paint) window.YHCM.paint(); } catch (e) { /* noop */ }
    cmTap();
    syncSheet();
  }

  function pickCmGrf() {
    var active = document.documentElement.getAttribute('data-grf') === '1';
    if (window.YH883 && window.YH883.graffiti) { try { window.YH883.graffiti(!active); } catch (e) { /* noop */ } }
    try { if (window.YHCM && window.YHCM.paint) window.YHCM.paint(); } catch (e) { /* noop */ }
    cmTap();
    syncSheet();
  }

  function buildSheet() {
    if (document.getElementById('yhSetBd')) return;
    var bd = document.createElement('div');
    bd.className = 'yh-set-bd';
    bd.id = 'yhSetBd';
    bd.hidden = true;
    bd.innerHTML =
      '<div class="yh-set" id="yhSet" role="dialog" aria-modal="true" aria-label="설정">' +
      '<div class="yh-set-grab" aria-hidden="true"></div>' +
      '<div class="yh-set-hd">' + ico('gear', 'd') +
      '<b>설정</b><span id="yhSetVer">v9.32</span>' +
      '<button class="yh-set-x" id="yhSetX" type="button" aria-label="설정 닫기">✕</button></div>' +

      '<div class="yh-set-sec yh-cm-sec">' +
      '<div class="yh-cm-hd"><h3>컬러 모드</h3><span class="yh-cm-now" id="yhCmNow"></span></div>' +
      '<div class="yh-set-box yh-cm-box"><div class="yh-cm-grid" id="yhCmGrid" role="group" aria-label="컬러 모드">' +
      cmBlocksHTML() +
      '</div>' +
      '<div class="yh-cm-texrow"><span class="yh-cm-texk">질감</span>' +
      '<span class="yh-seg yh-cm-texseg" id="yhCmTex" role="group" aria-label="질감 모드">' +
      '<button type="button" data-tex="none">현재</button>' +
      '<button type="button" data-tex="leather">가죽</button>' +
      '<button type="button" data-tex="paper">신문지</button>' +
      '</span></div>' +
      '</div></div>' +

      '<div class="yh-set-sec"><h3>소리</h3><div class="yh-set-box">' +
      rowSwitch('yhSwSfx', '버튼 효과음', '버튼을 누를 때 나는 소리', sfxOn()) +
      rowSwitch('yhSwLoop', '한 곡 반복', '곡이 끝나면 처음부터 다시', loopOn()) +
      rowSwitch('yhSwBgm', '내 곡 배경음', '작곡 체험에서 저장한 곡을 무대 배경음으로', bgmOn()) +
      '</div></div>' +

      '<div class="yh-set-sec"><h3>화면</h3><div class="yh-set-box">' +
      rowSwitch('yhSwDark', '다크 모드', '끄면 라이트(종이) 모드', darkOn()) +
      '<div class="yh-row"><span class="yh-row-k"><b>무대 시점</b><span>홈 무대를 어디서 볼지</span></span>' +
      '<span class="yh-seg" id="yhSegCam" role="group" aria-label="무대 시점">' +
      CAM.map(function (v) {
        return '<button type="button" data-cam="' + v[0] + '" class="' + (camNow() === v[0] ? 'on' : '') + '">' + v[1] + '</button>';
      }).join('') + '</span></div>' +
      '</div></div>' +

      '<div class="yh-set-sec"><h3>축하</h3><div class="yh-set-box">' +
      rowSwitch('yhSwCel', '고득점 축하', '80~85% 이상이면 폭죽·팡파레', celOn()) +
      '<div class="yh-row"><span class="yh-row-k"><b>축하 기준</b><span>이 점수부터 축하가 터져요</span></span>' +
      '<span class="yh-seg" id="yhSegCel" role="group" aria-label="축하 기준 점수">' +
      '<button type="button" data-min="80" class="' + (celMin() === 80 ? 'on' : '') + '">80%</button>' +
      '<button type="button" data-min="85" class="' + (celMin() === 85 ? 'on' : '') + '">85%</button>' +
      '</span></div></div></div>' +

      '<div class="yh-set-sec"><h3>앱 정보</h3><div class="yh-set-box">' +
      '<div class="yh-row"><span class="yh-row-k"><b>버전</b><span id="yhSetBuild">v9.32 · 2026-12-22</span></span>' +
      '<button class="yh-mini" id="yhCache" type="button">캐시 지우기</button></div>' +
      '<div class="yh-row"><span class="yh-row-k"><b>내 소리·음원</b><span>모두 이 기기 안에서만 처리되고 서버로 올라가지 않아요</span></span></div>' +
      '</div></div>' +

      '<p class="yh-set-foot">연호 스튜디오 v9.32 — 설정은 이 기기에 저장돼요.</p>' +
      '</div>';
    document.body.appendChild(bd);

    bd.addEventListener('click', function (e) { if (e.target === bd) closeSheet(); });
    $('#yhSetX').addEventListener('click', closeSheet);

    /* 컬러 모드 (v9.32 — 설정 시트 안) */
    $('#yhCmGrid').addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.yh-cm-blk') : null;
      if (!b) return;
      e.preventDefault();
      if (b.classList.contains('yh-cm-xmas')) { pickCmXmas(); return; }
      if (b.classList.contains('yh-cm-grf')) { pickCmGrf(); return; }
      pickCmColor(+b.getAttribute('data-at'));
    });
    $('#yhCmTex').addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button[data-tex]') : null;
      if (!b) return;
      e.preventDefault();
      var v = b.getAttribute('data-tex');
      if (window.YH854 && window.YH854.setTex) { try { window.YH854.setTex(v); } catch (err) { /* noop */ } }
      else { try { localStorage.setItem('yh-tex', v); } catch (err) { /* noop */ } }
      syncSheet();
    });

    /* 소리 */
    $('#yhSwSfx').addEventListener('click', function () {
      var b = $('#sfxBtn');
      if (b) b.click();
      this.setAttribute('aria-pressed', sfxOn() ? 'true' : 'false');
    });
    $('#yhSwLoop').addEventListener('click', function () {
      var b = $('#oneLoopBtn');
      if (b) b.click();
      this.setAttribute('aria-pressed', loopOn() ? 'true' : 'false');
    });
    $('#yhSwBgm').addEventListener('click', function () {
      var b = $('#v862BgmBtn');
      if (!b) { toast('무대 배경음은 홈에서 쓸 수 있어요'); return; }
      if (!bgmAvailable()) { toast('작곡 체험에서 완성곡을 먼저 저장해 주세요'); return; }
      b.click();
      var self = this;
      setTimeout(function () { self.setAttribute('aria-pressed', bgmOn() ? 'true' : 'false'); }, 260);
      this.setAttribute('aria-pressed', bgmOn() ? 'true' : 'false');
    });

    /* 화면 */
    $('#yhSwDark').addEventListener('click', function () {
      var set = window.__YH_THEME && window.__YH_THEME.set;
      if (set) set(darkOn() ? 'light' : 'vip');
      else document.documentElement.setAttribute('data-theme', darkOn() ? 'light' : 'vip');
      this.setAttribute('aria-pressed', darkOn() ? 'true' : 'false');
      syncColor();
    });
    $('#yhSegCam').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-cam]');
      if (!b) return;
      var v = b.getAttribute('data-cam');
      var tog = $('#hmCamTog');
      var btn = tog ? tog.querySelector('button[data-cam="' + v + '"]') : null;
      if (btn) btn.click();
      else {
        var st = $('#hmStage');
        if (st) st.setAttribute('data-cam', v);
      }
      $$('#yhSegCam button').forEach(function (x) { x.classList.toggle('on', x === b); });
    });

    /* 축하 */
    $('#yhSwCel').addEventListener('click', function () {
      put('yh882Cel', celOn() ? '0' : '1');
      this.setAttribute('aria-pressed', celOn() ? 'true' : 'false');
    });
    $('#yhSegCel').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-min]');
      if (!b) return;
      put('yh882CelMin', b.getAttribute('data-min'));
      $$('#yhSegCel button').forEach(function (x) { x.classList.toggle('on', x === b); });
    });

    /* 캐시 */
    $('#yhCache').addEventListener('click', function () {
      this.disabled = true;
      this.textContent = '지우는 중…';
      var done = function () { location.reload(); };
      var jobs = [];
      try {
        if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
          jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
            return Promise.all(rs.map(function (r) { return r.unregister(); }));
          }));
        }
      } catch (e) { /* noop */ }
      try {
        if (window.caches) {
          jobs.push(caches.keys().then(function (ks) {
            return Promise.all(ks.map(function (k) { return caches.delete(k); }));
          }));
        }
      } catch (e) { /* noop */ }
      Promise.all(jobs).then(done, done);
    });
  }

  function bgmAvailable() {
    try {
      var s = JSON.parse(localStorage.getItem('yhSong862') || 'null');
      return !!(s && s.song);
    } catch (e) { return false; }
  }

  function syncSheet() {
    if (!document.getElementById('yhSetBd')) return;
    var m = [['yhSwSfx', sfxOn()], ['yhSwLoop', loopOn()], ['yhSwBgm', bgmOn()],
      ['yhSwDark', darkOn()], ['yhSwCel', celOn()]];
    m.forEach(function (p) {
      var el = document.getElementById(p[0]);
      if (el) el.setAttribute('aria-pressed', p[1] ? 'true' : 'false');
    });
    var bg = document.getElementById('yhSwBgm');
    if (bg) bg.setAttribute('aria-disabled', bgmAvailable() ? 'false' : 'true');
    $$('#yhSegCam button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-cam') === camNow());
    });
    $$('#yhSegCel button').forEach(function (b) {
      b.classList.toggle('on', +b.getAttribute('data-min') === celMin());
    });
    var v = document.getElementById('yhSetVer');
    if (v) v.textContent = versionTag();
    /* v9.27 — 앱 정보 「버전」도 buildTag · meta[name=build] 와 같은 값으로 맞춘다 */
    var sb = document.getElementById('yhSetBuild');
    if (sb) {
      var mb = document.querySelector('meta[name="build"]');
      var mm = mb && /^(v[\d.]+)-(\d{4}-\d{2}-\d{2})/.exec(mb.content || '');
      sb.textContent = mm ? (mm[1] + ' · ' + mm[2]) : (versionTag() + ' · 2026-12-22');
    }
    syncColor();
  }

  function versionTag() {
    var tag = document.getElementById('buildTag');
    return (tag && tag.textContent) ? tag.textContent.trim() : 'v9.32';
  }

  function openSheet() {
    buildSheet();
    syncSheet();
    var bd = document.getElementById('yhSetBd');
    bd.hidden = false;
    var b = document.getElementById('yhSetBtn');
    if (b) b.classList.add('on');
  }
  function closeSheet() {
    var bd = document.getElementById('yhSetBd');
    if (!bd) return;
    bd.hidden = true;
    var b = document.getElementById('yhSetBtn');
    if (b) b.classList.remove('on');
  }

  function addSheetButtons() {
    /* 상단 바 — 톱니바퀴 하나 (글자 없이, 자리 차지 않게) */
    var ctl = $('.topctl');
    if (ctl && !document.getElementById('yhSetBtn')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'minitog yh-set-btn';
      b.id = 'yhSetBtn';
      b.title = '설정 · 옵션';
      b.setAttribute('aria-label', '설정 열기');
      b.innerHTML = ico('gear', 'd');
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openSheet(); });
      var tag = document.getElementById('buildTag');
      if (tag && tag.parentNode === ctl) ctl.insertBefore(b, tag);
      else ctl.appendChild(b);
    }
    /* 홈 화면 위쪽 왼쪽 — 글자 있는 「설정」 pill (오른쪽 컬러 모드와 짝) */
    var hm = $('.home .hm-in');
    if (hm && !document.getElementById('yhHomeSet')) {
      var hb = document.createElement('button');
      hb.type = 'button';
      hb.className = 'yh-homeset';
      hb.id = 'yhHomeSet';
      hb.title = '설정 · 옵션';
      hb.setAttribute('aria-label', '설정 열기');
      hb.innerHTML = ico('gear', 'd') + '<span>설정</span>';
      hb.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openSheet(); });
      hm.appendChild(hb);
    }
    /* 스튜디오 꾸미기(프로필) 상단에도 같은 톱니바퀴 */
    var profTop = $('.prof-top');
    if (profTop && !document.getElementById('yhProfSet')) {
      var p = document.createElement('button');
      p.type = 'button';
      p.className = 'rap-pill prof-set-btn';
      p.id = 'yhProfSet';
      p.title = '설정 · 옵션';
      p.setAttribute('aria-label', '설정 열기');
      p.innerHTML = ico('gear', 'd');
      p.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openSheet(); });
      var pl = document.getElementById('profPlayer');
      if (pl && pl.parentNode === profTop) profTop.insertBefore(p, pl);
      else profTop.appendChild(p);
    }
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSheet();
  });

  /* ======================================================================
     2. 고득점 축하 — 폭죽 + 팡파레
     ====================================================================== */
  var CEL = { host: null, t: 0, last: 0, lastKey: '' };

  function ensureCel() {
    if (CEL.host && document.body.contains(CEL.host)) return CEL.host;
    var h = document.createElement('div');
    h.className = 'yh882-cel';
    h.id = 'yh882Cel';
    h.hidden = true;
    h.setAttribute('aria-hidden', 'true');
    document.body.appendChild(h);
    CEL.host = h;
    return h;
  }

  function reduced() {
    try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function fanfare() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!fanfare.ctx) fanfare.ctx = new AC();
      var ctx = fanfare.ctx;
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* noop */ } }
      var t0 = ctx.currentTime + 0.02;

      function tone(f, at, dur, vol, type) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type || 'triangle';
        o.frequency.setValueAtTime(f, t0 + at);
        g.gain.setValueAtTime(0.0001, t0 + at);
        g.gain.exponentialRampToValueAtTime(vol, t0 + at + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(t0 + at); o.stop(t0 + at + dur + 0.03);
      }
      /* 도미넌트 → 토닉 상승 아르페지오 (G4 B4 D5) + 마지막 G5 화음 */
      var arp = [392.00, 493.88, 587.33];
      arp.forEach(function (f, i) {
        tone(f, i * 0.085, 0.42, 0.16, 'triangle');
        tone(f * 2, i * 0.085, 0.24, 0.05, 'sine');
      });
      var chord = [783.99, 987.77, 1174.66, 1567.98];
      chord.forEach(function (f, i) {
        tone(f, 0.27 + i * 0.012, 1.05, 0.115, i % 2 ? 'sine' : 'triangle');
        tone(f * 1.5, 0.27 + i * 0.012, 0.7, 0.03, 'sine');
      });
      /* 짧은 반짝임(노이즈) */
      try {
        var n = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
        var d = n.getChannelData(0);
        for (var i2 = 0; i2 < d.length; i2++) {
          var k = i2 / d.length;
          d[i2] = (Math.random() * 2 - 1) * Math.pow(1 - k, 3) * 0.35;
        }
        var src = ctx.createBufferSource(); src.buffer = n;
        var f2 = ctx.createBiquadFilter(); f2.type = 'highpass'; f2.frequency.value = 3600;
        var g2 = ctx.createGain(); g2.gain.value = 0.09;
        src.connect(f2); f2.connect(g2); g2.connect(ctx.destination);
        src.start(t0 + 0.26);
      } catch (e) { /* noop */ }
    } catch (e) { /* noop */ }
  }

  function paintFireworks(host) {
    var cols = ['#f4d68f', '#fbe9b8', '#c4a2ff', '#ff8ec4', '#5fe3a1', '#7fb2ff', '#fff3cf'];
    for (var b = 0; b < 3; b++) {
      var fw = document.createElement('div');
      fw.className = 'fw';
      fw.style.left = [16, 84, 50][b] + '%';
      fw.style.top = [30, 26, 17][b] + '%';
      var lag = b * 0.22;
      fw.style.animationDelay = lag + 's';
      var spark = '';
      var nr = 16;
      for (var i = 0; i < nr; i++) {
        var ang = (360 / nr) * i + Math.random() * 14;
        var r = 78 + Math.random() * 74;
        var c = cols[(i + b) % cols.length];
        spark += '<i style="--a:' + ang.toFixed(0) + 'deg;--r:' + r.toFixed(0) + 'px;--c:' + c +
          ';--w:' + (3 + Math.random() * 3).toFixed(1) + 'px;animation-delay:' + lag + 's"></i>';
      }
      fw.innerHTML = spark;
      host.appendChild(fw);
    }
  }

  function paintConfetti(host) {
    var cols = ['#f4d68f', '#fbe9b8', '#c4a2ff', '#ff8ec4', '#5fe3a1', '#7fb2ff', '#ffffff'];
    var html = '';
    var n = reduced() ? 0 : 52;
    for (var i = 0; i < n; i++) {
      var dur = 1.7 + Math.random() * 1.5;
      var delay = Math.random() * 0.7;
      html += '<i class="cf" style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cols[i % cols.length] +
        ';--dx:' + ((Math.random() * 120 - 60).toFixed(0)) + 'px;--rot:' + ((Math.random() * 720 + 240) | 0) +
        'deg;animation-delay:' + delay.toFixed(2) + 's;animation-duration:' + dur.toFixed(2) + 's;' +
        'width:' + (5 + Math.random() * 4).toFixed(1) + 'px;height:' + (9 + Math.random() * 6).toFixed(1) + 'px"></i>';
    }
    return html;
  }

  function rankOf(pct) {
    if (pct >= 96) return '완벽에 가까워요';
    if (pct >= 90) return '환상적이에요!';
    if (pct >= 85) return '아주 좋아요';
    return '좋아요, 이대로 가요';
  }

  function celebrate(opt) {
    opt = opt || {};
    var pct = Math.round(+opt.score || 0);
    if (!(pct > 0)) return false;
    var min = celMin();
    if (pct < min) return false;
    if (!celOn()) return false;

    var key = String(opt.key || opt.label || '') + ':' + pct;
    var now = Date.now();
    if (key === CEL.lastKey && now - CEL.last < 9000) return false;   /* 같은 결과 두 번 X */
    if (now - CEL.last < 4200) return false;                          /* 결과창 연달아 X */
    CEL.last = now; CEL.lastKey = key;

    var host = ensureCel();
    clearTimeout(CEL.t);
    host.innerHTML = paintConfetti(host) +
      '<div class="yh882-card" role="status">' +
      '<span class="rays" aria-hidden="true"></span>' +
      '<span class="k">' + ico('sparkle', 'e') + (opt.tag || '고득점') + '</span>' +
      '<b>' + pct + '<small>%</small></b>' +
      '<span class="n">' + (opt.label || '') + '</span>' +
      '<span class="s">' + (opt.sub || rankOf(pct)) + '</span>' +
      '</div>';
    paintFireworks(host);
    host.hidden = false;
    host.classList.remove('out');

    try { fanfare(); } catch (e) { /* noop */ }
    try { if (navigator.vibrate) navigator.vibrate([16, 34, 16, 34, 26]); } catch (e) { /* noop */ }

    CEL.t = setTimeout(function () {
      host.classList.add('out');
      CEL.t = setTimeout(function () {
        host.hidden = true;
        host.classList.remove('out');
        host.innerHTML = '';
      }, 520);
    }, 2700);
    return true;
  }

  /* ======================================================================
     3. 홈 — 「내 곡」 빈 상태 안내 · 「스튜디오 꾸미기」 이름·아이콘
     ====================================================================== */
  function closeEmpty() {
    var e = document.getElementById('yh882Empty');
    if (e) e.parentNode.removeChild(e);
  }

  function showEmptyGuide() {
    var stage = $('#hmStage');
    if (!stage) return;
    if (document.getElementById('yh882Empty')) { closeEmpty(); return; }
    var d = document.createElement('div');
    d.className = 'yh882-empty';
    d.id = 'yh882Empty';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', '내 곡 안내');
    d.innerHTML =
      '<b>' + ico('note', 'e') + '아직 저장한 곡이 없어요</b>' +
      '<p><em>자유 연습실 → 프로듀싱</em>에서 작곡 체험을 마치고 완성곡을 저장하면, 이 버튼으로 무대 배경음처럼 들을 수 있어요.</p>' +
      '<button class="go" type="button" id="yh882Go">' + ico('pencil', 'e') + '작곡 체험 열기</button>';
    stage.appendChild(d);

    $('#yh882Go').addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      closeEmpty();
      var btn = document.getElementById('modeProduce');
      if (btn) btn.click();
    });
    setTimeout(function () {
      document.addEventListener('pointerdown', function once(ev) {
        if (!d.contains(ev.target)) { closeEmpty(); document.removeEventListener('pointerdown', once, true); }
      }, true);
    }, 30);
  }

  function wireBgm() {
    var b = $('#v862BgmBtn');
    if (!b || b.__yh882) return;
    b.__yh882 = 1;
    b.addEventListener('click', function (e) {
      if (bgmAvailable()) return;
      e.preventDefault(); e.stopPropagation();
      showEmptyGuide();
    }, true);
  }

  function homeEmptyState() {
    wireBgm();
    var b = $('#v862BgmBtn');
    if (!b) return;
    var empty = !bgmAvailable();
    if (b.classList.contains('empty') !== empty) b.classList.toggle('empty', empty);
    if (empty) {
      b.removeAttribute('disabled');
      b.setAttribute('aria-disabled', 'false');
      b.title = '아직 저장한 곡이 없어요 — 누르면 안내를 볼 수 있어요';
    }
  }

  function renameStudio() {
    /* 홈 무대 오른쪽 아래 — 내 프로필 → 스튜디오 꾸미기 */
    var p = document.getElementById('hmProfBtn');
    if (p && p.getAttribute('data-yh882') !== '1') {
      p.setAttribute('data-yh882', '1');
      p.setAttribute('aria-label', '스튜디오 꾸미기 열기');
      p.title = '스튜디오 꾸미기 — 무대 · 캐릭터 · 테마';
      p.innerHTML = ico('palette', 'e') + '스튜디오 꾸미기';
    }
    /* 상단 바 */
    var t = document.getElementById('profBtn');
    if (t && t.getAttribute('data-yh882') !== '1') {
      t.setAttribute('data-yh882', '1');
      t.title = '스튜디오 꾸미기 · 레슨 기록판';
      t.setAttribute('aria-label', '스튜디오 꾸미기 열기');
      t.innerHTML = ico('palette', 'e') + '<b>꾸미기</b>';
    }
    /* 프로필 화면 제목 */
    var r = $('#profRoot .rap-ttl');
    if (r && r.getAttribute('data-yh882') !== '1') {
      r.setAttribute('data-yh882', '1');
      r.innerHTML = '<b>' + ico('palette', 'e') + '스튜디오 꾸미기</b><span>무대 · 캐릭터 · 테마 · 레슨 기록</span>';
    }
  }

  /* ======================================================================
     4. 문구 — 4동굴·수치 기준으로 (안전망: 동적으로 그려지는 글자까지)
     ====================================================================== */
  var TEXT_FIX = [
    [/발성\s*[·•\/]\s*호흡/g, '발성·공명'],
    [/발성\s+호흡/g, '발성 공명'],
    [/복식\s*호흡/g, '상악·비강 공명'],
    [/립\s*트릴/g, '상악동 ‘어’ 4초 × 4회'],
    [/배에\s*힘을\s*(?:주|줘|주고|주지|주면|준다|줍니다|주세요)/g, '비강 공명을 열고'],
    [/배로\s*숨/g, '상악동으로 숨'],
    [/숨을\s*참고\s*버틴다/g, '공명 위치를 유지한 채 일정한 기압으로 낸다'],
    [/숨을\s*아껴\s*일정한\s*압력으로\s*내보낸다/g, '성대 접촉을 가볍게 두고 dB를 일정하게 유지한다']
  ];

  function fixTextIn(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n, hits = [];
    while ((n = walker.nextNode())) {
      var v = n.nodeValue;
      if (!v || v.length > 600) continue;
      if (v.indexOf('호흡') < 0 && v.indexOf('트릴') < 0 && v.indexOf('배에') < 0 && v.indexOf('배로') < 0) continue;
      hits.push(n);
    }
    hits.forEach(function (node) {
      var v = node.nodeValue;
      for (var i = 0; i < TEXT_FIX.length; i++) v = v.replace(TEXT_FIX[i][0], TEXT_FIX[i][1]);
      if (v !== node.nodeValue) node.nodeValue = v;
    });
  }

  /* ======================================================================
     5. 이모지 → 음각·양각 아이콘 (버튼 · 메뉴 · 카드)
     ====================================================================== */
  var EM = {
    '🏠': 'home', '🎤': 'mic', '🎙': 'micstand', '🎵': 'note', '🎶': 'notes',
    '🎧': 'headphone', '🎼': 'score', '🎹': 'piano', '🎸': 'guitar', '🥁': 'drum',
    '🎬': 'clap', '🎛': 'sliders', '🎚': 'level', '🎯': 'target', '🔔': 'bell',
    '🔂': 'repeat1', '🔁': 'repeat', '⭐': 'star', '★': 'star', '☆': 'star',
    '👤': 'user', '👥': 'users', '📂': 'folder', '📄': 'file', '📋': 'clipboard',
    '📰': 'news', '📈': 'chart', '📓': 'notebook', '📖': 'book', '📚': 'books',
    '✏': 'pencil', '✍': 'pen', '💾': 'save', '🗑': 'trash', '🔍': 'search',
    '🔒': 'lock', '🔑': 'key', '🌍': 'globe', '🌙': 'moon', '☀': 'sun',
    '✨': 'sparkle', '🔥': 'flame', '💡': 'bulb', '📷': 'camera', '🎨': 'palette',
    '🎉': 'party', '🏆': 'trophy', '✅': 'check', '⏹': 'stop', '⏱': 'timer',
    '⏳': 'hourglass', '▼': 'chevD', '🔽': 'chevD', '🔼': 'chevU', '⌃': 'chevU',
    '👆': 'pointer', '👂': 'ear', '🔊': 'volume', '🔈': 'volLow', '🔇': 'mute',
    '📅': 'calendar', '🕘': 'clock', '📍': 'pin', '📌': 'pin', '⚡': 'bolt',
    '🌱': 'seed', '🛡': 'shield', '🧱': 'brick', '💬': 'chat', '📱': 'phone',
    '❤': 'heart', '🎁': 'gift', '🎮': 'game', '🕹': 'game',
    /* v8.82 — 화면 곳곳에 남아 있던 것들 */
    '⚙': 'gear', '👀': 'eye', '🌊': 'wave', '🤝': 'hands', '💃': 'dance', '🕺': 'dance',
    '🐢': 'turtle', '🥢': 'wind', '🪘': 'drum', '💫': 'sparkle', '🧽': 'eraser', '🧹': 'eraser',
    '🗺': 'map', '🕸': 'target', '🦶': 'foot', '🎷': 'note', '🎢': 'wave', '🎲': 'game',
    '⬆': 'chevU', '🫧': 'bubbles', '💙': 'heart', '⛪': 'note', '⚖': 'level',
    '✓': 'check2', '✔': 'check2', '✕': 'close', '✖': 'close', '🎓': 'cap', '🪙': 'dot',
    '🖼': 'image', '📥': 'download', '🛍': 'bag', '🛒': 'bag', '💎': 'gem', '💠': 'gem', '🎊': 'party', '🎈': 'party', '🥇': 'trophy', '🏅': 'trophy',
    '👑': 'crown', '🌟': 'sparkle', '🆕': 'sparkle', '🈳': 'sparkle', '🎖': 'trophy', '🎵': 'note', '🐣': 'bubbles',
    /* 드럼 패드 색 점 — 색은 그대로 두고 모양만 단색 점으로 */
    '🔴': { i: 'dot', c: '#ef4444' }, '🟡': { i: 'dot', c: '#eab308' }, '🟣': { i: 'dot', c: '#a855f7' },
    '🟢': { i: 'dot', c: '#22c55e' }, '🔵': { i: 'dot', c: '#3b82f6' }, '⚪': { i: 'dot', c: '#e5e7eb' },
    '⚫': { i: 'dot', c: '#1f2937' }
  };

  function emHtml(v) {
    if (v && typeof v === 'object') {
      return '<span class="yh-ico dot" style="color:' + v.c + '" aria-hidden="true">' +
        svgOf(v.i, { w: 1.4, fill: true }) + '</span>';
    }
    return ico(v, 'e');
  }

  var KEYS = Object.keys(EM);
  var RX = new RegExp('(' + KEYS.map(function (k) {
    return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }).join('|') + ')\\uFE0F?', 'g');

  var HOST_SEL = 'button, a, summary, .yh-toast, .hlt-em, .em, .tabbtn, .fv-tab, .minitog, .rt-pill, .hx-btn, .rap-btn, .fv-btn, .minitog b, .qd, .si, .lv, th, label, dt, .ico, .badge, .pf-cam-btn, .wp-tab, .hx-tab, .rt-tab, .stu-row, .hm-link';
  var SKIP_SEL = 'script, style, noscript, textarea, input, code, pre, .yh-ico, .yh882-cel, .yh-set, .th-p, .qz-q, .qfb p, .sum p, .bd-b, .rap-ln, .wp-list, .hm-foot, .foot, .vh-sign, .prof-deco, .a11y, [data-yh882-keep]';

  function emojiHost(node) {
    var el = node.parentElement;
    if (!el) return false;
    if (el.closest(SKIP_SEL)) return false;
    if (el.closest(HOST_SEL)) return true;
    /* 카드·배지·제목의 짧은 글자 — 긴 설명문(문장)은 건드리지 않는다 */
    var short = (el.textContent || '').trim();
    if (short.length <= 30) return true;
    return false;
  }

  function replaceInNode(node) {
    var v = node.nodeValue;
    if (!v || !RX.test(v)) { RX.lastIndex = 0; return false; }
    RX.lastIndex = 0;
    var out = '', last = 0, m;
    while ((m = RX.exec(v))) {
      out += v.slice(last, m.index);
      out += emHtml(EM[m[1]]);
      last = m.index + m[0].length;
    }
    out += v.slice(last);
    var span = document.createElement('span');
    span.className = 'yh-em';
    span.innerHTML = out;
    if (node.parentNode) node.parentNode.replaceChild(span, node);
    return true;
  }

  function sweepEmoji(root) {
    var host = root || document.body;
    if (!host) return 0;
    var walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT, null);
    var n, list = [];
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || n.nodeValue.length > 400) continue;
      if (!RX.test(n.nodeValue)) { RX.lastIndex = 0; continue; }
      RX.lastIndex = 0;
      if (emojiHost(n)) list.push(n);
    }
    var c = 0;
    list.forEach(function (node) { if (replaceInNode(node)) c++; });
    return c;
  }

  /* ======================================================================
     부팅
     ====================================================================== */
  var queue = null;
  function schedule() {
    if (queue) return;
    queue = setTimeout(function () {
      queue = null;
      try {
        addSheetButtons();
        homeEmptyState();
        renameStudio();
        wireBgm();
        sweepEmoji(document.body);
        fixTextIn(document.body);
      } catch (e) { /* noop */ }
    }, 160);
  }

  function boot() {
    addSheetButtons();
    homeEmptyState();
    renameStudio();
    wireBgm();
    sweepEmoji(document.body);
    fixTextIn(document.body);

    /* 새로 그려지는 화면(프로필·게시판·데일리·훈련소 …)도 같은 결로 */
    if (window.MutationObserver) {
      var mo = new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) {
          if (ms[i].addedNodes && ms[i].addedNodes.length) { schedule(); return; }
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
    /* 돌아오는 화면(홈·프로필)은 주기적으로 한 번 더 */
    setInterval(function () {
      homeEmptyState();
      renameStudio();
      addSheetButtons();
    }, 3000);
  }

  window.YH882 = {
    ico: ico,
    celebrate: celebrate,
    openSettings: openSheet,
    closeSettings: closeSheet,
    sweep: sweepEmoji,
    fixText: fixTextIn,
    threshold: celMin
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
