/* ==========================================================================
   연호 스튜디오 v8.40 — 무대 영상 지킴이 (렉 · 멈춤 해결) + 나기 율동
   문제: 화면을 홈 ↔ 프로필 ↔ 데일리로 옮길 때
         · v8.38 이 "크기가 0 인 영상"을 렉으로 보고 멈춰 버렸고,
         · 다시 보이게 되어도 아무도 재생을 되살리지 않아 가수가 서 있었다.
   해결: 무대별 영상의 '보임/안 보임'을 무대 크기로 판단하고,
         보이는 무대의 영상은 매번 조용히 play() 로 되살린다. (멈추면 CSS 율동으로 폴백)
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fails = {}, perfOffAt = 0, lastRemount = 0;

  function hostList() {
    return [
      document.getElementById('hmLead'),
      document.getElementById('pfAv'),
      document.getElementById('dlV9Char'),
      document.querySelector('#dlv9Narrow .v9n-main'),
      document.getElementById('pfStageFull')
    ].filter(Boolean);
  }

  /* 무대가 '정말로' 보이는가 — 크기 0 이라도 화면 전환 중일 뿐일 수 있으니 한 번 더 본다 */
  function reallyVisible(el) {
    if (!el) return false;
    if (el.hidden) return false;
    if (el.closest && el.closest('[hidden]')) return false;
    var r = el.getBoundingClientRect();
    if (r.width > 2 && r.height > 2) return true;
    /* display:none 이면 offsetParent 가 없다 (position:fixed 예외) */
    try {
      var cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    } catch (e) { /* noop */ }
    return false;
  }

  function stageVideos(host) {
    return $$('video.pf-loopvid, video.loopvid', host);
  }

  function resume(host) {
    var vids = stageVideos(host);
    for (var i = 0; i < vids.length; i++) {
      var v = vids[i];
      if (!v.paused) continue;
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* 자동재생이 막히면 CSS 율동이 보인다 */ });
    }
  }

  function pause(host) {
    stageVideos(host).forEach(function (v) { try { if (!v.paused) v.pause(); } catch (e) { /* noop */ } });
  }

  /* 영상이 아예 걷힌 무대(성능 게이트·오류)는 천천히 한 번씩만 다시 붙인다 */
  function remountIfLost(host) {
    var api = window.YH_LOOP;
    if (!api || !api.update || !api.state) return;
    if (api.state.reason === 'reduced-motion' || api.state.reason === 'light-theme' || api.state.reason === 'save-data') return;
    if (stageVideos(host).length) return;
    if (host.classList.contains('duet-on')) return;
    if (host.id === 'hmLead') {
      try { if (window.YH_MOTION_SYNC) { window.YH_MOTION_SYNC(); } } catch (e) { /* noop */ }
      return;
    }
    if (host.id === 'pfStageFull') return;
    var now = Date.now();
    if (now - lastRemount < 5000) return;
    lastRemount = now;
    try { api.update(api.id ? api.id() : null); } catch (e) { /* noop */ }
  }

  function tick() {
    if (document.hidden) return;
    markDuetStages();
    var hosts = hostList();
    for (var i = 0; i < hosts.length; i++) {
      var h = hosts[i];
      if (reallyVisible(h)) {
        resume(h);
        remountIfLost(h);
      } else {
        pause(h);
      }
    }
    danceNagi();
  }

  /* 듀엣이 서 있는 무대에 표시를 달아, '가까이'에서 두 사람이 화면 밖으로 밀리지 않게 한다
     v8.42 — 무대가 가로로 넓은지(홈 창·폴드 펼침)에 따라
     v8.43 — 폴드 홈(884px, 1.70)에서도 '가까이' 상반신 클로즈업이 되도록 임계를 1.65 로 낮췄다. '가까이' 확대 정도를 나눈다.
     넓은 무대는 두 사람을 크게 세워 다리 아래를 프레임 밖으로 자르고,
     좁고 높은 무대(프로필 카드·폰)는 발끝을 바닥에 붙여 작아지지 않게 한다. */
  function markDuetStages() {
    var stages = $$('.pf-stage.pf-band');
    for (var i = 0; i < stages.length; i++) {
      var on = !!stages[i].querySelector('.pf-lead.duet-on');
      if (on !== stages[i].classList.contains('duet-stage')) stages[i].classList.toggle('duet-stage', on);
      var w = stages[i].clientWidth, h = stages[i].clientHeight;
      var wide = !!(w && h && w / h >= 1.65);
      if (wide !== stages[i].classList.contains('duet-wide')) stages[i].classList.toggle('duet-wide', wide);
    }
  }

  /* 나기 — 영상이 없어 늘 CSS 율동. 홈·프로필·데일리 어디서든 같은 몸짓 */
  function danceNagi() {
    var id = '';
    var m = document.getElementById('hmMascot');
    if (m) {
      var src = m.getAttribute('src') || '';
      var mm = /img\/singers\/([a-z0-9]+)\.webp/.exec(src);
      if (mm) id = mm[1];
    }
    if (!id) { try { id = localStorage.getItem('yhCharId') || 'seal'; } catch (e) { id = 'seal'; } }   /* v9.28 — 기본 하프물범 */
    var nm = document.getElementById('hmMascot');
    if (nm) {
      if (id === 'nagi') {
        if (nm.getAttribute('data-singer') !== 'nagi') nm.setAttribute('data-singer', 'nagi');
      } else if (nm.getAttribute('data-singer') === 'nagi') {
        nm.removeAttribute('data-singer');
      }
    }
  }

  function boot() {
    tick();
    setInterval(tick, 800);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
    window.addEventListener('pageshow', function () { setTimeout(tick, 120); });
    /* 화면 전환(모달·프로필·데일리 열기) 직후 곧바로 한 번 더 */
    document.addEventListener('click', function () { setTimeout(tick, 60); setTimeout(tick, 260); }, true);
    ['yh:char', 'yh:view'].forEach(function (ev) {
      window.addEventListener(ev, function () { setTimeout(tick, 80); });
    });
  }
  window.YH_MOTION_KEEPER = { tick: tick };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
