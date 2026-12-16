/* ==========================================================================
   연호 스튜디오 v8.96 — 🎨 그래피티 모드 디테일 (스티커 · 태그)
   --------------------------------------------------------------------------
   CSS(v896.css)로 다 못 붙이는 «글자 스티커»만 여기서 붙인다.
   · 그래피티 모드(html[data-grf="1"])일 때만 생기고, 끄면 스스로 사라진다.
   · 화면을 다시 그려도(모달·탭 전환) 몇 초 안에 알아서 되붙는다.
   · 다른 컬러 모드에는 아무것도 하지 않는다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH896) return;

  var TAGS = [
    { key: 'home',    sel: '#homeScreen .hm-emblem', text: 'YH STUDIO · SEOUL', cls: 'c', pos: 'tl' },
    { key: 'daily',   sel: '#dailyRoot .rt-top',     text: 'DAILY · MIC CHECK 1,2', cls: 'g', pos: 'br' },
    { key: 'player',  sel: '#app .pager',            text: 'BOOM BAP DECK', cls: 'c', pos: 'tr' }
  ];

  function on() {
    return document.documentElement.getAttribute('data-grf') === '1';
  }
  function place(host, spec) {
    if (!host) return;
    if (host.querySelector('.grf-tagchip[data-k="' + spec.key + '"]')) return;
    var cs = getComputedStyle(host);
    if (cs.position === 'static') host.classList.add('grf-rel');
    var el = document.createElement('i');
    el.className = 'grf-tagchip ' + spec.cls + ' ' + spec.pos;
    el.setAttribute('data-k', spec.key);
    el.setAttribute('aria-hidden', 'true');
    el.textContent = spec.text;
    host.appendChild(el);
  }
  function sweep() {
    try {
      if (!on()) {
        var dead = document.querySelectorAll('.grf-tagchip');
        for (var i = 0; i < dead.length; i++) dead[i].parentNode.removeChild(dead[i]);
        unpaint();
        return;
      }
      TAGS.forEach(function (t) {
        var host = document.querySelector(t.sel);
        if (host && host.offsetParent !== null) place(host, t);
      });
    } catch (e) { /* noop */ }
  }

  /* 배경(아스팔트 + 콘크리트)은 조광기(JS)가 인라인으로 계속 덮어써서
     CSS 로는 이길 수 없다 → 그래피티 모드일 때 인라인 !important 로 직접 칠한다. */
  var BG_BODY = 'radial-gradient(58% 34% at 50% -4%, rgba(255,79,163,.20), rgba(255,79,163,0) 66%),' +
    'radial-gradient(46% 30% at 104% 12%, rgba(72,224,228,.14), rgba(72,224,228,0) 68%),' +
    'radial-gradient(64% 38% at -8% 90%, rgba(242,196,100,.13), rgba(242,196,100,0) 70%),' +
    'url(img/graffiti/concrete-tile.webp) 50% 0/460px repeat, #0b0a0d';
  var BG_DAILY = 'radial-gradient(620px 400px at 50% -8%, rgba(255,79,163,.20), rgba(255,79,163,0) 62%),' +
    'radial-gradient(520px 360px at 100% 12%, rgba(72,224,228,.10), rgba(72,224,228,0) 66%),' +
    'linear-gradient(170deg,#141118,#0b0a0d), #0b0a0d';
  function paintBase() {
    try {
      if (on()) {
        document.body.style.setProperty('background', BG_BODY, 'important');
        var d = document.getElementById('dailyRoot');
        if (d) d.style.setProperty('background', BG_DAILY, 'important');
      }
    } catch (e) { /* noop */ }
  }
  function unpaint() {
    try { document.body.style.removeProperty('background'); } catch (e) { /* noop */ }
    var d = document.getElementById('dailyRoot');
    try { if (d) d.style.removeProperty('background'); } catch (e) { /* noop */ }
  }

  var iv = setInterval(function () { paintBase(); sweep(); }, 1200);
  setTimeout(function () { clearInterval(iv); }, 900000);
  try {
    new MutationObserver(sweep).observe(document.documentElement, { attributes: true, attributeFilter: ['data-grf'] });
  } catch (e) { /* noop */ }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { paintBase(); sweep(); });
  else { paintBase(); sweep(); }

  window.YH896 = { v: 'v8.96', sweep: sweep };
})();
