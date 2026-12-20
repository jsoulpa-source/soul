/* =========================================================================
   연호 스튜디오 v8.93 (2026-12-13) — 정현호 님 요청 8건
   -------------------------------------------------------------------------
   ① 나나세·아리 키 + 가까이 위치 → css/v893.css
   ② 그래피티 골목길 샵 썸네일 → img/stages/th/graffiti.webp
   ③ 플레이어 하단 진파랑 토스트 제거 → index.html (toast)
   ④ 플레이어 원키(0) 고정 · 소리 끊김 → index.html (engine._pull 원음 경로)
   ⑤ 랩 박자 훈련소 상단 정리 + 딥 그린·딥 레드 → index.html 모양 + css/v893.css
   ⑥ 90s 동부 vs 서부 박스 크기·가독성 → css/v893.css
   ⑦ 성공 «yeah~» / 실패 «SHAKE IT OFF» 효과음·그래픽 → audio/sfx + 이 파일
   ⑧ ⏭ 시범 스킵 · 👀 다음 마디 미리보기 → js/v890.js (엔진)
   -------------------------------------------------------------------------
   · 이 파일은 맨 마지막에 불러온다. 기존 것을 지우지 않고 덧입힌다.
   ========================================================================= */
(function () {
  'use strict';
  if (window.YH893) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ======================================================================
     1. ⚙️ 연습 설정 시트 (홈 상단 톱니바퀴)
     ====================================================================== */
  function gearEl() { return $('#rflGear'); }
  function openGear() {
    var g = gearEl();
    if (!g) return false;
    g.hidden = false;
    g.classList.remove('on', 'in');
    void g.offsetWidth;
    g.classList.add('on', 'in');
    try { if (window.YH_SFX) YH_SFX.play('modal'); } catch (e) { /* noop */ }
    return true;
  }
  function closeGear() {
    var g = gearEl();
    if (!g || g.hidden) return false;
    g.classList.remove('in');
    g.classList.remove('on');
    g.hidden = true;
    return true;
  }
  function gearOpen() { var g = gearEl(); return !!(g && !g.hidden); }

  /* ======================================================================
     2. 🎉 성공 / RETRY 그래픽 + 효과음
     ====================================================================== */
  var SFX = { ctx: null, buf: {}, last: 0 };
  function ctxOf() {
    if (SFX.ctx) {
      if (SFX.ctx.state === 'suspended') { try { SFX.ctx.resume(); } catch (e) { /* noop */ } }
      return SFX.ctx;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { SFX.ctx = new AC(); } catch (e) { return null; }
    return SFX.ctx;
  }
  function sfxOn() {
    try { if (window.YH_SFX && !YH_SFX.on()) return false; } catch (e) { /* noop */ }
    try { return localStorage.getItem('yhSfxOff') !== '1'; } catch (e) { return true; }
  }
  function playFile(name, vol) {
    if (!sfxOn()) return;
    var c = ctxOf();
    if (!c) return;
    var url = 'audio/sfx/' + name + '.mp3';
    function go(buf) {
      try {
        var s = c.createBufferSource(), g = c.createGain();
        s.buffer = buf;
        g.gain.value = vol == null ? 1 : vol;
        s.connect(g); g.connect(c.destination);
        s.start();
      } catch (e) { /* noop */ }
    }
    if (SFX.buf[name]) { go(SFX.buf[name]); return; }
    try {
      fetch(url).then(function (r) { return r.arrayBuffer(); }).then(function (ab) {
        return new Promise(function (res, rej) { c.decodeAudioData(ab, res, rej); });
      }).then(function (b) { SFX.buf[name] = b; go(b); }).catch(function () { /* noop */ });
    } catch (e) { /* noop */ }
  }
  function cheer() {
    var now = Date.now();
    if (now - SFX.last < 1200) return;      /* 엔딩 + 결과지가 겹쳐 두 번 울리지 않게 */
    SFX.last = now;
    playFile('sfx-yeah-cheer', 0.95);
  }
  function buzzer() {
    var now = Date.now();
    if (now - SFX.last < 1200) return;
    SFX.last = now;
    playFile('sfx-retry-buzz', 0.9);
  }

  var PASS_WORDS = ['NAILED IT!', 'PURE POCKET!', 'STRAIGHT FIRE!', 'SMOOTH OPERATOR!'];
  var PASS_SUB = { 'NAILED IT!': 'THAT’S HOW WE DO', 'PURE POCKET!': 'IN THE POCKET', 'STRAIGHT FIRE!': 'NO SKIPS', 'SMOOTH OPERATOR!': 'EASY MONEY' };
  var FAIL_WORDS = ['SHAKE IT OFF', 'KEEP LOCKED IN', 'ONE MORE TAKE'];
  var FAIL_SUBS = ['NEXT TAKE · 다시 한 번', 'STAY IN THE POCKET', '박만 잡으면 돼 · 화이팅'];
  var FAIL_MENT = [
    '실패는 테이크 하나 버린 것뿐 — 다음 테이크가 진짜야',
    '박자 감각은 틀리면서 늘어요. 두 마디로 다시',
    '힙합은 리테이크로 완성된다 · KEEP LOCKED IN',
    '셋만 세고 들어가면 돼 · ONE, TWO, THREE, GO'
  ];

  function stampHtml(pass, acc) {
    if (pass) {
      var w = acc >= 96 ? 'PURE POCKET!' : (acc >= 88 ? 'NAILED IT!' : 'SMOOTH OPERATOR!');
      return '<span class="v893-yeah">YEAH!</span>' +
        '<span class="v893-stamp pass"><b>' + esc(w) + '</b>' +
        '<i>' + esc(PASS_SUB[w] || 'THAT’S HOW WE DO') + '</i></span>';
    }
    var i = Math.floor(Math.random() * FAIL_WORDS.length);
    return '<span class="v893-stamp fail"><b>' + esc(FAIL_WORDS[i]) + '</b>' +
      '<i>· ' + esc(FAIL_SUBS[i]) + ' ·</i></span>' +
      '<p class="v893-ment">' + esc(FAIL_MENT[Math.floor(Math.random() * FAIL_MENT.length)]) + '</p>';
  }

  function decorateResult() {
    var res = $('#g90Res');
    if (!res || res.hidden) return;
    var card = res.querySelector('.g90-res-card');
    if (!card || card.getAttribute('data-v893') === '1') return;
    card.setAttribute('data-v893', '1');
    var pass = !!card.querySelector('.g90-verdict.pass');
    var accEl = card.querySelector('.g90-acc');
    var acc = accEl ? parseInt(accEl.textContent, 10) || 0 : 0;
    var host = document.createElement('div');
    host.className = 'v893-dec ' + (pass ? 'is-pass' : 'is-fail');
    host.innerHTML = stampHtml(pass, acc);
    var hd = card.querySelector('.g90-res-body');
    if (hd) hd.parentNode.insertBefore(host, hd); else card.appendChild(host);
    try { if (navigator.vibrate) navigator.vibrate(pass ? [12, 26, 14, 30, 22] : [26, 40, 20]); } catch (e) { /* noop */ }
    if (pass) cheer(); else buzzer();
  }

  /* 결과지가 다시 그려질 때마다 한 번만 장식한다 */
  function watchResult() {
    var res = $('#g90Res');
    if (!res || res.getAttribute('data-v893-w') === '1') return;
    res.setAttribute('data-v893-w', '1');
    var mo = new MutationObserver(function () { setTimeout(decorateResult, 30); });
    mo.observe(res, { childList: true, subtree: true });
  }

  /* 아리·나나세 엔딩(통과)에도 응원 소리 */
  function watchAce() {
    var mo = new MutationObserver(function (list) {
      list.forEach(function (m) {
        Array.prototype.forEach.call(m.addedNodes || [], function (n) {
          if (n.nodeType !== 1) return;
          if (!n.id || n.id.indexOf('v891Ace') < 0) return;
          if (n.hidden) return;
          cheer();
        });
      });
    });
    mo.observe(document.body, { childList: true });
  }

  /* ======================================================================
     2-b. 벽 색 — v8.89 가 인라인(!important)으로 칠한 청록/주황/자주 벽을
          같은 방식(인라인 important)으로 딥 그린·딥 레드로 다시 칠한다.
     ====================================================================== */
  var WALL = {
    rapRoot: { f: 'rap-wall.webp', g: 'rgba(8,28,20,.70)', b: 'rgba(3,11,8,.92)', c: '#05100c', pos: '50% 22%' },
    rapWorld: { f: 'world-wall.webp', g: 'rgba(6,26,19,.68)', b: 'rgba(3,10,7,.88)', c: '#06120e', pos: '50% 68%' },
    rapLegend: { f: 'legend-wall.webp', g: 'rgba(38,9,12,.64)', b: 'rgba(5,15,11,.90)', c: '#06120e', pos: '64% 46%' }
  };
  function paintWalls() {
    /* v9.28 — 박자 화면 그래피티 벽 정리: v928 다이어트 모드에서는 벽을 칠하지 않는다 */
    if (window.__V928_DIET) return;
    Object.keys(WALL).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var m = WALL[id];
      var want = 'linear-gradient(178deg, ' + m.g + ' 0%, ' + m.b + ' 100%), url("img/graffiti/' + m.f + '")';
      if (el.style.backgroundImage !== want) el.style.setProperty('background-image', want, 'important');
      if (el.style.backgroundPosition !== m.pos) el.style.setProperty('background-position', m.pos, 'important');
      el.style.setProperty('background-size', 'cover', 'important');
      el.style.setProperty('background-repeat', 'no-repeat', 'important');
      el.style.setProperty('background-color', m.c, 'important');
    });
  }

  /* ======================================================================
     3. 랩 홈 — 섹션 머리 줄 정리 (커리큘럼 묶음 머리는 얇은 캡션으로)
     ====================================================================== */
  function tidyHome() {
    var root = $('#rapRoot');
    if (!root) return;
    /* rfl-group 머리는 이미 CSS 로 얇게 만들었고, 여기서는 빈 머리만 지운다 */
    $$('.rfl-grp', root).forEach(function (g) {
      if (!((g.querySelector('b') || {}).textContent || '').trim()) g.remove();
    });
  }

  /* ======================================================================
     4. 배선
     ====================================================================== */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var g = t.closest('[data-rfl]');
    if (g) {
      var a = g.getAttribute('data-rfl');
      if (a === 'gear') { e.preventDefault(); e.stopPropagation(); openGear(); return; }
      if (a === 'gearclose') { e.preventDefault(); e.stopPropagation(); closeGear(); return; }
      if (a === 'profile') { closeGear(); }
    }
    var ge = gearEl();
    if (ge && !ge.hidden) {
      /* 시트 바깥(어두운 판)을 누르면 닫는다 */
      if (t === ge) { closeGear(); return; }
    }
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && gearOpen()) { e.preventDefault(); closeGear(); }
  });

  /* 결과지·엔딩 지켜보기 */
  function boot() {
    watchResult();
    watchAce();
    tidyHome();
    paintWalls();
    setTimeout(paintWalls, 150);
    setTimeout(paintWalls, 700);
    document.addEventListener('click', function () { setTimeout(paintWalls, 90); }, true);
    setInterval(paintWalls, 700);
    /* 훈련소를 열 때마다 다시 확인 (결과지가 새로 만들어져도 잡는다) */
    setInterval(function () {
      watchResult();
      var res = $('#g90Res');
      if (res && !res.hidden) decorateResult();
    }, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.YH893 = {
    v: 'v8.93',
    gear: { open: openGear, close: closeGear, isOpen: gearOpen },
    cheer: cheer,
    buzzer: buzzer,
    decorate: decorateResult,
    state: function () {
      var res = $('#g90Res');
      var card = res ? res.querySelector('.g90-res-card') : null;
      return {
        gearOpen: gearOpen(),
        result: !!card,
        pass: !!(card && card.querySelector('.g90-verdict.pass')),
        stamp: (card && (card.querySelector('.v893-stamp b') || {}).textContent) || '',
        ment: (card && (card.querySelector('.v893-ment') || {}).textContent) || '',
        sfx: { loaded: Object.keys(SFX.buf) }
      };
    }
  };
})();
