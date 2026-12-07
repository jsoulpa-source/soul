/* ==========================================================================
   연호 스튜디오 v8.36 — 캐릭터 듀엣 · 내 프로필 모션 · 루프 잔상 정리
   (기존 모듈을 건드리지 않고 DOM 위에서만 동작한다)
   ========================================================================== */
(function () {
  'use strict';
  var DKEY = 'yhDuetV836';
  var LOOP = {
    eden: 'img/motion/eden-loop.webm', sera: 'img/motion/sera-loop.webm',
    noah: 'img/motion/noah-loop.webm', julian: 'img/motion/julian-loop.webm',
    leo: 'img/motion/leo-loop.webm', soul: 'img/motion/soul-loop.webm',
    fred: 'img/motion/fred-loop.webm', marcus: 'img/motion/marcus-loop.webm',
    ace: 'img/motion/ace-loop.webm',
    /* v8.36 — 나기·렌 실제 루프 영상 추가 */
    nagi: 'img/motion/nagi-loop.webm', ren: 'img/motion/ren-loop.webm'
  };
  /* 캐릭터별 CSS 모션 — 영상이 없는 로아·연희는 더 느리고 자연스러운 다층 움직임 */
  var MOT = {
    eden:   { k: 'bounce',  amp: 10, dur: 0.90, sw: 0,  rot: 0 },
    roa:    { k: 'sway',    amp: 0,  dur: 3.60, sw: 10, rot: 1.6 },
    sera:   { k: 'nod',     amp: 5,  dur: 0.55, sw: 0,  rot: 0 },
    noah:   { k: 'sway',    amp: 0,  dur: 3.20, sw: 24, rot: 1.2 },
    julian: { k: 'twist',   amp: 0,  dur: 2.00, sw: 4,  rot: 3 },
    leo:    { k: 'bounce',  amp: 8,  dur: 0.75, sw: 0,  rot: 0 },
    soul:   { k: 'breathe', amp: 6,  dur: 4.00, sw: 0,  rot: 0.8 },
    seoyeon:{ k: 'sway',    amp: 0,  dur: 4.20, sw: 8,  rot: 1.1 },
    fred:   { k: 'bounce',  amp: 12, dur: 0.70, sw: 5,  rot: 1.5 },
    ren:    { k: 'tilt',    amp: 0,  dur: 2.40, sw: 9,  rot: 2.0 },
    nagi:   { k: 'bob',     amp: 5,  dur: 1.70, sw: 5,  rot: 1.2 },
    marcus: { k: 'sway',    amp: 0,  dur: 2.80, sw: 10, rot: 1.4 },
    ace:    { k: 'bounce',  amp: 7,  dur: 0.88, sw: 2,  rot: 0 }
  };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function alphaOK() {
    try {
      if (/^((?!chrome|android|crios|edg|samsungbrowser).)*safari/i.test(navigator.userAgent)) return false;
      var v = document.createElement('video');
      return !!(v.canPlayType && v.canPlayType('video/webm; codecs="vp09.00.10.08"'));
    } catch (e) { return false; }
  }
  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }
  function curId() {
    var m = document.getElementById('hmMascot');
    var src = (m && m.getAttribute('src')) || '';
    var mm = /img\/singers\/([a-z0-9]+)\.webp/.exec(src);
    if (mm) return mm[1];
    try { var o = JSON.parse(localStorage.getItem('yhDailyV9') || '{}'); if (o && o.char) return o.char; } catch (e) { /* noop */ }
    try { var c = localStorage.getItem('yhCharId'); if (c) return c; } catch (e) { /* noop */ }
    return 'eden';
  }
  function charName(id) { return (id || '').toUpperCase().slice(0, 1) + (id || '').slice(1); }
  function duetGet() {
    try {
      var a = JSON.parse(localStorage.getItem(DKEY) || '[]');
      if (!Array.isArray(a)) return [];
      return a.filter(function (x) { return typeof x === 'string'; }).slice(0, 2);
    } catch (e) { return []; }
  }
  function duetSet(a) {
    try { localStorage.setItem(DKEY, JSON.stringify((a || []).slice(0, 2))); } catch (e) { /* noop */ }
    applyDuet();
  }

  /* ---------- 캐릭터 한 명을 무대에 얹는 공통 처리 ---------- */
  function motionVars(img, id) {
    var m = MOT[id] || MOT.eden;
    img.setAttribute('data-motion', m.k);
    img.setAttribute('data-singer', id);
    img.style.setProperty('--m-amp', m.amp + 'px');
    img.style.setProperty('--m-sw', m.sw + 'px');
    img.style.setProperty('--m-rot', m.rot + 'deg');
    img.style.setProperty('--m-dur', m.dur + 's');
    img.style.setProperty('--m-base', img.getAttribute('data-base') || 'translateX(0)');
  }

  /* ---------- 홈 무대 ---------- */
  function duetHome(ids) {
    var lead = document.getElementById('hmLead');
    if (!lead) return;
    if (ids.length === 2) {
      var pr = ids.indexOf(curId()) >= 0 ? curId() : ids[0];
      var qq = ids[0] === pr ? ids[1] : ids[0];
      var ex0 = lead.parentNode.querySelector('.duet-peer');
      if (lead.classList.contains('duet-on') && ex0 && ex0.getAttribute('data-id') === qq) return;
    }
    $$('.duet-peer', lead.parentNode).forEach(function (n) { n.parentNode.removeChild(n); });
    lead.classList.remove('duet-on');
    var img = document.getElementById('hmMascot');
    if (!img) return;
    img.style.left = '';
    img.style.height = '';
    if (ids.length < 2) { if (ids.length === 1) { /* 한 명만 고른 상태 */ } return; }
    var primary = ids.indexOf(curId()) >= 0 ? curId() : ids[0];
    var peerId = ids[0] === primary ? ids[1] : ids[0];
    var vid = lead.querySelector('.pf-loopvid');
    if (vid) { try { vid.pause(); } catch (e) { /* noop */ } vid.parentNode.removeChild(vid); }
    lead.classList.remove('has-loop');
    lead.classList.add('duet-on');
    img.src = 'img/singers/' + primary + '.webp';
    img.setAttribute('srcset', 'img/singers/' + primary + '@2x.webp 2x');
    motionVars(img, primary);
    var peer = document.createElement('div');
    peer.className = 'pf-lead duet-peer';
    peer.setAttribute('data-id', peerId);
    peer.innerHTML = '<img alt="" decoding="async" src="img/singers/' + peerId + '.webp" ' +
      'srcset="img/singers/' + peerId + '@2x.webp 2x">';
    lead.parentNode.appendChild(peer);
    motionVars(peer.querySelector('img'), peerId);
    window.__YH_DUET_PEER = peerId;
  }

  /* ---------- 데일리 무대 ---------- */
  function duetDaily(ids) {
    var host = document.getElementById('dlV9Char');
    if (!host) return;
    if (ids.length === 2) {
      var pr2 = ids.indexOf(curId()) >= 0 ? curId() : ids[0];
      var qq2 = ids[0] === pr2 ? ids[1] : ids[0];
      var ex2 = host.querySelector('.duet-peer-img');
      if (host.classList.contains('duet-on') && ex2 && ex2.getAttribute('data-id') === qq2) return;
    }
    $$('.duet-peer-img', host).forEach(function (n) { n.parentNode.removeChild(n); });
    host.classList.remove('duet-on');
    var img = document.getElementById('dlV9Face');
    if (!img) return;
    img.style.left = '';
    img.style.height = '';
    if (ids.length < 2) return;
    var primary = ids.indexOf(curId()) >= 0 ? curId() : ids[0];
    var peerId = ids[0] === primary ? ids[1] : ids[0];
    var v = host.querySelector('.loopvid');
    if (v) { try { v.pause(); } catch (e) { /* noop */ } v.parentNode.removeChild(v); }
    host.classList.remove('has-loop');
    host.classList.add('duet-on');
    img.setAttribute('data-base', 'translateX(-50%)');
    motionVars(img, primary);
    var pi = document.createElement('img');
    pi.className = 'duet-peer-img';
    pi.setAttribute('data-id', peerId);
    pi.alt = '';
    pi.decoding = 'async';
    pi.src = 'img/singers/' + peerId + '.webp';
    pi.setAttribute('srcset', 'img/singers/' + peerId + '@2x.webp 2x');
    pi.setAttribute('data-base', 'translateX(-50%)');
    host.appendChild(pi);
    motionVars(pi, peerId);
  }

  /* ---------- 내 프로필 무대 ---------- */
  function duetProfile(ids) {
    var host = document.getElementById('pfAv');
    if (!host) return;
    if (ids.length === 2) {
      var pr3 = ids.indexOf(curId()) >= 0 ? curId() : ids[0];
      var qq3 = ids[0] === pr3 ? ids[1] : ids[0];
      var ex3 = host.querySelector('.duet-peer-img');
      if (host.classList.contains('duet-on') && ex3 && ex3.getAttribute('data-id') === qq3) return;
    }
    $$('.duet-peer-img', host).forEach(function (n) { n.parentNode.removeChild(n); });
    host.classList.remove('duet-on');
    if (ids.length < 2) applyProfileMotion();
    else {
      var primary = ids.indexOf(curId()) >= 0 ? curId() : ids[0];
      var peerId = ids[0] === primary ? ids[1] : ids[0];
      var img = host.querySelector('img');
      if (img) {
        img.src = 'img/singers/' + primary + '.webp';
        img.setAttribute('data-base', 'translateX(-50%)');
        motionVars(img, primary);
      }
      host.classList.add('duet-on');
      var pi = document.createElement('img');
      pi.className = 'duet-peer-img'; pi.setAttribute('data-id', peerId); pi.alt = ''; pi.decoding = 'async';
      pi.src = 'img/singers/' + peerId + '.webp';
      pi.setAttribute('data-base', 'translateX(-50%)');
      host.appendChild(pi);
      motionVars(pi, peerId);
    }
  }

  function applyDuet() {
    var a = duetGet();
    duetHome(a); duetDaily(a); duetProfile(a);
  }

  /* ---------- 내 프로필 캐릭터 움직임 (영상 또는 CSS 모션) ---------- */
  function applyProfileMotion() {
    var host = document.getElementById('pfAv');
    if (!host || host.classList.contains('duet-on')) return;
    var img = host.querySelector('img:not(.pf-loopvid)');
    if (!img) return;
    var id = curId();
    motionVars(img, id);
    if (reduced() || !alphaOK()) return;
    if (document.documentElement.getAttribute('data-theme') === 'light') return;
    var src = LOOP[id];
    var v = host.querySelector('.pf-loopvid');
    if (!src) { if (v) { v.remove(); host.classList.remove('has-loop'); } return; }
    if (v && v.getAttribute('data-id') === id) return;
    if (v) v.remove();
    v = document.createElement('video');
    v.className = 'pf-loopvid alpha';
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    v.setAttribute('aria-hidden', 'true'); v.preload = 'auto'; v.setAttribute('data-id', id);
    v.addEventListener('playing', function () { v.classList.add('on'); host.classList.add('has-loop'); }, { once: true });
    v.addEventListener('error', function () { v.remove(); host.classList.remove('has-loop'); });
    v.src = src;
    host.appendChild(v);
    var p = v.play(); if (p && p.catch) p.catch(function () { /* noop */ });
  }

  /* ---------- 루프 영상에서 마스크(잔상) 제거 + 알파 클래스 ---------- */
  function tagLoops() {
    $$('video.loopvid, video.pf-loopvid').forEach(function (v) {
      var src = v.currentSrc || v.getAttribute('src') || '';
      if (/\.webm($|\?)/.test(src) && !v.classList.contains('alpha')) v.classList.add('alpha');
    });
  }

  /* ---------- 캐릭터 선택창 — 듀엣 UI ---------- */
  var DUET_ON = false;
  function buildDuetBar(body) {
    if (!body || !body.querySelector('.chr-grid') || body.querySelector('#duetBar')) return;
    var bar = document.createElement('div');
    bar.id = 'duetBar';
    bar.className = 'duet-bar';
    bar.innerHTML =
      '<button type="button" class="duet-tog" id="duetTog" aria-pressed="false">' +
        '<b>듀엣 무대</b><span>두 명을 골라 함께 세우기</span>' +
      '</button>' +
      '<span class="duet-pick" id="duetPick">0 / 2</span>';
    body.insertBefore(bar, body.querySelector('.chr-grid').nextSibling);
    $('#duetTog', bar).addEventListener('click', function () {
      DUET_ON = !DUET_ON;
      this.setAttribute('aria-pressed', DUET_ON ? 'true' : 'false');
      body.classList.toggle('duet-mode', DUET_ON);
      paintDuetBar();
    });
    paintDuetBar();
  }
  function paintDuetBar() {
    var el = document.getElementById('duetPick');
    var a = duetGet();
    if (el) el.textContent = DUET_ON ? (a.length + ' / 2') : (a.length === 2 ? '듀엣 중' : '0 / 2');
    $$('#yhModalBody [data-char]').forEach(function (b) {
      var id = b.getAttribute('data-char');
      b.classList.toggle('duet-sel', a.indexOf(id) >= 0);
    });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-char]') : null;
    if (!t || !DUET_ON) return;
    if (!t.closest('#yhModalBody')) return;
    e.preventDefault(); e.stopPropagation();
    var id = t.getAttribute('data-char');
    var a = duetGet();
    var i = a.indexOf(id);
    if (i >= 0) a.splice(i, 1);
    else {
      if (a.length >= 2) a.shift();
      a.push(id);
    }
    duetSet(a);
    paintDuetBar();
    try { if (window.YH_SFX) window.YH_SFX.play('tap'); } catch (er) { /* noop */ }
  }, true);

  /* ---------- 관찰 · 주기 동기화 ---------- */
  /* 데일리 레슨 — 확대한 뒤 손으로 끌어 얼굴↔다리를 오가게 */
  function bootStageDrag() {
    var stage = document.getElementById('dlV9Stage');
    if (!stage || stage.getAttribute('data-v836drag') === '1') return;
    stage.setAttribute('data-v836drag', '1');
    var drag = null;
    stage.addEventListener('pointerdown', function (ev) {
      var root = document.getElementById('dailyRoot');
      var z = root ? (parseFloat(getComputedStyle(root).getPropertyValue('--dlz')) || 1) : 1;
      if (z <= 1.02) return;
      if (ev.target.closest && ev.target.closest('#dlV9Zoom,button')) return;
      drag = { x: ev.clientX, y: ev.clientY, ox: root._dlx || 0, oy: root._dly || 0, z: z };
      try { stage.setPointerCapture(ev.pointerId); } catch (e) { /* noop */ }
    });
    stage.addEventListener('pointermove', function (ev) {
      if (!drag) return;
      var root = document.getElementById('dailyRoot'); if (!root) return;
      var r = stage.getBoundingClientRect();
      var maxX = r.width * (drag.z - 1) * 0.5, maxY = r.height * (drag.z - 1) * 0.6;
      var nx = Math.max(-maxX, Math.min(maxX, drag.ox + (ev.clientX - drag.x)));
      var ny = Math.max(-maxY, Math.min(maxY, drag.oy + (ev.clientY - drag.y)));
      root._dlx = nx; root._dly = ny;
      root.style.setProperty('--dlx', Math.round(nx) + 'px');
      root.style.setProperty('--dly', Math.round(ny) + 'px');
    });
    function end() { drag = null; }
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
  }

  /* 랩 연습 속도 — 위 바(숫자 줄)를 좌우로 끌어 조절 */
  function bootBpmDrag() {
    var bar = document.querySelector('.rfl-bpm');
    if (!bar || bar.getAttribute('data-v836drag') === '1') return;
    bar.setAttribute('data-v836drag', '1');
    var input = document.getElementById('rflBpmRange');
    if (!input) return;
    var st = null;
    bar.addEventListener('pointerdown', function (ev) {
      if (ev.target.closest && ev.target.closest('.stp')) return;
      st = { x: ev.clientX, v: Number(input.value) || 90 };
      try { bar.setPointerCapture(ev.pointerId); } catch (e) { /* noop */ }
      ev.preventDefault();
    });
    bar.addEventListener('pointermove', function (ev) {
      if (!st) return;
      var v = Math.max(60, Math.min(150, Math.round(st.v + (ev.clientX - st.x) / 3)));
      if (String(v) !== input.value) {
        input.value = v;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    function end() { st = null; }
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
  }

  function cleanStageCaption() {
    var tx = document.getElementById('hmStageCapTx');
    if (tx && /[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(tx.textContent)) {
      tx.textContent = tx.textContent.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, '').trim() || '무대';
    }
  }
  function boot() {
    tagLoops();
    cleanStageCaption();
    bootStageDrag(); bootBpmDrag();
    setInterval(function () { cleanStageCaption(); bootStageDrag(); bootBpmDrag(); }, 1600);
    applyDuet();
    applyProfileMotion();
    buildDuetBar(document.getElementById('yhModalBody'));
    setInterval(function () {
      var a = duetGet();
      tagLoops();
      var body = document.getElementById('yhModalBody');
      if (body && body.querySelector('.chr-grid')) buildDuetBar(body);
      if (document.getElementById('pfAv')) { applyProfileMotion(); if (a.length === 2) duetProfile(a); }
      if (a.length === 2) { duetHome(a); duetDaily(a); }
    }, 1400);
    window.addEventListener('yh:char', function () { applyDuet(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) return;
      $$('video.loopvid, video.pf-loopvid').forEach(function (v) { try { v.play(); } catch (e) { /* noop */ } });
      applyDuet();
    });
  }
  window.YH_DUET = { get: duetGet, set: duetSet, apply: applyDuet };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
