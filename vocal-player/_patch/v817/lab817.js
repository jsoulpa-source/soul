/* =====================================================================
   v8.17 · 화면 정리 패치 (암호문 페이로드는 그대로 두고, 화면에서 정리)
     ① 「표준 목소리」 한 카드로 통합 (가수 이름·비율 줄 제거)
     ② 스튜디오 제목 옆 배지 제거
     ③ 가수 이름 표기 정리
     ④ ☀️ 라이트 ↔ 🌙 VIP 테마 따라가기
     ⑤ 안드로이드 뒤로가기 = 한 단계씩 (모달 닫기 → 상위 화면)
   ===================================================================== */
(function () {
  if (window.__LAB817) return;
  window.__LAB817 = 1;

  /* ---------- ④ 테마 ---------- */
  var KEY = 'yh-theme';
  function themeOf() { try { return localStorage.getItem(KEY) === 'vip' ? 'vip' : 'light'; } catch (e) { return 'light'; } }
  function applyTheme() {
    if (themeOf() === 'vip') document.documentElement.setAttribute('data-theme', 'vip');
    else document.documentElement.removeAttribute('data-theme');
  }
  applyTheme();
  window.addEventListener('storage', function (e) { if (!e || e.key === KEY) applyTheme(); });
  window.addEventListener('message', function (e) { if (e && e.data && e.data.type === 'yh-theme') applyTheme(); });

  /* ---------- ① 표준 목소리 한 카드 ---------- */
  function tidyMixer() {
    var mix = document.getElementById('mapMixer');
    if (!mix || mix.getAttribute('data-v817') === '1') return;
    mix.setAttribute('data-v817', '1');
    var hd = mix.querySelector('.vx-hd');
    if (hd) hd.innerHTML = '<span>🎛️ 표준 목소리</span>';
    Array.prototype.slice.call(mix.querySelectorAll('.vx-row, .vx-foot')).forEach(function (n) {
      if (n.parentNode) n.parentNode.removeChild(n);
    });
    var sine = document.getElementById('mapSine');
    if (sine && sine.parentNode !== mix) mix.appendChild(sine);
  }

  /* ---------- ② 스튜디오 배지 ---------- */
  function tidyStudio() {
    var vb = document.getElementById('vsVoice');
    if (vb && vb.getAttribute('data-v817') !== '1') {
      vb.setAttribute('data-v817', '1');
      vb.textContent = '';
      vb.hidden = true;
      try {
        new MutationObserver(function () { if (vb.textContent.trim()) vb.textContent = ''; })
          .observe(vb, { childList: true, subtree: true, characterData: true });
      } catch (e) { /* noop */ }
    }
    var kick = document.querySelector('#vsCard .vs-studio-kicker');
    if (kick && kick.textContent.indexOf('성악 표준 목소리') >= 0) kick.textContent = '🎤 표준 목소리 스튜디오';
  }

  /* ---------- ③ 가수 이름 표기 정리 ---------- */
  var NAME_MAP = [
    ['루치아노 파바로티', '성악 아리아'],
    ['팀 워릭', '베이스 톤'],
    ['蒂마쉬', '고음 톤'],
    ['디마쉬', '고음 톤'],
    ['파바로티', '성악 정석'],
    ['성악 표준 목소리', '표준 목소리'],
    ['내 목소리 저장', '내 녹음 저장'],
    ['내 목소리', '내 녹음']
  ];
  function sweepText(root) {
    var nodes = [], walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      var t = n.nodeValue;
      if (!t || t.length > 240) continue;
      if (!/파바로티|워릭|디마쉬|티마쉬|성악 표준 목소리|내 목소리/.test(t)) continue;
      var nt = t;
      for (var i = 0; i < NAME_MAP.length; i++) nt = nt.split(NAME_MAP[i][0]).join(NAME_MAP[i][1]);
      if (nt !== t) n.nodeValue = nt;
    }
    // aria-label / title 속성
    Array.prototype.slice.call((root || document).querySelectorAll('[aria-label], [title]')).forEach(function (el) {
      ['aria-label', 'title'].forEach(function (a) {
        var v = el.getAttribute(a);
        if (!v) return;
        var nv = v;
        for (var i = 0; i < NAME_MAP.length; i++) nv = nv.split(NAME_MAP[i][0]).join(NAME_MAP[i][1]);
        if (nv !== v) el.setAttribute(a, nv);
      });
    });
  }
  function sweep() { tidyMixer(); tidyStudio(); sweepText(document.body); }

  /* ---------- ⑤ 뒤로가기 ---------- */
  var VIEW_DEPTH = { home: 0, basics: 1, test: 1, legends: 1, map: 1 };
  var MODALS = ['zpModal', 'sModal', 'snapModal', 'vsModal'];
  var CLOSE = { zpModal: '#zpSkip', sModal: '#smClose', snapModal: '#snapClose', vsModal: '#vsClose' };

  function activeView() {
    var el = document.querySelector('.view.on');
    return el ? el.id.replace(/^view/, '').toLowerCase() : 'home';
  }
  function visible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    var r = el.getBoundingClientRect();
    return r.width > 4 && r.height > 4;
  }
  function activeModal() {
    for (var i = MODALS.length - 1; i >= 0; i--) {
      var m = document.getElementById(MODALS[i]);
      if (m && m.classList.contains('on') && visible(m)) return MODALS[i];
    }
    return '';
  }
  function depthOf(v, m) { return (VIEW_DEPTH[v] || 0) + (m ? 9 : 0); }
  function stateOf() { return { yh: 1, v: activeView(), m: activeModal() }; }
  function closeModalById(id) {
    var sel = CLOSE[id];
    var b = sel ? document.querySelector(sel) : null;
    if (b) { b.click(); return true; }
    var m = document.getElementById(id);
    if (m) { m.classList.remove('on'); document.body.style.overflow = ''; return true; }
    return false;
  }

  var cur = { v: activeView(), m: activeModal() };
  var settling = false, owned = 0;
  try { history.replaceState(stateOf(), ''); } catch (e) { /* noop */ }

  var tStep = 0;
  function step() {
    if (settling) return;
    var v = activeView(), m = activeModal();
    if (v === cur.v && m === cur.m) return;
    var before = depthOf(cur.v, cur.m), after = depthOf(v, m);
    cur = { v: v, m: m };
    try {
      if (after > before) { history.pushState(stateOf(), ''); owned += 1; }
      else if (after < before && owned > 0) { settling = true; owned -= 1; history.back(); }
    } catch (e) { settling = false; }
  }

  function onDomChange() {
    clearTimeout(tStep);
    tStep = setTimeout(step, 40);
    clearTimeout(window.__lab817sweep);
    window.__lab817sweep = setTimeout(sweep, 80);
  }

  try {
    var mo = new MutationObserver(onDomChange);
    Array.prototype.slice.call(document.querySelectorAll('.view')).forEach(function (el) {
      mo.observe(el, { attributes: true, attributeFilter: ['class'] });
    });
    MODALS.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) mo.observe(el, { attributes: true, attributeFilter: ['class'] });
    });
  } catch (e) { /* noop */ }

  window.addEventListener('popstate', function (e) {
    settling = false;
    owned = Math.max(0, owned - 1);
    var st = (e && e.state && e.state.yh) ? e.state : { v: 'home', m: '' };
    var m = activeModal();
    if (m) {                     /* 열린 팝업부터 닫는다 */
      closeModalById(m);
      cur = { v: activeView(), m: activeModal() };
      return;
    }
    if (st.v && st.v !== activeView() && window.__LAB && window.__LAB.showView) {
      window.__LAB.showView(st.v);
    }
    cur = { v: activeView(), m: activeModal() };
    sweep();
  });

  /* ---------- 다시 잠그기: 앱 안(iframe)에서는 연구실을 닫는다 ---------- */
  var lockBtn = document.getElementById('btnLock');
  if (lockBtn && window.parent && window.parent !== window) {
    lockBtn.addEventListener('click', function (e) {
      try { e.preventDefault(); e.stopImmediatePropagation(); } catch (err) { /* noop */ }
      try { localStorage.removeItem('yh-lab-key'); } catch (err) { /* noop */ }
      try { window.parent.postMessage({ type: 'yh-lab-close' }, '*'); } catch (err) { /* noop */ }
    }, true);
  }

  /* ---------- 시작 ---------- */
  function boot() {
    sweep();
    cur = { v: activeView(), m: activeModal() };
    try { history.replaceState(stateOf(), ''); } catch (e) { /* noop */ }
    /* 화면이 바뀔 때마다 이름 표기 한 번 더 정리 */
    var iv = setInterval(function () {
      sweep();
      if (document.querySelector('#mapMixer[data-v817]') && document.querySelector('#vsVoice[data-v817]')) clearInterval(iv);
    }, 600);
    setTimeout(function () { clearInterval(iv); }, 20000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
