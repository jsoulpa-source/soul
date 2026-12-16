/* ==========================================================================
   연호 스튜디오 v8.78 — ⏹ 「화음 및 기교」 정지 버튼 · 화면 이동 시 즉시 정지
   --------------------------------------------------------------------------
   ① 자유 연습실 → 「화음 및 기교」(기준음 · 3·5도 · 코드 · 멜리즈마 · 비브라토)
      의 모든 듣기/시범 버튼에서 소리를 멈출 수 있게 한다.
      · 단계(탭)마다 [⏹ 정지] 버튼을 붙인다 — 재생 중이면 노랗게 켜진다.
      · 상단에도 늘 보이는 [⏹ 정지] 하나.
      · 재생 중인 그 버튼을 한 번 더 누르면 그 자리에서 멈춘다(토글 정지).
   ② 다음 단계 · 홈 · 다른 화면으로 나가면 화음/멜리즈마/비브라토 소리와
      예약해 둔 타이머가 무조건 즉시 멈춘다 (v8.76 YH_AUDIO_KILL 확장).
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH878) return;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function root() { return document.getElementById('harmonyRoot'); }
  function inHarmony() { var r = root(); return !!(r && !r.hidden); }

  /* 지금 소리가 나고 있는가 — Web Audio 노드 · <audio> · 화음 엔진 상태 */
  function isPlaying() {
    try { if (window.YH_AUDIO_HAS && window.YH_AUDIO_HAS()) return true; } catch (e) { /* noop */ }
    try {
      var auds = document.querySelectorAll('audio');
      for (var i = 0; i < auds.length; i++) if (!auds[i].paused && !auds[i].ended) return true;
    } catch (e) { /* noop */ }
    try {
      if (window.VP && VP.harmony && VP.harmony.state) {
        var st = VP.harmony.state();
        if (st && (st.playing || st.holding)) return true;
      }
    } catch (e) { /* noop */ }
    return false;
  }

  /* ---------------- 정지 ---------------- */
  var lastKey = '', lastAt = 0;
  function HXSTOP() {
    try { if (window.VP && VP.harmony && VP.harmony.stop) VP.harmony.stop(); } catch (e) { /* noop */ }
    try { if (window.YH_AUDIO_KILL) window.YH_AUDIO_KILL(); } catch (e) { /* noop */ }
    lastKey = ''; lastAt = 0;
    paintStops();
  }
  window.YH_HX_STOP = HXSTOP;

  /* ---------------- ⏹ 버튼 ---------------- */
  function mkStop(id) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'hx-btn hx-stop';
    b.id = id;
    b.innerHTML = '<span aria-hidden="true">⏹</span> 정지';
    b.setAttribute('aria-label', '지금 나오는 소리 정지');
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      HXSTOP();
    });
    return b;
  }
  function addRow(host, id) {
    if (!host || document.getElementById(id)) return;
    var row = document.createElement('div');
    row.className = 'hx-stoprow';
    row.appendChild(mkStop(id));
    host.parentNode.insertBefore(row, host.nextSibling);
  }
  function build() {
    var r = root();
    if (!r) return;
    /* 상단 고정 */
    if (!document.getElementById('hxStopTop')) {
      var top = $('.hx-top', r);
      var home = document.getElementById('hxHomeBtn');
      if (top) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'rt-pill hx-stop-top';
        b.id = 'hxStopTop';
        b.innerHTML = '<b aria-hidden="true">⏹</b> 정지';
        b.setAttribute('aria-label', '지금 나오는 소리 정지');
        b.addEventListener('click', function (e) {
          e.preventDefault(); e.stopPropagation();
          HXSTOP();
        });
        if (home && home.parentNode === top) top.insertBefore(b, home.nextSibling);
        else top.insertBefore(b, top.firstChild);
      }
    }
    /* 단계별 — 듣기 버튼 바로 아래 */
    var p1 = document.getElementById('hxP1Hold');
    if (p1) addRow(p1.closest('.hx-row') || p1, 'hxStopP1');
    var p2 = document.getElementById('hxP2Hold');
    if (p2) addRow(p2.closest('.hx-row') || p2, 'hxStopP2');
    var p3 = document.getElementById('hxP3All');
    if (p3) addRow(p3.closest('.hx-row') || p3, 'hxStopP3');
    var mel = document.getElementById('hxMelList');
    if (mel) addRow(mel, 'hxStopP5');
    var p6 = document.getElementById('hxP6');
    if (p6) {
      var nav = p6.querySelector('.rt-nextrow');
      if (nav && !document.getElementById('hxStopP6')) {
        var row = document.createElement('div');
        row.className = 'hx-stoprow';
        row.appendChild(mkStop('hxStopP6'));
        p6.insertBefore(row, nav);
      }
    }
  }

  function paintStops() {
    var on = inHarmony() && isPlaying();
    $$('.hx-stop, .hx-stop-top').forEach(function (b) {
      if (b.classList.contains('on') !== on) b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  /* ---------------- 재생 중인 버튼을 한 번 더 → 정지 ---------------- */
  var PLAY_SEL = '#hxP1Play, #hxP1Hold, #hxP2Both, #hxP2Hold, #hxP3Arp, #hxP3All, #hxP4Play, #v864Demo, .hx-mel, .hx-mel-item, .vbf-btn.demo, [data-vbx], [data-melspd], [data-melmode]';
  document.addEventListener('click', function (e) {
    if (!inHarmony()) return;
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest(PLAY_SEL);
    if (!b) return;
    var key = b.id || (b.getAttribute('data-vbx') ? 'vbx:' + b.getAttribute('data-vbx') :
      (b.getAttribute('data-melspd') ? 'mspd:' + b.getAttribute('data-melspd') :
        (b.className + ':' + (b.textContent || '').trim().slice(0, 24))));
    if (key === lastKey && isPlaying()) {
      e.preventDefault(); e.stopPropagation();
      HXSTOP();
      if (b.classList) {
        b.classList.remove('stopped-hit');
        void b.offsetWidth;
        b.classList.add('stopped-hit');
        setTimeout(function () { b.classList.remove('stopped-hit'); }, 400);
      }
      return;
    }
    lastKey = key; lastAt = Date.now();
  }, true);

  /* ---------------- 화면 이동 · 닫기 → 즉시 정지 ---------------- */
  document.addEventListener('click', function (e) {
    if (!inHarmony()) return;
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#hxHomeBtn, #homeBtn, #modeVocal, #modeRhythm, #rtHomeBtn, #rtVocalBtn, #modeHarmony, #modeProduce, .rt-pill.back, [data-hxl]')) {
      HXSTOP();
      setTimeout(HXSTOP, 120);
    }
  }, true);

  /* 연습실 허브로 나가거나 다른 화면이 덮이면 (hidden 으로 닫힐 때) */
  var r0 = root();
  if (r0 && window.MutationObserver) {
    var wasHidden = r0.hidden;
    new MutationObserver(function () {
      var nowHidden = r0.hidden;
      if (!wasHidden && nowHidden) {
        try { if (window.YH_AUDIO_KILL) window.YH_AUDIO_KILL(); } catch (e) { /* noop */ }
        build();
      }
      if (!nowHidden) build();
      wasHidden = nowHidden;
      paintStops();
    }).observe(r0, { attributes: true, attributeFilter: ['hidden'] });
  }

  /* 재생 표시등 — 0.6초마다 */
  setInterval(function () { if (inHarmony()) paintStops(); }, 600);

  function boot() { build(); paintStops(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
  window.YH878 = { build: build, stop: HXSTOP, playing: isPlaying };
})();
