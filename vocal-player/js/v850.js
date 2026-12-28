/* ==========================================================================
   v8.50 · 🏆 학습 완료 — 「YEONHO STUDIO」 점수 획득 연출 (공통 모듈)
   · 어떤 파트든 끝나면 같은 완료 버튼 → 같은 연출로 이어진다
   · 캐릭터 동그라미 대신 YEONHO STUDIO 글자가 딱 뜨고 폭죽·파티클이 팡
   · "몇 점을 받았습니다" 카운트업 · 아무 곳이나 눌러 닫기
   · 포인트는 앱의 기록(YHShop.earned)에서 계산되므로, 이 모듈은 '보여 주기'만 한다
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function reduced() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function fmt(n) { return Math.round(Math.max(0, +n || 0)).toLocaleString('ko-KR'); }

  var R = { box: null, cv: null, ctx: null, raf: 0, parts: [], t: 0, timer: 0, autoT: 0, hideT: 0, onDone: null, closed: true };

  function build() {
    if (R.box) return;
    var el = document.createElement('div');
    el.id = 'yhAward';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '학습 완료 — 점수 획득');
    el.innerHTML =
      '<canvas aria-hidden="true"></canvas>' +
      '<button class="yha-skip" type="button" aria-label="닫기">✕</button>' +
      '<div class="yha-wrap">' +
        '<div class="yha-rays" aria-hidden="true"></div>' +
        '<div class="yha-halo" aria-hidden="true"></div>' +
        '<div class="yha-logo">YEONHO STUDIO<small>YEAR OF HARMONY</small></div>' +
        '<div class="yha-rule" aria-hidden="true"></div>' +
        '<div class="yha-num" id="yhaNum">0<em>점</em></div>' +
        '<div class="yha-tx" id="yhaTx">점을 받았습니다</div>' +
        '<div class="yha-sub" id="yhaSub"></div>' +
        '<div class="yha-tag" id="yhaTag" hidden></div>' +
        '<button class="yha-cta" type="button" id="yhaCta">계속</button>' +
      '</div>';
    document.body.appendChild(el);
    R.box = el;
    R.cv = el.querySelector('canvas');
    R.ctx = R.cv.getContext('2d');
    el.addEventListener('click', function (e) {
      if (e.target === el || e.target.closest('.yha-skip') || e.target.closest('.yha-cta')) close();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !R.closed) close(); });
    window.addEventListener('resize', function () { if (!R.closed) sizeCanvas(); });
  }

  function sizeCanvas() {
    if (!R.cv) return;
    var d = Math.min(2, window.devicePixelRatio || 1);
    R.cv.width = Math.round(window.innerWidth * d);
    R.cv.height = Math.round(window.innerHeight * d);
    R.ctx.setTransform(d, 0, 0, d, 0, 0);
  }

  var GOLD = ['#fff3cf', '#ffdf9c', '#ffc65c', '#ffb03a', '#f79a2c', '#fff8e6'];
  var VIOLET = ['#e6c9ff', '#c79cff', '#a877ff'];

  function spawn(x, y, n, palette, power) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = (0.7 + Math.random() * 1.5) * (power || 1) * 2.6;
      R.parts.push({
        x: x, y: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.6,
        life: 1, decay: 0.008 + Math.random() * 0.012,
        r: 1.4 + Math.random() * 2.2,
        c: palette[(Math.random() * palette.length) | 0],
        spin: Math.random() * 6
      });
    }
  }

  function fireworks() {
    var w = window.innerWidth, h = window.innerHeight;
    var spots = [
      [w * 0.5, h * 0.36], [w * 0.22, h * 0.28], [w * 0.79, h * 0.3],
      [w * 0.35, h * 0.58], [w * 0.66, h * 0.62]
    ];
    var i = 0;
    function next() {
      if (R.closed) return;
      var s = spots[i % spots.length];
      spawn(s[0], s[1], 46, i % 2 ? GOLD : GOLD.concat(VIOLET), 1 + (i % 3) * 0.25);
      if (i === 0) spawn(s[0], s[1], 26, GOLD.concat(VIOLET), 1.5);
      i++;
      if (i < 9) R.timer = setTimeout(next, 320);
    }
    next();
  }

  function loop() {
    if (R.closed) return;
    var ctx = R.ctx, w = window.innerWidth, h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (var i = R.parts.length - 1; i >= 0; i--) {
      var p = R.parts[i];
      p.vy += 0.032;          /* 중력 */
      p.vx *= 0.988; p.vy *= 0.988;
      p.x += p.vx; p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0) { R.parts.splice(i, 1); continue; }
      var al = Math.max(0, p.life);
      ctx.globalAlpha = al;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.5 + al * 0.9), 0, Math.PI * 2);
      ctx.fill();
      /* 잔불 — 짧은 꼬리 */
      ctx.globalAlpha = al * 0.35;
      ctx.beginPath();
      ctx.arc(p.x - p.vx * 2.4, p.y - p.vy * 2.4, p.r * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    R.raf = requestAnimationFrame(loop);
  }

  function countUp(el, to, ms) {
    if (!to) { el.innerHTML = '완료<em>!</em>'; return; }
    var t0 = performance.now();
    function step(now) {
      var k = Math.min(1, (now - t0) / (ms || 720));
      var e = 1 - Math.pow(1 - k, 3);
      el.innerHTML = fmt(to * e) + '<em>점</em>';
      if (k < 1) requestAnimationFrame(step);
      else el.innerHTML = fmt(to) + '<em>점</em>';
    }
    requestAnimationFrame(step);
  }

  function open(o) {
    build();
    clearTimeout(R.hideT);          /* 앞 연출의 닫힘 타이머가 새 연출을 닫아 버리지 않게 */
    R.closed = false;
    R.onDone = (typeof o.onDone === 'function') ? o.onDone : null;
    sizeCanvas();
    R.parts.length = 0;
    R.box.hidden = false;
    R.box.classList.add('on');
    var pts = Math.max(0, Math.round(+o.points || 0));
    var num = $('#yhaNum'), tx = $('#yhaTx'), sub = $('#yhaSub'), tag = $('#yhaTag');
    num.innerHTML = '0<em>점</em>';
    tx.textContent = pts > 0 ? '점을 받았습니다' : '오늘 학습을 마쳤어요';
    sub.textContent = o.sub || o.label || '';
    if (o.tag) { tag.textContent = o.tag; tag.hidden = false; } else { tag.hidden = true; }
    var cta = $('#yhaCta');
    cta.textContent = o.cta || '계속';
    if (!reduced()) { countUp(num, pts); fireworks(); loop(); }
    else { num.innerHTML = (pts ? fmt(pts) : '완료') + (pts ? '<em>점</em>' : ''); }
    try { if (window.YH_SFX) window.YH_SFX.play('clear'); } catch (e) { /* noop */ }
    try { if (navigator.vibrate) navigator.vibrate([18, 34, 22, 34, 30]); } catch (e) { /* noop */ }
    clearTimeout(R.autoT);
    if (o.autoClose !== false) R.autoT = setTimeout(close, o.autoClose || 6200);
    var btn = cta; setTimeout(function () { try { btn.focus({ preventScroll: true }); } catch (e) { /* noop */ } }, 420);
  }

  function close() {
    if (!R.box || R.closed) return;
    R.closed = true;
    clearTimeout(R.autoT); clearTimeout(R.timer);
    cancelAnimationFrame(R.raf);
    R.box.classList.remove('on');
    var cb = R.onDone; R.onDone = null;
    clearTimeout(R.hideT);
    R.hideT = setTimeout(function () {
      if (!R.box || !R.closed) return;
      R.box.hidden = true;
      if (R.ctx) R.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      R.parts.length = 0;
      if (cb) { try { cb(); } catch (e) { /* noop */ } }
    }, 240);
  }

  window.YHAward = {
    play: function (o) { open(o || {}); },
    close: close,
    isOpen: function () { return !R.closed; }
  };

  /* ======================================================================
     완료 버튼 연결 — 같은 연출로 이어지게
     ① 데일리 레슨 5축 결과 화면 「학습 완료 · +N점」
     ② 6강 코스 「이 강의 완료로 표시」·하단 「완료」
     ③ 세계관 읽기 「다 읽었어요」
     ====================================================================== */
  var P6 = 5;   /* 6강 코스 한 강의 완료 = 5점 (앱 기록과 같은 값) */

  function pointsChip(host) {
    var c = host && host.querySelector('.sum-chip.pts');
    if (!c) return 0;
    var m = /\+?\s*([0-9][0-9,]*)/.exec(c.textContent || '');
    return m ? parseInt(m[1].replace(/,/g, ''), 10) || 0 : 0;
  }

  /* 데일리 결과 화면의 「데일리 홈으로」를 「학습 완료」로 바꾼다 */
  function decorateDaily() {
    var body = document.getElementById('dlV9Body');
    if (!body) return;
    var btn = body.querySelector('#dlV9SumGo');
    if (!btn || btn.getAttribute('data-yhs') === '1') return;
    if (btn.closest('.sum-mercy')) return;      /* '오늘은 여기까지' 화면은 그대로 */
    var sum = btn.closest('.sum');
    if (!sum) return;
    var pts = pointsChip(sum);
    btn.setAttribute('data-yhs', '1');
    btn.classList.add('yhs-done');
    btn.innerHTML = '<i class="yhs-done-i" aria-hidden="true">🏆</i>학습 완료' + (pts > 0 ? ' · +' + fmt(pts) + '점' : '');
    btn.addEventListener('click', function (e) {
      if (btn.__yhsPass) { btn.__yhsPass = false; return; }
      e.preventDefault(); e.stopPropagation();
      var title = (sum.querySelector('.sum-ring span') || {}).textContent || '오늘 학습';
      open({
        points: pts,
        sub: '데일리 레슨 · ' + title.replace(/\s*점수$/, ''),
        tag: '데일리 레슨 완료', cta: '데일리 홈으로',
        onDone: function () { btn.__yhsPass = true; btn.click(); }
      });
    }, true);
  }

  /* 6강 코스 · 세계관 — 누르면 완료로 바뀌는 버튼들 */
  function hookDone(el, label, pts, tag) {
    if (!el || el.getAttribute('data-yhs2') === '1') return;
    el.setAttribute('data-yhs2', '1');
    el.classList.add('yhs-done');
    el.addEventListener('click', function (e) {
      if (el.__yhsPass) { el.__yhsPass = false; return; }
      var on = (el.dataset ? el.dataset.on : el.getAttribute('data-on')) === '1' ||
               el.getAttribute('aria-pressed') === 'true';
      if (on) return;                          /* 해제할 때는 연출 없이 */
      e.preventDefault(); e.stopPropagation();
      open({
        points: pts, sub: label, tag: tag || '학습 완료', cta: '계속',
        onDone: function () { el.__yhsPass = true; el.click(); }
      });
    }, true);
  }

  /* 6강 코스 목록의 ✓ 버튼 — 누르면 바로 완료로 바뀌는 자리 */
  function hookCheck(b) {
    if (!b || b.getAttribute('data-yhs3') === '1') return;
    b.setAttribute('data-yhs3', '1');
    b.addEventListener('click', function (e) {
      if (b.__yhsPass) { b.__yhsPass = false; return; }
      if (b.getAttribute('aria-pressed') === 'true') return;   /* 해제는 그대로 */
      e.preventDefault(); e.stopPropagation();
      var n = +b.getAttribute('data-check') || 0;
      var card = b.closest('.dl-card');
      var title = card ? (card.querySelector('.dl-tx b') || {}).textContent : '';
      open({
        points: P6, sub: '자유 연습실 · 6강 코스' + (title ? ' · ' + String(title).trim() : ''),
        tag: '6강 코스 완료', cta: '계속',
        onDone: function () { b.__yhsPass = true; b.click(); }
      });
    }, true);
  }

  function scan() {
    decorateDaily();
    var list = document.getElementById('dlList');
    if (list) Array.prototype.forEach.call(list.querySelectorAll('[data-check]'), hookCheck);
    hookDone(document.getElementById('dlsDone'), '자유 연습실 · 6강 코스', P6, '6강 코스 완료');
    hookDone(document.getElementById('dlBarDone'), '자유 연습실 · 6강 코스', P6, '6강 코스 완료');
    hookDone(document.getElementById('dlrDone'), '오늘의 읽을거리 · 세계관', P6, '읽기 완료');
    hookDone(document.getElementById('dlrDoneTop'), '오늘의 읽을거리 · 세계관', P6, '읽기 완료');
  }

  /* ======================================================================
     🎬 홈 무대 — 루프 영상이 없는 캐릭터도 살아 있게 (CSS 모션)
     · 새 싱어 4종과 다시 그린 나기는 영상이 없어, 무대에 그냥 서 있으면 정지 화면처럼 보인다
     · 무대에 영상(video.pf-loopvid)이 실제로 재생 중이면 CSS 모션은 건드리지 않는다
     ====================================================================== */
  var MOT = {
    nova:     { k: 'breathe', amp: 7,  dur: 3.60, sw: 6,  rot: 1.0 },
    crt:      { k: 'bounce',  amp: 9,  dur: 0.80, sw: 3,  rot: 0.8 },
    gumiho:   { k: 'sway',    amp: 3,  dur: 2.60, sw: 11, rot: 2.2 },
    dokkaebi: { k: 'bounce',  amp: 9,  dur: 0.78, sw: 6,  rot: 2.0 },
    nagi:     { k: 'breathe', amp: 4,  dur: 3.40, sw: 3,  rot: 0.8 }
  };
  function stageMotion() {
    var host = document.getElementById('hmLead');
    if (!host) return null;
    var img = host.querySelector('#hmMascot');
    if (!img) return null;
    if (host.querySelector('video.pf-loopvid.on, video.loopvid.on')) {
      if (img.hasAttribute('data-motion')) img.removeAttribute('data-motion');
      return 'video';
    }
    var src = img.getAttribute('src') || '';
    var m = /img\/singers\/([a-z0-9]+)\.webp/.exec(src);
    if (!m) return null;
    var id = m[1], mo = MOT[id];
    if (!mo) { if (img.hasAttribute('data-motion')) img.removeAttribute('data-motion'); return 'none'; }
    if (img.getAttribute('data-motion') === mo.k && img.getAttribute('data-singer') === id) return 'on';
    img.setAttribute('data-singer', id);
    img.setAttribute('data-motion', mo.k);
    img.style.setProperty('--m-amp', mo.amp + 'px');
    img.style.setProperty('--m-sw', mo.sw + 'px');
    img.style.setProperty('--m-rot', mo.rot + 'deg');
    img.style.setProperty('--m-dur', mo.dur + 's');
    img.style.setProperty('--m-base', 'translateX(0)');
    return 'on';
  }
  window.YH_STAGE_MOTION = stageMotion;

  function boot() {
    scan();
    try { stageMotion(); } catch (e) { /* noop */ }
    setInterval(function () { try { stageMotion(); } catch (e) { /* noop */ } }, 1200);
    window.addEventListener('yh:char', function () { setTimeout(function () { try { stageMotion(); } catch (e) { /* noop */ } }, 60); });
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () { scan(); });
      mo.observe(document.body, { childList: true, subtree: true });
    }
    setInterval(scan, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
})();
