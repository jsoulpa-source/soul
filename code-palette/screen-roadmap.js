/* CODE PALETTE — screen-roadmap.js : 내 기록 (연속 불꽃 · 6단계 로드맵 · 날짜순 로그) */
(function () {
  'use strict';
  var CP = window.CP, UI = CP.UI, Th = CP.Theory, Store = CP.Store, Ls = CP.Lessons;
  var icon = UI.icon;

  /* 로드맵 6단계 위치 (%) — 곡선 길 */
  var POS = [
    { x: 13, y: 80 },
    { x: 30, y: 56 },
    { x: 21, y: 24 },
    { x: 50, y: 16 },
    { x: 69, y: 44 },
    { x: 86, y: 76 }
  ];

  var root = null;

  function pt(p) { return { x: p.x * 3.2, y: p.y * 1.6 }; }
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
    var svg = '<svg viewBox="0 0 320 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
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
        html += '<div class="rm-here" style="left:' + POS[n].x + '%;top:calc(' + POS[n].y + '% - 36px)">' + (done >= 30 ? '완주 · 30일차' : '지금 여기 · ' + curDay + '일차') + '</div>';
      }
      html += '<div class="rm-label' + (n + 1 === ns ? ' now' : '') + '" style="left:' + POS[n].x + '%;top:calc(' + POS[n].y + '% + 20px)">' + (n + 1) + '. ' + UI.esc(shortName(stg.name)) + '</div>';
    }
    html += '</div></div>';
    return html;
  }
  function shortName(name) {
    return name.replace('토닉·서브도미넌트·도미넌트 역할', '토닉·서브·도미넌트').replace('코드 이름과 구성음', '코드 이름·구성음').replace('전조와 자기 패턴 만들기', '전조·내 패턴');
  }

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
  }

  function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t || !root.contains(t)) return;
    if (t.getAttribute('data-act') === 'stage') stageModal(Number(t.getAttribute('data-n')));
  }

  CP.Screens.record = function (rootEl) {
    root = rootEl;
    root.addEventListener('click', onClick);
    render();
    return function () { root.removeEventListener('click', onClick); };
  };
})();
