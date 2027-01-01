/* CHORD PALETTE — app.js
 * 라우터 · 홈 · 심화 연습 메뉴 · 하단 고정 플레이어 바 · 프레임 루프
 */
(function () {
  'use strict';
  var CP = window.CP;
  var UI = CP.UI;
  var Th = CP.Theory;
  var Store = CP.Store;
  var icon = UI.icon;

  CP.Screens = CP.Screens || {};

  var host = document.getElementById('screen-host');
  var stack = [];
  var cleanup = null;
  var frameSubs = [];
  var rafId = null;

  var App = {
    player: null,
    lastPos: null,
    playing: false
  };

  /* ---------- 키/칩 헬퍼 ---------- */
  App.labKey = function () {
    var s = Store.load().settings;
    return { root: s.keyRoot || 0, mode: s.keyMode || 'major' };
  };
  App.chipClass = function (chord, key) {
    return Th.analyze(chord, key).fn;
  };
  App.chipHTML = function (chord, key, opts) {
    opts = opts || {};
    var a = Th.analyze(chord, key);
    var cls = 'chip ' + a.fn + (opts.sm ? ' sm' : '') + (opts.xs ? ' xs' : '');
    var label = opts.label || Th.chordLabel(chord, key);
    var attrs = opts.attrs || '';
    var style = opts.hideColor ? ' style="background:rgba(24,34,54,.9);border-color:rgba(206,174,108,.3);color:#F2ECE0"' : '';
    return '<span class="' + cls + '" ' + attrs + style + '>' + UI.esc(label) + '</span>';
  };
  App.keyName = function (key) {
    var flatRoots = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
    return flatRoots[key.root] + (key.mode === 'minor' ? '단조' : '장조');
  };

  /* 코드 진행(마디당 코드 1개) → Transport 시퀀스 */
  App.buildChordSeq = function (chords, opts) {
    opts = opts || {};
    var bpm = opts.bpm || 84;
    var style = opts.style || 'block';
    return {
      bpm: bpm,
      bars: Math.max(1, chords.length),
      loop: opts.loop !== false,
      chords: chords.map(function (c) {
        var v = Th.voicing(c);
        return { notes: v, style: style, beats: 4, bass: opts.bass ? v[0] - 12 : null };
      }),
      drums: opts.drums || null,
      metronome: !!opts.metronome
    };
  };

  /* 칩 설명 텍스트 (로마숫자 + 역할) */
  App.romanOf = function (chord, key) { return Th.analyze(chord, key).roman; };

  /* ---------- 라우터 ---------- */
  App.current = function () { return stack[stack.length - 1] || { id: 'home', params: {} }; };
  App.go = function (id, params) {
    if (!CP.Screens[id]) { UI.toast('화면을 찾을 수 없어요'); return; }
    stack.push({ id: id, params: params || {} });
    render();
  };
  App.replace = function (id, params) {
    if (stack.length) stack[stack.length - 1] = { id: id, params: params || {} };
    else stack.push({ id: id, params: params || {} });
    render();
  };
  App.back = function () {
    if (stack.length > 1) stack.pop(); else stack = [{ id: 'home', params: {} }];
    render();
  };
  App.rerender = function () { render(); };
  App.rerenderKeepScroll = function () {
    var y = window.scrollY;
    render(true);
    window.scrollTo(0, y);
  };

  function render(keepScroll) {
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    var cur = App.current();
    var fn = CP.Screens[cur.id];
    host.innerHTML = '';
    try {
      cleanup = fn(host, cur.params || {}) || null;
    } catch (err) {
      host.innerHTML = '<div class="empty-box">화면을 그리는 중 문제가 생겼어요.<br>' + UI.esc(err && err.message || '') + '</div>';
      if (window.console) console.error(err);
    }
    syncBar();
    if (!keepScroll) window.scrollTo(0, 0);
  }
  App.render = render;

  /* ---------- 프레임 루프 (재생 위치 갱신) ---------- */
  App.onFrame = function (fn) {
    frameSubs.push(fn);
    return function () { var i = frameSubs.indexOf(fn); if (i >= 0) frameSubs.splice(i, 1); };
  };
  function loop() {
    var pos = CP.Audio.Transport.isPlaying() ? CP.Audio.Transport.position() : null;
    App.lastPos = pos;
    for (var i = 0; i < frameSubs.length; i++) {
      try { frameSubs[i](pos); } catch (e) {}
    }
    rafId = requestAnimationFrame(loop);
  }

  /* ---------- 하단 플레이어 바 ---------- */
  var elPlay = document.getElementById('pb-play');
  var elStop = document.getElementById('pb-stop');
  var elChips = document.getElementById('pb-chips');
  var elLabel = document.getElementById('pb-label');

  function buildLegend() {
    elStop.innerHTML = icon('stop', 18);
    elPlay.innerHTML = icon('play', 20);
    var lg = document.getElementById('pb-legend');
    var html = '';
    Th.FN_ORDER.forEach(function (fn) {
      var info = Th.FN_INFO[fn];
      html += '<span class="lg"><i style="background:' + info.color + '"></i>' + info.legend + '</span>';
    });
    lg.innerHTML = html;
  }

  /* ---------- 하단 바 표시 규칙: 홈·내 기록은 재생 중인 진행이 없으면 숨김 ---------- */
  var BAR_IDLE_HIDE = { home: true, record: true };
  function syncBar() {
    var cur = App.current();
    var hide = !!BAR_IDLE_HIDE[cur.id] && !CP.Audio.Transport.isPlaying();
    document.body.classList.toggle('bar-hidden', hide);
  }
  App.syncBar = syncBar;

  App.setPlayer = function (spec) {
    App.player = spec || null;
    App.refreshBar();
  };

  App.refreshBar = function () {
    if (!App.player) {
      elLabel.textContent = '지금 진행';
      elChips.innerHTML = '<span class="pb-empty">연습 화면에서 코드를 눌러 보세요</span>';
    } else {
      elLabel.textContent = App.player.label || '지금 진행';
      var html = '';
      if (App.player.chips && App.player.chips.length) {
        App.player.chips.forEach(function (c) {
          if (typeof c === 'string') html += '<span class="chip xs neutral">' + UI.esc(c) + '</span>';
          else html += '<span class="chip xs ' + (c.fn || 'neutral') + '">' + UI.esc(c.text) + '</span>';
        });
      } else html += '<span class="pb-empty">' + UI.esc(App.player.empty || '진행이 비어 있어요') + '</span>';
      elChips.innerHTML = html;
    }
    var on = CP.Audio.Transport.isPlaying();
    App.playing = on;
    elPlay.classList.toggle('on', on);
    elPlay.innerHTML = icon('play', 20);
    syncBar();
  };

  App.playPlayer = function () {
    if (!App.player || !App.player.buildSeq) { UI.toast('연습 화면에서 진행을 먼저 골라 주세요'); return false; }
    var seq = App.player.buildSeq();
    if (!seq) { UI.toast('재생할 내용이 없어요'); return false; }
    if (seq.loop === undefined) seq.loop = true;
    var prevStop = seq.onStop;
    seq.onStop = function () {
      App.playing = false;
      if (prevStop) { try { prevStop(); } catch (e) {} }
      App.refreshBar();
    };
    CP.Audio.Transport.play(seq);
    App.playing = true;
    elPlay.classList.add('on');
    syncBar();
    return true;
  };
  App.stopPlayer = function () {
    CP.Audio.Transport.stop();
    App.playing = false;
    App.refreshBar();
  };
  App.togglePlayer = function () { if (CP.Audio.Transport.isPlaying()) App.stopPlayer(); else App.playPlayer(); };

  elPlay.addEventListener('click', function () { CP.Audio.ensure(); App.playPlayer(); });
  elStop.addEventListener('click', function () { App.stopPlayer(); });

  /* ---------- 공통 헤더 ---------- */
  App.header = function (opts) {
    var h = '<div class="hdr">';
    if (opts.back !== false) h += '<button type="button" class="icon-btn" data-back aria-label="뒤로">' + icon('back', 20) + '</button>';
    h += '<div class="grow"><h1 class="screen-title">' + UI.esc(opts.title || '') + '</h1>';
    if (opts.sub) h += '<div class="hdr-sub">' + UI.esc(opts.sub) + '</div>';
    h += '</div>' + (opts.right || '') + '</div>';
    return h;
  };
  App.bindHeader = function (root) {
    UI.$$('[data-back]', root).forEach(function (b) { b.addEventListener('click', function () { App.stopPlayer(); App.back(); }); });
  };

  App.footer = function () {
    return '<div class="cap">CHORD PALETTE <span>·</span> 연호 스튜디오</div>';
  };

  /* ---------- 홈 화면 ---------- */
  CP.Screens.home = function (root) {
    var st = Store.load();
    var alive = Store.streakAlive();
    var streak = Store.streakShown();
    var done = Store.completedCount();
    var day = Store.currentDay();
    var pct = Math.round(done / 30 * 100);
    var savedCount = st.patterns.length + st.rhythmPatterns.length + st.sketches.length;
    var lesson = CP.Lessons.byDay(day);
    var stage = CP.Lessons.stageInfo(CP.Lessons.stageOf(day));

    var html = '';
    html += '<div class="hdr"><div class="grow"><div class="flow-label" style="margin:0">CHORD PALETTE</div><h1 class="screen-title" style="font-size:20px">코드 팔레트</h1></div></div>';

    /* 내 기록 (최상단 카드) */
    html += '<button type="button" class="card lattice record-card" id="home-record">';
    html += '<div class="record-flame' + (alive && streak > 0 ? '' : ' off') + '">' + icon('flame', 26) + '</div>';
    html += '<div class="record-main">';
    html += '<div class="record-top"><span class="record-count">' + (streak > 0 ? streak : 0) + '<small>일 연속</small></span>' +
      '<span class="sub">' + (alive && streak > 0 ? '불꽃이 살아 있어요' : (st.streak.totalDays > 0 ? '불꽃이 꺼졌어요 · 오늘 다시 피우기' : '오늘 첫 불꽃을 피워 보세요')) + '</span></div>';
    html += '<div class="record-sub">완료 ' + done + '/30일 · 저장 ' + savedCount + '개</div>';
    html += '<div class="mini-bar"><i style="width:' + pct + '%"></i></div>';
    html += '</div>' + icon('chevronRight', 18) + '</button>';

    /* 01 데일리 레슨 / 02 심화 연습 */
    html += '<div class="home-grid">';
    html += '<button type="button" class="big-card daily" id="home-daily">';
    html += '<span class="card-no">01</span>';
    html += '<span class="ibox">' + icon('book', 24) + '</span>';
    html += '<div class="bc-title">데일리 레슨</div>';
    html += '<div class="bc-sub">' + (done >= 30 ? '30일 완주! 복습으로 다지기' : (lesson ? day + '일차 · ' + UI.esc(lesson.title) : '오늘의 레슨')) + '</div>';
    html += '<span class="btn btn-gold">' + (done >= 30 ? '복습 열기' : (done > 0 && day > 1 ? day + '일차 레슨' : '오늘 레슨 열기')) + '</span>';
    html += '</button>';

    html += '<button type="button" class="big-card practice" id="home-practice">';
    html += '<span class="card-no">02</span>';
    html += '<span class="ibox">' + icon('sliders', 24) + '</span>';
    html += '<div class="bc-title">심화 연습</div>';
    html += '<div class="bc-sub">화음 · 리듬 · 합치기</div>';
    html += '<span class="btn btn-gold">연습 열기</span>';
    html += '</button>';
    html += '</div>';

    html += App.footer();
    root.innerHTML = html;

    document.getElementById('home-record').addEventListener('click', function () { App.go('record'); });
    document.getElementById('home-daily').addEventListener('click', function () { App.go('daily'); });
    document.getElementById('home-practice').addEventListener('click', function () { App.go('lab'); });
    return null;
  };

  /* ---------- 심화 연습 메뉴 ---------- */
  CP.Screens.lab = function (root) {
    var html = App.header({ title: '심화 연습', sub: '화음 · 리듬 · 합치기 · 멜로디' });
    html += '<div class="list" style="gap:12px">';
    html += '<button type="button" class="lab-card" id="lab-chord"><span class="card-no">01</span><span class="ibox">' + icon('note', 22) + '</span>' +
      '<span class="grow"><span class="card-title">화음 연습</span><div class="list-sub">96 코드 · 진행 15 · 흥얼 · 악보</div></span>' +
      '<span class="btn btn-gold btn-sm">열기</span></button>';
    html += '<button type="button" class="lab-card" id="lab-rhythm"><span class="card-no">02</span><span class="ibox">' + icon('bars', 22) + '</span>' +
      '<span class="grow"><span class="card-title">리듬 연습</span><div class="list-sub">12 장르 · 마디 고르기</div></span>' +
      '<span class="btn btn-gold btn-sm">열기</span></button>';
    html += '<button type="button" class="lab-card tint-purple" id="lab-combine"><span class="card-no">03</span><span class="ibox">' + icon('link', 22) + '</span>' +
      '<span class="grow"><span class="card-title">합치기 · 멜로디 연습</span><div class="list-sub">화음 + 리듬 + 목소리</div></span>' +
      '<span class="btn btn-gold btn-sm">만나게 하기</span></button>';
    html += '</div>';
    html += App.footer();
    root.innerHTML = html;
    App.bindHeader(root);
    document.getElementById('lab-chord').addEventListener('click', function () { App.go('chord'); });
    document.getElementById('lab-rhythm').addEventListener('click', function () { App.go('rhythm'); });
    document.getElementById('lab-combine').addEventListener('click', function () { App.go('combine'); });
    return null;
  };

  /* ---------- 시작 ---------- */
  function boot() {
    buildLegend();
    var st = Store.load();
    App.refreshBar();
    if (!stack.length) stack = [{ id: 'home', params: {} }];
    render();
    loop();
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').catch(function () {});
      });
    }
  }

  CP.App = App;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
