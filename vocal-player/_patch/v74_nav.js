/* =====================================================================
   v7.4 · 📱 안드로이드 뒤로가기 (◀) 한 칸씩 + 홈 종료 확인
   · 화면은 앱이 직접 기억한다(우리 스택). 브라우저 history 에는 '가드' 한 칸만
     늘 세워 두어, 뒤로가기를 눌러도 앱이 꺼지지 않고 popstate 로만 들어온다.
   · 홈에서 뒤로 → "한 번 더 누르시면 종료됩니다" 안내, 2.5초 안에 또 누르면 종료.
   ===================================================================== */
(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  function vis(sel) {
    var el = $(sel);
    if (!el || el.hidden) return false;
    return el.getClientRects().length > 0;
  }
  function rapState() {
    try { if (window.VP && VP.rap && VP.rap.state) return VP.rap.state(); } catch (e) { /* noop */ }
    return null;
  }

  /* ---------------- 지금 화면 ---------------- */
  function key() {
    if (vis('#profRoot')) return 'profile';
    if (vis('#rapRoot')) {
      var st = rapState() || {};
      var v = st.view || 'home';
      return v === 'home' ? 'rap' : ('rap:' + v + (v === 'stage' ? ':' + (st.stage || 1) : ''));
    }
    if (vis('#dailyRoot')) return 'daily';
    if (vis('#rhythmRoot')) return 'rhythm';
    if (vis('#harmonyRoot')) return 'harmony';
    if (vis('#produceRoot')) return 'produce';
    if (vis('#labw')) return 'lab';
    if (vis('#studioView')) return 'studio';
    return 'home';
  }
  function depth(k) {
    if (!k || k === 'home') return 0;
    if (k === 'studio' || k === 'profile' || k === 'daily' || k === 'rhythm' ||
        k === 'harmony' || k === 'produce') return 1;
    if (k === 'lab' || k === 'rap') return 2;
    if (k.indexOf('rap:') === 0) return 3;
    return 1;
  }

  /* ---------------- 토스트 ---------------- */
  function toast(msg, ms) {
    var t = $('#yhToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'yhToast';
      t.className = 'yh-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove('on'); }, ms || 2200);
  }

  /* ---------------- 이동 ---------------- */
  function clickSel(sel) { var b = $(sel); if (b) { try { b.click(); } catch (e) { /* noop */ } } }
  function closeProf() { if (vis('#profRoot')) clickSel('#profClose'); }
  function closeRap() {
    if (vis('#rapRoot') && window.VP && VP.rap && VP.rap.close) {
      try { VP.rap.close(); } catch (e) { /* noop */ }
    }
  }
  function closeLab() { if (vis('#labw')) clickSel('#labwClose'); }

  function goTo(k) {
    if (!k) return;
    closeLab();
    if (k === 'profile') {
      if (window.YHProfile) YHProfile.open();
      return;
    }
    if (k === 'lab') return;                       /* 다시 열 수 없음 */
    closeProf();
    if (k.indexOf('rap') === 0) {
      if (k === 'rap') {
        if (window.VP && VP.rap) { VP.rap.open(); VP.rap.home(); }
        return;
      }
      var p = k.split(':');
      if (window.VP && VP.rap) {
        VP.rap.open();
        if (p[1] === 'stage') VP.rap.stage(parseInt(p[2], 10) || 1);
        else if (p[1] === 'otl') VP.rap.view('otl');
        else VP.rap.view(p[1]);
      }
      return;
    }
    closeRap();
    if (k === 'home') { clickSel('#homeBtn'); return; }
    if (k === 'studio') { clickSel('#modeStudio'); return; }
    if (k === 'daily') { clickSel('#modeDaily'); return; }
    if (k === 'rhythm') { clickSel('#modeRhythm'); return; }
    if (k === 'harmony') { clickSel('#modeHarmony'); return; }
    if (k === 'produce') { clickSel('#modeProduce'); return; }
    clickSel('#homeBtn');
  }

  /* ---------------- 앱 스택 ---------------- */
  var stack = [];
  var last = '';
  var expecting = 0;
  var exitAt = 0;
  var GUARD = { yh: 1 };

  function arm() { try { history.pushState(GUARD, ''); } catch (e) { /* noop */ } }

  function onChange(k) {
    if (k === last) return;
    var dk = depth(k), dl = depth(last);
    if (!stack.length) stack.push(k);
    else if (dk >= dl) stack.push(k);
    else {
      while (stack.length > 1 && depth(stack[stack.length - 1]) > dk) stack.pop();
      if (stack[stack.length - 1] !== k) {
        if (depth(stack[stack.length - 1]) === dk) stack[stack.length - 1] = k;
        else stack.push(k);
      }
    }
    last = k;
  }

  function upOne() {
    if (stack.length > 1) {
      stack.pop();
      var target = stack[stack.length - 1] || 'home';
      last = target;
      goTo(target);
      return true;
    }
    return false;
  }

  window.addEventListener('popstate', function () {
    /* 우리가 부른 history 이동은 무시 */
    if (expecting > 0) { expecting--; last = key(); arm(); return; }

    /* 홈에서 한 번 더 → 종료 */
    if (stack.length <= 1) {
      if (Date.now() - exitAt < 2600) {
        exitAt = 0;
        expecting = 1;
        try { history.go(-1); } catch (e) { /* noop */ }
        return;
      }
      exitAt = Date.now();
      /* 가드를 다시 세워 앱이 꺼지지 않게 */
      arm();
      last = key();
      toast('◀ 한 번 더 누르시면 연호 스튜디오가 종료됩니다. 오늘도 수고 많으셨습니다 🐯💜', 2500);
      return;
    }

    arm();                     /* 한 칸 위로 가도 다시 뒤로가기를 붙잡는다 */
    if (!upOne()) { last = key(); }
  });

  function tick() {
    var k = key();
    if (k === last) return;
    onChange(k);
  }

  function init() {
    last = key();
    stack = [last];
    try { history.replaceState(GUARD, ''); } catch (e) { /* noop */ }
    arm();
    setInterval(tick, 120);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') last = key();
    });
  }

  window.YHNav = {
    key: key,
    depth: depth,
    go: function (k) { if (k && k === key()) return; goTo(k); },
    force: goTo,
    toast: toast,
    push: function () { arm(); },
    dropProfile: function () { /* 가드 방식에서는 필요 없음 */ },
    silence: function () { /* 가드 방식에서는 필요 없음 */ },
    state: function () { return { key: key(), last: last, stack: stack.slice(), exitAt: exitAt }; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
