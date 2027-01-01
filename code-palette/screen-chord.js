/* CHORD PALETTE — screen-chord.js : 심화 연습 ① 화음 연습 (96 패드 · 진행 15 · 대리 교체 · 기타 운지 · 악보 · 흥얼거리기 · MIDI) */
(function () {
  'use strict';
  var CP = window.CP, UI = CP.UI, Th = CP.Theory, Store = CP.Store;
  var icon = UI.icon;

  var STYLE_LABEL = { block: '블록', arpUp: '아르페지오 ↑', arpDown: '아르페지오 ↓', arpUpDown: '아르페지오 ↑↓' };
  var INV_NAME = ['기본형', '1전위', '2전위', '3전위'];
  var SW = 360, X0 = 36, MR = 8, STAFF_TOP = 70, STAFF_BOT = 98, STAFF_GAP = 7, SHEET_H = 132;

  var S = {
    init: false,
    selected: null, inv: 0,
    working: [], workingName: '', loadedPatternId: null,
    swapIndex: -1, undo: [],
    tab: 'patterns',
    quiz: { on: false },
    playingHum: false, playingSheet: false,
    sheet: { bars: 4, chords: [], melody: [], selIdx: -1, editBar: null, clip: null },
    hum: { recording: false, notes: [], sel: -1, pending: null, startTs: 0, stream: null, src: null, an: null, buf: null, timer: 0, liveMidi: null }
  };
  var root = null;
  var dragState = null;
  var humDrag = null;
  var longTimer = null;

  function st() { return Store.load().settings; }
  function kk() { return CP.App.labKey(); }
  function setSt(patch) { var s = st(); Object.keys(patch).forEach(function (x) { s[x] = patch[x]; }); Store.save(); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function clone(c) { return { r: c.r, q: c.q }; }
  function same(a, b) { return a && b && a.r === b.r && a.q === b.q; }
  function midiName(m) {
    var key = kk();
    return Th.noteName(((m % 12) + 12) % 12, key) + (Math.floor(m / 12) - 1);
  }

  /* ---------- 상태 초기화 / 패턴 ---------- */
  function holdModal() { return !!(document.getElementById('modal') && document.getElementById('modal').classList.contains('on')); }

  function loadPattern(id) {
    var p = null;
    Th.PATTERNS.forEach(function (x) { if (x.id === id) p = x; });
    if (!p) return;
    S.working = p.chords.map(clone);
    S.workingName = p.name;
    S.loadedPatternId = p.id;
    S.swapIndex = -1;
    S.undo = [];
  }

  function ensureInit() {
    if (S.init) return;
    S.init = true;
    if (!S.working.length) loadPattern('fourchord');
  }

  function pushUndo() {
    S.undo.push(JSON.stringify(S.working));
    if (S.undo.length > 24) S.undo.shift();
  }

  /* ---------- 재생용 시퀀스 ---------- */
  function workingEvents() {
    var s = st();
    return S.working.map(function (c, i) {
      var v = Th.voicing(c);
      return { beat: i * 4, notes: v, style: s.style, beats: 4, bass: s.bass ? v[0] - 12 : null };
    });
  }
  function humMelody() {
    var bpm = st().tempo || 84, bd = 60 / bpm;
    return S.hum.notes.map(function (n) { return { beat: n.start / bd, durBeats: Math.max(0.2, n.dur / bd), midi: n.midi }; });
  }
  function sheetEvents() {
    var sh = S.sheet;
    var sorted = sh.chords.slice().sort(function (a, b) { return a.beat - b.beat; });
    var out = [];
    for (var i = 0; i < sorted.length; i++) {
      var c = sorted[i];
      var next = (i + 1 < sorted.length) ? sorted[i + 1].beat : sh.bars * 4;
      out.push({ beat: c.beat, notes: Th.voicing(c), style: 'block', beats: Math.max(0.5, next - c.beat), bass: null });
    }
    return out;
  }
  function humSeq() {
    var s = st(), bpm = s.tempo || 84;
    var mel = humMelody();
    var maxBeat = 0;
    mel.forEach(function (m) { maxBeat = Math.max(maxBeat, m.beat + m.durBeats); });
    var bars = Math.max(S.working.length || 1, Math.ceil(maxBeat / 4));
    return { bpm: bpm, bars: bars, loop: true, events: workingEvents(), melody: mel.map(function (m) { return { beat: m.beat, durBeats: m.durBeats, midi: m.midi }; }), metronome: false };
  }
  function sheetSeq() {
    var sh = S.sheet;
    return { bpm: 84, bars: sh.bars, loop: true, events: sheetEvents(), melody: sh.melody.map(function (n) { return { beat: n.beat, durBeats: n.dur, midi: n.midi }; }), metronome: false };
  }
  function makeSeq() {
    var s = st();
    if (S.playingSheet) return sheetSeq();
    if (S.playingHum) return humSeq();
    return CP.App.buildChordSeq(S.working, { bpm: s.tempo, style: s.style, bass: s.bass, metronome: s.metronome, loop: true });
  }
  function updatePlayer() {
    var key = kk(), s = st();
    CP.App.setPlayer({
      label: '화음 연습 · ' + CP.App.keyName(key),
      chips: S.working.map(function (c) {
        var a = Th.analyze(c, key);
        return { text: Th.chordLabel(c, key), fn: s.hideColors ? 'neutral' : a.fn };
      }),
      buildSeq: makeSeq
    });
  }

  /* ---------- 컨트롤 ---------- */
  function renderCtrl() {
    var s = st(), key = kk();
    var opts = '';
    for (var r = 0; r < 12; r++) opts += '<option value="' + r + '"' + (r === key.root ? ' selected' : '') + '>' + Th.ROOT_NAMES[r] + '</option>';
    var html = '<div class="panel"><div class="row">';
    html += '<div class="key-select"><span class="lbl">기준 키</span><select class="sel" id="ch-key" aria-label="기준 키">' + opts + '</select></div>';
    html += '<div class="seg"><button type="button" data-act="keymode" data-v="major" class="' + (key.mode === 'major' ? 'on' : '') + '">장조</button>' +
      '<button type="button" data-act="keymode" data-v="minor" class="' + (key.mode === 'minor' ? 'on' : '') + '">단조</button></div>';
    html += '</div><div class="row row-gap" style="justify-content:space-between;flex-wrap:wrap">';
    html += '<div class="seg"><button type="button" data-act="recmode" data-v="rec" class="' + (s.recOnly ? 'on' : '') + '">추천 코드</button>' +
      '<button type="button" data-act="recmode" data-v="all" class="' + (!s.recOnly ? 'on' : '') + '">모든 코드</button></div>';
    html += '<button type="button" class="chip-toggle ' + (s.guitar ? 'on' : '') + '" data-act="toggle" data-kk="guitar">' + icon('guitar', 15) + '기타 운지</button>';
    html += '</div><div class="row row-gap row-wrap"><span class="lbl">연주 방식</span>';
    Object.keys(STYLE_LABEL).forEach(function (k2) {
      html += '<button type="button" class="chip-toggle ' + (s.style === k2 ? 'on' : '') + '" data-act="style" data-v="' + k2 + '">' + STYLE_LABEL[k2] + '</button>';
    });
    html += '</div><div class="row row-gap row-wrap">';
    html += '<button type="button" class="chip-toggle ' + (s.hideColors ? 'on' : '') + '" data-act="toggle" data-kk="hideColors">' + icon('eyeOff', 14) + '가려두기</button>';
    html += '<button type="button" class="chip-toggle ' + (S.quiz.on ? 'on' : '') + '" data-act="quiz">' + icon('quiz', 14) + '퀴즈</button>';
    html += '<button type="button" class="chip-toggle ' + (s.metronome ? 'on' : '') + '" data-act="toggle" data-kk="metronome">' + icon('metronome', 14) + '메트로놈</button>';
    html += '<button type="button" class="chip-toggle ' + (s.bass ? 'on' : '') + '" data-act="toggle" data-kk="bass">' + icon('bass', 14) + '베이스</button>';
    html += '</div><div class="row row-gap row-wrap"><span class="lbl">음색</span>';
    html += '<div class="seg" role="group" aria-label="음색 선택"><button type="button" data-act="timbre" data-v="ep" class="' + ((s.timbre || 'ep') === 'ep' ? 'on' : '') + '">' + icon('sound', 13) + ' EP</button>' +
      '<button type="button" data-act="timbre" data-v="guitar" class="' + (s.timbre === 'guitar' ? 'on' : '') + '">' + icon('guitar', 13) + ' 기타</button></div>';
    html += CP.App.postitToggleHTML();
    html += '</div><div class="row row-gap"><span class="lbl">템포</span><span class="serif-num" id="ch-bpm" style="min-width:30px;color:var(--gold-hi);font-size:14px">' + s.tempo + '</span>' +
      '<input type="range" class="rng" id="ch-tempo" min="60" max="160" step="1" value="' + s.tempo + '" aria-label="템포"></div>';
    html += '</div>';
    root.querySelector('#ch-ctrl').innerHTML = html;
  }

  /* ---------- 96 패드 (추천 코드 모드: 추천 코드만 빈칸 없이 타이트 그리드) ---------- */
  function renderPads() {
    var key = kk(), s = st();
    var list = [];
    for (var qi = 0; qi < Th.QUAL_IDS.length; qi++) {
      var q = Th.QUAL_IDS[qi];
      for (var r = 0; r < 12; r++) {
        var c = { r: r, q: q };
        var a = Th.analyze(c, key);
        if (s.recOnly && a.fn === 'neutral') continue;   /* 추천 모드: 비추천 코드는 DOM에도 넣지 않음 */
        list.push({ c: c, a: a, qi: qi });
      }
    }
    if (s.recOnly) {
      /* 기능(토닉 → 서브도미넌트 → 도미넌트 → 차용) 순, 같은 기능 안에서는 기준 키 근음에서 가까운 순 */
      list.sort(function (p1, p2) {
        var d = Th.FN_ORDER.indexOf(p1.a.fn) - Th.FN_ORDER.indexOf(p2.a.fn);
        if (d) return d;
        var o1 = (p1.c.r - key.root + 12) % 12, o2 = (p2.c.r - key.root + 12) % 12;
        if (o1 !== o2) return o1 - o2;
        return p1.qi - p2.qi;
      });
    }
    var html = '';
    list.forEach(function (it) {
      var c = it.c, a = it.a;
      var ns = 'pad ' + (S.quiz.on ? 'dimmed' : a.fn) + (a.tone ? ' tone-' + a.tone : '');
      if (S.selected && same(S.selected, c)) ns += ' sel';
      if (s.hideColors) ns += ' dimmed';
      html += '<button type="button" class="' + ns + '" data-act="pad" data-r="' + c.r + '" data-q="' + c.q + '" title="' + UI.esc(Th.chordName(c, key) + ' · ' + a.info.role + (a.toneInfo ? ' · ' + a.toneInfo.name : '')) + '">' +
        (a.rec && !S.quiz.on && !s.hideColors ? '<span class="dot"></span>' : '') + UI.esc(Th.chordName(c, key)) + '</button>';
    });
    /* v3: 패드 위 1줄 안내 — 연할수록 은은함 → 진할수록 강한 변화·긴장 */
    var guide = '<div class="pad-guide" aria-hidden="' + (s.hideColors ? 'true' : 'false') + '"><span>연할수록 은은함</span><i>→</i><span>진할수록 강한 변화·긴장</span></div>';
    root.querySelector('#ch-pads-wrap').innerHTML = '<div class="panel panel-tight pads-panel">' + guide + '<div class="pads' + (s.recOnly ? ' rec' : '') + '" id="ch-pads">' + html + '</div></div>';
  }

  /* ---------- 미리보기 ---------- */
  function renderPreview() {
    var key = kk(), s = st();
    var box = root.querySelector('#ch-preview');
    box.classList.toggle('on', !!S.selected);
    if (!S.selected) {
      box.innerHTML = '<div class="preview"><div class="pv-main"><div class="pv-chord" style="font-size:18px;color:var(--muted);font-weight:700">코드를 눌러 들어 보세요</div>' +
        '<div class="sub" style="margin-top:4px">누르면 소리가 나고, 확정하면 내 진행에 쌓여요</div></div></div>';
      return;
    }
    var base = { r: S.selected.r, q: S.selected.q };
    var a = Th.analyze(base, key);
    var c = { r: base.r, q: base.q, inv: S.inv };
    var info = a.info;
    var hide = s.hideColors;
    var html = '<div class="preview"><div class="pv-main">';
    html += '<div class="pv-chord">' + UI.esc(Th.chordLabel(c, key)) + '<small>' + UI.esc(a.roman) + ' · ' + UI.esc(info.role) + '</small></div>';
    html += '<div class="pv-tags">';
    html += '<span class="pv-tag fn ' + (hide ? 'neutral' : a.fn + (a.tone ? ' tone-' + a.tone : '')) + '">' + UI.esc(info.name) + ' · ' + UI.esc(info.role) + '</span>';
    a.subs.forEach(function (t) { html += '<span class="pv-tag">' + UI.esc(t) + '</span>'; });
    html += '<span class="pv-tag">구성음 ' + UI.esc(Th.chordToneNames(base, key).join(' ')) + '</span>';
    html += '</div>';
    html += '<div class="voicings">';
    var maxInv = Th.maxInversion(base);
    for (var i = 0; i <= maxInv; i++) {
      var cc = { r: base.r, q: base.q, inv: i };
      html += '<button type="button" class="vbtn ' + (S.inv === i ? 'on' : '') + '" data-act="inv" data-i="' + i + '">' + INV_NAME[i] + ' <small>' + UI.esc(Th.chordLabel(cc, key)) + '</small></button>';
    }
    html += '</div>';
    html += '<div class="row row-gap" style="gap:6px"><button type="button" class="btn btn-gold btn-sm" data-act="confirm">' + icon('plus', 14) + '진행에 확정</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-act="preview-play">' + icon('play', 13) + '듣기</button></div>';
    /* v3: 전위 한 줄 메모 (목업의 '2전위 = 5음(G)이 베이스, 맑고 안정!' 자리) */
    var tones = Th.chordToneNames(base, key);
    var bassN = Th.noteName(Th.bassPc(c), key);
    var memo;
    if (S.inv === 0) memo = '기본형 = 루트(' + tones[0] + ')가 베이스, 든든한 출발!';
    else if (S.inv === 1) memo = '1전위 = 3음(' + bassN + ')이 베이스, 살짝 부드러운 색!';
    else if (S.inv === 2) memo = '2전위 = 5음(' + bassN + ')이 베이스, 맑고 안정!';
    else memo = '3전위 = 7음(' + bassN + ')이 베이스, 팽팽한 긴장!';
    html += '<div class="pv-memo">' + UI.esc(memo) + '</div>';
    html += '</div>';
    if (s.guitar) html += '<div class="pv-gtr">' + CP.Guitar.svg(base, { label: Th.chordName(base, key) }) + '</div>';
    html += '</div>';
    box.innerHTML = html;
  }

  /* ---------- 지금 진행 + 대리 후보 ---------- */
  function renderProg() {
    var key = kk(), s = st();
    var box = root.querySelector('#ch-prog');
    var html = '<div class="card lattice" style="padding:13px;margin-bottom:10px">';
    html += '<div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="sec-title" style="margin:0">' + icon('layers', 15) + (S.workingName || '지금 진행') + '</span>' +
      '<span class="sub">' + CP.App.keyName(key) + ' · ' + S.working.length + '코드</span></div>';
    if (!S.working.length) {
      html += '<div class="empty-box">확정하면 여기에 내 패턴이 쌓여요</div>';
    } else {
      html += '<div class="chipwrap" id="ch-prog-chips">';
      S.working.forEach(function (c, i) {
        var a = Th.analyze(c, key);
        var cls = 'chip ' + (s.hideColors ? 'hidecolor' : a.fn + (a.tone ? ' tone-' + a.tone : '')) + (S.swapIndex === i ? ' sel' : '');
        var label = UI.esc(Th.chordLabel(c, key));
        if (s.guitar) {
          html += '<span class="pchip ' + (S.swapIndex === i ? 'swapping' : '') + '"><button type="button" class="' + cls + '" data-act="chip" data-i="' + i + '">' + label + '</button>' +
            CP.Guitar.svg(c, { mini: true, label: Th.chordName(c, key) }) + '</span>';
        } else {
          html += '<button type="button" class="' + cls + '" data-act="chip" data-i="' + i + '">' + label + '</button>';
        }
      });
      html += '</div>';
    }
    /* 대리 후보 패널 */
    if (S.swapIndex >= 0 && S.working[S.swapIndex]) {
      var target = S.working[S.swapIndex];
      var ta = Th.analyze(target, key);
      var cands = Th.substituteCandidates(target, key);
      html += '<div class="subpanel"><div class="sp-title">' + icon('repeat', 13) + '<b>' + UI.esc(Th.chordLabel(target, key)) + '</b> 자리를 바꿀 대리 코드' + (ta.subs[0] ? ' · ' + UI.esc(ta.subs[0]) : '') + '</div>';
      if (!cands.length) html += '<div class="sub">바꿔 낄 대리 코드가 없어요</div>';
      html += '<div class="row-wrap">';
      cands.forEach(function (cd) {
        var ca = Th.analyze(cd, key);
        html += '<span class="cand-chip"><span class="chip sm ' + (s.hideColors ? 'hidecolor' : ca.fn + (ca.tone ? ' tone-' + ca.tone : '')) + '">' + UI.esc(Th.chordLabel(cd, key)) + '</span>' +
          '<span class="cand-lab">' + UI.esc(cd.label) + '</span>' +
          '<button type="button" class="btn btn-ghost btn-xs" data-act="subplay" data-r="' + cd.r + '" data-q="' + cd.q + '">듣기</button>' +
          '<button type="button" class="btn btn-gold btn-xs" data-act="subswap" data-i="' + S.swapIndex + '" data-r="' + cd.r + '" data-q="' + cd.q + '">교체</button></span>';
      });
      html += '</div><div class="row row-gap"><button type="button" class="btn btn-ghost btn-xs" data-act="subclose">닫기</button></div></div>';
    }
    html += '<div class="row row-gap" style="gap:6px;flex-wrap:wrap">';
    html += '<button type="button" class="btn btn-gold btn-sm" data-act="play">' + icon('play', 13) + '진행 듣기</button>';
    html += '<button type="button" class="btn btn-ghost btn-sm' + (S.undo.length ? '' : ' disabled') + '" data-act="undo">' + icon('undo', 13) + '되돌리기</button>';
    html += '<button type="button" class="btn btn-ghost btn-sm' + (S.working.length ? '' : ' disabled') + '" data-act="clear">비우기</button>';
    html += '<button type="button" class="btn btn-ghost btn-sm' + (S.working.length ? '' : ' disabled') + '" data-act="save">' + icon('save', 13) + '내 패턴으로 저장</button>';
    html += '<button type="button" class="btn btn-ghost btn-sm' + (S.working.length || S.sheet.melody.length ? '' : ' disabled') + '" data-act="midi">' + icon('midi', 13) + 'MIDI</button>';
    html += '</div></div>';
    box.innerHTML = html;
  }

  /* ---------- 퀴즈 ---------- */
  function startQuiz() {
    var key = kk();
    var pats = Th.PATTERNS.filter(function (p) { return p.chords.length >= 3; });
    var p = pats[Math.floor(Math.random() * pats.length)];
    var mi = 1 + Math.floor(Math.random() * (p.chords.length - 1));
    var correct = p.chords[mi];
    var pool = [];
    Th.diatonicList(key).forEach(function (d) { pool.push({ r: d.r, q: d.q }); });
    Th.PATTERNS.forEach(function (pp) { pp.chords.forEach(function (c) { pool.push(clone(c)); }); });
    var opts = [clone(correct)];
    var guard = 0;
    while (opts.length < 4 && guard < 400) {
      guard++;
      var cand = pool[Math.floor(Math.random() * pool.length)];
      if (opts.some(function (o) { return o.r === cand.r && o.q === cand.q; })) continue;
      opts.push(cand);
    }
    for (var i = opts.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
    S.quiz = {
      on: true, pattern: p, missingIdx: mi, correct: clone(correct), options: opts,
      answered: false, picked: -1, score: S.quiz.score || 0, total: S.quiz.total || 0
    };
  }
  function renderQuiz() {
    var box = root.querySelector('#ch-quiz');
    if (!S.quiz.on) { box.innerHTML = ''; return; }
    var key = kk(), q = S.quiz;
    var html = '<div class="card" style="padding:13px;margin-bottom:10px;border-color:var(--line)">';
    html += '<div class="row" style="justify-content:space-between"><span class="sec-title" style="margin:0">' + icon('quiz', 15) + '퀴즈 · 다음 코드 맞히기</span>' +
      '<span class="sub">정답 ' + q.score + '/' + q.total + '</span></div>';
    html += '<div class="chipwrap" style="margin:9px 0">';
    q.pattern.chords.forEach(function (c, i) {
      if (i === q.missingIdx) html += '<span class="chip ' + (q.answered ? Th.analyze(q.correct, key).fn : 'neutral') + ' sel">' + (q.answered ? UI.esc(Th.chordName(q.correct, key)) : '?') + '</span>';
      else html += '<span class="chip ' + (q.answered ? Th.analyze(c, key).fn : 'neutral') + '">' + UI.esc(Th.chordName(c, key)) + '</span>';
    });
    html += '</div>';
    html += '<div class="quiz-q" style="font-size:15px;margin:4px 0 10px">' + UI.esc(q.pattern.name) + ' — <b>?</b> 자리에 들어갈 코드는?</div>';
    html += '<div class="opts">';
    q.options.forEach(function (o, i) {
      var cls = 'opt';
      if (q.answered) {
        if (o.r === q.correct.r && o.q === q.correct.q) cls += ' ok';
        else if (i === q.picked) cls += ' no';
      }
      html += '<button type="button" class="' + cls + '" data-act="qz-ans" data-i="' + i + '"' + (q.answered ? ' disabled' : '') + '>' +
        '<span class="k">' + 'ABCD'.charAt(i) + '</span><span>' + UI.esc(Th.chordName(o, key)) + '</span></button>';
    });
    html += '</div>';
    if (q.answered) {
      var ok = q.picked >= 0 && q.options[q.picked].r === q.correct.r && q.options[q.picked].q === q.correct.q;
      var a = Th.analyze(q.correct, key);
      html += '<div class="feedback ' + (ok ? 'ok' : 'no') + '">' + icon(ok ? 'checkCircle' : 'info', 16) + '<div>' +
        (ok ? '<b>정답!</b> ' : '<b>아쉬워요.</b> ') + UI.esc(Th.chordName(q.correct, key)) + ' · ' + UI.esc(a.roman + ' · ' + a.info.role) + ' — ' + UI.esc(a.subs.join(' / ')) + '</div></div>';
    }
    html += '<div class="row row-gap" style="gap:6px;flex-wrap:wrap">';
    html += '<button type="button" class="btn btn-ghost btn-sm" data-act="qz-play">' + icon('play', 13) + '진행 듣기</button>';
    if (q.answered) html += '<button type="button" class="btn btn-gold btn-sm" data-act="qz-next">다음 문제</button>';
    html += '<button type="button" class="btn btn-ghost btn-sm" data-act="quiz">퀴즈 끄기</button>';
    html += '</div></div>';
    box.innerHTML = html;
  }

  /* ---------- 탭 ---------- */
  function renderTabs() {
    var tabs = [['patterns', '유명 패턴 15'], ['sheet', '악보'], ['hum', '흥얼거리기'], ['mine', '내 패턴']];
    var html = '';
    tabs.forEach(function (t) {
      html += '<button type="button" data-act="tab" data-t="' + t[0] + '" class="' + (S.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>';
    });
    root.querySelector('#ch-tabs').innerHTML = html;
    renderTabBody();
  }
  function renderTabBody() {
    var body = root.querySelector('#ch-tabbody');
    if (S.tab === 'patterns') body.innerHTML = patternsHTML();
    else if (S.tab === 'sheet') { body.innerHTML = sheetHTML(); }
    else if (S.tab === 'hum') { body.innerHTML = humHTML(); }
    else body.innerHTML = mineHTML();
  }

  function patternsHTML() {
    var key = kk(), s = st();
    var html = '<div class="sub" style="margin:0 2px 8px">카드를 누르면 진행이 바뀌고, 코드를 누르면 대리 코드를 바로 바꿔 들어요</div>';
    Th.PATTERNS.forEach(function (p, idx) {
      html += '<div class="pattern-card ' + (S.loadedPatternId === p.id ? 'loaded' : '') + '">';
      html += '<div class="pc-head"><span class="pc-no">' + pad2(idx + 1) + '</span><span class="pc-name">' + UI.esc(p.name) + '</span>' +
        '<button type="button" class="btn btn-ghost btn-xs" data-act="pattern" data-pid="' + p.id + '">불러오기</button></div>';
      html += '<div class="chipwrap">';
      p.chords.forEach(function (c, i) {
        var a = Th.analyze(c, key);
        html += '<button type="button" class="chip sm ' + (s.hideColors ? 'hidecolor' : a.fn) + '" data-act="patternchip" data-pid="' + p.id + '" data-i="' + i + '">' + UI.esc(Th.chordName(c, key)) + '</button>';
      });
      html += '</div></div>';
    });
    return html;
  }

  function mineHTML() {
    var key = kk(), list = Store.load().patterns;
    if (!list.length) return '<div class="empty-box">아직 저장한 패턴이 없어요.<br>진행을 만들고 <b>내 패턴으로 저장</b>을 눌러 보세요.</div>';
    var html = '<div class="list">';
    list.slice().reverse().forEach(function (p) {
      var sig = p.chords.map(function (c) { return Th.chordName(c, key); }).join(' · ');
      html += '<div class="list-row" style="align-items:center"><div class="grow" style="cursor:pointer" data-act="load-working" data-id="' + p.id + '">' +
        '<div class="list-title">' + UI.esc(p.name) + '</div><div class="list-sub">' + UI.esc(sig) + '</div></div>' +
        '<button type="button" class="btn btn-gold btn-xs" data-act="load-sheet" data-id="' + p.id + '">악보</button>' +
        '<button type="button" class="btn btn-ghost btn-xs" data-act="delete-saved" data-id="' + p.id + '">' + icon('trash', 13) + '</button></div>';
    });
    html += '</div>';
    return html;
  }

  /* ---------- 악보 (리드 시트) ---------- */
  var LETTER = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
  function diatonicStep(midi) { var oct = Math.floor(midi / 12) - 1; return oct * 7 + LETTER[((midi % 12) + 12) % 12]; }
  function staffY(midi) { return STAFF_BOT - (diatonicStep(midi) - 30) * 3.5; }

  function sheetSVG() {
    var sh = S.sheet, key = kk();
    var bars = sh.bars, barW = (SW - X0 - MR) / bars, beatW = barW / 4;
    var out = '<svg id="sheet-svg" class="sheet-svg" viewBox="0 0 ' + SW + ' ' + SHEET_H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="리드 시트">';
    /* 보표 5선 */
    for (var i = 0; i < 5; i++) {
      var y = STAFF_TOP + i * STAFF_GAP;
      out += '<line x1="' + X0 + '" y1="' + y + '" x2="' + (SW - MR) + '" y2="' + y + '" stroke="rgba(242,236,224,0.4)" stroke-width="1"/>';
    }
    /* 높은음자리표(모노라인) */
    out += '<g stroke="#D4B06A" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M29 63 C 35 64, 36 72, 30 78 C 25 83, 18 86, 18 93 C 18 100, 25 104, 31 100 C 36 96, 34 88, 26 88 C 20 88, 17 93, 20 97 C 22 100, 27 99, 27 95"/>' +
      '<path d="M29 63 L 29 105 C 29 111, 22 111, 21 106"/></g>';
    /* 마디선 */
    for (var b = 0; b <= bars; b++) {
      var x = X0 + b * barW;
      var thick = (b === bars) ? 2.4 : (b === 0 ? 1.8 : 1);
      out += '<line x1="' + x + '" y1="' + STAFF_TOP + '" x2="' + x + '" y2="' + STAFF_BOT + '" stroke="' + (b === bars ? '#D4B06A' : 'rgba(242,236,224,0.5)') + '" stroke-width="' + thick + '"/>';
    }
    /* 마디 탭 영역 + 번호 */
    for (var bb = 0; bb < bars; bb++) {
      var bx = X0 + bb * barW;
      out += '<rect data-act="se-bar" data-bar="' + bb + '" x="' + bx + '" y="' + (STAFF_TOP - 4) + '" width="' + barW + '" height="' + (STAFF_BOT - STAFF_TOP + 8) + '" fill="transparent" style="cursor:pointer"/>';
      var cur = sh.editBar === bb;
      out += '<g data-act="se-bar" data-bar="' + bb + '" style="cursor:pointer"><rect x="' + (bx + barW / 2 - 10) + '" y="' + (STAFF_BOT + 8) + '" width="20" height="14" rx="7" fill="' + (cur ? 'rgba(212,176,106,0.3)' : 'rgba(14,21,37,0.8)') + '" stroke="' + (cur ? '#D4B06A' : 'rgba(206,174,108,0.3)') + '" stroke-width="1"/>' +
        '<text x="' + (bx + barW / 2) + '" y="' + (STAFF_BOT + 18.5) + '" text-anchor="middle" font-size="9" fill="' + (cur ? '#EBD49B' : '#9BA6B8') + '">' + (bb + 1) + '</text></g>';
    }
    /* 멜로디 음 */
    sh.melody.forEach(function (n) {
      if (n.beat >= bars * 4) return;
      var nx = X0 + n.beat * beatW + 4;
      var ny = Math.max(20, Math.min(120, staffY(n.midi)));
      var step = diatonicStep(n.midi);
      if (step <= 28) {
        for (var k = 1; k <= Math.floor((30 - step) / 2); k++) {
          var ly = STAFF_BOT + 7 * k;
          out += '<line x1="' + (nx - 8) + '" y1="' + ly + '" x2="' + (nx + 8) + '" y2="' + ly + '" stroke="rgba(242,236,224,0.55)" stroke-width="1"/>';
        }
      } else if (step >= 42) {
        for (var k2 = 42; k2 <= step; k2 += 2) {
          var ly2 = STAFF_BOT - (k2 - 30) * 3.5;
          out += '<line x1="' + (nx - 8) + '" y1="' + ly2 + '" x2="' + (nx + 8) + '" y2="' + ly2 + '" stroke="rgba(242,236,224,0.55)" stroke-width="1"/>';
        }
      }
      out += '<g><ellipse cx="' + nx + '" cy="' + ny + '" rx="4.2" ry="3.1" transform="rotate(-18 ' + nx + ' ' + ny + ')" fill="#F2ECE0"/>';
      if (n.dur < 4) out += '<line x1="' + (nx + 4) + '" y1="' + ny + '" x2="' + (nx + 4) + '" y2="' + (ny - 17) + '" stroke="#F2ECE0" stroke-width="1.2"/>';
      out += '</g>';
    });
    /* 코드 칩 + 로마숫자 */
    sh.chords.forEach(function (c, idx) {
      if (c.beat >= bars * 4) return;
      var a = Th.analyze(c, key);
      var label = Th.chordName(c, key);
      var cw = Math.max(26, Math.min(barW - 2, label.length * 6.4 + 10));
      var cx = X0 + c.beat * beatW + 1;
      if (cx + cw > SW - MR) cx = SW - MR - cw;
      var sel = sh.selIdx === idx;
      var col = a.info.color;
      out += '<g data-sc="' + idx + '" style="cursor:grab">';
      out += '<rect x="' + cx + '" y="30" width="' + cw + '" height="17" rx="5" fill="' + col + '" fill-opacity="0.42" stroke="' + (sel ? '#EBD49B' : col) + '" stroke-width="' + (sel ? 2 : 1.1) + '"/>';
      out += '<text x="' + (cx + cw / 2) + '" y="42" text-anchor="middle" font-size="10" font-weight="700" fill="#F7F3EA">' + UI.esc(label) + '</text>';
      out += '<text x="' + (cx + cw / 2) + '" y="22" text-anchor="middle" font-size="8.5" fill="#D4B06A" font-family="Georgia, serif">' + UI.esc(a.roman) + '</text>';
      out += '</g>';
    });
    out += '</svg>';
    return out;
  }

  function sheetHTML() {
    var sh = S.sheet, key = kk(), s = st();
    var html = '<div class="row" style="justify-content:space-between;margin-bottom:8px;gap:6px;flex-wrap:wrap">';
    html += '<div class="seg">';
    [1, 2, 4, 8].forEach(function (n) { html += '<button type="button" data-act="sheet-bars" data-n="' + n + '" class="' + (sh.bars === n ? 'on' : '') + '">' + n + '마디</button>'; });
    html += '</div>';
    html += '<button type="button" class="btn btn-gold btn-sm" data-act="sheet-load">' + icon('staff', 14) + '진행 올리기</button>';
    html += '</div>';
    html += '<div class="sheet-box">' + sheetSVG() + '</div>';
    html += '<div class="row row-gap row-wrap" style="gap:6px">';
    html += '<button type="button" class="btn btn-ghost btn-sm" data-act="sheet-play">' + icon('play', 13) + '악보 듣기</button>';
    html += '<button type="button" class="btn btn-ghost btn-sm" data-act="sheet-png">' + icon('download', 13) + 'PNG 저장</button>';
    html += '<button type="button" class="btn btn-ghost btn-sm" data-act="sheet-share">' + icon('share', 13) + '공유</button>';
    html += '</div>';
    html += '<div class="sub" style="margin-top:6px;line-height:1.5">코드를 좌우로 끌면 박이 움직여요 · 길게 누르면 복사·반복·삭제 · 마디 번호를 누르면 그 마디를 편집해요</div>';

    /* 편집 패드 */
    if (sh.editBar != null) {
      var b = sh.editBar;
      var inBar = [];
      sh.chords.forEach(function (c, i) { if (Math.floor(c.beat / 4) === b) inBar.push({ c: c, i: i }); });
      inBar.sort(function (x, y) { return x.c.beat - y.c.beat; });
      html += '<div class="sheet-edit"><div class="se-head">' + icon('edit', 13) + '<b>' + (b + 1) + '번째 마디</b> 편집 · 코드 ' + inBar.length + '개</div>';
      if (!inBar.length) html += '<div class="sub" style="margin-bottom:6px">이 마디는 비어 있어요.</div>';
      inBar.forEach(function (it) {
        var c = it.c, a = Th.analyze(c, key);
        var beatInBar = (c.beat - b * 4);
        html += '<div class="row" style="gap:5px;margin-bottom:6px;flex-wrap:wrap">';
        html += '<span class="chip sm ' + (s.hideColors ? 'hidecolor' : a.fn) + '">' + UI.esc(Th.chordName(c, key)) + '</span>';
        html += '<span class="sub" style="min-width:48px">' + (Math.floor(beatInBar) + 1) + '박' + ((beatInBar % 1) ? '½' : '') + ' · ' + UI.esc(a.roman) + '</span>';
        html += '<button type="button" class="btn btn-ghost btn-xs" data-act="sc-nudge" data-i="' + it.i + '" data-d="-0.5">−½박</button>';
        html += '<button type="button" class="btn btn-ghost btn-xs" data-act="sc-nudge" data-i="' + it.i + '" data-d="0.5">+½박</button>';
        html += '<button type="button" class="btn btn-ghost btn-xs" data-act="sc-copy" data-i="' + it.i + '">' + icon('copy', 12) + '</button>';
        html += '<button type="button" class="btn btn-ghost btn-xs" data-act="sc-repeat" data-i="' + it.i + '">' + icon('repeat', 12) + '</button>';
        html += '<button type="button" class="btn btn-ghost btn-xs" data-act="sc-del" data-i="' + it.i + '">' + icon('trash', 12) + '</button>';
        html += '</div>';
      });
      html += '<div class="row row-gap" style="gap:6px;flex-wrap:wrap">';
      if (S.selected) html += '<button type="button" class="btn btn-gold btn-xs" data-act="sheet-add">' + icon('plus', 12) + UI.esc(Th.chordName(S.selected, key)) + ' 넣기</button>';
      if (sh.clip) html += '<button type="button" class="btn btn-ghost btn-xs" data-act="sheet-paste">' + icon('copy', 12) + UI.esc(Th.chordName(sh.clip, key)) + ' 붙여넣기</button>';
      html += '<button type="button" class="btn btn-ghost btn-xs" data-act="se-close">닫기</button>';
      html += '</div></div>';
    }
    return html;
  }

  function renderSheetBody() {
    if (S.tab !== 'sheet') return;
    var body = root.querySelector('#ch-tabbody');
    if (body) body.innerHTML = sheetHTML();
  }

  function loadToSheet(chords) {
    if (!chords || !chords.length) { UI.toast('올릴 진행이 없어요'); return; }
    var n = chords.length;
    var bars = n <= 1 ? 1 : (n <= 2 ? 2 : (n <= 4 ? 4 : 8));
    var per = (bars * 4) / n;
    S.sheet.bars = bars;
    S.sheet.chords = chords.map(function (c, i) { return { beat: Math.round(i * per * 2) / 2, r: c.r, q: c.q }; });
    S.sheet.selIdx = -1;
    S.sheet.editBar = null;
    S.tab = 'sheet';
  }
  function freeBeat(from, maxBeat) {
    var b = Math.min(maxBeat, Math.max(0, from));
    for (var guard = 0; guard < 32; guard++) {
      var taken = false;
      for (var i = 0; i < S.sheet.chords.length; i++) {
        if (Math.abs(S.sheet.chords[i].beat - b) < 0.4) { taken = true; break; }
      }
      if (!taken) return b;
      b += 0.5;
      if (b > maxBeat) return null;
    }
    return null;
  }

  function openChordMenu(idx) {
    var key = kk(), c = S.sheet.chords[idx];
    if (!c) return;
    var a = Th.analyze(c, key);
    UI.modal({
      title: Th.chordName(c, key) + ' · ' + a.roman,
      html: '<div class="sub">' + UI.esc(a.info.name + ' · ' + a.info.role + ' — ' + a.subs.join(' / ')) + '</div>',
      actions: [
        { label: '복사', icon: 'copy', cls: 'btn-ghost', onClick: function (close) { S.sheet.clip = clone(c); close(); renderSheetBody(); UI.toast('복사했어요'); } },
        { label: '반복', icon: 'repeat', cls: 'btn-ghost', onClick: function (close) { close(); repeatChord(idx); } },
        { label: '삭제', icon: 'trash', cls: 'btn-red', onClick: function (close) { close(); S.sheet.chords.splice(idx, 1); S.sheet.selIdx = -1; renderSheetBody(); } }
      ]
    });
  }
  function repeatChord(idx) {
    var c = S.sheet.chords[idx];
    if (!c) return;
    var nb = freeBeat(c.beat + 1, S.sheet.bars * 4 - 0.5);
    if (nb == null) { UI.toast('악보에 빈 자리가 없어요'); return; }
    S.sheet.chords.push({ beat: nb, r: c.r, q: c.q });
    renderSheetBody();
  }

  /* ---------- 악보 PNG ---------- */
  function sheetBlob(cb) {
    var svgEl = root.querySelector('#sheet-svg');
    if (!svgEl) { cb(null); return; }
    var clone = svgEl.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', '1080');
    clone.setAttribute('height', String(Math.round(1080 * SHEET_H / SW)));
    var data = new XMLSerializer().serializeToString(clone);
    var img = new Image();
    img.onload = function () {
      var W = 1080, H = Math.round(1080 * SHEET_H / SW);
      var pad = 46;
      var cv = document.createElement('canvas');
      cv.width = W; cv.height = H + pad * 2 + 64;
      var g = cv.getContext('2d');
      var grad = g.createLinearGradient(0, 0, W, cv.height);
      grad.addColorStop(0, '#16223c'); grad.addColorStop(1, '#0c1322');
      g.fillStyle = grad; g.fillRect(0, 0, cv.width, cv.height);
      g.strokeStyle = 'rgba(206,174,108,0.55)'; g.lineWidth = 2; g.strokeRect(14, 14, cv.width - 28, cv.height - 28);
      g.fillStyle = '#EBD49B'; g.font = '700 26px Georgia, serif'; g.textAlign = 'left';
      g.fillText('CHORD PALETTE', pad, pad - 8);
      g.fillStyle = '#9BA6B8'; g.font = '18px sans-serif'; g.textAlign = 'right';
      g.fillText(CP.App.keyName(kk()) + ' · ' + S.sheet.bars + '마디', W - pad, pad - 8);
      g.drawImage(img, pad, pad, W - pad * 2, H);
      g.fillStyle = 'rgba(212,176,106,0.75)'; g.font = '18px sans-serif'; g.textAlign = 'center';
      g.fillText('CHORD PALETTE · 연호 스튜디오', W / 2, cv.height - 26);
      cv.toBlob(function (blob) { cb(blob, cv); }, 'image/png');
    };
    img.onerror = function () { cb(null); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(data);
  }
  function saveSheetPng() {
    sheetBlob(function (blob) {
      if (!blob) { UI.toast('이미지를 만들지 못했어요'); return; }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a'); a.href = url; a.download = 'code-palette-leadsheet.png';
      document.body.appendChild(a); a.click();
      setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1200);
      UI.toast('악보 이미지를 저장했어요');
    });
  }
  function shareSheet() {
    sheetBlob(function (blob) {
      if (!blob) { UI.toast('이미지를 만들지 못했어요'); return; }
      try {
        var file = new File([blob], 'code-palette-leadsheet.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: 'CHORD PALETTE 리드 시트' }).catch(function () {});
        } else { saveSheetPng(); }
      } catch (e) { saveSheetPng(); }
    });
  }

  /* ---------- 흥얼거리기 ---------- */
  function humFit(note) {
    var key = kk(), s = st();
    var working = S.working.length ? S.working : [{ r: key.root, q: 'maj' }];
    var beatDur = 60 / (s.tempo || 84);
    var beat = note.start / beatDur;
    var idx = Math.floor(beat / 4) % working.length;
    var chord = working[idx];
    var tones = Th.QUAL[chord.q].intervals.map(function (iv) { return (chord.r + iv) % 12; });
    var pc = ((note.midi % 12) + 12) % 12;
    if (tones.indexOf(pc) >= 0) return 'tonic';
    for (var i = 0; i < tones.length; i++) if ((pc - tones[i] + 12) % 12 === 1) return 'clash';
    var rel = (pc - chord.r + 12) % 12;
    var steps = key.mode === 'minor' ? Th.MINOR_STEPS : Th.MAJOR_STEPS;
    var inScale = steps.some(function (st2) { return (key.root + st2) % 12 === pc; });
    if ([2, 5, 9].indexOf(rel) >= 0 || inScale) return 'tension';
    return 'odd';
  }

  function humHTML() {
    var h = S.hum;
    var html = '<div class="hum-wrap">';
    html += '<div class="panel" style="margin:0"><div class="row" style="gap:12px;align-items:center">';
    html += '<button type="button" class="mic-btn ' + (h.recording ? 'rec' : '') + '" data-act="' + (h.recording ? 'hum-stop' : 'hum-start') + '" aria-label="' + (h.recording ? '흥얼거리기 멈추기' : '흥얼거리기 시작') + '">' + icon('mic', 28) + '</button>';
    html += '<div class="grow" style="flex:1;min-width:0"><div class="hum-note-now" id="hum-now">' + (h.recording && h.liveMidi ? midiName(h.liveMidi) : '·') + '</div>' +
      '<div class="sub" style="text-align:center">' + (h.recording ? '듣고 있어요 · 멜로디를 흥얼거려 보세요' : (h.notes.length ? h.notes.length + '개 음을 적었어요' : '마이크를 누르고 멜로디를 흥얼거려 보세요')) + '</div></div>';
    html += '</div></div>';
    if (h.notes.length) {
      /* 피아노롤 */
      var minM = 127, maxM = 0, maxEnd = 0;
      h.notes.forEach(function (n) { minM = Math.min(minM, n.midi); maxM = Math.max(maxM, n.midi); maxEnd = Math.max(maxEnd, n.start + n.dur); });
      var lo = minM - 2, hi = maxM + 2;
      if (hi - lo < 11) { var mid0 = Math.round((lo + hi) / 2); lo = mid0 - 5; hi = mid0 + 6; }
      var rows = hi - lo + 1;
      var total = Math.max(6, Math.ceil(maxEnd * 1.15));
      var htmlNotes = '';
      var bd = 60 / (st().tempo || 84);
      /* 코드 경계선 */
      for (var s = 0; s < total; s += bd * 4) {
        var pct = (s / total) * 100;
        if (pct > 0.5 && pct < 99) htmlNotes += '<div class="pr-bar-line" style="left:' + pct.toFixed(2) + '%"></div>';
      }
      h.notes.forEach(function (n, i) {
        var fit = humFit(n);
        var top = ((hi - n.midi) / rows) * 100;
        var left = (n.start / total) * 100;
        var w = Math.max(3, (n.dur / total) * 100);
        var hgt = 100 / rows - 0.6;
        htmlNotes += '<div class="pr-note ' + fit + (h.sel === i ? ' sel' : '') + '" data-hn="' + i + '" style="left:' + left.toFixed(2) + '%;top:' + top.toFixed(2) + '%;width:' + w.toFixed(2) + '%;height:' + hgt.toFixed(2) + '%">' + UI.esc(Th.noteName(((n.midi % 12) + 12) % 12, kk())) + '</div>';
      });
      /* 음이름 라벨 */
      var labelStep = rows > 16 ? 4 : 2;
      for (var m = hi; m >= lo; m--) {
        if (m % labelStep !== 0) continue;
        var ty = ((hi - m + 0.5) / rows) * 100;
        htmlNotes += '<div class="pr-label" style="top:' + ty.toFixed(2) + '%">' + UI.esc(midiName(m)) + '</div>';
      }
      html += '<div class="pianoroll" id="hum-roll" data-rows="' + rows + '" data-lo="' + lo + '" data-hi="' + hi + '">' + htmlNotes + '</div>';
      html += '<div class="hum-legend"><span><i style="background:#7FAAD0"></i>파랑 코드톤</span><span><i style="background:#7FB99A"></i>초록 텐션</span><span><i style="background:#A98FCB"></i>보라 색다른 음</span><span><i style="background:#D0787C"></i>빨강 충돌</span></div>';
      html += '<div class="row row-wrap" style="gap:6px">';
      if (h.sel >= 0 && h.notes[h.sel]) {
        html += '<button type="button" class="btn btn-ghost btn-sm" data-act="note-up">' + icon('arrowUp', 13) + '반음 올리기</button>';
        html += '<button type="button" class="btn btn-ghost btn-sm" data-act="note-down">' + icon('arrowDown', 13) + '반음 내리기</button>';
        html += '<button type="button" class="btn btn-ghost btn-sm" data-act="note-del">' + icon('trash', 13) + '음 지우기</button>';
      }
      html += '</div>';
      html += '<div class="row row-gap" style="gap:6px;flex-wrap:wrap">';
      html += '<button type="button" class="btn btn-gold btn-sm" data-act="hum-play">' + icon('play', 13) + '코드와 함께 듣기</button>';
      html += '<button type="button" class="btn btn-ghost btn-sm" data-act="hum-to-sheet">' + icon('staff', 13) + '악보로 보내기</button>';
      html += '<button type="button" class="btn btn-ghost btn-sm" data-act="hum-clear">' + icon('trash', 13) + '지우기</button>';
      html += '</div>';
    }
    html += '</div>';
    return html;
  }
  function renderHumBody() {
    if (S.tab !== 'hum') return;
    var body = root.querySelector('#ch-tabbody');
    if (body) body.innerHTML = humHTML();
  }

  function closePending() {
    var p = S.hum.pending; if (!p) return;
    var dur = Math.max(0.12, p.last - p.start + 0.08);
    S.hum.notes.push({ start: Math.max(0, p.start), dur: dur, midi: p.midi });
    S.hum.pending = null;
  }
  function humTick() {
    if (!S.hum.recording) return;
    var an = S.hum.an;
    if (!an) return;
    an.getFloatTimeDomainData(S.hum.buf);
    var ac = CP.Audio.ctx();
    var res = ac ? CP.Audio.detectPitch(S.hum.buf, ac.sampleRate) : null;
    var t = (performance.now() - S.hum.startTs) / 1000;
    if (res) {
      S.hum.liveMidi = res.midi;
      if (S.hum.pending && S.hum.pending.midi === res.midi) S.hum.pending.last = t;
      else { closePending(); S.hum.pending = { midi: res.midi, start: t, last: t }; }
    } else if (S.hum.pending && t - S.hum.pending.last > 0.28) {
      closePending(); S.hum.liveMidi = null;
    }
    var el = root && root.querySelector('#hum-now');
    if (el) el.textContent = S.hum.liveMidi ? midiName(S.hum.liveMidi) : '·';
    S.hum.timer = setTimeout(humTick, 45);
  }
  function startHum() {
    if (S.hum.recording) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { UI.toast('이 기기에서는 마이크를 쓸 수 없어요'); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var ac = CP.Audio.ensure();
      if (!ac) { UI.toast('오디오를 열 수 없어요'); stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      var src = ac.createMediaStreamSource(stream);
      var an = ac.createAnalyser(); an.fftSize = 2048;
      src.connect(an);
      S.hum.recording = true; S.hum.stream = stream; S.hum.src = src; S.hum.an = an;
      S.hum.buf = new Float32Array(an.fftSize);
      S.hum.startTs = performance.now(); S.hum.pending = null; S.hum.notes = []; S.hum.sel = -1; S.hum.liveMidi = null;
      renderHumBody();
      humTick();
    }).catch(function () { UI.toast('마이크 권한이 필요해요'); });
  }
  function stopHum() {
    if (!S.hum.recording) return;
    closePending();
    S.hum.recording = false;
    clearTimeout(S.hum.timer);
    try { S.hum.src.disconnect(); S.hum.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    S.hum.liveMidi = null;
    renderHumBody();
    UI.toast(S.hum.notes.length ? S.hum.notes.length + '개의 음을 적었어요' : '음이 잘 안 들렸어요 · 더 가까이서 불러 보세요');
  }
  function sendHumToSheet() {
    if (!S.hum.notes.length) return;
    var bd = 60 / (st().tempo || 84);
    S.sheet.melody = S.hum.notes.map(function (n) { return { beat: Math.round((n.start / bd) * 4) / 4, dur: Math.max(0.25, Math.round((n.dur / bd) * 4) / 4), midi: n.midi }; });
    var maxBeat = 0;
    S.sheet.melody.forEach(function (n) { maxBeat = Math.max(maxBeat, n.beat + n.dur); });
    while (S.sheet.bars * 4 < maxBeat && S.sheet.bars < 8) S.sheet.bars = S.sheet.bars === 1 ? 2 : (S.sheet.bars === 2 ? 4 : 8);
    if (!S.sheet.chords.length) loadToSheet(S.working);
    S.tab = 'sheet';
    renderTabs();
    UI.toast('악보에 멜로디를 올렸어요');
  }

  /* ---------- MIDI ---------- */
  function exportMidi() {
    var bpm = st().tempo || 84;
    var chords = S.working.map(function (c, i) { return { notes: Th.voicing(c), startBeat: i * 4, durBeats: 4 }; });
    var melody = [];
    if (S.sheet.melody.length) melody = S.sheet.melody.map(function (n) { return { startBeat: n.beat, durBeats: n.dur, midi: n.midi }; });
    else if (S.hum.notes.length) { var bd = 60 / bpm; melody = S.hum.notes.map(function (n) { return { startBeat: n.start / bd, durBeats: Math.max(0.15, n.dur / bd), midi: n.midi }; }); }
    var data = CP.MIDI.build({ bpm: bpm, title: 'CHORD PALETTE — ' + (S.workingName || 'Chords'), chords: chords, drums: [], melody: melody });
    CP.MIDI.download(data, 'code-palette-chords.mid');
    UI.toast('MIDI 파일을 내려받았어요 · 코드·드럼·멜로디 트랙');
  }

  /* ---------- 전체 렌더 ---------- */
  function renderAll() {
    renderCtrl(); renderQuiz(); renderPads(); renderPreview(); renderProg(); renderTabs(); updatePlayer();
  }
  function renderPadsAndPreview() { renderPads(); renderPreview(); updatePlayer(); }

  /* ---------- 이벤트 ---------- */
  function playPad(c) {
    var s = st();
    var cc = { r: c.r, q: c.q, inv: S.inv };
    var v = Th.voicing(cc);
    CP.Audio.previewChord(v, s.style, { bpm: s.tempo, beats: 4, bass: s.bass ? v[0] - 12 : null });
  }

  function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t || !root.contains(t)) return;
    var act = t.getAttribute('data-act');

    if (act === 'goto-combine') { CP.App.go('combine'); return; }
    if (act === 'keymode') { setSt({ keyMode: t.getAttribute('data-v') }); S.selected = null; S.swapIndex = -1; renderAll(); return; }
    if (act === 'recmode') { setSt({ recOnly: t.getAttribute('data-v') === 'rec' }); renderCtrl(); renderPads(); return; }
    if (act === 'style') { var v = t.getAttribute('data-v'); setSt({ style: v }); renderCtrl(); if (S.selected) playPad(S.selected); updatePlayer(); return; }
    if (act === 'timbre') {
      var tv = t.getAttribute('data-v') === 'guitar' ? 'guitar' : 'ep';
      setSt({ timbre: tv });
      CP.Audio.setTimbre(tv);
      renderCtrl();
      if (S.selected) playPad(S.selected);
      UI.toast(tv === 'guitar' ? '어쿠스틱 기타 음색으로 바꿨어요' : '따뜻한 EP 음색으로 바꿨어요');
      return;
    }
    if (act === 'toggle') {
      var key2 = t.getAttribute('data-kk'); var s0 = st();
      var patch = {}; patch[key2] = !s0[key2]; setSt(patch);
      renderCtrl(); renderPads(); renderPreview(); renderProg(); updatePlayer();
      if (key2 === 'guitar' && !st().guitar) UI.toast('기타 운지 숨김');
      return;
    }
    if (act === 'quiz') { if (S.quiz.on) { S.quiz.on = false; } else { startQuiz(); } renderCtrl(); renderQuiz(); renderPads(); return; }
    if (act === 'qz-ans') {
      if (S.quiz.answered) return;
      var oi = Number(t.getAttribute('data-i'));
      S.quiz.picked = oi;
      S.quiz.answered = true;
      var ok = S.quiz.options[oi].r === S.quiz.correct.r && S.quiz.options[oi].q === S.quiz.correct.q;
      S.quiz.total++; if (ok) S.quiz.score++;
      renderQuiz();
      return;
    }
    if (act === 'qz-next') { var sc = S.quiz.score, tot = S.quiz.total; startQuiz(); S.quiz.score = sc; S.quiz.total = tot; renderQuiz(); renderPads(); return; }
    if (act === 'qz-play') { CP.Audio.ensure(); var ps = koSeqForPattern(S.quiz.pattern); CP.Audio.Transport.play(ps); return; }

    if (act === 'pad') {
      var c = { r: Number(t.getAttribute('data-r')), q: t.getAttribute('data-q') };
      var wasSame = same(S.selected, c);
      S.selected = c; S.inv = 0;
      playPad(c);
      renderPads(); renderPreview();
      CP.App.sayOneLiner(c);   /* v3: 포스트잇 한 줄 설명 */
      return;
    }
    if (act === 'inv') {
      S.inv = Number(t.getAttribute('data-i'));
      renderPreview();
      if (S.selected) playPad(S.selected);
      return;
    }
    if (act === 'preview-play') { if (S.selected) playPad(S.selected); return; }
    if (act === 'confirm') {
      if (!S.selected) return;
      pushUndo();
      S.working.push(clone(S.selected));
      S.loadedPatternId = null; S.workingName = '내 패턴';
      renderProg(); updatePlayer();
      UI.toast(Th.chordName(S.selected, kk()) + ' 추가 · 진행 ' + S.working.length + '코드');
      return;
    }
    if (act === 'chip') {
      var idx = Number(t.getAttribute('data-i'));
      S.swapIndex = (S.swapIndex === idx) ? -1 : idx;
      renderProg();
      return;
    }
    if (act === 'subclose') { S.swapIndex = -1; renderProg(); return; }
    if (act === 'subplay') {
      var cd = { r: Number(t.getAttribute('data-r')), q: t.getAttribute('data-q') };
      var ss = st(); var vv = Th.voicing(cd);
      CP.Audio.previewChord(vv, ss.style, { bpm: ss.tempo, beats: 4, bass: ss.bass ? vv[0] - 12 : null });
      return;
    }
    if (act === 'subswap') {
      var si = Number(t.getAttribute('data-i'));
      var sw = { r: Number(t.getAttribute('data-r')), q: t.getAttribute('data-q') };
      if (!S.working[si]) return;
      pushUndo();
      S.working[si] = sw;
      S.swapIndex = -1;
      S.loadedPatternId = null; S.workingName = '내 패턴';
      renderProg(); updatePlayer();
      UI.toast(Th.chordName(sw, kk()) + ' 로 바꿨어요');
      var sf = st(); var v2 = Th.voicing(sw);
      CP.Audio.previewChord(v2, sf.style, { bpm: sf.tempo, beats: 4, bass: sf.bass ? v2[0] - 12 : null });
      return;
    }
    if (act === 'play') { CP.App.playPlayer(); return; }
    if (act === 'undo') {
      if (!S.undo.length) return;
      S.working = JSON.parse(S.undo.pop());
      renderProg(); updatePlayer();
      return;
    }
    if (act === 'clear') { pushUndo(); S.working = []; S.workingName = '내 패턴'; S.loadedPatternId = null; S.swapIndex = -1; renderProg(); updatePlayer(); return; }
    if (act === 'save') { doSave(); return; }
    if (act === 'midi') { exportMidi(); return; }

    if (act === 'tab') { S.tab = t.getAttribute('data-t'); renderTabs(); return; }
    if (act === 'pattern') {
      var pid = t.getAttribute('data-pid');
      loadPattern(pid);
      renderTabBody(); renderProg(); updatePlayer();
      CP.App.playPlayer();
      UI.toast(Th.PATTERNS.filter(function (x) { return x.id === pid; })[0].name + ' 불러왔어요');
      return;
    }
    if (act === 'patternchip') {
      var pid2 = t.getAttribute('data-pid'), pi = Number(t.getAttribute('data-i'));
      loadPattern(pid2);
      S.swapIndex = pi;
      renderTabBody(); renderProg(); updatePlayer();
      return;
    }
    if (act === 'load-working') {
      var sp = findSaved(t.getAttribute('data-id')); if (!sp) return;
      pushUndo(); S.working = sp.chords.map(clone); S.workingName = sp.name; S.loadedPatternId = null; S.swapIndex = -1;
      renderProg(); renderTabBody(); updatePlayer(); UI.toast('불러왔어요'); return;
    }
    if (act === 'load-sheet') {
      var sp2 = findSaved(t.getAttribute('data-id')); if (!sp2) return;
      loadToSheet(sp2.chords);
      renderTabs(); UI.toast('악보에 올렸어요');
      return;
    }
    if (act === 'delete-saved') {
      var did = t.getAttribute('data-id');
      var s1 = Store.load(); s1.patterns = s1.patterns.filter(function (p) { return p.id !== did; }); Store.save();
      renderTabBody(); UI.toast('삭제했어요'); return;
    }

    /* 악보 */
    if (act === 'sheet-bars') { S.sheet.bars = Number(t.getAttribute('data-n')); S.sheet.editBar = null; S.sheet.selIdx = -1; renderSheetBody(); return; }
    if (act === 'sheet-load') { loadToSheet(S.working); renderTabs(); UI.toast('진행을 악보에 올렸어요'); return; }
    if (act === 'sheet-play') { S.playingSheet = true; CP.App.playPlayer(); S.playingSheet = false; return; }
    if (act === 'sheet-png') { saveSheetPng(); return; }
    if (act === 'sheet-share') { shareSheet(); return; }
    if (act === 'se-bar') { var bi = Number(t.getAttribute('data-bar')); S.sheet.editBar = (S.sheet.editBar === bi) ? null : bi; renderSheetBody(); return; }
    if (act === 'se-close') { S.sheet.editBar = null; renderSheetBody(); return; }
    if (act === 'sc-nudge') {
      var ci = Number(t.getAttribute('data-i')), dd = Number(t.getAttribute('data-d'));
      var ch = S.sheet.chords[ci]; if (!ch) return;
      ch.beat = Math.max(0, Math.min(S.sheet.bars * 4 - 0.5, Math.round((ch.beat + dd) * 2) / 2));
      S.sheet.selIdx = ci; renderSheetBody(); return;
    }
    if (act === 'sc-copy') { var cc = S.sheet.chords[Number(t.getAttribute('data-i'))]; if (cc) { S.sheet.clip = clone(cc); UI.toast('복사했어요'); renderSheetBody(); } return; }
    if (act === 'sc-repeat') { repeatChord(Number(t.getAttribute('data-i'))); return; }
    if (act === 'sc-del') {
      var di = Number(t.getAttribute('data-i'));
      S.sheet.chords.splice(di, 1); S.sheet.selIdx = -1; renderSheetBody(); return;
    }
    if (act === 'sheet-add') {
      if (!S.selected) return;
      var base = (S.sheet.editBar != null ? S.sheet.editBar : 0) * 4;
      var nb = freeBeat(base, S.sheet.bars * 4 - 0.5);
      if (nb == null) { UI.toast('이 마디에 빈 자리가 없어요'); return; }
      S.sheet.chords.push({ beat: nb, r: S.selected.r, q: S.selected.q });
      renderSheetBody(); return;
    }
    if (act === 'sheet-paste') {
      if (!S.sheet.clip) return;
      var base2 = (S.sheet.editBar != null ? S.sheet.editBar : 0) * 4;
      var nb2 = freeBeat(base2, S.sheet.bars * 4 - 0.5);
      if (nb2 == null) { UI.toast('빈 자리가 없어요'); return; }
      S.sheet.chords.push({ beat: nb2, r: S.sheet.clip.r, q: S.sheet.clip.q });
      renderSheetBody(); return;
    }

    /* 흥얼거리기 */
    if (act === 'hum-start') { startHum(); return; }
    if (act === 'hum-stop') { stopHum(); return; }
    if (act === 'hum-play') {
      if (!S.hum.notes.length) return;
      S.playingHum = true; CP.App.playPlayer(); S.playingHum = false; return;
    }
    if (act === 'hum-to-sheet') { sendHumToSheet(); return; }
    if (act === 'hum-clear') { S.hum.notes = []; S.hum.sel = -1; renderHumBody(); return; }
    if (act === 'note-up') { if (S.hum.notes[S.hum.sel]) { S.hum.notes[S.hum.sel].midi += 1; renderHumBody(); } return; }
    if (act === 'note-down') { if (S.hum.notes[S.hum.sel]) { S.hum.notes[S.hum.sel].midi -= 1; renderHumBody(); } return; }
    if (act === 'note-del') { if (S.hum.sel >= 0) { S.hum.notes.splice(S.hum.sel, 1); S.hum.sel = -1; renderHumBody(); } return; }
  }

  function koSeqForPattern(p) {
    var s = st();
    var events = [];
    p.chords.forEach(function (c, i) { events.push({ beat: i * 4, notes: Th.voicing(c), style: s.style, beats: 4, bass: null }); });
    return { bpm: s.tempo, bars: p.chords.length, loop: true, events: events, metronome: false };
  }
  function findSaved(id) { var l = Store.load().patterns; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }

  function doSave() {
    if (!S.working.length) { UI.toast('진행이 비어 있어요'); return; }
    var stt = Store.load();
    var name;
    if (S.loadedPatternId) {
      var pn = null; Th.PATTERNS.forEach(function (x) { if (x.id === S.loadedPatternId) pn = x.name; });
      name = (pn || '진행') + ' 변형';
    } else if (S.workingName && S.workingName !== '내 패턴') name = S.workingName;
    else name = '내 패턴 ' + (stt.patterns.length + 1);
    var rec = { id: Store.uid('pat'), name: name, chords: S.working.map(clone), bpm: st().tempo, createdAt: Date.now() };
    stt.patterns.push(rec);
    Store.log('pattern', '화음 패턴 저장', name + ' · ' + rec.chords.map(function (c) { return Th.chordName(c, kk()); }).join(' '));
    Store.save();
    if (S.tab === 'mine') renderTabBody();
    UI.modal({
      title: '저장했어요 · ' + name,
      html: '<div class="sub">이 진행을 악보에 올리겠습니까?</div>',
      actions: [
        { label: '악보에 올리기', icon: 'staff', cls: 'btn-gold', onClick: function (close) { close(); loadToSheet(rec.chords); S.tab = 'sheet'; renderTabs(); } },
        { label: '나중에', cls: 'btn-ghost', onClick: function (close) { close(); } }
      ]
    });
  }

  function onChange(e) {
    if (e.target && e.target.id === 'ch-key') {
      setSt({ keyRoot: Number(e.target.value) });
      S.selected = null; S.swapIndex = -1;
      renderAll();
    }
  }
  function onInput(e) {
    if (e.target && e.target.id === 'ch-tempo') {
      setSt({ tempo: Number(e.target.value) });
      var el = root.querySelector('#ch-bpm'); if (el) el.textContent = e.target.value;
      updatePlayer();
    }
  }

  /* 스와이프/드래그: 악보 코드 칩 · 흥얼 피아노롤 음 */
  function onPointerDown(e) {
    if (holdModal()) return;
    var scEl = e.target.closest ? e.target.closest('[data-sc]') : null;
    if (scEl) {
      startChordDrag(e, Number(scEl.getAttribute('data-sc')));
      return;
    }
    var hnEl = e.target.closest ? e.target.closest('[data-hn]') : null;
    if (hnEl) startHumDrag(e, Number(hnEl.getAttribute('data-hn')));
  }
  function startChordDrag(e, idx) {
    var svg = root.querySelector('#sheet-svg'); if (!svg) return;
    var rect = svg.getBoundingClientRect();
    var scale = rect.width / SW;
    var barW = (SW - X0 - MR) / S.sheet.bars;
    var beatPx = (barW / 4) * scale;
    var ch = S.sheet.chords[idx]; if (!ch) return;
    var drag = { idx: idx, x0: e.clientX, beat0: ch.beat, beatPx: Math.max(beatPx, 18), moved: false };
    e.preventDefault();
    clearTimeout(longTimer);
    longTimer = setTimeout(function () {
      if (!drag.moved) { drag.longFired = true; window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onUp); openChordMenu(idx); }
    }, 600);
    function onMove(ev) {
      var dx = ev.clientX - drag.x0;
      if (Math.abs(dx) > 4) drag.moved = true;
      if (!drag.moved) return;
      var nb = drag.beat0 + dx / drag.beatPx;
      nb = Math.round(nb * 2) / 2;
      nb = Math.max(0, Math.min(S.sheet.bars * 4 - 0.5, nb));
      ch.beat = nb;
      S.sheet.selIdx = idx;
      S.sheet.editBar = Math.floor(nb / 4);
      renderSheetBody();
    }
    function onUp() {
      clearTimeout(longTimer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (drag.longFired) return;
      if (!drag.moved) { S.sheet.selIdx = idx; S.sheet.editBar = Math.floor(ch.beat / 4); renderSheetBody(); }
    }
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }
  function startHumDrag(e, idx) {
    var roll = root.querySelector('#hum-roll'); if (!roll) return;
    var note = S.hum.notes[idx]; if (!note) return;
    var rows = Number(roll.getAttribute('data-rows'));
    var rowPx = roll.getBoundingClientRect().height / rows;
    var y0 = e.clientY, m0 = note.midi;
    e.preventDefault();
    function onMove(ev) {
      var shift = -Math.round((ev.clientY - y0) / rowPx);
      var nm = Math.max(36, Math.min(96, m0 + shift));
      if (nm !== note.midi) { note.midi = nm; S.hum.sel = idx; renderHumBody(); }
    }
    function onUp() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (S.hum.sel !== idx) { S.hum.sel = idx; renderHumBody(); }
    }
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  /* ---------- 화면 등록 ---------- */
  CP.Screens.chord = function (rootEl, params) {
    root = rootEl;
    ensureInit();
    if (params && params.tab) S.tab = params.tab;
    var html = CP.App.header({
      title: '화음 연습',
      sub: '',
      right: '<button type="button" class="pill-link" data-act="goto-combine">' + icon('link', 14) + '합치기</button>'
    });
    html += '<div id="ch-ctrl"></div><div id="ch-quiz"></div><div id="ch-preview" class="sticky-preview"></div><div id="ch-pads-wrap"></div><div id="ch-prog"></div>' +
      '<div class="tabs" id="ch-tabs"></div><div id="ch-tabbody"></div>' + CP.App.footer();
    root.innerHTML = html;
    CP.App.bindHeader(root);
    root.addEventListener('click', onClick);
    root.addEventListener('change', onChange);
    root.addEventListener('input', onInput);
    root.addEventListener('pointerdown', onPointerDown);
    renderAll();
    /* 현재 진행으로 플레이어 바 즉시 갱신 */
    var unsub = CP.App.onFrame(function (pos) {
      /* 재생 중 현재 마디 코드 강조 */
      var chips = root.querySelectorAll('#ch-prog-chips [data-act="chip"]');
      var on = !!pos && CP.Audio.Transport.isPlaying();
      for (var i = 0; i < chips.length; i++) chips[i].classList.toggle('cur', on && pos.bar === i);
    });
    return function () {
      unsub();
      if (S.hum.recording) stopHum();
      clearTimeout(longTimer);
      root.removeEventListener('click', onClick);
      root.removeEventListener('change', onChange);
      root.removeEventListener('input', onInput);
      root.removeEventListener('pointerdown', onPointerDown);
    };
  };
  /* v3: 다른 화면(오늘의 명곡)에서 진행을 실어 보내는 입구 */
  CP.ChordLab = {
    load: function (chords, name) {
      S.working = chords.map(function (c) { return { r: c.r, q: c.q, inv: c.inv || 0 }; });
      S.workingName = name || '내 패턴';
      S.loadedPatternId = null;
      S.swapIndex = -1;
      S.undo = [];
      S.selected = null; S.inv = 0;
    }
  };
  CP.Screens.chord._state = S;
})();
