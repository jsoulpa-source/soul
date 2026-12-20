/* ==========================================================================
   연호 스튜디오 v8.77 — 🎨 캐릭터 발끝 정렬 · 🥁 랩 박자 훈련소 그래피티 스킨
   (v8.81 — 발끝 보정을 «사람»에게만 걸도록 고침 · 나나세가 공중에 떠 보이던 문제)
   --------------------------------------------------------------------------
   · 이 파일은 화면을 새로 그리지 않는다. 이미 있는 무대·카드에
     「발끝선」과 「질감·아이콘」만 덧입힌다. (랩 박자 훈련소의 94단계 로직은 건드리지 않음)
   · 캐릭터 발끝: 루프 영상 안에서 인물이 차지하는 아래 여백을 실측해
     모두 같은 바닥선(대부분 캐릭터가 서 있는 선)에 서게 맞춘다.
   · v8.81: FOOT(--fy)는 무대 판(사람+그림자)을 통째로 내려 «무대 바닥선»에 맞추는 값,
     FOOT_V(--fyv)는 그 위에서 «사람만» 더 내려 발끝이 발밑 그림자에 닿게 하는 값이다.
     (v8.80까지는 판을 통째로 내려 그림자도 같이 내려가, 발끝과 그림자 사이 틈이 그대로 남았다)
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH877) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ======================================================================
     1) 캐릭터 발끝선 — 영상 프레임 실측값(아래 여백 %)을 바닥선에 맞춘 보정
     ====================================================================== */
  var FOOT = {
    nagi: 2.6, sera: 1.4, ebi: 1.2, eden: 1.0, seoyeon: 0.9, dokkaebi: 0.8,
    roa: 0.7, roa2: 0.5, crt: 0.4, nova: 0.3, gumiho: 0.3, seal: 0
  };
  /* v8.81 — 루프 영상에서 인물 아래로 남는 여백(프레임 알파 실측 %)에서
     「바닥선 위로 남길 0.3%」를 뺀 값. 그림(영상·정지 그림)에만 적용한다.
     실측: 나나세 3.07%(루프마다 3.07~3.20) · 루미(ebi) 3.67% · 세라 1.83% · 이든 1.78%
     · 연희·로아 1.5% · 도깨비 1.33% · 로아2 1.0% · 씨알티 0.93% · 노바·구미호 0.8% — 나머지는 0.8% 이하
     (빛나는 구두처럼 밝은 캐릭터는 그림자에 조금 더 잠겨야 바닥에 붙어 보인다) */
  var FOOT_V = {
    nagi: 2.8, ebi: 3.4, sera: 1.5, eden: 1.5, seoyeon: 1.2, roa: 1.2,
    dokkaebi: 1.0, roa2: 0.7, crt: 0.6, nova: 0.5, gumiho: 0.5,
    /* v8.83 — 하프물범 루프: 프레임 아래 여백 실측 1.48% → 0.3% 남기고 내림 */
    seal: 1.2
  };
  function curId() {
    var m = document.getElementById('hmMascot');
    var src = (m && m.getAttribute('src')) || '';
    var mm = /img\/singers\/([a-z0-9]+)\.webp/.exec(src);
    if (mm) return mm[1];
    try { var o = JSON.parse(localStorage.getItem('yhDailyV9') || '{}'); if (o && o.char) return o.char; } catch (e) { /* noop */ }
    try { var c = localStorage.getItem('yhCharId'); if (c) return c; } catch (e) { /* noop */ }
    return 'seal';   /* v9.28 — 기본 하프물범 */
  }
  function setHost(el, id) {
    if (!el || !id) return;
    var dy = FOOT[id] || 0;
    var v = dy ? dy.toFixed(1) + '%' : '0%';
    /* v8.81 — 사람만 내려 발끝을 그림자에 닿게 */
    var dv = FOOT_V[id] || 0;
    var vv = dv ? dv.toFixed(1) + '%' : '0%';
    if (el.getAttribute('data-foot') !== id) el.setAttribute('data-foot', id);
    if (el.style.getPropertyValue('--fy') !== v) el.style.setProperty('--fy', v);
    if (el.style.getPropertyValue('--fyv') !== vv) el.style.setProperty('--fyv', vv);
  }
  function syncFeet() {
    var id = curId();
    setHost(document.getElementById('hmLead'), id);
    setHost(document.getElementById('pfAv'), id);
    setHost(document.getElementById('dlV9Char'), id);
    setHost($('#dlv9Narrow .v9n-main'), id);
    $$('.duet-slot').forEach(function (s) { setHost(s, s.getAttribute('data-id')); });
    var m = document.getElementById('hmMascot');
    if (m && m.getAttribute('data-singer') && m.getAttribute('data-singer') !== id) {
      /* 표정 컷·영상이 캐릭터를 바꾼 뒤 늦게 붙는 경우를 따라간다 */
      id = m.getAttribute('data-singer');
      setHost(document.getElementById('hmLead'), id);
    }
  }

  /* ======================================================================
     2) 아이폰 감성 단색 아이콘 — 랩 박자 훈련소의 남은 이모지를 선 아이콘으로
     ====================================================================== */
  var I = {
    home: '<path d="M4.2 10.6 12 4.2l7.8 6.4"/><path d="M6.5 9.6V19.4h11V9.6"/><path d="M10.2 19.4v-4.6h3.6v4.6"/>',
    drum: '<ellipse cx="12" cy="8.4" rx="7.2" ry="2.9"/><path d="M4.8 8.4v6.2c0 1.7 3.2 2.9 7.2 2.9s7.2-1.2 7.2-2.9V8.4"/>' +
      '<path d="M7.6 17.4 5.6 20.2M16.4 17.4l2 2.8"/><path d="M8.4 3.8 10.1 6.6M15.6 3.8 13.9 6.6"/>',
    user: '<circle cx="12" cy="8.4" r="3.5"/><path d="M5 19.8c.6-3.5 3.5-5.4 7-5.4s6.4 1.9 7 5.4"/>',
    sliders: '<path d="M5 7.4h14M5 12h14M5 16.6h14"/><circle cx="9" cy="7.4" r="1.9" fill="currentColor" stroke="none"/>' +
      '<circle cx="15.4" cy="12" r="1.9" fill="currentColor" stroke="none"/><circle cx="8" cy="16.6" r="1.9" fill="currentColor" stroke="none"/>',
    globe: '<circle cx="12" cy="12" r="8.4"/><path d="M3.8 12h16.4"/><path d="M12 3.6c2.5 2.3 3.8 5.2 3.8 8.4S14.5 18.1 12 20.4C9.5 18.1 8.2 15.2 8.2 12S9.5 5.9 12 3.6z"/>',
    mic: '<rect x="9.1" y="3.4" width="5.8" height="9.4" rx="2.9"/><path d="M5.8 11.6a6.2 6.2 0 0 0 12.4 0"/><path d="M12 17.8v2.8"/><path d="M9.4 20.6h5.2"/>',
    headphones: '<path d="M4.4 14.4v-2.2a7.6 7.6 0 0 1 15.2 0v2.2"/><rect x="3.4" y="13.6" width="3.8" height="6.4" rx="1.9"/>' +
      '<rect x="16.8" y="13.6" width="3.8" height="6.4" rx="1.9"/>',
    spray: '<path d="M8.6 20.2V9.4h5.2v10.8z"/><path d="M10 9.4V6.6h2.4v2.8"/><path d="M15.4 5.2h.02M17.8 4h.02M18.4 7.2h.02M16.2 8.4h.02"/>',
    dance: '<circle cx="12" cy="4.8" r="1.9"/><path d="M9.2 20.2 11 13.4l-2.6-2.6 1-4.2 4.2 1.4 2.2 3.2"/>' +
      '<path d="M11 13.4l3.2 3 1.2 3.8"/><path d="M8.4 9 5.2 10.6M15.6 8.2l2.8-1.6"/>',
    book: '<path d="M4.6 6.2c2.6-1.2 5-1.2 7.4.2 2.4-1.4 4.8-1.4 7.4-.2v11.8c-2.6-1.2-5-1.2-7.4.2-2.4-1.4-4.8-1.4-7.4-.2z"/><path d="M12 6.4v11.8"/>',
    key: '<circle cx="8.2" cy="15.8" r="3.4"/><path d="M10.6 13.4 19 5"/><path d="M16.2 7.8l1.9 1.9M18 6l1.9 1.9"/>',
    target: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
    play: '<path d="M8.4 5.4 18 12l-9.6 6.6z"/>',
    star: '<path d="M12 4.2l2.3 4.9 5.3.7-3.9 3.7 1 5.2-4.7-2.6-4.7 2.6 1-5.2L4.4 9.8l5.3-.7z"/>',
    note: '<path d="M9.2 17.4V6.6l8-1.8v10.2"/><circle cx="6.9" cy="17.6" r="2.4"/><circle cx="14.9" cy="15.2" r="2.4"/>',
    clock: '<circle cx="12" cy="12" r="8.2"/><path d="M12 7.4V12l3.2 2"/>',
    close: '<path d="M6.6 6.6l10.8 10.8M17.4 6.6 6.6 17.4"/>'
  };
  function svg(n) {
    return '<svg class="rg-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"' +
      ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (I[n] || '') + '</svg>';
  }
  var EMO = [
    ['🥁', 'drum'], ['🏠', 'home'], ['👤', 'user'], ['🎚️', 'sliders'], ['🎚', 'sliders'],
    ['⚙️', 'sliders'], ['⚙', 'sliders'], ['🌍', 'globe'], ['🎤', 'mic'], ['🎧', 'headphones'],
    ['🎨', 'spray'], ['🌀', 'dance'], ['📚', 'book'], ['📖', 'book'], ['🔑', 'key'],
    ['🎯', 'target'], ['▶', 'play'], ['🎵', 'note'], ['♪', 'note'],
    ['🕰️', 'clock'], ['🕰', 'clock']
  ];
  function iconize(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var list = [], n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      var p = t.parentNode;
      if (!p || !t.nodeValue) return;
      if (p.closest && (p.closest('svg') || p.closest('script') || p.closest('style') || p.closest('.rg-noico'))) return;
      var v = t.nodeValue;
      var lead = (v.match(/^\s*/) || [''])[0];
      var rest = v.slice(lead.length);
      if (!rest) return;
      for (var i = 0; i < EMO.length; i++) {
        var e = EMO[i][0];
        if (rest.indexOf(e) !== 0) continue;
        var after = rest.slice(e.length).replace(/^\uFE0F/, '');
        var span = document.createElement('span');
        span.className = 'rg-ico';
        span.innerHTML = svg(EMO[i][1]) + after;
        if (/^\s/.test(after) === false && after) span.insertBefore(document.createTextNode(' '), span.lastChild);
        p.replaceChild(span, t);
        return;
      }
    });
  }

  /* ======================================================================
     3) 랩 박자 훈련소 — 벽 텍스처 한 겹 + 장식 클래스
     ====================================================================== */
  function dressRap() {
    var root = document.getElementById('rapRoot');
    if (!root) return false;
    root.setAttribute('data-rg', '1');
    if (!root.querySelector('.rg-wall')) {
      var wall = document.createElement('div');
      wall.className = 'rg-wall';
      wall.setAttribute('aria-hidden', 'true');
      wall.innerHTML = '<i class="rg-tag"></i><i class="rg-tag b"></i>';
      root.insertBefore(wall, root.firstChild);
    }
    iconize(root);
    return true;
  }
  var rT = 0;
  function rapSoon() {
    clearTimeout(rT);
    rT = setTimeout(dressRap, 180);
  }

  /* ======================================================================
     4) 시작
     ====================================================================== */
  function boot() {
    syncFeet();
    dressRap();
    setInterval(syncFeet, 1200);
    /* 캐릭터를 바꾸면 곧바로 */
    document.addEventListener('click', function () { setTimeout(syncFeet, 120); setTimeout(syncFeet, 520); }, true);
    window.addEventListener('yh:char', function () { setTimeout(syncFeet, 60); });
    var root = document.getElementById('rapRoot');
    if (root && window.MutationObserver) {
      new MutationObserver(rapSoon).observe(root, { childList: true, subtree: true });
    }
    /* 화면이 바뀔 때마다(랩 열기 · 월드 · 레전드) 아이콘을 다시 맞춘다 */
    setInterval(function () {
      var r = document.getElementById('rapRoot');
      if (r && !r.hidden) { if (!r.querySelector('.rg-wall')) dressRap(); }
    }, 2500);
  }
  window.YH877 = { syncFeet: syncFeet, dress: dressRap, iconize: iconize, foot: FOOT, footV: FOOT_V };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
