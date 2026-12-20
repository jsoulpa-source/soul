/* =========================================================================
   연호 스튜디오 v8.88 — 정현호 님 19건 개편 (동작)
     ② 「오늘도 끝!」 = audio/alldone.mp3
     ⑥ 게시판 위 줄 정리 · 옛 이름(나기 → 나나세)
     ⑦ 버튼 효과음 OFF 통합 (index.html 스위치와 한 몸)
     ⑧ 화음 이론 한 장 — 화음 종류 터치패드
     ⑨ 빠진 음 찾기 — 보기 1음 · 들린/전체 화음 = 아르페지오 → 동시
     ⑬⑭⑮⑯ 데일리 — 6번째 오답 노트 칸 · 무대 밖 글자 · 글자 크기 · 요약 줄
     ⑰⑱ 읽을거리 — 안 읽은 글 우선 · 「다음 기사」 누적 정산
     ⑲ 랩 박자 훈련소 — 카운트 패드 음성(cnt_1~4)
   ========================================================================= */
(function () {
  'use strict';
  if (window.__YH888) return;
  window.__YH888 = { ready: 1 };   /* v8.94 — 검수용으로 pad 함수를 붙여 둔다 */

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* noop */ } }

  /* ==================================================================
     ② 「오늘도 끝!」 — 기기 음성 대신 민정 님 목소리(alldone.mp3)
     ================================================================== */
  var DONE_AUD = null, DONE_AT = 0;
  function sayTodayDone() {
    var now = Date.now();
    if (now - DONE_AT < 2500) return;
    DONE_AT = now;
    try {
      if (!DONE_AUD) {
        DONE_AUD = new Audio('audio/alldone.mp3?v=902');   /* v9.02 — 뒤쪽 잡음 제거본 */
        DONE_AUD.preload = 'auto';
        DONE_AUD.volume = 1;
      }
      try { DONE_AUD.pause(); DONE_AUD.currentTime = 0; } catch (e) { /* noop */ }
      var p = DONE_AUD.play();
      if (p && p.catch) p.catch(function () { /* 자동재생 차단 — 조용히 */ });
    } catch (e) { /* noop */ }
  }
  if (window.YH883) window.YH883.sayTodayDone = sayTodayDone;

  /* 「들린 화음 / 전체 화음」 — 아르페지오(1번) → 전체 화음(동시 연주) */
  function missPair(list) {
    list = (list || []).slice();
    if (!list.length) return false;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    var c = window.__yh888ctx || (window.__yh888ctx = new AC());
    if (c.state === 'suspended') { try { c.resume(); } catch (e) { /* noop */ } }
    /* v8.94 — 한 음씩 또박또박 (gap 0.43초 · 음 길이 0.6초), 아르페지오가 끝나고 0.55초 쉰 뒤 전체 화음 */
    var t0 = c.currentTime + 0.05, gap = 0.43, nd = 0.62, rest = 0.55;
    var one = function (m, at, d, vol) {
      var o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      o.connect(g); g.connect(c.destination);
      try { o.start(at); o.stop(at + d + 0.06); } catch (e) { /* noop */ }
    };
    list.forEach(function (m, i) { one(m, t0 + i * gap, nd, 0.17); });
    /* 마지막 음이 끝난 뒤 rest 만큼 쉬고 나서 전체 화음 */
    var chordAt = t0 + (list.length - 1) * gap + nd + rest;
    list.forEach(function (m) { one(m, chordAt, 1.15, 0.13); });
    return true;
  }
  window.YH888 = { sayTodayDone: sayTodayDone, missPair: missPair };

  /* ==================================================================
     ⑥ 게시판 — 열려 있는 동안 홈 위 「설정」 알약을 감춘다 · 옛 이름 정리
     ================================================================== */
  function migrateBoardNames() {
    try {
      var raw = localStorage.getItem('yh-board-v1');
      if (!raw || raw.indexOf('나기') < 0) return;
      var d = JSON.parse(raw);
      var changed = false;
      var walk = function (v) {
        if (typeof v === 'string') {
          if (v.indexOf('나기') >= 0) { changed = true; return v.replace(/나기/g, '나나세'); }
          return v;
        }
        if (Array.isArray(v)) return v.map(walk);
        if (v && typeof v === 'object') {
          var o = {};
          Object.keys(v).forEach(function (k) { o[k] = walk(v[k]); });
          return o;
        }
        return v;
      };
      var next = walk(d);
      if (changed) localStorage.setItem('yh-board-v1', JSON.stringify(next));
    } catch (e) { /* noop */ }
    try {
      if (localStorage.getItem('yh-board-nm') === '나기') localStorage.setItem('yh-board-nm', '나나세');
    } catch (e) { /* noop */ }
  }
  function boardOpenClass() {
    var root = $('#boardRoot');
    if (!root) return;
    document.body.classList.toggle('yh-board-open', !root.hidden);
  }
  function watchBoard() {
    migrateBoardNames();
    var root = $('#boardRoot');
    if (!root) return;
    try {
      new MutationObserver(boardOpenClass).observe(root, { attributes: true, attributeFilter: ['hidden'] });
    } catch (e) { /* noop */ }
    boardOpenClass();
  }

  /* ==================================================================
     ⑧ 화음 이론 한 장 — 화음 종류 터치패드 (눌러서 바로 듣기)
     v8.94 — 한자어(장7화음·속7화음…) 대신 영어 정식 표기 + 근음 기호
             (Major·Minor·Maj7·m7·7th·Sus4·Dim·Aug) — 정현호 님 요청
     ================================================================== */
  var CHPAD = [
    { q: 'maj',  n: 'Major', s: '밝음',    sym: '' },
    { q: 'min',  n: 'Minor', s: '어두움',  sym: 'm' },
    { q: 'maj7', n: 'Maj7',  s: '세련',    sym: 'maj7' },
    { q: 'min7', n: 'm7',    s: '부드러움', sym: 'm7' },
    { q: 'dom7', n: '7th',   s: '긴장',    sym: '7' },
    { q: 'sus4', n: 'Sus4',  s: '걸림',    sym: 'sus4' },
    { q: 'dim',  n: 'Dim',   s: '불안',    sym: 'dim' },
    { q: 'aug',  n: 'Aug',   s: '부풀음',  sym: 'aug' }
  ];
  /* v8.94 — 화음 구성음(근음 기준 반음). chordNotes·chordPlay 는 index.html 모듈 스코프라
     여기서 보이지 않아, 8개 화음을 이 표로 직접 만든다. */
  var PAD_IV = {
    maj: [0, 4, 7], min: [0, 3, 7], maj7: [0, 4, 7, 11], min7: [0, 3, 7, 10],
    dom7: [0, 4, 7, 10], sus4: [0, 5, 7], dim: [0, 3, 6], aug: [0, 4, 8]
  };
  var PAD_ROOT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  var PAD_BUSY = 0;
  function padNotes(root, q) {
    var iv = PAD_IV[q] || PAD_IV.maj;
    return iv.map(function (n) { return root + n; });
  }
  /* 마지막 수단 — 앱 재생기를 못 쓸 때만 (지금은 index.html 의 __yhChordPlay 를 쓴다) */
  function padOsc(notes) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      var c = window.__yh888ctx || (window.__yh888ctx = new AC());
      if (c.state === 'suspended') c.resume();
      var t0 = c.currentTime + 0.02;
      notes.forEach(function (m, i) {
        var o = c.createOscillator(), g = c.createGain();
        o.type = 'triangle';
        o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
        var t = t0 + i * 0.012;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.35);
        o.connect(g); g.connect(c.destination);
        o.start(t); o.stop(t + 1.4);
      });
      return true;
    } catch (e) { return false; }
  }
  /* v8.94 — 대리 클릭(.th-eg 버튼) 없이 8개 모두 같은 길로 소리 낸다 */
  function padPlay(q, root, btn) {
    var now = Date.now();
    if (now - PAD_BUSY < 90) return false;
    PAD_BUSY = now;
    root = (root == null || isNaN(+root)) ? 60 : Math.round(+root);
    var notes = padNotes(root, q);
    var how = '';
    try {
      if (typeof window.__yhChordPlay === 'function') { window.__yhChordPlay(notes, 1.8, 1); how = 'app'; }
      else if (window.VP && VP.harmony && typeof VP.harmony.playChord === 'function') { VP.harmony.playChord(notes, 1.6); how = 'vp'; }
    } catch (e) { how = ''; }
    if (!how) how = padOsc(notes) ? 'osc' : 'none';
    window.__YH_CHORDPAD_LAST = { q: q, root: root, notes: notes.slice(), how: how, at: now };
    if (btn) {
      $$('.v888-chpad-g button').forEach(function (x) { x.classList.remove('on'); });
      btn.classList.add('on');
    }
    return how !== 'none';
  }
  function chpadHtml(rootMidi) {
    var root = (rootMidi != null && !isNaN(+rootMidi)) ? Math.round(+rootMidi) : 60;
    var rn = PAD_ROOT[((root % 12) + 12) % 12];
    return '<div class="v888-chpad" data-root="' + root + '">' +
      '<div class="v888-chpad-hd"><b>🎹 화음 종류 터치패드</b><span>눌러서 바로 들어 보세요</span></div>' +
      '<div class="v888-chpad-g">' +
      CHPAD.map(function (c, i) {
        return '<button type="button" data-chq="' + c.q + '" data-i="' + i + '">' +
          '<b>' + c.n + '</b><em>' + rn + (c.sym || '') + ' · ' + c.s + '</em></button>';
      }).join('') +
      '</div>' +
      '<div class="v888-chpad-ft">같은 근음(' + rn + ') 위에서 화음 종류만 바꿔 들어요</div>' +
      '</div>';
  }
  function mountChpad(rootSel) {
    var host = $(rootSel || '#dlV9ThBody');
    if (!host) return;
    var cards = $$('.th-card', host);
    for (var ci = 0; ci < cards.length; ci++) {
      var card = cards[ci];
      var kick = card.querySelector('.th-kick');
      var kickTx = kick ? (kick.textContent || '') : '';
      /* 화음 이론 카드만 (문제 피드백 카드의 「방금 문제의 이론」은 그대로 둔다) */
      if (!/화음/.test(kickTx) || /방금 문제/.test(kickTx)) continue;
      if (card.querySelector('.v888-chpad')) continue;
      var root = 60;
      var h2 = card.querySelector('h2');
      var mm = h2 ? /^\s*([A-G])([#b♭♯]?)/.exec(h2.textContent || '') : null;
      if (mm) {
        var PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
        var pc = PC[mm[1]];
        if (mm[2] === '#' || mm[2] === '♯') pc += 1;
        if (mm[2] === 'b' || mm[2] === '♭') pc -= 1;
        root = 60 + ((pc + 12) % 12);
      } else {
        var fig = card.querySelector('.th-fig');
        if (fig) root = 60;
      }
      var span = document.createElement('div');
      span.innerHTML = chpadHtml(root);
      var pad = span.firstChild;
      /* v8.94 — 이론 카드가 직접 만든 자리(.v894-chpad-slot)가 있으면 그리로.
         (퀴즈 버튼 바로 위) 예전 카드는 그림(.th-fig)을 대신한다. */
      var slot = card.querySelector('.v894-chpad-slot');
      var oldFig = card.querySelector('.th-fig');
      if (slot) { slot.innerHTML = ''; slot.appendChild(pad); }
      else if (oldFig) oldFig.parentNode.replaceChild(pad, oldFig);
      else card.insertBefore(pad, (h2 ? h2.nextSibling : card.firstChild));
      /* 옛 구성음·역할 설명 줄은 패드로 대신 */
      $$('p.th-p', card).forEach(function (p) {
        if (/구성음은|역할은/.test(p.textContent || '')) p.classList.add('v888-chp-old');
      });
      pad.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-chq]');
        if (!b) return;
        /* v8.94 — 버튼(b)까지 넘겨 .on 표시를 켜고, 소리는 padPlay 가 8개 모두 같은 길로 낸다 */
        padPlay(b.getAttribute('data-chq'), +pad.getAttribute('data-root') || 60, b);
      });
    }
  }
  function watchTheory() {
    var play = $('#dlV9Body');
    if (play) {
      try {
        new MutationObserver(function () { setTimeout(function () { mountChpad('#dlV9Body'); }, 0); }).observe(play, { childList: true });
      } catch (e) { /* noop */ }
      mountChpad('#dlV9Body');
    }
    var body = $('#dlV9ThBody');
    if (!body) return;
    try {
      new MutationObserver(function () { setTimeout(function () { mountChpad('#dlV9ThBody'); }, 0); }).observe(body, { childList: true });
    } catch (e) { /* noop */ }
  }

  /* ==================================================================
     ⑨ 빠진 음 찾기 — 보기 다시 누르면 그 음 하나만 · 들린/전체 = 아르페지오 → 동시
     ================================================================== */
  function singleTone(midi) {
    if (midi == null) return;
    try {
      if (window.VP && VP.harmony && VP.harmony.playNote) { VP.harmony.playNote(midi, 1.2); return; }
    } catch (e) { /* noop */ }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var c = window.__yh888ctx || (window.__yh888ctx = new AC());
      if (c.state === 'suspended') c.resume();
      var t = c.currentTime + 0.02;
      var o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle';
      o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + 1.15);
    } catch (e) { /* noop */ }
  }
  function arpThenChord(list) {
    if (!list || !list.length) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var c = window.__yh888ctx || (window.__yh888ctx = new AC());
    if (c.state === 'suspended') c.resume();
    var t0 = c.currentTime + 0.05, gap = 0.11, dur = 0.9;
    var tone = function (m, at, d, vol) {
      var o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      o.connect(g); g.connect(c.destination);
      o.start(at); o.stop(at + d + 0.05);
    };
    list.forEach(function (m, i) { tone(m, t0 + i * gap, dur * 0.7, 0.16); });
    var chordAt = t0 + list.length * gap + 0.22;
    list.forEach(function (m) { tone(m, chordAt, 1.1, 0.12); });
  }
  /* ==================================================================
     ⑬⑭⑮⑯ 데일리 정리
     ================================================================== */
  function paintSumLine() {
    var box = $('#dlv9SumLine');
    if (!box) return;
    var st = null;
    try { st = window.__DLV9 && window.__DLV9.state ? window.__DLV9.state() : null; } catch (e) { st = null; }
    var streak = st ? (+st.streak || 0) : 0;
    var score = 0;
    if (st && st.score) st.score.forEach(function (v) { score += +v || 0; });
    var lv = 'L' + (st && st.level ? st.level : 1);
    var s = $('#dlv9SumStreak'), c = $('#dlv9SumScore'), l = $('#dlv9SumLv');
    if (s) s.innerHTML = '🔥 <b>' + streak + '</b>일 연속';
    if (c) c.innerHTML = '오늘 <b>' + score + '</b>점';
    if (l) l.innerHTML = '<b>' + lv + '</b>';
  }

  /* 무대 안 글자 밖으로 */
  function moveDailyText() {
    var tip = $('#dlV9Tip');
    var home = $('#dlV9Home');
    var week = $('.dlv9-week', home || document);
    var narrow = $('#dlv9Narrow');
    var mid = $('.v9n-mid');
    var title = $('.v9n-title');
    var isNarrow = !!(narrow && narrow.offsetParent !== null);

    if (tip && home) {
      if (isNarrow) {
        /* 좁은 화면 — 무대 블록(#dlv9Narrow) 밖, 바로 아래에 둔다 (무대 높이를 줄이지 않게) */
        if (tip.previousSibling !== narrow) home.insertBefore(tip, narrow.nextSibling);
      } else if (week && tip.parentNode !== home) {
        home.insertBefore(tip, week);
      }
      tip.classList.add('v888-tip-out');
    }

    /* 좁은 화면 — 축 이름 줄을 무대 밖 위 줄로 */
    if (isNarrow && narrow && mid && title) {
      var bar = $('#v888NTitle');
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'v888NTitle';
        bar.className = 'v888-ntitle';
      }
      if (bar.parentNode !== narrow || bar.nextSibling !== mid) narrow.insertBefore(bar, mid);
      if (title.parentNode !== bar) bar.appendChild(title);
      title.classList.add('out');
    }

  }

  /* 좁은 화면 6번째 「오답 노트」 탭 */
  function noteCount() {
    var d = ls('yhDailyV9', {}) || {};
    var L = Array.isArray(d.v85note) ? d.v85note : [];
    var open = L.filter(function (x) { return !x.done; }).length;
    return { open: open, all: L.length };
  }
  function ensureNoteTab() {
    var tabs = $('#v9nTabs');
    if (!tabs || $('#v888NoteTab')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'v888NoteTab';
    b.className = 'v9n-tab v888-note';
    /* v9.28 — 이모지·개수 없이 「오답 노트」만 */
    b.innerHTML = '<b class="v9n-lb">오답 노트</b><span class="v9n-cnt"></span>';
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var src = $('#dlV9Axes .v885-note');
      if (src) { src.click(); return; }
      /* 아직 그려지기 전이면 잠시 뒤 다시 */
      setTimeout(function () { var s2 = $('#dlV9Axes .v885-note'); if (s2) s2.click(); }, 260);
    });
    tabs.appendChild(b);
  }
  function paintNoteTab() {
    var b = $('#v888NoteTab');
    if (!b) return;
    var n = noteCount();
    var c = b.querySelector('.v9n-cnt');
    if (c) c.textContent = '';   /* v9.28 — 개수 표기 숨김 */
    b.classList.toggle('has', !!n.open);
  }

  function dailyTick() {
    try { paintSumLine(); } catch (e) { /* noop */ }
    try { moveDailyText(); } catch (e) { /* noop */ }
    try { ensureNoteTab(); paintNoteTab(); } catch (e) { /* noop */ }
  }

  /* ==================================================================
     ⑰⑱ 읽을거리 — 안 읽은 글 우선 · 「다음 기사」 누적 정산
     ================================================================== */
  var NP = { ids: [], ready: false, p: null };
  var READ_KEY = 'yhWorldPopRead', PEND_KEY = 'yhWorldPopPending';
  function readSet() { var a = ls(READ_KEY, []); return Array.isArray(a) ? a : []; }
  function markRead(id) {
    var a = readSet();
    if (a.indexOf(id) < 0) { a.push(id); put(READ_KEY, a); return true; }
    return false;
  }
  function pending() { return +ls(PEND_KEY, 0) || 0; }
  function addPending(n) { put(PEND_KEY, Math.max(0, pending() + n)); }
  function flushPending(cta) {
    var pts = pending();
    if (pts <= 0) return false;
    put(PEND_KEY, 0);
    try {
      if (window.YHAward && window.YHAward.play) {
        window.YHAward.play({
          points: pts,
          sub: '오늘의 음악 기사 · 읽은 ' + Math.round(pts / 3) + '편',
          tag: '기사 읽기 완료',
          cta: cta || '신문 닫기',
          onDone: function () { try { if (window.YHNewspaper) YHNewspaper.close(); } catch (e) { /* noop */ } }
        });
        return true;
      }
    } catch (e) { /* noop */ }
    return false;
  }
  function loadIds() {
    if (NP.ready) return Promise.resolve(NP.ids);
    if (NP.p) return NP.p;
    NP.p = fetch('data/worldpop-newspaper.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
      var list = (j.articles || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
      NP.ids = list.map(function (a) { return a.id; });
      NP.ready = true;
      return NP.ids;
    }).catch(function () { return []; });
    return NP.p;
  }
  function firstUnread() {
    var read = readSet();
    for (var i = 0; i < NP.ids.length; i++) if (read.indexOf(NP.ids[i]) < 0) return NP.ids[i];
    return NP.ids[0] || '';
  }
  function nextUnreadAfter(id) {
    var read = readSet();
    var start = NP.ids.indexOf(id);
    for (var i = start + 1; i < NP.ids.length; i++) if (read.indexOf(NP.ids[i]) < 0) return NP.ids[i];
    for (var j = 0; j < NP.ids.length; j++) if (read.indexOf(NP.ids[j]) < 0) return NP.ids[j];
    /* 모두 읽었으면 처음부터 (순서대로) */
    return (start >= 0 && start + 1 < NP.ids.length) ? NP.ids[start + 1] : NP.ids[0];
  }
  function currentArticleId() {
    var paper = $('.yhnp-paper');
    return paper ? (paper.getAttribute('data-art') || '') : '';
  }
  function isLastUnread() {
    var read = readSet();
    var id = currentArticleId();
    var i = NP.ids.indexOf(id);
    for (var k = i + 1; k < NP.ids.length; k++) if (read.indexOf(NP.ids[k]) < 0) return false;
    for (var j = 0; j < NP.ids.length; j++) if (NP.ids[j] !== id && read.indexOf(NP.ids[j]) < 0) return false;
    return true;
  }

  var pagerEndT = 0;
  function queuePagerEnd() {
    clearTimeout(pagerEndT);
    pagerEndT = setTimeout(paintPagerEnd, 80);
  }
  function paintPagerEnd() {
    if (!NP.ready) { if (NP.p) NP.p.then(function () { queuePagerEnd(); }); else loadIds(); return; }
    var paper = $('.yhnp-paper');
    if (!paper) return;
    var next = $('.yhnp-pager [data-pg="next"]');
    if (!next) return;
    var id = currentArticleId();
    var idx = NP.ids.indexOf(id);
    var last = (idx >= NP.ids.length - 1) || isLastUnread();
    var pts = pending();
    if (last) {
      next.disabled = false;
      next.classList.add('v888-finish');
      next.textContent = pts > 0 ? ('🏆 다 읽었어요 · +' + pts + '점') : '🏆 다 읽었어요';
    } else {
      next.classList.remove('v888-finish');
    }
  }
  function wireReading() {
    loadIds();
    /* 지면이 새로 그려질 때마다 마지막 글 단추를 손본다 */
    try {
      new MutationObserver(function () {
        if (!document.querySelector('.yhnp-paper')) return;
        if (document.querySelector('.yhnp-pager [data-pg="next"].v888-finish')) return;
        queuePagerEnd();
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) { /* noop */ }
    /* ① 홈 「오늘의 음악 기사」 카드 — 첫 번째 안 읽은 글부터 */
    document.addEventListener('click', function (e) {
      var card = e.target && e.target.closest ? e.target.closest('#yh35ReadNews') : null;
      if (!card) return;
      if (!NP.ready) return;            /* 아직 목록 전 — 원래 동작 */
      var id = firstUnread();
      if (!id) return;
      e.preventDefault(); e.stopPropagation();
      try { if (window.YHNewspaper) window.YHNewspaper.open(id); } catch (er) { /* noop */ }
    }, true);

    /* ② 신문 지면 — 「다음 기사」는 읽음으로 조용히 누적, 마지막이면 한꺼번에 정산 */
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var pg = t.closest('.yhnp-pager [data-pg]');
      if (!pg) return;
      e.preventDefault(); e.stopPropagation();

      var id = currentArticleId();
      if (!NP.ready) { loadIds().then(function () { /* 한 번 더 */ }); }

      if (pg.getAttribute('data-pg') === 'next') {
        /* 지금 글을 조용히 읽음으로 (포인트는 뒤에 쌓아 둔다) */
        if (id && markRead(id)) addPending(3);
        if (pg.classList.contains('v888-finish')) {
          /* 마지막 글 — 읽은 편수 전체를 한꺼번에 정산 */
          flushPending('신문 닫기');
          return;
        }
        var nid = nextUnreadAfter(id);
        if (!nid) return;
        try { window.YHNewspaper.open(nid); } catch (er) { /* noop */ }
        return;
      }
      /* 이전 기사 — 그냥 앞 글 */
      var i = NP.ids.indexOf(id) - 1;
      if (i >= 0) { try { window.YHNewspaper.open(NP.ids[i]); } catch (er) { /* noop */ } }
    }, true);

    /* ③ 「기사 읽기 완료」 — 중간 정산 (모아 둔 포인트 전부) */
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.yhnp-done') : null;
      if (!b) return;
      e.preventDefault(); e.stopPropagation();
      var id = currentArticleId();
      if (id && markRead(id)) addPending(3);
      b.classList.add('on');
      b.textContent = '기사 읽기 완료';
      if (!flushPending('신문 닫기')) { try { YHNewspaper.close(); } catch (er) { /* noop */ } }
    }, true);
  }

  /* ==================================================================
     ⑲ 랩 박자 훈련소 — 1·2·3·4 카운트 패드 음성
     ================================================================== */
  var CNT = [];
  function cntAudio(n) {
    if (!CNT[n]) {
      var a = new Audio('audio/cnt_' + n + '.mp3');
      a.preload = 'auto';
      a.volume = 0.95;
      CNT[n] = a;
    }
    return CNT[n];
  }
  function playCnt(n) {
    /* 버튼 효과음 OFF 여도 재생 — 음소거(비트 볼륨 0)일 때만 무음 */
    var vol = $('#rflBeatVol');
    if (vol && +vol.value === 0) return;
    try {
      var a = cntAudio(n);
      a.pause(); a.currentTime = 0;
      var p = a.play(); if (p && p.catch) p.catch(function () { /* noop */ });
    } catch (e) { /* noop */ }
  }
  var lastCnt = 0;
  function watchCount() {
    var el = $('#rflCountNum');
    if (!el) return;
    try {
      new MutationObserver(function () {
        var shown = el.classList.contains('show');
        if (!shown) { lastCnt = 0; return; }
        var n = +el.textContent || 0;
        if (n >= 1 && n <= 4 && n !== lastCnt) { lastCnt = n; playCnt(n); }
      }).observe(el, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    } catch (e) { /* noop */ }
    /* 무대(훈련소)에 들어갈 때 미리 받아 둔다 */
    document.addEventListener('pointerdown', function warm() {
      for (var i = 1; i <= 4; i++) { try { cntAudio(i).load(); } catch (e) { /* noop */ } }
      document.removeEventListener('pointerdown', warm, true);
    }, true);
  }
  function paintRapBgs() {
    /* v9.28 — 박자 화면 그래피티 벽 정리: v928 다이어트 모드에서는 벽을 칠하지 않는다 */
    if (window.__V928_DIET) return;
    var set = function (id, file, a, b) {
      var el = document.getElementById(id);
      if (!el) return;
      el.style.setProperty('background-image',
        'linear-gradient(180deg, rgba(9,6,16,' + a + ') 0%, rgba(9,6,16,' + b + ') 100%), url(\'img/graffiti/' + file + '\')',
        'important');
      el.style.setProperty('background-position', '50% 40%', 'important');
      el.style.setProperty('background-size', 'cover', 'important');
      el.style.setProperty('background-repeat', 'no-repeat', 'important');
      el.style.setProperty('background-color', '#0b0813', 'important');
    };
    set('rapRoot', 'rap-wall.webp', '.32', '.74');
    set('rapWorld', 'world-wall.webp', '.40', '.62');
    set('rapLegend', 'legend-wall.webp', '.40', '.64');
  }

  function watchRap() {
    var root = $('#rapRoot');
    if (!root) return;
    paintRapBgs();
    paintCreamStaff();
    try {
      new MutationObserver(function () {
        document.body.classList.toggle('yh-rap-open', !root.hidden);
        paintRapBgs();
        paintCreamStaff();
        if (!root.hidden) watchCountEl();
      }).observe(root, { attributes: true, attributeFilter: ['hidden'] });
    } catch (e) { /* noop */ }
    setTimeout(watchCountEl, 400);
  }
  /* 악보 상자 — 어떤 컬러 테마에서도 밝은 크림 아이보리 (인라인 !important) */
  function paintCreamStaff() {
    ['#rflNotation', '#rflTestStaff'].forEach(function (sel) {
      var el = $(sel);
      if (!el) return;
      el.style.setProperty('background', '#FFFDF6', 'important');
      el.style.setProperty('border', '1px solid #efe4cf', 'important');
      el.style.setProperty('box-shadow', '0 10px 22px -26px rgba(64,32,130,.75)', 'important');
    });
  }
  function watchCountEl() {
    if (!window.__yh888cnt) { window.__yh888cnt = 1; watchCount(); }
  }

  /* ==================================================================
     부팅
     ================================================================== */
  function boot() {
    watchBoard();
    watchTheory();
    wireReading();
    watchRap();
    dailyTick();
    setInterval(dailyTick, 900);
    var dr = $('#dailyRoot');
    if (dr) {
      try { new MutationObserver(function () { setTimeout(dailyTick, 60); }).observe(dr, { attributes: true, attributeFilter: ['hidden'] }); } catch (e) { /* noop */ }
    }
    /* 화면이 바뀔 때마다 한 번 더 */
    window.addEventListener('resize', function () { setTimeout(dailyTick, 120); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  /* v8.94 — 검수용 손잡이 (터치패드가 8개 모두 같은 길로 소리 내는지 확인) */
  window.__YH888.padHtml = chpadHtml;
  window.__YH888.mountPad = mountChpad;
  window.__YH888.playPad = padPlay;
  window.__YH888.padNotes = padNotes;
})();
