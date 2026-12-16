/* =========================================================================
   연호 스튜디오 v8.91 — 리듬 파트 완료 «Nailed the pocket!» 풀 화면 에이스 엔딩
   -------------------------------------------------------------------------
   김민정 님 확정 (2026-12-12):
     · 데일리 리듬 5문제를 다 풀었을 때 / 랩 훈련소에서 세트를 통과했을 때
     · 「오늘도 끝!」 목소리(alldone.mp3)와 폭죽은 **리듬 파트에서만** 뺀다
     · 뒤에는 그래피티 골목길 벽, 가운데 에이스, 아래 「Nailed the pocket!」
       + 총점 · 정확도 · 내 박자 성향 한 줄 + [다시 하기] / [홈·데일리로]
   음정·화음·발성·세계관의 기존 결과 화면은 손대지 않는다.
   ========================================================================= */
(function () {
  'use strict';
  if (window.YH891) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  var ST = { el: null, video: null, on: false, opts: null, tShow: 0 };

  /* ======================================================================
     소리 — 묵직한 808 한 방 + 바이닐 스크래치 + 금빛 반짝임 (외부 파일 없음)
     ====================================================================== */
  function ctxOf() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!window.__yh891ctx) { try { window.__yh891ctx = new AC(); } catch (e) { return null; } }
    var c = window.__yh891ctx;
    if (c.state === 'suspended') { try { c.resume(); } catch (e) { /* noop */ } }
    return c;
  }
  function sting() {
    var c = ctxOf();
    if (!c) return;
    var t0 = c.currentTime + 0.03;
    /* ① 낮은 808 */
    try {
      var o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(132, t0);
      o.frequency.exponentialRampToValueAtTime(38, t0 + 0.42);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.34, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.92);
      o.connect(g); g.connect(c.destination);
      o.start(t0); o.stop(t0 + 0.98);
    } catch (e) { /* noop */ }
    /* ② 바이닐 스크래치 (짧은 노이즈 스윕) */
    try {
      var len = Math.floor(c.sampleRate * 0.26);
      var b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < len; i++) {
        var k = i / len;
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - k, 1.6) * (i < len * 0.12 ? 1 : 0.55);
      }
      var s = c.createBufferSource(); s.buffer = b;
      var f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.1;
      f.frequency.setValueAtTime(2400, t0);
      f.frequency.exponentialRampToValueAtTime(520, t0 + 0.22);
      var gg = c.createGain(); gg.gain.value = 0.22;
      s.connect(f); f.connect(gg); gg.connect(c.destination);
      s.start(t0 + 0.02);
    } catch (e) { /* noop */ }
    /* ③ 금빛 두 음 (짧게) */
    [[784, 0.20], [1174.7, 0.30]].forEach(function (p, i) {
      try {
        var o2 = c.createOscillator(), g2 = c.createGain();
        o2.type = i ? 'sine' : 'triangle';
        o2.frequency.value = p[0];
        g2.gain.setValueAtTime(0.0001, t0 + p[1]);
        g2.gain.exponentialRampToValueAtTime(i ? 0.05 : 0.075, t0 + p[1] + 0.03);
        g2.gain.exponentialRampToValueAtTime(0.0001, t0 + p[1] + 0.9);
        o2.connect(g2); g2.connect(c.destination);
        o2.start(t0 + p[1]); o2.stop(t0 + p[1] + 0.95);
      } catch (e) { /* noop */ }
    });
  }

  /* ======================================================================
     박자 성향 한 줄 — 랩 엔진이 잰 평균 오차·흔들림으로
     ====================================================================== */
  function diagFrom(score, timing) {
    var s = Math.round(+score || 0);
    var t = timing || null;
    if (t && t.hits) {
      var a = Math.round(+t.avg || 0), abs = Math.abs(a), fast = a < 0;
      var head;
      if (abs <= 12) head = '박자에 딱 붙어 있어요';
      else if (abs <= 30) head = '평균 ' + abs + 'ms ' + (fast ? '빠르게' : '늦게') + ' 들어가요 — ' + (fast ? '한 호흡 늦춰 보세요' : '손을 조금 미리 들어 두세요');
      else head = '평균 ' + abs + 'ms ' + (fast ? '많이 빨라요' : '많이 늦어요') + ' — ' + (fast ? '첫 박을 세고 나서 치세요' : '바늘을 조금 일찍 준비하세요');
      if (t.mad > 55) head += ' · 흔들림이 커서 한 박씩 끊어 연습';
      else if (t.mad <= 22 && abs <= 30) head += ' · 타이밍이 아주 고른 편';
      return head;
    }
    if (s >= 96) return '박자를 정확하게 꽂았어요 — 그루브가 살아 있어요';
    if (s >= 88) return '박자가 안정적이에요 — 조금만 더 붙이면 완벽';
    if (s >= 80) return '박자를 잘 잡았어요 — 한 박씩 끊어 연습하면 더 좋아요';
    if (s >= 60) return '흐름은 잡았어요 — 첫 박을 세고 들어가 보세요';
    return '천천히 한 마디씩 — 바늘 끝을 보고 들어가면 금방 붙어요';
  }

  /* ======================================================================
     판 만들기
     ====================================================================== */
  function build() {
    var d = document.createElement('div');
    d.className = 'v891-ace';
    d.id = 'v891Ace';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-label', '리듬 파트 완료 — Nailed the pocket!');
    d.innerHTML =
      '<span class="v891-halo" aria-hidden="true"></span>' +
      '<button class="v891-x" type="button" data-v891="close" aria-label="엔딩 닫고 결과 보기">✕</button>' +
      '<div class="v891-in">' +
        '<span class="v891-kicker" id="v891Kicker">🥁 RHYTHM CLEAR</span>' +
        '<div class="v891-hero" id="v891Hero">' +
          '<img class="v891-still" src="img/singers/ace.webp" alt="에이스" decoding="async">' +
          '<video class="v891-mov" id="v891Mov" muted loop playsinline preload="none" aria-hidden="true">' +
            '<source src="img/motion/ace-loop.webm?v=907" type="video/webm">' +
            '<source src="img/motion/ace-loop.mp4?v=907" type="video/mp4">' +
          '</video>' +
          '<span class="v891-name">ACE</span>' +
        '</div>' +
        '<h2 class="v891-say" id="v891Say">Nailed the pocket!</h2>' +
        '<p class="v891-sub" id="v891Sub"></p>' +
        '<div class="v891-stats" id="v891Stats"></div>' +
        '<p class="v891-diag" id="v891Diag"></p>' +
        '<div class="v891-acts" id="v891Acts"></div>' +
      '</div>';
    document.body.appendChild(d);
    ST.el = d;
    ST.video = $('#v891Mov', d);

    var v = ST.video;
    if (v) {
      v.addEventListener('loadeddata', function () {
        var hero = $('#v891Hero', d);
        if (hero) hero.classList.add('hasmov');
      });
      v.addEventListener('error', function () { /* 영상이 없으면 정지 그림 */ });
    }

    d.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-v891]') : null;
      if (!b) return;
      e.preventDefault();
      var act = b.getAttribute('data-v891');
      var o = ST.opts || {}, fns = o.on || {};
      if (act === 'close') { hide(); if (fns.close) try { fns.close(); } catch (er) { /* noop */ } return; }
      if (act === 'again') { hide(); if (fns.again) try { fns.again(); } catch (er) { /* noop */ } return; }
      if (act === 'next') { hide(); if (fns.next) try { fns.next(); } catch (er) { /* noop */ } return; }
      if (act === 'home') { hide(); if (fns.home) try { fns.home(); } catch (er) { /* noop */ } return; }
    });
    return d;
  }

  function playVideo() {
    var v = ST.video;
    if (!v) return;
    try {
      v.currentTime = 0;
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* 자동재생 차단 — 정지 그림으로 */ });
    } catch (e) { /* noop */ }
  }
  function pauseVideo() {
    var v = ST.video;
    if (!v) return;
    try { v.pause(); } catch (e) { /* noop */ }
  }

  /* ======================================================================
     보이기 / 감추기
     ====================================================================== */
  function aceEnding(opts) {
    opts = opts || {};
    var d = ST.el || build();
    ST.opts = opts;

    var k = $('#v891Kicker', d);
    if (k) k.innerHTML = opts.kicker || '🥁 RHYTHM CLEAR';
    var say = $('#v891Say', d);
    if (say) say.textContent = opts.say || 'Nailed the pocket!';
    var sub = $('#v891Sub', d);
    if (sub) sub.innerHTML = opts.sub || '';

    var st = $('#v891Stats', d);
    if (st) {
      st.innerHTML = (opts.stats || []).map(function (s) {
        return '<div class="v891-stat"><span>' + esc(s.k) + '</span><b>' + esc(s.v) +
          (s.u ? '<small>' + esc(s.u) + '</small>' : '') + '</b></div>';
      }).join('');
    }
    var dg = $('#v891Diag', d);
    if (dg) dg.textContent = opts.diag || diagFrom(opts.score, opts.timing);

    var acts = $('#v891Acts', d);
    if (acts) {
      var list = opts.buttons || [
        { id: 'again', label: '↺ 다시 하기' },
        { id: 'home', label: '홈으로', cls: 'go' }
      ];
      acts.innerHTML = list.map(function (b) {
        return '<button type="button" data-v891="' + esc(b.id) + '"' + (b.cls ? ' class="' + esc(b.cls) + '"' : '') +
          '>' + esc(b.label) + '</button>';
      }).join('');
    }

    d.hidden = false;
    d.classList.remove('on', 'in');
    void d.offsetWidth;
    d.classList.add('on', 'in');
    ST.on = true;
    ST.tShow = Date.now();
    playVideo();
    try { sting(); } catch (e) { /* noop */ }
    try { if (navigator.vibrate) navigator.vibrate([18, 36, 22, 40, 30]); } catch (e) { /* noop */ }
    return true;
  }

  function hide() {
    if (!ST.el || !ST.on) return false;
    pauseVideo();
    ST.el.classList.remove('in');
    ST.el.classList.remove('on');
    ST.el.hidden = true;
    ST.on = false;
    return true;
  }

  /* ESC — 엔딩을 내리고 결과지로 */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && ST.on) { e.preventDefault(); hide(); }
  });

  window.YH891 = {
    v: 'v8.91',
    aceEnding: aceEnding,
    hide: hide,
    diagFrom: diagFrom,
    state: function () {
      return {
        on: !!ST.on,
        say: ST.el ? (($('#v891Say', ST.el) || {}).textContent || '') : '',
        stats: ST.el ? (($('#v891Stats', ST.el) || {}).innerText || '') : '',
        diag: ST.el ? (($('#v891Diag', ST.el) || {}).textContent || '') : '',
        buttons: ST.el ? Array.prototype.map.call(ST.el.querySelectorAll('#v891Acts button'), function (b) { return b.getAttribute('data-v891'); }) : [],
        video: !!(ST.video && ST.video.readyState >= 2)
      };
    }
  };
})();
