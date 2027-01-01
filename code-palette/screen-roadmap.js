/* CHORD PALETTE — screen-roadmap.js (v3)
 * 내 기록 — 연속 불꽃 · 6단계 '손그림 음악 여행 지도' 로드맵 · 날짜순 로그
 *  v3: 밋밋한 동그라미 선 → 아날로그 불렛저널 '여행 지도' (출발 나침반 · 구불구불 점선 길 · 수채화 스테이지 섬 ·
 *      빨간 펜 동그라미 도장 ✓ · 펄럭이는 미니 깃발 '지금 여기 · N일차' · 음표·별·나무·언덕·구름·도착 깃발)
 *  다크 골드 테마에서는 같은 지도가 '밤하늘 별자리 · 금박 항해 지도'로 바뀐다.
 */
(function () {
  'use strict';
  var CP = window.CP, UI = CP.UI, Th = CP.Theory, Store = CP.Store, Ls = CP.Lessons;
  var icon = UI.icon;

  /* 로드맵 6단계 위치 (%) — 구불구불한 여행 길 (라벨·배지 겹침 0px 자동 배치) */
  var POS = [
    { x: 13, y: 79 },
    { x: 40, y: 55 },
    { x: 21, y: 28 },
    { x: 48, y: 16 },
    { x: 70, y: 47 },
    { x: 86, y: 79 }
  ];
  var RM_W = 320, RM_H = 200;   /* viewBox */
  var STAGE_EMOJI = ['', '', '', '', '', ''];  /* 이모지 0 — 손그림 SVG로만 */

  var root = null;

  function pt(p) { return { x: p.x * (RM_W / 100), y: p.y * (RM_H / 100) }; }

  /* 구불구불한 여행 길 — 두 점 사이를 S자로 휘어지게 */
  function segPath(a, b, i) {
    a = pt(a); b = pt(b);
    var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    var dx = b.x - a.x, dy = b.y - a.y;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len;                /* 수직 방향 */
    var bend = (i % 2 === 0 ? 1 : -1) * Math.min(26, len * 0.28);
    var cx = mx + nx * bend, cy = my + ny * bend;
    return 'M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + ' Q ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1);
  }

  function starPath(cx, cy, r) {
    return 'M' + cx + ' ' + (cy - r) + ' L' + (cx + r * 0.3) + ' ' + (cy - r * 0.3) + ' L' + (cx + r) + ' ' + cy +
      ' L' + (cx + r * 0.3) + ' ' + (cy + r * 0.3) + ' L' + cx + ' ' + (cy + r) + ' L' + (cx - r * 0.3) + ' ' + (cy + r * 0.3) +
      ' L' + (cx - r) + ' ' + cy + ' L' + (cx - r * 0.3) + ' ' + (cy - r * 0.3) + ' Z';
  }
  function noteGlyph(x, y, s, cls) {
    return '<g class="' + (cls || 'rm-note') + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="0" rx="3.2" ry="2.4" transform="rotate(-18)"/><path d="M2.8 -0.4 L2.8 -9 L8 -10.2"/>' +
      '<ellipse cx="7.2" cy="-7.2" rx="2.4" ry="1.8" transform="rotate(-18 7.2 -7.2)"/></g>';
  }
  function treeGlyph(x, y, s) {
    return '<g class="rm-tree" transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M0 0 L0 -8"/><path d="M-6 -8 L0 -20 L6 -8 Z"/><path d="M-4.5 -14 L0 -24 L4.5 -14 Z"/></g>';
  }
  function cloudGlyph(x, y, s) {
    return '<g class="rm-cloud" transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M-12 4 Q-14 -3 -6 -3 Q-5 -10 3 -8 Q10 -11 12 -3 Q18 -2 14 4 Z"/></g>';
  }

  /* 손그림 장식 (음표·별·나무·언덕·구름·나침반·도착 깃발) — 길/노드 뒤에 깔린다 */
  function decoHTML() {
    var d = '<g class="rm-deco" aria-hidden="true">';
    /* 부드러운 등고선 (수채 지형) */
    d += '<path class="rm-contour" d="M6 150 Q 60 128 120 142 T 236 128 T 316 140"/>';
    d += '<path class="rm-contour" d="M2 170 Q 70 150 140 162 T 250 150 T 318 158"/>';
    d += '<path class="rm-contour" d="M140 82 Q 180 60 226 74 T 310 62"/>';
    /* 작은 언덕 (3 명곡의 언덕) */
    d += '<path class="rm-hill" d="M64 74 Q 84 44 106 62"/><path class="rm-hill" d="M98 78 Q 122 50 146 76"/>';
    /* 출발 나침반 (왼쪽 위) */
    d += '<g class="rm-compass" transform="translate(27 22)">' +
      '<circle r="11.5"/><circle r="8.6" class="thin"/>' +
      '<path class="needle" d="M0 -8 L2.6 1.2 L0 0 L-2.6 1.2 Z"/><path class="needle2" d="M0 8 L2 2.4 L0 3.4 L-2 2.4 Z"/>' +
      '<path class="nmark" d="M0 -14 L0 -12.4"/><text x="0" y="-15.2" text-anchor="middle" class="rm-n">N</text></g>';
    /* 도착 깃발 (맨 위 정상) */
    d += '<g class="rm-goal" transform="translate(284 24)"><path d="M0 22 L0 0"/><path class="flag" d="M0 0 L14 3.6 L0 8 Z"/></g>';
    /* 별 · 음표 · 나무 · 구름 */
    d += '<path class="rm-star" d="' + starPath(150, 24, 5) + '"/>';
    d += '<path class="rm-star" d="' + starPath(240, 36, 4) + '"/>';
    d += '<path class="rm-star" d="' + starPath(92, 30, 3.4) + '"/>';
    d += '<path class="rm-star" d="' + starPath(300, 108, 4) + '"/>';
    d += '<path class="rm-star" d="' + starPath(16, 118, 3.4) + '"/>';
    d += '<path class="rm-star" d="' + starPath(268, 86, 3.4) + '"/>';
    d += '<path class="rm-star" d="' + starPath(42, 92, 3) + '"/>';
    d += '<path class="rm-star" d="' + starPath(196, 152, 3.2) + '"/>';
    d += noteGlyph(152, 88, 1.05) + noteGlyph(242, 112, 0.95);
    d += treeGlyph(118, 112, 0.9) + treeGlyph(196, 122, 0.8) + treeGlyph(38, 132, 0.75);
    d += cloudGlyph(212, 22, 0.9) + cloudGlyph(114, 18, 0.7);
    d += '</g>';
    return d;
  }

  function redStampSVG() {
    return '<svg class="rm-stamp" viewBox="0 0 44 44" aria-hidden="true">' +
      '<path d="M22 4.2 C33 3.6 40.2 11 39.7 22 C39.2 33 31 40 21.6 39.6 C11 39.4 4.2 31.6 4.6 21.4 C5.2 10.8 12.2 4.6 23.6 4.4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M13.4 22.4 l5.6 5.8 L31 14.8" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function nowStage() {
    if (Store.completedCount() >= 30) return 6;
    return Ls.stageOf(Store.currentDay());
  }
  function stageDoneCount(n) {
    var c = 0;
    (Store.load().completedDays || []).forEach(function (d) { if (Math.ceil(d / 5) === n) c++; });
    return c;
  }

  function roadmapHTML() {
    var done = Store.completedCount();
    var curDay = Store.currentDay();
    var ns = nowStage();
    var svg = '<svg class="rm-svg" viewBox="0 0 ' + RM_W + ' ' + RM_H + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    /* 길 (지나온 길은 진하게 실선, 앞으로 갈 길은 점선) */
    for (var i = 0; i < POS.length - 1; i++) {
      var passed = (i + 1) < ns || done >= 30;
      var next = (i + 1) === ns - 1 || (i + 1) === ns;   /* 지금 걸어가는 길 */
      svg += '<path class="rm-path' + (passed ? ' passed' : (next ? ' walking' : '')) + '" d="' + segPath(POS[i], POS[i + 1], i) + '"/>';
    }
    svg += decoHTML();
    svg += '</svg>';

    var html = '<div class="card lattice rm-card">';
    html += '<div class="row rm-head"><span class="sec-title rm-title">' + icon('compass', 15) + '6단계 음악 여행 지도</span><span class="sub">' + done + '/30일 · ' + curDay + '일차</span></div>';
    html += '<div class="roadmap" id="roadmap">' + svg;
    for (var n = 0; n < 6; n++) {
      var stg = Ls.STAGES[n];
      var stDone = stageDoneCount(n + 1);
      var cls = 'rm-node st' + (n + 1) + (n + 1 < ns ? ' done' : (n + 1 === ns ? ' now' : ''));
      var content = (n + 1 < ns) ? '<span class="rm-num">' + (n + 1) + '</span>' + redStampSVG() : '<span class="rm-num">' + (n + 1) + '</span>';
      html += '<button type="button" class="' + cls + '" style="left:' + POS[n].x + '%;top:' + POS[n].y + '%" data-act="stage" data-n="' + (n + 1) + '" aria-label="' + (n + 1) + '단계 ' + UI.esc(stg.travel) + ' (' + stDone + '/5일 완료)">' + content + '</button>';
      if (n + 1 === ns) {
        html += '<div class="rm-here"><i class="rm-flag" aria-hidden="true"></i>' + (done >= 30 ? '완주! 내 곡의 정상' : '지금 여기 · ' + curDay + '일차') + '</div>';
      }
      html += '<div class="rm-label' + (n + 1 === ns ? ' now' : '') + (n + 1 < ns ? ' done' : '') + '" style="left:' + POS[n].x + '%;top:calc(' + POS[n].y + '% + 24px)" data-act="stage" data-n="' + (n + 1) + '"><span class="rm-lno">' + (n + 1) + '</span>' + UI.esc(stg.travel) + '</div>';
    }
    html += '</div>';
    html += '<div class="rm-foot"><span class="rm-prog">' + STAGE_EMOJI.join('') +
      Ls.STAGES.map(function (s, k) { return '<i class="' + (k + 1 < ns ? 'done' : (k + 1 === ns ? 'now' : '')) + '"></i>'; }).join('') +
      '</span><span class="sub">지도를 눌러 스테이지별 레슨을 펼쳐 보세요</span></div>';
    html += '</div>';
    return html;
  }

  /* "지금 여기" 미니 깃발 — 현재 노드 주변의 빈 자리를 골라 0px 겹침으로 배치
   * 후보 순서: 위 → 아래 → 오른쪽 → 왼쪽 → 예비(최소 겹침) */
  function placeBadge() {
    if (!root) return;
    var rm = root.querySelector('.roadmap');
    var badge = rm && rm.querySelector('.rm-here');
    var cur = rm && rm.querySelector('.rm-node.now');
    if (!rm || !badge || !cur) return;
    var W = rm.clientWidth, H = rm.clientHeight;
    var bw = badge.offsetWidth, bh = badge.offsetHeight;
    if (!W || !bw) return;
    var rr = rm.getBoundingClientRect(), cr = cur.getBoundingClientRect();
    var cx = cr.left + cr.width / 2 - rr.left;
    var cy = cr.top + cr.height / 2 - rr.top;
    var PAD = 5;
    var obs = [];
    [].forEach.call(rm.querySelectorAll('.rm-node, .rm-label'), function (el) {
      var b = el.getBoundingClientRect();
      obs.push({ l: b.left - rr.left - PAD, t: b.top - rr.top - PAD, r: b.right - rr.left + PAD, b: b.bottom - rr.top + PAD });
    });
    function hits(x, y) {
      for (var i = 0; i < obs.length; i++) {
        var o = obs[i];
        if (x < o.r && x + bw > o.l && y < o.b && y + bh > o.t) return true;
      }
      return false;
    }
    function valid(x, y) {
      return x >= 0 && x + bw <= W && y >= 1 && y + bh <= H + 12;
    }
    var best = null, k, s, bx, by;
    var rNode = cur.offsetWidth / 2;
    var lanes = [['above', cy - rNode - bh - 5], ['below', cy + rNode + 5]];
    for (k = 0; k < lanes.length && !best; k++) {
      for (s = 0; s <= 90 && !best; s += 2) {
        for (var dir = 0; dir < (s === 0 ? 1 : 2) && !best; dir++) {
          bx = cx - bw / 2 + (dir === 0 ? s : -s);
          by = lanes[k][1];
          if (valid(bx, by) && !hits(bx, by)) best = { x: bx, y: by };
        }
      }
    }
    var dys = [0, 3, -3, 6, -6, 9, -9, 12, -12, 15, -15, 18, -18, 21, -21, 24, -24, 30, -30, 36, -36, 44, -44, 52, -52];
    for (k = 0; k < dys.length && !best; k++) {
      for (var side = 0; side < 2 && !best; side++) {
        bx = side === 0 ? cx + rNode + 5 : cx - rNode - 5 - bw;
        by = cy - bh / 2 + dys[k];
        if (valid(bx, by) && !hits(bx, by)) best = { x: bx, y: by };
      }
    }
    if (!best) {
      var bestScore = 1e9, b2 = null;
      for (by = 0; by + bh <= H + 12; by += 4) {
        for (bx = 0; bx + bw <= W; bx += 4) {
          var sc = 0;
          for (var oi = 0; oi < obs.length; oi++) {
            var o2 = obs[oi];
            var ox = Math.min(bx + bw, o2.r) - Math.max(bx, o2.l);
            var oy = Math.min(by + bh, o2.b) - Math.max(by, o2.t);
            if (ox > 0 && oy > 0) sc += ox * oy;
          }
          if (sc < bestScore) { bestScore = sc; b2 = { x: bx, y: by }; }
        }
      }
      best = b2;
    }
    if (!best) return;
    badge.style.left = Math.round(best.x) + 'px';
    badge.style.top = Math.round(best.y) + 'px';
  }
  function onResize() { placeBadge(); }

  function logHTML() {
    var log = Store.load().log.slice().reverse();
    var html = '<div class="row" style="justify-content:space-between;margin:4px 0 8px"><span class="sec-title" style="margin:0">' + icon('list', 15) + '날짜순 기록</span><span class="sub">' + log.length + '개</span></div>';
    if (!log.length) return html + '<div class="empty-box">아직 기록이 없어요.<br>오늘 레슨을 시작해 보세요.</div>';
    var ic = { lesson: 'checkCircle', pattern: 'note', rhythm: 'bars', sketch: 'layers', mission: 'spark' };
    html += '<div class="log-list">';
    log.forEach(function (e) {
      html += '<div class="log-row"><span class="log-date">' + UI.dateLabel(e.ts) + '</span><span class="log-ic">' + icon(ic[e.type] || 'info', 15) + '</span>' +
        '<span class="log-body"><span class="log-title" style="display:block">' + UI.esc(e.title) + '</span>' + (e.sub ? '<span class="log-sub" style="display:block">' + UI.esc(e.sub) + '</span>' : '') + '</span></div>';
    });
    html += '</div>';
    return html;
  }

  function stageModal(n) {
    var stg = Ls.STAGES[n - 1];
    var stDone = stageDoneCount(n);
    var html = '<div class="card-tag" style="margin-bottom:8px">' + n + '단계 · ' + stDone + '/5일</div>' +
      '<div class="rm-modal-name">' + UI.esc(stg.travel) + '</div>' +
      '<div class="sub" style="margin:2px 0 8px">교과 · ' + UI.esc(stg.name) + '</div>' +
      '<p>' + UI.esc(stg.desc) + '</p><div class="list" style="margin-top:10px">';
    Ls.lessonsOfStage(n).forEach(function (l) {
      var isDone = Store.isCompleted(l.day);
      var cur = Store.currentDay();
      var locked = !isDone && l.day > cur;
      var ic = isDone ? icon('check', 13) : (locked ? icon('lock', 12) : icon('play', 12));
      html += '<div class="list-row" style="padding:8px 10px"><span class="st" style="width:22px;height:22px;border-radius:50%;border:1px solid var(--line-soft);display:grid;place-items:center;color:' + (isDone ? '#8fd0a9' : (locked ? 'var(--dim)' : 'var(--gold-hi)')) + '">' + ic + '</span>' +
        '<span class="grow"><span class="list-title" style="font-size:12.5px">' + l.day + '일차 · ' + UI.esc(l.title) + '</span><span class="list-sub">' + (isDone ? '완료' : (locked ? '잠김' : '오늘 할 레슨')) + '</span></span></div>';
    });
    html += '</div>';
    UI.modal({ title: n + '단계 · ' + stg.travel, html: html, actions: [{ label: '닫기', cls: 'btn-ghost' }] });
  }

  function bodyHTML() {
    var st = Store.load();
    var alive = Store.streakAlive();
    var streak = Store.streakShown();
    var done = Store.completedCount();
    var saved = st.patterns.length + st.rhythmPatterns.length + st.sketches.length;
    var html = CP.App.header({ title: '내 기록', sub: '연속 불꽃 · 6단계 음악 여행 지도 · 날짜순 기록' });

    html += '<div class="card lattice streak-card" style="margin-bottom:10px">';
    html += '<div class="streak-big' + (alive && streak > 0 ? '' : ' off') + '">' + icon('flame', 34) + '</div>';
    html += '<div style="flex:1;min-width:0"><div class="record-top"><span class="record-count">' + streak + '<small>일 연속</small></span><span class="sub">' + (alive && streak > 0 ? '불꽃이 살아 있어요' : (st.streak.totalDays > 0 ? '하루 쉬어서 불꽃이 꺼졌어요' : '아직 불꽃이 없어요')) + '</span></div>' +
      '<div class="record-sub" style="margin-top:4px">최고 ' + (st.streak.best || 0) + '일 · 함께한 날 ' + (st.streak.totalDays || 0) + '일 · 저장 ' + saved + '개</div>' +
      '<div class="mini-bar" style="margin-top:7px"><i style="width:' + Math.round(done / 30 * 100) + '%"></i></div></div></div>';

    html += roadmapHTML();
    html += '<div class="card" style="padding:13px;margin-bottom:10px"><div class="end-stats" style="margin:0">' +
      '<div class="stat"><b>' + done + '/30</b><span>완료 레슨</span></div>' +
      '<div class="stat"><b>' + st.patterns.length + '</b><span>화음 패턴</span></div>' +
      '<div class="stat"><b>' + st.rhythmPatterns.length + '</b><span>리듬 패턴</span></div></div>' +
      '<div class="end-stats" style="margin:8px 0 0">' +
      '<div class="stat"><b>' + st.sketches.length + '</b><span>습작</span></div>' +
      '<div class="stat"><b>' + (st.sketches.filter(function (s) { return s.hasAudio; }).length) + '</b><span>목소리 녹음</span></div>' +
      '<div class="stat"><b>' + Store.dueReview().length + '</b><span>오늘 복습</span></div></div></div>';

    html += logHTML();
    html += CP.App.footer();
    return html;
  }

  function render() {
    if (!root) return;
    root.innerHTML = '<div id="rm-root">' + bodyHTML() + '</div>';
    placeBadge();
  }

  function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t || !root.contains(t)) return;
    if (t.getAttribute('data-act') === 'stage') stageModal(Number(t.getAttribute('data-n')));
  }

  CP.Screens.record = function (rootEl) {
    root = rootEl;
    root.addEventListener('click', onClick);
    window.addEventListener('resize', onResize);
    render();
    /* 폰트 로드 후 배치 보정 */
    setTimeout(function () { if (root === rootEl) placeBadge(); }, 120);
    return function () {
      root.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
    };
  };
})();
