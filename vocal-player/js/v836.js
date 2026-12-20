/* ==========================================================================
   연호 스튜디오 v8.36 — 캐릭터 모션 · 화면 손질 (듀엣은 v8.38 이 맡는다)
   (기존 모듈을 건드리지 않고 DOM 위에서만 동작한다)
   ========================================================================== */
(function () {
  'use strict';
  var LOOP = {
    eden: 'img/motion/eden-loop.webm?v=909', sera: 'img/motion/sera-loop.webm?v=907',
    noah: 'img/motion/noah-loop.webm?v=909', julian: 'img/motion/julian-loop.webm?v=909',
    leo: 'img/motion/leo-loop.webm?v=909', soul: 'img/motion/soul-loop.webm?v=909',
    fred: 'img/motion/fred-loop.webm?v=909', marcus: 'img/motion/marcus-loop.webm?v=909',
    ace: 'img/motion/ace-loop.webm?v=907',
    /* v8.36 — 렌 루프 영상 · v8.38 — 로아·연희 추가
       나기는 v8.36 얼굴 영상이 남아 있어 영상을 쓰지 않고 CSS 모션(밥)으로 움직인다 */
    ren: 'img/motion/ren-loop.webm?v=909',
    roa: 'img/motion/roa-loop.webm?v=907', seoyeon: 'img/motion/seoyeon-loop.webm?v=907',
    /* v8.44 — 쿼카 · 미코 · 마크 · 그랜트 (실제 AI 영상 루프)
       v8.50 — 나기는 성인 비율로 다시 그려 루프 영상을 내리고 CSS 모션으로
       v8.52 — 성인 체형 재작화 + 새 루프 영상. 노바·씨알티·구미호·꼬마 도깨비 콤비도 영상 루프 */
    quokka: 'img/motion/quokka-loop.webm?v=907',
    miko: 'img/motion/miko-loop.webm?v=908', mask: 'img/motion/mask-loop.webm?v=908',
    guitar: 'img/motion/guitar-loop.webm?v=908',
    nagi: 'img/motion/nagi-loop.webm?v=907', nova: 'img/motion/nova-loop.webm?v=908',
    crt: 'img/motion/crt-loop.webm?v=908', gumiho: 'img/motion/gumiho-loop.webm?v=908',
    dokkaebi: 'img/motion/dokkaebi-loop.webm?v=908',
    /* v9.04 — 새 누끼 4명의 춤 모션 영상(내 프로필 무대도 함께 움직인다) */
    roa2: 'img/motion/roa2-loop.webm?v=906', cyan: 'img/motion/cyan-loop.webm?v=906',
    snowquokka: 'img/motion/snowquokka-loop.webm?v=906', quokkaf: 'img/motion/quokkaf-loop.webm?v=906'
  };
  /* 캐릭터별 모션 — 영상이 없는 캐릭터도 생동감 있게 */
  var MOT = {
    eden:   { k: 'bounce',  amp: 10, dur: 0.90, sw: 0,  rot: 0 },
    roa:    { k: 'sway',    amp: 3,  dur: 3.20, sw: 9,  rot: 1.4 },
    sera:   { k: 'nod',     amp: 5,  dur: 0.55, sw: 0,  rot: 0 },
    noah:   { k: 'sway',    amp: 3,  dur: 3.20, sw: 22, rot: 1.2 },
    julian: { k: 'twist',   amp: 3,  dur: 2.00, sw: 4,  rot: 3 },
    leo:    { k: 'bounce',  amp: 8,  dur: 0.75, sw: 0,  rot: 0 },
    soul:   { k: 'breathe', amp: 6,  dur: 4.00, sw: 0,  rot: 0.8 },
    seoyeon:{ k: 'sway',    amp: 3,  dur: 4.20, sw: 7,  rot: 1.0 },
    fred:   { k: 'bounce',  amp: 12, dur: 0.70, sw: 5,  rot: 1.5 },
    ren:    { k: 'tilt',    amp: 3,  dur: 2.40, sw: 9,  rot: 2.0 },
    nagi:   { k: 'breathe', amp: 4,  dur: 3.40, sw: 3,  rot: 0.8 },
    marcus: { k: 'sway',    amp: 3,  dur: 2.80, sw: 10, rot: 1.4 },
    ace:    { k: 'bounce',  amp: 7,  dur: 0.88, sw: 2,  rot: 0 },
    /* v8.50 — 노바 · 씨알티 · 구미호 (영상이 꺼질 때 쓰는 CSS 모션)
       v8.52 — 다섯 모두 영상 루프가 생겼고, 영상이 꺼질 때의 몸짓도 자연스럽게 다듬었다 */
    nova:   { k: 'breathe', amp: 7,  dur: 3.60, sw: 6,  rot: 1.0 },
    crt:    { k: 'bounce',  amp: 9,  dur: 0.80, sw: 3,  rot: 0.8 },
    gumiho: { k: 'sway',    amp: 3,  dur: 2.60, sw: 11, rot: 2.2 },
    dokkaebi:{ k: 'bounce', amp: 9,  dur: 0.78, sw: 6,  rot: 2.0 }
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
    return 'seal';   /* v9.28 — 기본 하프물범 */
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

  /* ---------- 내 프로필 캐릭터 움직임 (영상 또는 CSS 모션) ---------- */
  function applyProfileMotion() {
    var host = document.getElementById('pfAv');
    if (!host || host.classList.contains('duet-on')) return;
    /* v8.66 — v8.64 이 붙인 모션 영상(video.v864-mv)이 이 무대의 주인이다.
       둘 다 붙이면 캐릭터가 두 마리로 보인다(정현호 님 제보) → 우리 영상은 걷어내고 비워 둔다. */
    if (host.querySelector('video.v864-mv')) {
      var dup = host.querySelector('.pf-loopvid');
      if (dup) { try { dup.pause(); dup.remove(); } catch (e) { /* noop */ } }
      return;
    }
    var img = host.querySelector('img:not(.pf-loopvid)');
    if (!img) return;
    var id = curId();
    motionVars(img, id);
    if (reduced() || !alphaOK()) return;
    /* v9.00 — 밝은 테마에서도 내 프로필 캐릭터가 춰야 한다 (듀엣과 같은 이유) */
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

  /* ---------- 루프 영상 알파 클래스 ---------- */
  function tagLoops() {
    $$('video.loopvid, video.pf-loopvid').forEach(function (v) {
      var src = v.currentSrc || v.getAttribute('src') || '';
      if (/\.webm($|\?)/.test(src) && !v.classList.contains('alpha')) v.classList.add('alpha');
    });
  }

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
    applyProfileMotion();
    setInterval(function () {
      tagLoops();
      if (document.getElementById('pfAv')) applyProfileMotion();
    }, 1800);
    window.addEventListener('yh:char', function () { applyProfileMotion(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) return;
      $$('video.loopvid, video.pf-loopvid').forEach(function (v) { try { v.play(); } catch (e) { /* noop */ } });
    });
  }
  window.YH_MOTION = { mot: MOT, loop: LOOP, motionVars: motionVars };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
