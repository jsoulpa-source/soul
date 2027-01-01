/* CHORD PALETTE — screen-roadmap.js : 내 기록 (연속 불꽃 · 6단계 로드맵 · 날짜순 로그) */
(function () {
  'use strict';
  var CP = window.CP, UI = CP.UI, Th = CP.Theory, Store = CP.Store, Ls = CP.Lessons;
  var icon = UI.icon;

  /* 로드맵 6단계 위치 (%) — 곡선 길 (라벨·배지가 서로 겹치지 않도록 간격 조정) */
  var POS = [
    { x: 13, y: 80 },
    { x: 40, y: 56 },
    { x: 21, y: 29 },
    { x: 47, y: 16 },
    { x: 69, y: 48 },
    { x: 86, y: 80 }
  ];
  var RM_W = 320, RM_H = 200;   /* viewBox — 세로를 넓혀(비율 0.625) 라벨·배지 여백 확보 */

  var root = null;

  function pt(p) { return { x: p.x * (RM_W / 100), y: p.y * (RM_H / 100) }; }
  function segPath(a, b) {
    a = pt(a); b = pt(b);
    if (Math.abs(a.x - b.x) < 24) {
      var dy = (b.y - a.y) * 0.55;
      return 'M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + ' C ' + a.x.toFixed(1) + ' ' + (a.y + dy).toFixed(1) + ', ' + b.x.toFixed(1) + ' ' + (b.y - dy).toFixed(1) + ', ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1);
    }
    var dx = (b.x - a.x) * 0.55;
    return 'M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + ' C ' + (a.x + dx).toFixed(1) + ' ' + a.y.toFixed(1) + ', ' + (b.x - dx).toFixed(1) + ' ' + b.y.toFixed(1) + ', ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1);
  }

  function nowStage() {
    if (Store.completedCount() >= 30) return 6;
    return Ls.stageOf(Store.currentDay());
  }

  function roadmapHTML() {
    var done = Store.completedCount();
    var curDay = Store.currentDay();
    var ns = nowStage();
    var svg = '<svg viewBox="0 0 ' + RM_W + ' ' + RM_H + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    for (var i = 0; i < POS.length - 1; i++) {
      var passed = (i + 1) < ns || (done >= 30);
      var active = (i + 1) === ns - 1 + 1 && !passed;
      svg += '<path d="' + segPath(POS[i], POS[i + 1]) + '" fill="none" stroke="' + (passed ? 'rgba(212,176,106,0.9)' : (i === ns - 1 ? 'rgba(212,176,106,0.5)' : 'rgba(155,166,184,0.25)')) + '" stroke-width="' + (passed ? 2.6 : 1.8) + '" stroke-linecap="round"' + (passed ? '' : ' stroke-dasharray="4 6"') + '/>';
    }
    svg += '</svg>';

    var html = '<div class="card lattice" style="padding:14px 12px 18px;margin-bottom:10px;overflow:visible">';
    html += '<div class="row" style="justify-content:space-between;margin-bottom:4px"><span class="sec-title" style="margin:0">' + icon('chart', 15) + '6단계 로드맵</span><span class="sub">' + done + '/30일 · ' + curDay + '일차</span></div>';
    html += '<div class="roadmap" style="margin-bottom:30px">' + svg;
    for (var n = 0; n < 6; n++) {
      var stg = Ls.STAGES[n];
      var cls = 'rm-node' + (n + 1 < ns ? ' done' : (n + 1 === ns ? ' now' : ''));
      var content = (n + 1 < ns) ? icon('check', 16) : String(n + 1);
      html += '<button type="button" class="' + cls + '" style="left:' + POS[n].x + '%;top:' + POS[n].y + '%" data-act="stage" data-n="' + (n + 1) + '" aria-label="' + (n + 1) + '단계 ' + UI.esc(stg.name) + '">' + content + '</button>';
      if (n + 1 === ns) {
        html += '<div class="rm-here">' + (done >= 30 ? '완주 · 30일차' : '지금 여기 · ' + curDay + '일차') + '</div>';
      }
      html += '<div class="rm-label' + (n + 1 === ns ? ' now' : '') + '" style="left:' + POS[n].x + '%;top:calc(' + POS[n].y + '% + 20px)">' + (n + 1) + '. ' + UI.esc(shortName(stg.name)) + '</div>';
    }
    html += '</div></div>';
    return html;
  }
  function shortName(name) {
    return name.replace('토닉·서브도미넌트·도미넌트 역할', '토닉·서브·도미넌트').replace('코드 이름과 구성음', '코드 이름·구성음').replace('전조와 자기 패턴 만들기', '전조·내 패턴');
  }

  /* "지금 여기" 배지 — 현재 노드 주변의 빈 자리를 골라 0px 겹침으로 배치
   * 후보 순서: 위 → 아래 → 오른쪽 → 왼쪽 (가운데에서 바깥으로 2px씩 밀어 보며)
   * 노드·라벨 상자에 3px 여유를 두고 겹치는지 검사한다. */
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
    var PAD = 3;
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
      return x >= 0 && x + bw <= W && y >= 1 && y + bh <= H + 40;   /* 아래쪽은 카드 여백(margin 30px) 안까지 허용 */
    }
    var best = null, k, s, bx, by;
    /* 1) 노드 위 / 라벨 아래 */
    var lanes = [['above', cy - 47], ['below', cy + 36]];
    for (k = 0; k < lanes.length && !best; k++) {
      for (s = 0; s <= 80 && !best; s += 2) {
        for (var dir = 0; dir < (s === 0 ? 1 : 2) && !best; dir++) {
          bx = cx - bw / 2 + (dir === 0 ? s : -s);
          by = lanes[k][1];
          if (valid(bx, by) && !hits(bx, by)) best = { x: bx, y: by };
        }
      }
    }
    /* 2) 노드 오른쪽 / 왼쪽 (높이를 조금씩 옮겨 가며) */
    var dys = [0, 3, -3, 6, -6, 9, -9, 12, -12, 15, -15, 18, -18, 21, -21, 24, -24, 30, -30];
    for (k = 0; k < dys.length && !best; k++) {
      for (var side = 0; side < 2 && !best; side++) {
        bx = side === 0 ? cx + 25 : cx - 25 - bw;
        by = cy - bh / 2 + dys[k];
        if (valid(bx, by) && !hits(bx, by)) best = { x: bx, y: by };
      }
    }
    /* 3) 예비: 겹침이 가장 적은 자리 (어떤 화면 크기에서도 겹침 0이 우선) */
    if (!best) {
      var bestScore = 1e9, b2 = null;
      for (by = 0; by + bh <= H + 40; by += 4) {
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
    var html = '<div class="card-tag" style="margin-bottom:8px">' + n + '단계</div><p>' + UI.esc(stg.desc) + '</p><div class="list" style="margin-top:10px">';
    Ls.lessonsOfStage(n).forEach(function (l) {
      var isDone = Store.isCompleted(l.day);
      var cur = Store.currentDay();
      var locked = !isDone && l.day > cur;
      var ic = isDone ? icon('check', 13) : (locked ? icon('lock', 12) : icon('play', 12));
      html += '<div class="list-row" style="padding:8px 10px"><span class="st" style="width:22px;height:22px;border-radius:50%;border:1px solid var(--line-soft);display:grid;place-items:center;color:' + (isDone ? '#8fd0a9' : (locked ? 'var(--dim)' : 'var(--gold-hi)')) + '">' + ic + '</span>' +
        '<span class="grow"><span class="list-title" style="font-size:12.5px">' + l.day + '일차 · ' + UI.esc(l.title) + '</span><span class="list-sub">' + (isDone ? '완료' : (locked ? '잠김' : '오늘 할 레슨')) + '</span></span></div>';
    });
    html += '</div>';
    UI.modal({ title: n + '단계 · ' + stg.name, html: html, actions: [{ label: '닫기', cls: 'btn-ghost' }] });
  }

  function bodyHTML() {
    var st = Store.load();
    var alive = Store.streakAlive();
    var streak = Store.streakShown();
    var done = Store.completedCount();
    var saved = st.patterns.length + st.rhythmPatterns.length + st.sketches.length;
    var html = CP.App.header({ title: '내 기록', sub: '연속 불꽃 · 6단계 로드맵 · 날짜순 기록' });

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
    return function () {
      root.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
    };
  };
})();
