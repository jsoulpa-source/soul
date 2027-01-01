/* CHORD PALETTE — screen-rhythm.js : 심화 연습 ② 리듬 연습 (12 장르 · 후보 카드 · 필인 글로우 · 스텝 편집 · 저장) */
(function () {
  'use strict';
  var CP = window.CP, UI = CP.UI, Th = CP.Theory, Store = CP.Store, Rh = CP.Rhythms;
  var icon = UI.icon;

  var R = {
    genreId: 'pop',
    chosen: [],         /* [{name, cat, steps, id}] */
    pick: null,         /* 지금 고른 후보 {name, cat, steps, id} */
    draft: null,        /* 스텝 편집 중인 스텝 */
    edited: false,
    barTarget: 4,
    editing: false,
    editBar: 0,
    savedOpen: true
  };
  var root = null;
  var unsub = null;

  function genre() { return Rh.GENRE_BY_ID[R.genreId] || Rh.GENRES[0]; }
  function prevSteps() { return R.chosen.length ? R.chosen[R.chosen.length - 1].steps : null; }

  function resetPick() {
    if (R.chosen.length >= R.barTarget) { R.pick = null; R.draft = null; return; }
    var cands = Rh.candidates(R.genreId, R.chosen.length, prevSteps());
    R.pick = { name: cands[0].name, cat: cands[0].cat, steps: Rh.clone(cands[0].steps), id: cands[0].id, badge: cands[0].badge };
    R.draft = R.pick.steps;
    R.edited = false;
  }
  function setGenre(id) {
    R.genreId = id; R.chosen = []; R.barTarget = 4; R.edited = false; R.editing = false; R.editBar = 0;
    resetPick();
  }

  function updatePlayer() {
    var g = genre();
    var chips = R.chosen.map(function (c, i) { return { text: (i + 1) + ' ' + abbreviate(c.name), fn: 'neutral' }; });
    CP.App.setPlayer({
      label: '리듬 연습 · ' + g.name + ' ' + g.bpm + ' BPM',
      chips: chips,
      empty: '후보를 눌러 마디를 골라 보세요',
      buildSeq: function () {
        if (!R.chosen.length) return null;
        return { bpm: g.bpm, bars: R.chosen.length, loop: true, chords: null, drums: R.chosen.map(function (c) { return c.steps; }), metronome: false };
      }
    });
  }
  function abbreviate(name) {
    name = name.replace(' 기본 패턴', '').replace(' 패턴', '');
    return name.length > 5 ? name.slice(0, 5) : name;
  }

  /* ---------- 렌더 조각 ---------- */
  function genreOptions() {
    var html = '';
    Rh.GENRES.forEach(function (g) {
      html += '<option value="' + g.id + '"' + (g.id === R.genreId ? ' selected' : '') + '>' + g.name + ' · ' + g.bpm + ' BPM</option>';
    });
    return html;
  }

  function dotsHTML(n) {
    var s = '<span class="cand-dots">';
    for (var i = 0; i < n; i++) s += '<i></i>';
    return s + '</span>';
  }

  function stepStripHTML(steps, curStep) {
    var html = '<div class="stepgrid">';
    for (var s = 0; s < 16; s++) {
      var on = (steps.kick[s] || steps.snare[s] || steps.hat[s] || steps.ohat[s]);
      var isKick = steps.kick[s], isSnare = steps.snare[s];
      var cls = 'stepcell' + (on ? ' on' : '') + (curStep === s ? ' cur' : '');
      var style = '';
      if (on && isKick && !isSnare) style = ' style="background:linear-gradient(180deg,#b98a52,#8a6238);border-color:#d9b57f"';
      else if (on && isSnare && !isKick) style = ' style="background:linear-gradient(180deg,#c67a7e,#94525a);border-color:#e3b1b4"';
      html += '<span class="' + cls + '"' + style + '></span>';
    }
    html += '</div>';
    return html;
  }

  function candidatesHTML() {
    var bar = R.chosen.length;
    var complete = bar >= R.barTarget;
    var g = genre();
    var html = '';
    if (complete) {
      html += '<div class="card lattice" style="padding:16px 14px;text-align:center;margin-bottom:10px">';
      html += '<div class="flow-label" style="text-align:center">' + bar + '마디 완성</div>';
      html += '<div class="today-title" style="font-size:21px;text-align:center;margin-bottom:6px">' + UI.esc(g.name) + ' ' + bar + '마디 패턴</div>';
      html += '<div class="sub" style="margin-bottom:12px">전체 듣기와 저장이 열렸어요</div>';
      html += '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap">';
      html += '<button type="button" class="btn btn-gold" data-act="play-all">' + icon('play', 15) + '전체 듣기</button>';
      html += '<button type="button" class="btn btn-gold" data-act="save">' + icon('save', 15) + '저장하기</button>';
      html += '</div>';
      if (bar === 4) html += '<button type="button" class="btn btn-ghost btn-block" style="margin-top:8px" data-act="extend8">8마디로 늘려 보기 (필인은 8번째 마디에)</button>';
      html += '<button type="button" class="btn btn-ghost btn-block" style="margin-top:8px" data-act="new-rhythm">새 패턴 만들기</button>';
      html += '</div>';
      return html;
    }
    var cands = Rh.candidates(R.genreId, bar, prevSteps());
    var fillBar = Rh.isFillBar(bar);
    html += '<div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="sec-title" style="margin:0">' + (bar + 1) + '번째 마디 후보</span>' +
      (fillBar ? '<span class="card-tag">' + icon('spark', 12) + '필인 마디 · 금색으로 빛나요</span>' : '<span class="sub">눌러서 들어 보세요</span>') + '</div>';
    html += '<div class="cand-grid">';
    cands.forEach(function (c, i) {
      var info = Rh.CATS[c.cat];
      var picked = R.pick && R.pick.id === c.id;
      var cls = 'cand ' + c.cat + (c.fillGlow ? ' glow' : '') + (picked ? ' sel' : '');
      var style = picked ? ' style="box-shadow:0 0 0 2px #EBD49B, 0 0 20px rgba(212,176,106,.4)"' : '';
      html += '<button type="button" class="' + cls + '" data-act="cand" data-i="' + i + '"' + style + '>';
      html += '<span class="cand-top"><span class="cand-badge">' + UI.esc(c.badge) + '</span>' + dotsHTML(info.dots) + '</span>';
      html += '<span class="cand-name">' + UI.esc(c.name) + '</span>';
      html += '</button>';
    });
    html += '</div>';
    return html;
  }

  function editorHTML() {
    var steps = R.draft;
    if (!steps) return '';
    var html = '<div class="panel" style="margin-top:10px">';
    html += '<div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="sec-title" style="margin:0">' + icon('edit', 14) + '스텝 직접 편집</span>' +
      '<span class="sub">' + UI.esc(R.pick ? R.pick.name : '') + '</span></div>';
    var rows = [['kick', '킥'], ['snare', '스네어'], ['hat', '햇'], ['ohat', '오픈햇']];
    rows.forEach(function (rw) {
      html += '<div class="drum-row"><span class="dl">' + rw[1] + '</span><div class="stepgrid" style="flex:1">';
      for (var s = 0; s < 16; s++) {
        html += '<button type="button" class="stepcell' + (steps[rw[0]][s] ? ' on' : '') + '" data-act="step" data-k="' + rw[0] + '" data-s="' + s + '" aria-label="' + rw[1] + ' ' + (s + 1) + '스텝"></button>';
      }
      html += '</div></div>';
    });
    html += '<div class="sub" style="margin-top:4px">4칸씩 한 박이에요 · 바꾸면 바로 들을 수 있어요</div>';
    html += '</div>';
    return html;
  }

  function seqBarsHTML() {
    var html = '<div class="barseq">';
    var maxN = Math.max(R.barTarget, R.chosen.length, 4);
    for (var i = 0; i < maxN; i++) {
      var has = i < R.chosen.length;
      html += '<button type="button" class="b' + (has ? ' on' : '') + '" data-act="bar" data-b="' + i + '" aria-label="' + (i + 1) + '번째 마디">' + (i + 1) + '</button>';
    }
    html += '</div>';
    return html;
  }

  function savedHTML() {
    var list = Store.load().rhythmPatterns;
    var html = '<div class="row" style="justify-content:space-between;margin:14px 0 8px"><span class="sec-title" style="margin:0">내 리듬 패턴</span>' +
      '<button type="button" class="btn btn-ghost btn-xs" data-act="toggle-saved">' + (R.savedOpen ? '접기' : '펼치기') + '</button></div>';
    if (!R.savedOpen) return html;
    if (!list.length) { html += '<div class="empty-box">4마디를 완성하고 저장하면 여기에 쌓여요</div>'; return html; }
    html += '<div class="list">';
    list.slice().reverse().forEach(function (p) {
      html += '<div class="list-row"><div class="grow"><div class="list-title">' + UI.esc(p.name) + '</div>' +
        '<div class="list-sub">' + UI.esc(p.genreName + ' · ' + p.bars.length + '마디 · ' + p.bpm + ' BPM') + '</div></div>' +
        '<button type="button" class="btn btn-ghost btn-xs" data-act="load-saved" data-id="' + p.id + '">불러오기</button>' +
        '<button type="button" class="btn btn-ghost btn-xs" data-act="del-saved" data-id="' + p.id + '">' + icon('trash', 13) + '</button></div>';
    });
    html += '</div>';
    return html;
  }

  function bodyHTML() {
    var g = genre();
    var complete = R.chosen.length >= R.barTarget;
    var html = '';
    html += '<div class="panel"><div class="row"><span class="lbl">장르</span><select class="sel" id="rh-genre" aria-label="장르">' + genreOptions() + '</select></div></div>';

    html += candidatesHTML();

    if (!complete) {
      /* 지금 듣는 마디 */
      html += '<div class="card" style="padding:12px;margin-bottom:10px">';
      html += '<div class="row" style="justify-content:space-between"><span class="sec-title" style="margin:0">지금 듣는 마디: ' + UI.esc(R.pick ? R.pick.name : '—') + '</span>' +
        '<button type="button" class="btn btn-ghost btn-xs" data-act="toggle-edit">' + (R.editing ? '접기' : '스텝 직접 바꾸기 펼치기') + '</button></div>';
      html += '<div style="margin-top:8px" id="rh-strip">' + (R.draft ? stepStripHTML(R.draft, -1) : '') + '</div>';
      html += editorHTML();
      html += '</div>';
    }

    html += '<div class="card" style="padding:12px;margin-bottom:10px">';
    html += '<div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="sec-title" style="margin:0">마디 순서</span><span class="sub">' + R.chosen.length + ' / ' + R.barTarget + '마디</span></div>';
    html += seqBarsHTML();
    html += '<div class="row row-gap" style="gap:6px;flex-wrap:wrap;margin-top:10px">';
    html += '<button type="button" class="btn btn-ghost btn-sm' + (R.chosen.length ? '' : ' disabled') + '" data-act="play-all">' + icon('play', 13) + '전체 듣기</button>';
    html += '<button type="button" class="btn btn-ghost btn-sm' + (R.chosen.length ? '' : ' disabled') + '" data-act="undo">' + icon('undo', 13) + '되돌리기</button>';
    html += '<button type="button" class="btn btn-ghost btn-sm' + (R.chosen.length ? '' : ' disabled') + '" data-act="clear">비우기</button>';
    html += '<button type="button" class="btn btn-gold btn-sm' + (R.chosen.length >= 4 ? '' : ' disabled') + '" data-act="save">' + icon('save', 13) + '저장하기</button>';
    html += '</div>';
    if (R.chosen.length < 4) html += '<div class="sub" style="margin-top:6px">4마디를 채우면 전체 듣기와 저장이 열려요</div>';
    html += '</div>';

    /* 확정 바 */
    if (!complete) {
      html += '<div class="card" style="padding:12px;margin-bottom:10px">';
      html += '<div class="sub" style="margin-bottom:8px">' + (R.chosen.length + 1) + '번째 마디 후보를 눌러 들어 보세요</div>';
      html += '<div class="row" style="gap:8px"><button type="button" class="btn btn-ghost btn-sm" data-act="dice">' + icon('dice', 14) + '1마디?</button>' +
        '<button type="button" class="btn btn-gold" style="flex:1" data-act="commit">' + icon('check', 15) + (R.edited ? '편집한 이 마디 확정' : '이 마디 확정') + '</button></div>';
      html += '</div>';
    }

    html += savedHTML();
    return html;
  }

  function render(keep) {
    if (!root) return;
    var y = keep === false ? 0 : window.scrollY;
    root.innerHTML = '<div id="rh-root">' + CP.App.header({ title: '리듬 연습', sub: genre().name + ' · ' + genre().bpm + ' BPM', right: '<button type="button" class="pill-link" data-act="goto-combine">' + icon('link', 14) + '합치기</button>' }) + bodyHTML() + CP.App.footer() + '</div>';
    if (keep !== false) window.scrollTo(0, y);
    updatePlayer();
  }

  /* ---------- 동작 ---------- */
  function audition(steps) {
    CP.Audio.ensure();
    CP.Audio.previewDrums(steps, genre().bpm, 1);
  }
  function commit() {
    if (R.chosen.length >= R.barTarget || !R.pick) return;
    var g = genre();
    R.chosen.push({ name: R.edited ? (R.pick.name + ' (편집)') : R.pick.name, cat: R.pick.cat, steps: Rh.clone(R.draft || R.pick.steps) });
    R.editing = false; R.edited = false;
    if (R.chosen.length >= R.barTarget) { R.pick = null; R.draft = null; }
    else resetPick();
    render(true);
    if (R.chosen.length >= R.barTarget) UI.toast(g.name + ' ' + R.chosen.length + '마디 완성!');
  }
  function saveRhythm() {
    var g = genre();
    if (R.chosen.length < 4) { UI.toast('4마디를 먼저 채워 주세요'); return; }
    var st = Store.load();
    var rec = {
      id: Store.uid('rhy'), name: g.name + ' ' + R.chosen.length + '마디 패턴', genreId: g.id, genreName: g.name,
      bpm: g.bpm, bars: R.chosen.map(function (c) { return Rh.clone(c.steps); }), names: R.chosen.map(function (c) { return c.name; }), createdAt: Date.now()
    };
    st.rhythmPatterns.push(rec);
    Store.log('rhythm', '리듬 패턴 저장', rec.name + ' · ' + rec.names.join(' → '));
    Store.save();
    render(true);
    UI.toast('리듬 패턴을 저장했어요');
  }
  function loadSaved(id) {
    var list = Store.load().rhythmPatterns, p = null;
    list.forEach(function (x) { if (x.id === id) p = x; });
    if (!p) return;
    R.genreId = p.genreId; R.chosen = p.bars.map(function (b, i) { return { name: (p.names && p.names[i]) || ('마디 ' + (i + 1)), cat: 'blue', steps: Rh.clone(b) }; });
    R.barTarget = R.chosen.length >= 8 ? 8 : 4;
    if (R.chosen.length > R.barTarget) R.barTarget = 8;
    R.pick = null; R.draft = null; R.edited = false; R.editing = false;
    render(false);
    UI.toast('불러왔어요');
  }

  function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t || !root.contains(t)) return;
    var act = t.getAttribute('data-act');
    if (act === 'goto-combine') { CP.App.go('combine'); return; }
    if (act === 'cand') {
      var i = Number(t.getAttribute('data-i'));
      var cands = Rh.candidates(R.genreId, R.chosen.length, prevSteps());
      var c = cands[i]; if (!c) return;
      R.pick = { name: c.name, cat: c.cat, steps: Rh.clone(c.steps), id: c.id, badge: c.badge };
      R.draft = R.pick.steps; R.edited = false;
      audition(R.draft);
      render(true);
      return;
    }
    if (act === 'dice') {
      var cs = Rh.candidates(R.genreId, R.chosen.length, prevSteps());
      var r = cs[Math.floor(Math.random() * cs.length)];
      R.pick = { name: r.name, cat: r.cat, steps: Rh.clone(r.steps), id: r.id, badge: r.badge };
      R.draft = R.pick.steps; R.edited = false;
      audition(R.draft);
      render(true);
      return;
    }
    if (act === 'commit') { commit(); return; }
    if (act === 'toggle-edit') { R.editing = !R.editing; render(true); return; }
    if (act === 'step') {
      if (!R.draft) return;
      var k = t.getAttribute('data-k'), s = Number(t.getAttribute('data-s'));
      R.draft[k][s] = R.draft[k][s] ? 0 : 1;
      R.edited = true;
      render(true);
      /* 그 스텝만 짧게 미리듣기 */
      if (R.draft[k][s]) {
        CP.Audio.ensure();
        var now = CP.Audio.now() + 0.02;
        if (k === 'kick') CP.Audio.kick(now, 0.95);
        else if (k === 'snare') CP.Audio.snare(now, 0.8);
        else if (k === 'ohat') CP.Audio.hat(now, 0.5, true);
        else CP.Audio.hat(now, 0.5, false);
      }
      return;
    }
    if (act === 'bar') {
      var b = Number(t.getAttribute('data-b'));
      if (b < R.chosen.length) { audition(R.chosen[b].steps); UI.toast((b + 1) + '번째 마디 · ' + R.chosen[b].name, 1200); }
      return;
    }
    if (act === 'play-all') { if (R.chosen.length) { CP.App.playPlayer(); } return; }
    if (act === 'undo') { if (R.chosen.length) { R.chosen.pop(); R.barTarget = Math.max(4, R.barTarget); resetPick(); R.editing = false; render(true); } return; }
    if (act === 'clear') { R.chosen = []; R.barTarget = 4; R.edited = false; R.editing = false; resetPick(); render(true); return; }
    if (act === 'save') { saveRhythm(); return; }
    if (act === 'extend8') { R.barTarget = 8; resetPick(); render(true); UI.toast('5번째 마디부터 이어서 골라 보세요'); return; }
    if (act === 'new-rhythm') { R.chosen = []; R.barTarget = 4; resetPick(); render(true); return; }
    if (act === 'toggle-saved') { R.savedOpen = !R.savedOpen; render(true); return; }
    if (act === 'load-saved') { loadSaved(t.getAttribute('data-id')); return; }
    if (act === 'del-saved') {
      var id = t.getAttribute('data-id');
      var st = Store.load(); st.rhythmPatterns = st.rhythmPatterns.filter(function (p) { return p.id !== id; }); Store.save();
      render(true); return;
    }
  }
  function onChange(e) {
    if (e.target && e.target.id === 'rh-genre') { setGenre(e.target.value); render(false); }
  }

  function onFrame(pos) {
    if (!root) return;
    var el = root.querySelector('#rh-strip');
    if (el && R.draft) {
      var st = pos ? pos.step : -1;
      var cells = el.querySelectorAll('.stepcell');
      for (var i = 0; i < cells.length; i++) cells[i].classList.toggle('cur', i === st);
    }
    var bars = root.querySelectorAll('.barseq .b');
    for (var b = 0; b < bars.length; b++) bars[b].classList.toggle('cur', !!pos && pos.bar === b);
  }

  CP.Screens.rhythm = function (rootEl) {
    root = rootEl;
    if (!R.pick && !R.chosen.length) resetPick();
    root.addEventListener('click', onClick);
    root.addEventListener('change', onChange);
    unsub = CP.App.onFrame(onFrame);
    render(false);
    /* 현재 리듬으로 하단 바 갱신 */
    return function () {
      root.removeEventListener('click', onClick);
      root.removeEventListener('change', onChange);
      if (unsub) unsub();
    };
  };
  CP.Screens.rhythm._state = R;
})();
