/* CHORD PALETTE — screen-daily.js : 데일리 레슨 (30일 커리큘럼 · 복습 → 설명 → 듣기 → 문제 10 → 단계별 미션 → 완료) */
(function () {
  'use strict';
  var CP = window.CP, UI = CP.UI, Th = CP.Theory, Store = CP.Store, Ls = CP.Lessons;
  var icon = UI.icon;

  var STEP_LABEL = { review: '복습', explain: '설명', song: '명곡', listen: '듣기', quiz: '문제', mission: '미션', done: '완료' };
  var CK = { root: 0, mode: 'major' };   /* C키 변환 기준 */
  function songOf() { return (CP.Songs && CP.Songs.byDay(D.day)) || null; }

  var D = {
    mode: 'overview',
    day: 1, redoing: false,
    drawer: false,
    steps: [], step: 'explain',
    reviewItems: [], reviewIdx: 0, reviewPicked: -1, reviewAnswered: false,
    quizList: [], quizIdx: 0, correct: 0, wrong: [],
    m: null,
    sketch: null
  };
  var root = null;

  function st() { return Store.load().settings; }
  function lesson() { return Ls.byDay(D.day); }
  function keyOf() { return lesson().key; }
  function seqStyle() { return st().style || 'block'; }

  /* ---------- 오디오 ---------- */
  function playEarNow(ear) {
    if (!ear) return;
    CP.Audio.ensure();
    var seq;
    if (ear.prog) seq = CP.App.buildChordSeq(Th.parseProg(ear.prog), { bpm: 80, style: 'block', loop: false });
    else {
      var c = Th.parseChord(ear.chord);
      if (ear.inv) c.inv = ear.inv;
      seq = CP.App.buildChordSeq([c], { bpm: 72, style: 'block', loop: false });
    }
    seq.onStop = function () { CP.App.refreshBar(); };
    CP.Audio.Transport.play(seq);
    CP.App.refreshBar();
  }

  function setLessonPlayer(chords, label, loop) {
    var key = keyOf();
    CP.App.setPlayer({
      label: label,
      chips: chords.map(function (c) { var a = Th.analyze(c, key); return { text: Th.chordName(c, key), fn: a.fn }; }),
      buildSeq: function () {
        return CP.App.buildChordSeq(chords, { bpm: 84, style: seqStyle(), bass: true, loop: loop !== false });
      }
    });
  }

  /* ---------- 개요 ---------- */
  function overviewHTML() {
    var done = Store.completedCount();
    var cur = Store.currentDay();
    var ls = Ls.byDay(cur);
    var stage = Ls.stageInfo(Ls.stageOf(cur));
    var allDone = done >= 30;
    var html = CP.App.header({ title: '데일리 레슨', sub: done + '/30일 완료 · ' + (allDone ? '30일 완주' : '다음은 ' + cur + '일차') });
    html += '<div class="mini-bar" style="margin-bottom:12px"><i style="width:' + Math.round(done / 30 * 100) + '%"></i></div>';

    html += '<div class="card lattice today-card">';
    if (allDone) {
      html += '<div class="today-tag">' + icon('checkCircle', 15) + '30일 커리큘럼 완주</div>';
      html += '<div class="today-title">모든 레슨을 끝냈어요</div>';
      html += '<div class="today-desc">목차에서 아무 레슨이나 다시 골라 복습하거나, 내 기록에서 로드맵을 확인해 보세요.</div>';
      html += '<button type="button" class="btn btn-gold btn-big" data-act="goto-record">' + icon('chart', 16) + '내 기록 · 로드맵 보기</button>';
    } else {
      html += '<div class="today-tag">' + icon('spark', 15) + '오늘 레슨 · ' + ls.stage + '단계 ' + UI.esc(stage.name) + '</div>';
      html += '<div class="today-title">' + cur + '일차 · ' + UI.esc(ls.title) + '</div>';
      html += '<div class="today-desc">' + UI.esc(ls.explain[0]) + '</div>';
      html += '<button type="button" class="btn btn-gold btn-big" data-act="start" data-day="' + cur + '">' + icon('play', 16) + '오늘 레슨 시작</button>';
    }
    html += '</div>';

    /* 접어 둔 목차 1–30 */
    html += '<button type="button" class="drawer-head" style="margin-top:12px" data-act="drawer"><span class="row" style="gap:6px">' + icon('list', 16) + '목차 1–30</span>' +
      '<span class="row" style="gap:4px;color:var(--gold-hi);font-size:12px">' + (D.drawer ? '접기' : '펼치기') + icon(D.drawer ? 'chevronUp' : 'chevronDown', 15) + '</span></button>';
    if (D.drawer) {
      html += '<div class="drawer-body" id="dl-drawer">';
      Ls.STAGES.forEach(function (stg) {
        html += '<div class="stage-head"><b>0' + stg.n + '</b>' + UI.esc(stg.name) + '</div>';
        Ls.lessonsOfStage(stg.n).forEach(function (l) {
          var isDone = Store.isCompleted(l.day);
          var isToday = !allDone && l.day === cur;
          var locked = !isDone && !isToday;
          var cls = 'lrow' + (isDone ? ' done' : '') + (isToday ? ' today' : '') + (locked ? ' locked' : '');
          var ic = isDone ? icon('check', 15) : (isToday ? icon('play', 14) : icon('lock', 13));
          html += '<button type="button" class="' + cls + '" data-act="lesson" data-day="' + l.day + '"><span class="st">' + ic + '</span>' +
            '<span class="grow" style="flex:1;min-width:0"><span class="lt" style="display:block">' + l.day + '일차 · ' + UI.esc(l.title) + '</span>' +
            '<span class="ls">' + (isDone ? '완료' : (isToday ? '오늘 할 레슨' : '잠김 · 미리보기')) + '</span></span></button>';
        });
      });
      html += '</div>';
    }
    html += CP.App.footer();
    return html;
  }

  /* ---------- 플로우 공통 ---------- */
  function flowHeader() {
    var ls = lesson();
    var steps = D.steps;
    var si = steps.indexOf(D.step);
    var html = '<div class="hdr"><button type="button" class="icon-btn" data-act="exit" aria-label="나가기">' + icon('close', 18) + '</button>' +
      '<div class="grow"><h1 class="screen-title" style="font-size:18px">' + D.day + '일차 · ' + UI.esc(ls.title) + '</h1>' +
      '<div class="hdr-sub">' + (D.redoing ? '다시 보기' : '오늘 레슨') + ' · ' + (si + 1) + '/' + steps.length + ' ' + STEP_LABEL[D.step] + '</div></div>' + CP.App.themeToggleHTML() + '</div>';
    html += '<div class="flow-steps">';
    steps.forEach(function (s, i) {
      html += '<i class="' + (i < si ? 'done' : (i === si ? 'on' : '')) + '"></i>';
    });
    html += '</div>';
    return html;
  }

  function chipsHTML(chords, key, opts) {
    var html = '';
    chords.forEach(function (c) {
      var a = Th.analyze(c, key);
      var cls = 'chip ' + a.fn + (a.tone ? ' tone-' + a.tone : '') + (opts && opts.sm ? ' sm' : '');
      var lbl = UI.esc(Th.chordLabel(c, key));
      if (opts && opts.tap) html += '<button type="button" class="' + cls + '" data-act="tap-chord" data-r="' + c.r + '" data-q="' + c.q + '">' + lbl + '</button>';
      else html += '<span class="' + cls + '">' + lbl + '</span>';
    });
    return html;
  }

  /* ---------- 복습 ---------- */
  function reviewHTML() {
    var item = D.reviewItems[D.reviewIdx];
    if (!item) return '';
    var q = Ls.byDay(item.day).quiz[item.qi];
    var sh = UI.shuffled(q, 'rev' + item.day + '-' + item.qi);
    var html = '<div class="card">';
    html += '<div class="quiz-progress"><span>복습 · 다시 만난 문제</span><span>' + (D.reviewIdx + 1) + ' / ' + D.reviewItems.length + '</span></div>';
    html += '<div class="sub" style="margin-bottom:4px">' + item.day + '일차에서 틀린 문제예요</div>';
    html += '<div class="quiz-q">' + UI.esc(q.q) + '</div>';
    if (q.ear) html += '<div class="ear-row"><button type="button" class="btn btn-gold ear-btn" data-act="ear" data-day="' + item.day + '" data-qi="' + item.qi + '">' + icon('play', 16) + '다시 듣기</button><span class="sub">소리를 먼저 듣고 답해 보세요</span></div>';
    html += '<div class="opts">';
    sh.options.forEach(function (o, i) {
      var cls = 'opt';
      if (D.reviewAnswered) { if (i === sh.answer) cls += ' ok'; else if (i === D.reviewPicked) cls += ' no'; }
      html += '<button type="button" class="' + cls + '" data-act="rev-opt" data-i="' + i + '"' + (D.reviewAnswered ? ' disabled' : '') + '><span class="k">' + 'ABCD'.charAt(i) + '</span><span>' + UI.esc(o) + '</span></button>';
    });
    html += '</div>';
    if (D.reviewAnswered) {
      var ok = D.reviewPicked === sh.answer;
      html += '<div class="feedback ' + (ok ? 'ok' : 'no') + '">' + icon(ok ? 'checkCircle' : 'info', 16) + '<div>' + (ok ? '<b>맞았어요!</b> ' : '<b>아쉬워요.</b> ') + UI.esc(q.why) + '</div></div>';
      html += '<button type="button" class="btn btn-gold btn-block" style="margin-top:10px" data-act="rev-next">' + (D.reviewIdx + 1 < D.reviewItems.length ? '다음 복습' : '설명으로') + '</button>';
    }
    html += '</div>';
    return html;
  }

  /* ---------- 설명 ---------- */
  function explainHTML() {
    var ls = lesson();
    var stg = Ls.stageInfo(ls.stage);
    var html = '<div class="flow-label">' + ls.stage + '단계 · ' + UI.esc(stg.name) + '</div>';
    html += '<h2 class="today-title" style="font-size:22px">' + D.day + '일차 · ' + UI.esc(ls.title) + '</h2>';
    html += '<div class="card"><div class="explain-box">';
    ls.explain.forEach(function (p) { html += '<p>' + UI.esc(p) + '</p>'; });
    html += '</div></div>';
    html += '<div class="row row-gap" style="gap:6px"><span class="card-tag">' + icon('target', 13) + '오늘의 목표</span><span class="sub">' + UI.esc(ls.goal) + '</span></div>';
    html += '<div class="row row-gap"><span class="card-tag">듣기 예시</span><div class="chipwrap">' + chipsHTML(Th.parseProg(ls.prog), ls.key, { sm: true, tap: true }) + '</div></div>';
    html += '<button type="button" class="btn btn-gold btn-big" style="margin-top:14px" data-act="next">다음 · 오늘의 명곡</button>';
    return html;
  }

  /* ---------- v3: 오늘의 명곡 (하루 1곡 — 가사·멜로디 없이 코드 진행만, 노래방 스크롤) ---------- */
  function songHTML() {
    var song = songOf();
    if (!song) return '<div class="empty-box">오늘의 명곡이 없어요</div>';
    var key = CK;
    var chords = Th.parseProg(song.prog);
    var html = '<div class="flow-label">오늘의 명곡 · 하루 1곡 코드 진행</div>';
    html += '<div class="card song-card lattice">';
    html += '<div class="song-head"><span class="song-sec">' + UI.esc(song.section) + '</span><span class="song-meta">원키 ' + UI.esc(song.orig) + ' · ' + song.bpm + ' BPM · C키 변환 기준</span></div>';
    html += '<div class="song-title">' + UI.esc(song.title) + '</div>';
    html += '<div class="song-artist">' + UI.esc(song.artist) + '</div>';
    html += '<div class="song-karaoke" id="song-strip" aria-label="코드 진행 — 재생하면 한 마디씩 흘러가요"><div class="song-track" id="song-track">';
    chords.forEach(function (c, i) {
      var a = Th.analyze(c, key);
      html += '<button type="button" class="song-bar ' + a.fn + (a.tone ? ' tone-' + a.tone : '') + '" data-act="song-tap" data-i="' + i + '" data-r="' + c.r + '" data-q="' + c.q + '" aria-label="' + (i + 1) + '마디 ' + UI.esc(Th.chordLabel(c, key)) + '">' +
        '<b class="sb-chord">' + UI.esc(Th.chordLabel(c, key)) + '</b><span class="sb-roman">' + UI.esc(a.roman) + '</span><span class="sb-role">' + UI.esc(a.info.name) + '</span></button>';
    });
    html += '</div></div>';
    html += '<div class="song-cur" id="song-cur"><span class="sc-cur">▶ 바로 들어보기를 누르면 여기에 지금 코드가 크게 빛나요</span></div>';
    html += '<div class="song-note"><b>' + icon('spark', 13) + ' 역할 색 해설</b><p>' + UI.esc(song.note) + '</p></div>';
    html += '<div class="song-btns">';
    html += '<button type="button" class="btn btn-gold btn-block" id="song-play" data-act="song-play">' + icon('play', 15) + '<span id="song-play-t">바로 들어보기</span></button>';
    html += '<button type="button" class="btn btn-ghost btn-block" data-act="song-to-chord">' + icon('note', 14) + '화음 연습으로 보내서 바꿔 쳐 보기</button>';
    html += '</div>';
    html += '<div class="row row-wrap" style="gap:6px;margin-top:8px">' + CP.App.postitToggleHTML() + '<span class="sub">가사·멜로디 없이 코드 진행과 역할 색만 담았어요</span></div>';
    html += '</div>';
    html += '<button type="button" class="btn btn-gold btn-big" style="margin-top:10px" data-act="next">다음 · 오늘의 진행 듣기</button>';
    return html;
  }

  function setSongPlayer() {
    var song = songOf();
    if (!song) return;
    var chords = Th.parseProg(song.prog);
    var key = CK;
    CP.App.setPlayer({
      label: '오늘의 명곡 · ' + song.title,
      chips: chords.map(function (c) { var a = Th.analyze(c, key); return { text: Th.chordLabel(c, key), fn: a.fn + (a.tone ? ' tone-' + a.tone : '') }; }),
      buildSeq: function () {
        return CP.App.buildChordSeq(chords, { bpm: song.bpm, style: 'block', bass: true, loop: true });
      }
    });
  }

  /* 노래방 스크롤: 현재 마디를 크게 반짝 + 가로로 가운데 정렬 */
  function updateKaraoke(pos) {
    if (!root || D.mode !== 'flow' || D.step !== 'song') return;
    var strip = root.querySelector('#song-strip');
    var track = root.querySelector('#song-track');
    if (!strip || !track) return;
    var bars = track.querySelectorAll('.song-bar');
    var song = songOf(); if (!song || !bars.length) return;
    var playing = CP.Audio.Transport.isPlaying();
    var cur = playing && pos ? (pos.bar % bars.length) : -1;
    for (var i = 0; i < bars.length; i++) bars[i].classList.toggle('cur', i === cur);
    var btnT = root.querySelector('#song-play-t');
    if (btnT) btnT.textContent = playing ? '재생 중… (정지하려면 하단 ■)' : '바로 들어보기';
    if (cur < 0) return;
    if (D.karaokeCur !== cur) {
      D.karaokeCur = cur;
      var b = bars[cur];
      var target = b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2;
      try { strip.scrollTo({ left: Math.max(0, target), behavior: 'smooth' }); } catch (e) { strip.scrollLeft = Math.max(0, target); }
      var c = Th.parseProg(song.prog)[cur];
      var a = Th.analyze(c, CK);
      var curEl = root.querySelector('#song-cur');
      if (curEl) {
        curEl.innerHTML = '<span class="sc-now ' + a.fn + (a.tone ? ' tone-' + a.tone : '') + '">' + UI.esc(Th.chordLabel(c, CK)) + '</span>' +
          '<span class="sc-rom">' + UI.esc(a.roman) + ' · ' + UI.esc(a.info.name) + ' ' + UI.esc(a.info.role) + '</span>' +
          '<span class="sc-line">' + UI.esc(Th.oneLiner(c, CK)) + '</span>';
      }
    }
  }

  /* ---------- 듣기 ---------- */
  function listenHTML() {
    var ls = lesson();
    var chords = Th.parseProg(ls.prog);
    var html = '<div class="flow-label">듣기</div>';
    html += '<h2 class="today-title" style="font-size:21px">오늘의 진행을 들어 보세요</h2>';
    html += '<div class="card lattice" style="padding:18px 14px;text-align:center">';
    html += '<div class="chipwrap" style="justify-content:center;margin-bottom:14px">' + chipsHTML(chords, ls.key, { tap: true }) + '</div>';
    html += '<div class="sub" style="margin-bottom:12px">' + CP.App.keyName(ls.key) + ' · ' + chords.length + '코드 · 84 BPM</div>';
    html += '<button type="button" class="btn btn-gold btn-big" data-act="listen-play" style="max-width:240px;margin:0 auto">' + icon('play', 16) + '듣기</button>';
    html += '<div class="sub" style="margin-top:10px">코드를 누르면 소리와 함께 한 줄 설명이 톡! 하단 바에서 언제든 멈추고 다시 들을 수 있어요</div>';
    html += '</div>';
    html += '<button type="button" class="btn btn-gold btn-big" style="margin-top:12px" data-act="next">다음 · 문제 풀기</button>';
    return html;
  }

  /* ---------- 문제 ---------- */
  function quizHTML() {
    var ls = lesson();
    var total = D.quizList.length;
    if (D.quizIdx >= total) {
      /* 요약 */
      var html = '<div class="flow-label">문제 결과</div>';
      html += '<div class="card" style="text-align:center"><div class="pv-chord" style="font-size:34px">' + D.correct + ' <span style="font-size:18px;color:var(--muted)">/ ' + total + '</span></div>';
      html += '<div class="sub" style="margin-top:6px">' + (D.correct / total >= 0.8 ? '아주 좋아요! 이 감각 그대로 미션으로 가요.' : (D.correct / total >= 0.5 ? '잘하고 있어요. 틀린 문제는 내일 복습으로 다시 만나요.' : '괜찮아요. 틀린 문제는 내일 맨 위에 다시 나와요.')) + '</div>';
      html += '<button type="button" class="btn btn-gold btn-big" style="margin-top:14px" data-act="to-mission">단계별 미션으로</button></div>';
      return html;
    }
    var item = D.quizList[D.quizIdx];
    var html2 = '<div class="quiz-progress"><span>문제 ' + (D.quizIdx + 1) + ' / ' + total + '</span><span>맞힌 개수 ' + D.correct + '</span></div>';
    html2 += '<div class="mini-bar" style="margin-bottom:12px"><i style="width:' + Math.round(D.quizIdx / total * 100) + '%"></i></div>';
    html2 += '<div class="card"><div class="quiz-q">' + (item.item.ear ? '<span class="ear-badge">' + icon('sound', 13) + '청음</span>' : '') + UI.esc(item.item.q) + '</div>';
    if (item.item.ear) html2 += '<div class="ear-row"><button type="button" class="btn btn-gold ear-btn" data-act="ear" data-day="' + D.day + '" data-qi="' + item.gi + '">' + icon('play', 16) + '다시 듣기</button><span class="sub">소리를 먼저 듣고 답해 보세요</span></div>';
    html2 += '<div class="opts">';
    item.options.forEach(function (o, i) {
      var cls = 'opt';
      if (item.answered) { if (i === item.answer) cls += ' ok'; else if (i === item.picked) cls += ' no'; }
      html2 += '<button type="button" class="' + cls + '" data-act="q-opt" data-i="' + i + '"' + (item.answered ? ' disabled' : '') + '><span class="k">' + 'ABCD'.charAt(i) + '</span><span>' + UI.esc(o) + '</span></button>';
    });
    html2 += '</div>';
    if (item.answered) {
      var ok = item.picked === item.answer;
      html2 += '<div class="feedback ' + (ok ? 'ok' : 'no') + '">' + icon(ok ? 'checkCircle' : 'info', 16) + '<div>' + (ok ? '<b>정답!</b> ' : '<b>아쉬워요.</b> ') + UI.esc(item.item.why) + (ok ? '' : ' — 이 문제는 내일 복습으로 다시 나와요') + '</div></div>';
      html2 += '<button type="button" class="btn btn-gold btn-block" style="margin-top:10px" data-act="q-next">' + (D.quizIdx + 1 < D.quizList.length ? '다음 문제' : '결과 보기') + '</button>';
    }
    html2 += '</div>';
    return html2;
  }

  /* ---------- 미션 ---------- */
  function missionInit() {
    var ls = lesson();
    if (ls.sketch) {
      var n = ls.day === 30 ? 8 : 4;
      var slots = [];
      for (var i = 0; i < n; i++) slots.push(null);
      D.sketch = { slots: slots, sel: 0, done: [false, false, false, false], saved: false };
      D.m = null;
      return;
    }
    /* 숟가락 미션: 듣기 → 순서대로 누르기 → 대리코드 바꾸기 → 2전위 */
    var chords = Th.parseProg(ls.prog);
    var key = ls.key;
    var swapIdx = 0, best = -1;
    chords.forEach(function (c, i) {
      var cands = Th.substituteCandidates(c, key).length;
      var a = Th.analyze(c, key);
      var score = cands + (a.fn === 'tonic' ? 2 : 0);
      if (score > best) { best = score; swapIdx = i; }
    });
    var swapChord = chords[swapIdx];
    var cands = Th.substituteCandidates(swapChord, key).slice(0, 3);
    if (!cands.length) cands = [{ r: swapChord.r, q: swapChord.q === 'maj' ? 'maj7' : 'maj', label: '같은 루트 변형' }];
    /* 누르기 순서: 진행 순서 그대로 (중복 코드는 한 번만 패드로) */
    var pads = [];
    chords.forEach(function (c) { if (!pads.some(function (p) { return p.r === c.r && p.q === c.q; })) pads.push({ r: c.r, q: c.q }); });
    var shuf = pads.slice();
    for (var i2 = shuf.length - 1; i2 > 0; i2--) { var j = Math.floor(Math.random() * (i2 + 1)); var t = shuf[i2]; shuf[i2] = shuf[j]; shuf[j] = t; }
    D.m = {
      done: [false, false, false, false],
      chords: chords, pads: shuf, tapDone: 0,
      swapIdx: swapIdx, swapChord: swapChord, cands: cands, swapped: null,
      invIdx: 0, inv: 0
    };
    D.sketch = null;
  }

  function missionHTML() {
    var ls = lesson();
    var key = ls.key;
    if (ls.sketch) return sketchMissionHTML();
    var m = D.m;
    var allDone = m.done.every(Boolean);
    var cur = m.done.indexOf(false);      /* 지금 열린 단계 */
    var html = '<div class="flow-label">단계별 미션</div>';
    html += '<h2 class="today-title" style="font-size:20px">손으로 직접 해 봐요</h2>';

    /* 1. 오늘 진행 듣기 */
    html += '<div class="mission-step ' + (m.done[0] ? 'done' : (cur === 0 ? 'current' : 'locked')) + '">';
    html += '<div class="ms-head"><span class="ms-no">' + (m.done[0] ? icon('check', 13) : '1') + '</span><span class="ms-title">오늘 진행을 들어 보기</span>' + (m.done[0] ? icon('checkCircle', 18) : '') + '</div>';
    html += '<div class="ms-body"><button type="button" class="btn btn-gold btn-sm" data-act="m-play">' + icon('play', 13) + '듣기</button>' +
      '<div class="chipwrap">' + chipsHTML(m.chords, key, { sm: true }) + '</div></div></div>';

    /* 2. 빛나는 코드를 순서대로 */
    html += '<div class="mission-step ' + (m.done[1] ? 'done' : (cur === 1 ? 'current' : 'locked')) + '">';
    html += '<div class="ms-head"><span class="ms-no">' + (m.done[1] ? icon('check', 13) : '2') + '</span><span class="ms-title">빛나는 코드를 순서대로 눌러 보기 <span class="sub">' + Math.min(m.tapDone, m.chords.length) + '/' + m.chords.length + '</span></span></div>';
    if (cur === 1) {
      var expect = m.chords[m.tapDone];
      html += '<div class="padgrid">';
      m.pads.forEach(function (p) {
        var a = Th.analyze(p, key);
        var isNext = expect && expect.r === p.r && expect.q === p.q;
        var used = m.tapDone > 0 && m.chords.slice(0, m.tapDone).some(function (c2) { return c2.r === p.r && c2.q === p.q; }) && !isNext;
        var cls = 'mpad ' + (st().hideColors ? 'neutral' : a.fn) + (isNext ? ' glow' : '') + (used ? ' done' : '');
        html += '<button type="button" class="' + cls + '" data-act="m-tap" data-r="' + p.r + '" data-q="' + p.q + '">' + UI.esc(Th.chordName(p, key)) + '</button>';
      });
      html += '</div>';
    }
    html += '</div>';

    /* 3. 대리코드로 바꿔 보기 */
    var m3locked = cur > 2 || !m.done[1] && cur !== 2;
    html += '<div class="mission-step ' + (m.done[2] ? 'done' : (cur === 2 ? 'current' : 'locked')) + '">';
    html += '<div class="ms-head"><span class="ms-no">' + (m.done[2] ? icon('check', 13) : '3') + '</span><span class="ms-title">' + UI.esc(Th.chordName(m.swapChord, key)) + ' 대신 대리코드로 바꿔 보기</span></div>';
    if (cur === 2) {
      html += '<div class="ms-body"><div class="chipwrap">';
      m.cands.forEach(function (cd) {
        var ca = Th.analyze(cd, key);
        var picked = m.swapped && m.swapped.r === cd.r && m.swapped.q === cd.q;
        html += '<button type="button" class="chip ' + ca.fn + ' ' + (picked ? 'sel' : '') + ' glow" data-act="m-sub" data-r="' + cd.r + '" data-q="' + cd.q + '">' + UI.esc(Th.chordName(cd, key)) + '</button>';
      });
      html += '</div><div class="sub">' + (m.swapped ? UI.esc(Th.chordName(m.swapped, key)) + ' 로 바꿨더니 색이 달라졌어요!' : '금색으로 빛나는 대리 코드 중 하나를 눌러 보세요') + '</div></div>';
    }
    html += '</div>';

    /* 4. 보이싱 2전위 */
    var invChord = m.chords[m.invIdx];
    html += '<div class="mission-step ' + (m.done[3] ? 'done' : (cur === 3 ? 'current' : 'locked')) + '">';
    html += '<div class="ms-head"><span class="ms-no">' + (m.done[3] ? icon('check', 13) : '4') + '</span><span class="ms-title">' + UI.esc(Th.chordName(invChord, key)) + '를 2전위로 눌러 보기</span></div>';
    if (cur === 3) {
      html += '<div class="ms-body"><div class="voicings" style="margin:0">';
      var maxInv = Th.maxInversion(invChord);
      for (var i = 0; i <= maxInv; i++) {
        var cc = { r: invChord.r, q: invChord.q, inv: i };
        html += '<button type="button" class="vbtn ' + (m.inv === i ? 'on' : '') + (i === 2 ? ' glow' : '') + '" data-act="m-inv" data-i="' + i + '">' + ['기본형', '1전위', '2전위', '3전위'][i] + ' <small>' + UI.esc(Th.chordLabel(cc, key)) + '</small></button>';
      }
      html += '</div><div class="sub">' + (m.inv === 2 ? '2전위 ' + UI.esc(Th.chordLabel({ r: invChord.r, q: invChord.q, inv: 2 }, key)) + ' — 5음을 베이스로!' : '금색으로 빛나는 2전위 버튼을 눌러 보세요') + '</div></div>';
    }
    html += '</div>';

    if (allDone) {
      html += '<button type="button" class="btn btn-gold btn-big" style="margin-top:6px" data-act="finish">' + icon('checkCircle', 17) + '미션 완료 · 레슨 끝내기</button>';
    } else {
      html += '<div class="sub" style="text-align:center;margin-top:4px">한 단계씩 체크하면 다음 단계가 열려요</div>';
    }
    return html;
  }

  function sketchMissionHTML() {
    var ls = lesson(), key = ls.key, sk = D.sketch;
    var n = sk.slots.length;
    var filled = sk.slots.filter(Boolean).length;
    var allDone = sk.done.every(Boolean);
    /* 제안 코드 팔레트: 오늘 진행 + 다이아토닉 주요 코드 */
    var palette = [];
    function add(c) { if (!palette.some(function (p) { return p.r === c.r && p.q === c.q; })) palette.push({ r: c.r, q: c.q }); }
    Th.parseProg(ls.prog).forEach(add);
    Th.diatonicList(key).forEach(function (d) { if (!d.seventh) add({ r: d.r, q: d.q }); });
    if (ls.day >= 25) { add({ r: (key.root + 10) % 12, q: 'maj' }); add({ r: (key.root + 8) % 12, q: 'maj' }); add({ r: (key.root + 3) % 12, q: 'maj' }); }
    if (ls.day >= 16) { add({ r: (key.root + 1) % 12, q: '7' }); }
    palette = palette.slice(0, 12);

    var html = '<div class="flow-label">습작 만들기</div>';
    html += '<h2 class="today-title" style="font-size:20px">' + n + '마디 습작을 만들어요</h2>';

    html += '<div class="mission-step ' + (sk.done[0] ? 'done' : 'current') + '"><div class="ms-head"><span class="ms-no">' + (sk.done[0] ? icon('check', 13) : '1') + '</span><span class="ms-title">예시 진행 듣기</span></div>' +
      '<div class="ms-body"><button type="button" class="btn btn-gold btn-sm" data-act="m-play">' + icon('play', 13) + '예시 듣기</button><div class="chipwrap">' + chipsHTML(Th.parseProg(ls.prog), key, { sm: true }) + '</div></div></div>';

    html += '<div class="mission-step ' + (sk.done[1] ? 'done' : (sk.done[0] ? 'current' : 'locked')) + '"><div class="ms-head"><span class="ms-no">' + (sk.done[1] ? icon('check', 13) : '2') + '</span><span class="ms-title">코드 칸 채우기 <span class="sub">' + filled + '/' + n + '</span></span></div>';
    if (sk.done[0] && !sk.done[1]) {
      html += '<div class="sketch-slots">';
      sk.slots.forEach(function (c, i) {
        var a = c ? Th.analyze(c, key) : null;
        html += '<button type="button" class="slot ' + (c ? 'filled chip ' + a.fn : '') + (sk.sel === i ? ' sel' : '') + '" data-act="sk-slot" data-i="' + i + '">' + (c ? UI.esc(Th.chordName(c, key)) : (i + 1)) + '</button>';
      });
      html += '</div><div class="chipwrap" style="margin-bottom:6px">';
      palette.forEach(function (c) {
        var a = Th.analyze(c, key);
        html += '<button type="button" class="chip sm ' + a.fn + '" data-act="sk-pick" data-r="' + c.r + '" data-q="' + c.q + '">' + UI.esc(Th.chordName(c, key)) + '</button>';
      });
      html += '</div><div class="row" style="gap:6px"><button type="button" class="btn btn-ghost btn-xs" data-act="sk-clear">' + icon('undo', 12) + '칸 비우기</button>' +
        '<span class="sub">칸을 누르고 코드를 골라 채워요</span></div>';
    }
    html += '</div>';

    html += '<div class="mission-step ' + (sk.done[2] ? 'done' : (sk.done[1] ? 'current' : 'locked')) + '"><div class="ms-head"><span class="ms-no">' + (sk.done[2] ? icon('check', 13) : '3') + '</span><span class="ms-title">내 습작 들어 보기</span></div>';
    if (sk.done[1] && !sk.done[2]) html += '<div class="ms-body"><button type="button" class="btn btn-gold btn-sm" data-act="sk-play">' + icon('play', 13) + '내 습작 듣기</button></div>';
    html += '</div>';

    html += '<div class="mission-step ' + (sk.done[3] ? 'done' : (sk.done[2] ? 'current' : 'locked')) + '"><div class="ms-head"><span class="ms-no">' + (sk.done[3] ? icon('check', 13) : '4') + '</span><span class="ms-title">습작으로 저장하기</span></div>';
    if (sk.done[2] && !sk.done[3]) html += '<div class="ms-body"><button type="button" class="btn btn-gold btn-sm" data-act="sk-save">' + icon('save', 13) + '습작 저장</button></div>';
    html += '</div>';

    if (allDone) html += '<button type="button" class="btn btn-gold btn-big" style="margin-top:6px" data-act="finish">' + icon('checkCircle', 17) + '습작 완성 · 레슨 끝내기</button>';
    return html;
  }

  /* ---------- 완료 ---------- */
  function doneHTML() {
    var ls = lesson();
    var streak = Store.streakShown();
    var done = Store.completedCount();
    var next = D.day < 30 ? Ls.byDay(D.day + 1) : null;
    var html = '<div class="card lattice" style="text-align:center;padding:20px 16px">';
    html += '<div class="big-check">' + icon('check', 40) + '</div>';
    html += '<div class="flow-label" style="text-align:center">' + D.day + '일차 완료</div>';
    html += '<div class="today-title" style="font-size:21px;text-align:center">' + UI.esc(ls.title) + '</div>';
    html += '<div class="end-stats"><div class="stat"><b>' + D.correct + '/' + (D.quizList.length || 10) + '</b><span>퀴즈 정답</span></div><div class="stat"><b>' + streak + '일</b><span>연속 불꽃</span></div><div class="stat"><b>' + done + '/30</b><span>완료한 레슨</span></div></div>';
    if (next) html += '<div class="sub" style="margin-bottom:4px">다음 레슨 · ' + next.day + '일차 ' + UI.esc(next.title) + '</div>';
    else html += '<div class="sub">30일 커리큘럼을 모두 걸어왔어요!</div>';
    html += '</div>';
    html += '<div class="row" style="gap:8px;margin-top:12px"><button type="button" class="btn btn-ghost" style="flex:1" data-act="goto-home">' + icon('home', 15) + '홈으로</button>' +
      '<button type="button" class="btn btn-gold" style="flex:1" data-act="goto-record">' + icon('chart', 15) + '내 기록</button></div>';
    if (next) html += '<button type="button" class="btn btn-ghost btn-block" style="margin-top:8px" data-act="goto-daily">데일리 레슨으로</button>';
    return html;
  }

  /* ---------- 플로우 렌더 ---------- */
  function flowHTML() {
    var html = flowHeader();
    if (D.step === 'review') html += reviewHTML();
    else if (D.step === 'explain') html += explainHTML();
    else if (D.step === 'song') html += songHTML();
    else if (D.step === 'listen') html += listenHTML();
    else if (D.step === 'quiz') html += quizHTML();
    else if (D.step === 'mission') html += missionHTML();
    else if (D.step === 'done') html += doneHTML();
    return html;
  }

  function render() {
    if (!root) return;
    if (CP.PostIt) CP.PostIt.hide();
    root.innerHTML = '<div id="dl-root">' + (D.mode === 'flow' ? flowHTML() : overviewHTML()) + '</div>';
    if (D.mode === 'flow') {
      var ls = lesson();
      if (D.step === 'song') {
        D.karaokeCur = -1;
        setSongPlayer();
      } else if (D.step === 'listen') {
        setLessonPlayer(Th.parseProg(ls.prog), '데일리 레슨 · ' + D.day + '일차');
      } else if (D.step === 'mission') {
        if (ls.sketch && D.sketch) {
          var filled = D.sketch.slots.filter(Boolean);
          if (filled.length) setLessonPlayer(filled, '습작 · ' + D.day + '일차');
          else setLessonPlayer(Th.parseProg(ls.prog), '데일리 레슨 · ' + D.day + '일차');
        } else {
          setLessonPlayer(Th.parseProg(ls.prog), '데일리 레슨 · ' + D.day + '일차');
        }
      }
    }
  }

  function nextStep() {
    var i = D.steps.indexOf(D.step);
    if (i < 0 || i >= D.steps.length - 1) return;
    CP.App.stopPlayer();
    D.step = D.steps[i + 1];
    if (D.step === 'quiz') { D.quizIdx = 0; }
    render();
    autoEar();
    window.scrollTo(0, 0);
  }

  /* v3: 청음 문제는 화면에 뜨자마자 한 번 자동으로 들려준다 */
  function autoEar() {
    if (D.mode !== 'flow' || D.step !== 'quiz') return;
    var it = D.quizList[D.quizIdx];
    if (it && it.item.ear && !it.earAuto) {
      it.earAuto = true;
      setTimeout(function () { playEarNow(it.item.ear); }, 180);
    }
  }

  /* ---------- 레슨 시작 ---------- */
  function startLesson(day, redoing) {
    var ls = Ls.byDay(day);
    if (!ls) return;
    D.day = day; D.redoing = !!redoing; D.mode = 'flow';
    var due = Store.dueReview();
    D.reviewItems = due.slice();
    D.steps = (due.length ? ['review'] : []).concat(['explain', 'song', 'listen', 'quiz', 'mission', 'done']);
    D.step = D.steps[0];
    D.reviewIdx = 0; D.reviewPicked = -1; D.reviewAnswered = false;
    D.quizList = ls.quiz.map(function (q, i) {
      var sh = UI.shuffled(q, 'd' + day + '-' + i);
      return { item: q, gi: i, options: sh.options, answer: sh.answer, picked: -1, answered: false };
    });
    D.quizIdx = 0; D.correct = 0; D.wrong = [];
    missionInit();
    render();
    autoEar();
    window.scrollTo(0, 0);
  }

  function finishLesson() {
    var first = Store.completeLesson(D.day, D.correct, D.quizList.length || 10);
    D.step = 'done';
    render();
    window.scrollTo(0, 0);
    /* 완료 소리 (C–E–G–C) */
    try {
      CP.Audio.ensure();
      var t = CP.Audio.now() + 0.05;
      [72, 76, 79, 84].forEach(function (m, i) { CP.Audio.epNote(m, t + i * 0.11, 1.1, 0.34); });
    } catch (e) {}
    if (first) UI.toast(D.day + '일차 완료 · 기록에 저장했어요');
  }

  /* ---------- 클릭 ---------- */
  function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t || !root.contains(t)) return;
    var act = t.getAttribute('data-act');

    if (act === 'drawer') { D.drawer = !D.drawer; render(); return; }
    if (act === 'start') { startLesson(Number(t.getAttribute('data-day')), false); return; }
    if (act === 'goto-record') { CP.App.go('record'); return; }
    if (act === 'goto-home') { CP.App.replace('home'); return; }
    if (act === 'goto-daily') { D.mode = 'overview'; render(); window.scrollTo(0, 0); return; }
    if (act === 'exit') { CP.App.stopPlayer(); D.mode = 'overview'; render(); window.scrollTo(0, 0); return; }

    if (act === 'lesson') {
      var day = Number(t.getAttribute('data-day'));
      if (Store.isCompleted(day)) { startLesson(day, true); return; }
      var cur = Store.currentDay();
      if (day === cur) { startLesson(day, false); return; }
      /* 잠긴 레슨 미리보기 */
      var l = Ls.byDay(day);
      var stg = Ls.stageInfo(l.stage);
      UI.modal({
        title: day + '일차 · ' + l.title,
        html: '<div class="card-tag" style="margin-bottom:8px">' + l.stage + '단계 · ' + UI.esc(stg.name) + '</div>' +
          '<p>' + UI.esc(l.explain[0]) + '</p><p class="sub">' + UI.esc(l.goal) + '</p>' +
          '<div class="chipwrap" style="margin-top:8px">' + chipsHTML(Th.parseProg(l.prog), l.key, { sm: true }) + '</div>' +
          '<p class="sub" style="margin-top:10px">' + day + '일차에 열려요 · 지금은 ' + cur + '일차예요</p>',
        actions: [{ label: '닫기', cls: 'btn-ghost' }]
      });
      return;
    }

    if (act === 'next') { nextStep(); return; }
    if (act === 'listen-play') { CP.App.playPlayer(); return; }
    if (act === 'song-play') { CP.Audio.ensure(); if (CP.Audio.Transport.isPlaying()) CP.App.stopPlayer(); else CP.App.playPlayer(); return; }
    if (act === 'song-tap') {
      var sr = Number(t.getAttribute('data-r')), sq = t.getAttribute('data-q');
      var scc = { r: sr, q: sq };
      CP.Audio.ensure();
      var vv0 = Th.voicing(scc); CP.Audio.previewChord(vv0, seqStyle(), { bpm: 84, beats: 2, bass: vv0[0] - 12 });
      CP.App.sayOneLiner(scc);
      return;
    }
    if (act === 'song-to-chord') {
      var song0 = songOf(); if (!song0) return;
      CP.App.stopPlayer();
      if (CP.ChordLab && CP.ChordLab.load) CP.ChordLab.load(Th.parseProg(song0.prog), song0.title);
      CP.App.go('chord');
      UI.toast('오늘의 명곡 ' + song0.title + ' 진행을 화음 연습으로 보냈어요');
      return;
    }
    if (act === 'tap-chord') {
      var tr = Number(t.getAttribute('data-r')), tq = t.getAttribute('data-q');
      var tc = { r: tr, q: tq };
      CP.Audio.ensure();
      var vv1 = Th.voicing(tc); CP.Audio.previewChord(vv1, seqStyle(), { bpm: 84, beats: 2, bass: vv1[0] - 12 });
      CP.App.sayOneLiner(tc);
      return;
    }
    if (act === 'ear') {
      var dday = Number(t.getAttribute('data-day')), dqi = Number(t.getAttribute('data-qi'));
      var q = Ls.byDay(dday).quiz[dqi];
      playEarNow(q.ear);
      return;
    }

    /* 복습 답 */
    if (act === 'rev-opt') {
      if (D.reviewAnswered) return;
      var item = D.reviewItems[D.reviewIdx];
      var q2 = Ls.byDay(item.day).quiz[item.qi];
      var sh = UI.shuffled(q2, 'rev' + item.day + '-' + item.qi);
      var pick = Number(t.getAttribute('data-i'));
      D.reviewPicked = pick; D.reviewAnswered = true;
      Store.reviewAnswer(item, pick === sh.answer);
      render(); return;
    }
    if (act === 'rev-next') {
      D.reviewIdx++; D.reviewPicked = -1; D.reviewAnswered = false;
      if (D.reviewIdx >= D.reviewItems.length) { nextStep(); return; }
      render(); return;
    }

    /* 문제 답 */
    if (act === 'q-opt') {
      var it = D.quizList[D.quizIdx];
      if (!it || it.answered) return;
      var pi = Number(t.getAttribute('data-i'));
      it.picked = pi; it.answered = true;
      if (pi === it.answer) D.correct++;
      else { D.wrong.push(it.gi); Store.addWrongToReview(D.day, it.gi); }
      render(); return;
    }
    if (act === 'q-next') { D.quizIdx++; render(); autoEar(); window.scrollTo(0, 0); return; }
    if (act === 'to-mission') { D.step = 'mission'; render(); window.scrollTo(0, 0); return; }

    /* 미션 */
    if (act === 'm-play') {
      if (D.m && !D.m.done[0]) { D.m.done[0] = true; }
      if (D.sketch && !D.sketch.done[0]) { D.sketch.done[0] = true; }
      render();
      CP.App.playPlayer();
      return;
    }
    if (act === 'm-tap') {
      var m = D.m; if (!m || m.done[1]) return;
      var cc = { r: Number(t.getAttribute('data-r')), q: t.getAttribute('data-q') };
      var exp = m.chords[m.tapDone];
      if (!exp) return;
      if (exp.r === cc.r && exp.q === cc.q) {
        CP.Audio.ensure();
        var v = Th.voicing(cc); CP.Audio.previewChord(v, seqStyle(), { bpm: 84, beats: 2, bass: v[0] - 12 });
        m.tapDone++;
        if (m.tapDone >= m.chords.length) m.done[1] = true;
        render();
      } else {
        t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake');
        UI.toast('순서가 아니에요 · 금색으로 빛나는 코드를 눌러요', 1300);
      }
      return;
    }
    if (act === 'm-sub') {
      var m2 = D.m; if (!m2 || m2.done[2]) return;
      var cd = { r: Number(t.getAttribute('data-r')), q: t.getAttribute('data-q') };
      m2.swapped = cd;
      m2.done[2] = true;
      CP.Audio.ensure();
      var v2 = Th.voicing(cd); CP.Audio.previewChord(v2, seqStyle(), { bpm: 84, beats: 3, bass: v2[0] - 12 });
      render(); return;
    }
    if (act === 'm-inv') {
      var m3 = D.m; if (!m3 || m3.done[3]) return;
      var i = Number(t.getAttribute('data-i'));
      m3.inv = i;
      var ic = m3.chords[m3.invIdx];
      CP.Audio.ensure();
      var v3 = Th.voicing({ r: ic.r, q: ic.q, inv: i });
      CP.Audio.previewChord(v3, 'block', { bpm: 84, beats: 3, bass: v3[0] - 12 });
      if (i === 2) { m3.done[3] = true; }
      render(); return;
    }
    if (act === 'finish') { finishLesson(); return; }

    /* 습작 미션 */
    if (act === 'sk-slot') { D.sketch.sel = Number(t.getAttribute('data-i')); render(); return; }
    if (act === 'sk-pick') {
      var sk = D.sketch; if (!sk || sk.done[1]) return;
      var chord = { r: Number(t.getAttribute('data-r')), q: t.getAttribute('data-q') };
      var si = sk.sel;
      if (si < 0 || si >= sk.slots.length) si = 0;
      sk.slots[si] = chord;
      /* 다음 빈 칸으로 */
      var nextEmpty = -1;
      for (var k = 1; k <= sk.slots.length; k++) { var idx = (si + k) % sk.slots.length; if (!sk.slots[idx]) { nextEmpty = idx; break; } }
      sk.sel = nextEmpty >= 0 ? nextEmpty : si;
      if (sk.slots.every(Boolean)) sk.done[1] = true;
      CP.Audio.ensure();
      var vv = Th.voicing(chord); CP.Audio.previewChord(vv, seqStyle(), { bpm: 84, beats: 2, bass: vv[0] - 12 });
      render();
      if (sk.done[1]) setLessonPlayer(sk.slots.slice(), '습작 · ' + D.day + '일차');
      return;
    }
    if (act === 'sk-clear') {
      var sk2 = D.sketch; if (!sk2) return;
      sk2.slots = sk2.slots.map(function () { return null; });
      sk2.sel = 0; sk2.done[1] = false;
      render(); return;
    }
    if (act === 'sk-play') {
      var sk3 = D.sketch; if (!sk3 || !sk3.done[1]) return;
      setLessonPlayer(sk3.slots.slice(), '습작 · ' + D.day + '일차');
      CP.App.playPlayer();
      sk3.done[2] = true;
      setTimeout(function () { if (D.mode === 'flow' && D.step === 'mission' && D.sketch === sk3) { if (sk3.done[2] && !sk3.done[3]) render(); } }, 400);
      render(); return;
    }
    if (act === 'sk-save') {
      var sk4 = D.sketch; if (!sk4 || !sk4.done[2]) return;
      var stt = Store.load();
      var name = D.day + '일차 습작';
      var rec = { id: Store.uid('sk'), name: name, chords: sk4.slots.slice(), bpm: 84, kind: 'lesson', hasAudio: false, createdAt: Date.now() };
      stt.sketches.push(rec);
      Store.log('sketch', '습작 저장', name + ' · ' + rec.chords.map(function (c) { return Th.chordName(c, keyOf()); }).join(' '));
      Store.save();
      sk4.done[3] = true; sk4.saved = true;
      CP.App.setPlayer(null);
      render();
      UI.toast('습작을 저장했어요');
      return;
    }
  }

  /* ---------- 화면 등록 ---------- */
  CP.Screens.daily = function (rootEl) {
    root = rootEl;
    D.mode = 'overview';
    D.karaokeCur = -1;
    root.addEventListener('click', onClick);
    var unsub = CP.App.onFrame(function (pos) { updateKaraoke(pos); });
    render();
    return function () {
      unsub();
      root.removeEventListener('click', onClick);
      if (CP.App.player && CP.App.player.label && (CP.App.player.label.indexOf('데일리 레슨') === 0 || CP.App.player.label.indexOf('오늘의 명곡') === 0 || CP.App.player.label.indexOf('습작') === 0)) CP.App.setPlayer(null);
    };
  };
  CP.Screens.daily._state = D;
})();
