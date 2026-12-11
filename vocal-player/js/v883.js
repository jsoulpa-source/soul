/* ==========================================================================
   연호 스튜디오 v8.83 — 🎨 그래피티 · 🥁 크림 악보 · 🏅 100% 축하 · 🦭 하프물범
   (정현호 님 2026-12-12 요청 · vocal-player 만 · yh-vocal-lab 은 건드리지 않음)
   --------------------------------------------------------------------------
   이 파일은 이미 있는 화면에 «덧입히기»만 한다. 엔진·점수·저장 규칙은 그대로.
     ① 랩 박자 훈련소 벽에 스프레이 사진 한 겹 + 자유 연습실 「랩 박자」 아이콘
     ② 컬러 모드 시트에 「그래피티 모드」 (짙은 아스팔트 + 네온)
     ③ 비브라토 시작/정지 → 하나의 녹음실 ON/OFF 스위치
     ④ 읽을거리·만화를 다 읽으면 「데일리 레슨으로 가기」 + 색종이
     ⑤ 100% 축하 — 「오늘도 끝!」 목소리
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH883) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ======================================================================
     ① 랩 박자 훈련소 — 벽 사진 한 겹 · 랩 박자 아이콘
     ====================================================================== */
  var ICON_DONE = false;
  function rapWall() {
    var root = document.getElementById('rapRoot');
    if (!root) return false;
    var wall = root.querySelector('.rg-wall');
    if (!wall) return false;
    if (!wall.querySelector('.rg-photo')) {
      var ph = document.createElement('i');
      ph.className = 'rg-photo';
      ph.setAttribute('aria-hidden', 'true');
      wall.insertBefore(ph, wall.firstChild);
    }
    return true;
  }
  function rapIcon() {
    if (ICON_DONE) return;
    var row = document.getElementById('modeRap');
    if (!row) return;
    var si = row.querySelector('.si');
    if (!si) return;
    si.innerHTML = '<img class="v883-si-img" src="img/graffiti/rap-icon.webp" alt="" decoding="async">';
    si.classList.add('v883-si');
    ICON_DONE = true;
  }

  /* ======================================================================
     ② 컬러 모드 — 「그래피티 모드」
        · 5색 조광기 위에 한 블록 더. 누르면 짙은 아스팔트 + 네온 스프레이.
        · 다시 누르면 해제(직전 색으로). 색 블록을 누르면 자동 해제.
     ====================================================================== */
  var GRF_KEY = 'yhGrf883';
  var GRF_PAL = ['#171319', '#0b0a0d', '#f7f1e3', '#cbc2b7', '#918897',
    'rgba(240,201,106,.30)', '#f0c96a', '#ff5d8f', '#2a1d05', 'rgba(255,255,255,.14)'];
  function grfSaved() {
    try { return localStorage.getItem(GRF_KEY) === '1'; } catch (e) { return false; }
  }
  function grfSave(on) {
    try { if (on) localStorage.setItem(GRF_KEY, '1'); else localStorage.removeItem(GRF_KEY); } catch (e) { /* noop */ }
  }
  function grfApply(on) {
    var r = document.documentElement;
    var blk = $('.cm-blk.cm-grf');
    if (blk) blk.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (!on) {
      r.removeAttribute('data-grf');
      if (r.getAttribute('data-cm') === 'graffiti') {
        /* 직전 색으로 되돌린다 (v8.31 조광기 훅이 다시 칠한다) */
        try {
          if (window.__YH_DIM && window.__YH_DIM.set) window.__YH_DIM.set(window.__YH_DIM.get(), true);
        } catch (e) { r.removeAttribute('data-cm'); }
      }
      return;
    }
    r.setAttribute('data-grf', '1');
    r.setAttribute('data-cm', 'graffiti');
    r.setAttribute('data-theme', 'vip');
    r.style.setProperty('--cm-p1', GRF_PAL[0]);
    r.style.setProperty('--cm-p2', GRF_PAL[1]);
    r.style.setProperty('--cm-ink', GRF_PAL[2]);
    r.style.setProperty('--cm-near', GRF_PAL[3]);
    r.style.setProperty('--cm-mut', GRF_PAL[4]);
    r.style.setProperty('--cm-line', GRF_PAL[5]);
    r.style.setProperty('--cm-acc', GRF_PAL[6]);
    r.style.setProperty('--cm-acc2', GRF_PAL[7]);
    r.style.setProperty('--cm-accink', GRF_PAL[8]);
    r.style.setProperty('--cm-chip', GRF_PAL[9]);
    r.style.setProperty('--hx-acc', '#f0c96a');
    r.style.setProperty('--hx-accT', '#2a1d05');
    paintGrfLabel();
  }
  /* 시트 아래 이름표도 그래피티로 */
  function paintGrfLabel() {
    var nm = document.getElementById('cmNowNm'), ds = document.getElementById('cmNowDs');
    var on = document.documentElement.hasAttribute('data-grf');
    if (nm && on) nm.textContent = '그래피티 모드';
    if (ds && on) ds.textContent = '짙은 아스팔트 + 네온 스프레이 — 골목 벽의 결';
    var sw = document.querySelector('.cm-entry .cm-sw');
    if (sw && on) sw.style.background = 'radial-gradient(circle at 34% 30%,#ff5d8f 0 26%,#f0c96a 46%,#57d3ff 74%,#171319 100%)';
    var lb = document.querySelector('.cm-entry .cm-entry-tx');
    if (lb && on) lb.textContent = '그래피티 모드';
  }
  function addGrfBlock() {
    var grid = document.getElementById('cmGrid');
    if (!grid || grid.querySelector('.cm-grf')) return;
    var b = document.createElement('button');
    b.className = 'cm-blk cm-grf';
    b.type = 'button';
    b.setAttribute('data-grf', '1');
    b.setAttribute('aria-pressed', grfSaved() ? 'true' : 'false');
    b.innerHTML = '<span class="cm-bsw" aria-hidden="true"></span>' +
      '<span class="cm-btx"><b>그래피티 모드</b><i>스트리트 스프레이</i></span>';
    grid.appendChild(b);
  }
  function hookCm() {
    /* 시트가 그려질 때마다 블록을 다시 붙이고 상태를 맞춘다 */
    var iv = setInterval(function () {
      var mask = document.getElementById('cmMask');
      if (!mask) return;
      addGrfBlock();
      if (!mask.__v883) {
        mask.__v883 = 1;
        mask.addEventListener('click', function (e) {
          var t = e.target;
          if (!t || !t.closest) return;
          if (t.closest('.cm-grf')) {
            e.preventDefault(); e.stopPropagation();
            var on = !document.documentElement.hasAttribute('data-grf');
            grfSave(on); grfApply(on);
            try { if (window.YHCM && window.YHCM.close) window.YHCM.close(); } catch (err) { /* noop */ }
            return;
          }
          if (t.closest('.cm-blk[data-at]')) {
            /* 다른 색을 고르면 그래피티 모드는 꺼진다 */
            if (document.documentElement.hasAttribute('data-grf')) { grfSave(false); grfApply(false); }
          }
        }, true);
      }
    }, 900);
    setTimeout(function () { clearInterval(iv); }, 60000);
  }

  /* ======================================================================
     ③ 비브라토 — 시작/정지 두 버튼 → 하나의 녹음실 ON/OFF 스위치
        (#vbfStart 를 누르면 ON, 다시 누르면 정지. #vbfStop 은 숨긴다)
     ====================================================================== */
  function wireVbf() {
    var iv = setInterval(function () {
      var start = document.getElementById('vbfStart');
      var stop = document.getElementById('vbfStop');
      if (!start || !stop) return;
      if (!start.__v883) {
        start.__v883 = 1;
        start.addEventListener('click', function (e) {
          if (!start.classList.contains('rec-on')) {
            start.classList.add('rec-on');
            start.textContent = '● REC ON';
            return;
          }
          e.preventDefault(); e.stopPropagation();
          start.classList.remove('rec-on');
          start.textContent = '▶ 시작';
          try { stop.click(); } catch (err) { /* noop */ }
        }, true);
      }
      /* 채점이 끝나 저절로 멈추면 스위치도 OFF 로 */
      if (stop.hidden && start.classList.contains('rec-on')) {
        start.classList.remove('rec-on');
        start.textContent = '▶ 시작';
      }
      clearInterval(iv);
      setTimeout(wireVbf, 4000);   /* 팝업이 닫혔다 다시 열려도 다시 연결 */
    }, 700);
  }

  /* ======================================================================
     ④ 읽을거리 · 만화 완료 → 「데일리 레슨으로 가기」 + 색종이
     ====================================================================== */
  var READ_TAGS = { '읽기 완료': 1, '연재 만화 완료': 1 };
  function closeSheets() {
    ['yh35HistSheet', 'yh35NewsSheet', 'yh35AdvSheet', 'mcMask', 'wpcModal'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.hidden = true; try { el.classList.remove('on'); } catch (e) { /* noop */ } }
    });
    $$('.yh35-sheet').forEach(function (s) { s.hidden = true; });
    try { document.body.style.overflow = ''; } catch (e) { /* noop */ }
  }
  function goDaily() {
    closeSheets();
    try {
      var b = document.getElementById('modeDaily');
      if (b) b.click();
    } catch (e) { /* noop */ }
    setTimeout(function () {
      try { if (window.__DLV9 && window.__DLV9.tab) window.__DLV9.tab('home'); } catch (e) { /* noop */ }
    }, 320);
  }
  function confetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var box = document.createElement('div');
    box.className = 'v883-confetti';
    box.setAttribute('aria-hidden', 'true');
    var COLS = ['#ffd166', '#ff5d8f', '#6ee7ff', '#a78bfa', '#7cfc9b', '#fff6d8'];
    var html = '';
    for (var i = 0; i < 44; i++) {
      html += '<i style="left:' + (Math.random() * 100).toFixed(2) + '%;' +
        'background:' + COLS[i % COLS.length] + ';' +
        'animation-delay:' + (Math.random() * 0.5).toFixed(2) + 's;' +
        'animation-duration:' + (1.7 + Math.random() * 1.3).toFixed(2) + 's;' +
        'transform:rotate(' + (Math.random() * 360).toFixed(0) + 'deg)"></i>';
    }
    box.innerHTML = html;
    document.body.appendChild(box);
    setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 3400);
  }
  function hookAward() {
    if (!window.YHAward || !window.YHAward.play || window.YHAward.__v883) return false;
    var play = window.YHAward.play;
    window.YHAward.play = function (o) {
      o = o || {};
      if (READ_TAGS[o.tag]) {
        o = Object.assign({}, o);
        o.cta = '데일리 레슨으로 가기';
        var prev = o.onDone;
        o.onDone = function () { goDaily(); if (typeof prev === 'function') { try { prev(); } catch (e) { /* noop */ } } };
        setTimeout(confetti, 60);
      }
      return play.call(window.YHAward, o);
    };
    window.YHAward.__v883 = 1;
    return true;
  }

  /* ======================================================================
     ⑤ 「오늘도 끝!」 목소리 (100% 축하) — 기기 음성, 없으면 조용히
     ====================================================================== */
  var SPOKEN_AT = 0;
  function sayTodayDone() {
    confetti();
    var now = Date.now();
    if (now - SPOKEN_AT < 4000) return;
    SPOKEN_AT = now;
    try {
      if (!window.speechSynthesis) return;
      var u = new SpeechSynthesisUtterance('오늘도 끝!');
      u.lang = 'ko-KR';
      u.rate = 0.95;
      u.pitch = 1.12;
      u.volume = 1;
      var ko = (window.speechSynthesis.getVoices() || []).filter(function (v) { return /^ko/i.test(v.lang); })[0];
      if (ko) u.voice = ko;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (e) { /* noop */ }
  }

  /* ---------------------------------------------------------------------
     하프물범 상세 카드 — 사진 자리를 얼음빛 아쿠아로 (:has 없는 브라우저 대비)
     --------------------------------------------------------------------- */
  function sealCard() {
    var fig = document.querySelector('#chrPick .cpick-fig img[data-pk="seal"]');
    if (!fig) return;
    var host = fig.closest('.cpick-fig');
    if (host) host.classList.add('v883-seal');
  }

  /* ======================================================================
     부팅
     ====================================================================== */
  var raf = 0;
  function tick() {
    try { rapWall(); } catch (e) { /* noop */ }
    try { rapIcon(); } catch (e) { /* noop */ }
    try { sealCard(); } catch (e) { /* noop */ }
    raf = setTimeout(tick, 1600);
  }
  function boot() {
    /* 저장해 둔 그래피티 모드 복원 */
    if (grfSaved()) setTimeout(function () { grfApply(true); }, 60);
    addGrfBlock();
    hookCm();
    wireVbf();
    hookAward();
    if (!hookAward()) {
      var tries = 0;
      var iv = setInterval(function () { if (hookAward() || ++tries > 120) clearInterval(iv); }, 500);
    }
    tick();
  }
  window.YH883 = {
    v: 'v8.83',
    sayTodayDone: sayTodayDone,
    graffiti: function (on) { grfSave(!!on); grfApply(!!on); return !!on; },
    goDaily: goDaily,
    confetti: confetti
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
