/* =========================================================================
   v8.85 · 자유 연습실 · 소리 다듬기
     · 🎶 화음 쌓기 — 페이지를 넘길 때 나던 종이 잡음 대신 대표 화음이 울린다
       (F → F7 → F9 → Fsus4 · 짧게 이어지는 네 화음)
     · 🥁 랩 박자 훈련소 — 비트(BGM)는 끔, 메트로놈도 꺼진 상태로 시작
     · 📚 데일리 레슨 무대 — 스페셜 무대 음악이 새어 들어오지 않게 정리
   ========================================================================= */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------- ① 화음 쌓기 전환음 ---------------- */
  var HR = { ctx: null, nodes: [], to: 0 };
  function ctx() {
    if (!HR.ctx) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        HR.ctx = new AC();
      } catch (e) { return null; }
    }
    try { if (HR.ctx.state === 'suspended') HR.ctx.resume(); } catch (e) { /* noop */ }
    return HR.ctx;
  }
  function stopChords() {
    HR.nodes.forEach(function (n) { try { n.stop(0); } catch (e) { /* noop */ } try { n.disconnect(); } catch (e2) { /* noop */ } });
    HR.nodes = [];
    clearTimeout(HR.to);
  }
  /* F 기준 반음 위치 (F=5) — F, A, C / F7 = +E♭ / F9 = +G / Fsus4 = +B♭ */
  var F_ROOT = 53;                       /* F3 */
  var SEQ = [
    { name: 'F',     iv: [0, 4, 7] },
    { name: 'F7',    iv: [0, 4, 7, 10] },
    { name: 'F9',    iv: [0, 4, 7, 10, 14] },
    { name: 'Fsus4', iv: [0, 5, 7] }
  ];
  function chordOnce(iv, at, dur, vol) {
    var c = HR.ctx; if (!c) return;
    var bus = c.createGain();
    bus.gain.value = vol == null ? 0.5 : vol;
    var lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 3600;
    bus.connect(lp); lp.connect(c.destination);
    iv.forEach(function (semi, i) {
      var f = 440 * Math.pow(2, (F_ROOT + semi - 69) / 12);
      [1, 2].forEach(function (h) {
        var o = c.createOscillator(), g = c.createGain();
        o.type = h === 1 ? 'triangle' : 'sine';
        o.frequency.value = f * h;
        var amp = (h === 1 ? 0.15 : 0.04) / Math.max(1, iv.length / 3);
        var t0 = at + i * 0.012;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(amp, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(bus);
        HR.nodes.push(o);
        try { o.start(t0); o.stop(t0 + dur + 0.05); } catch (e) { /* noop */ }
      });
    });
  }
  function pageChords() {
    var c = ctx(); if (!c) return;
    stopChords();
    var t = c.currentTime + 0.03;
    SEQ.forEach(function (s, i) { chordOnce(s.iv, t + i * 0.30, 0.62, i === 0 ? 0.44 : 0.36); });
    HR.to = setTimeout(stopChords, 1500);
  }
  /* 종이 넘기는 소리를 걷어 내고 화음을 얹는다 */
  function quietOld() {
    try { if (window.YH_SFX && YH_SFX.stopAll) YH_SFX.stopAll(); } catch (e) { /* noop */ }
    try { if (window.VP && VP.stopSfx) VP.stopSfx(); } catch (e) { /* noop */ }
  }

  /* ---------------- ② 랩 박자 훈련소 : 비트·메트로놈 OFF ---------------- */
  function fermerRapSounds() {
    /* 비트 = 끔 */
    var off = $('#rflBeatSeg button[data-v="none"]');
    if (off && !off.classList.contains('on') && off.getAttribute('aria-pressed') !== 'true') {
      try { off.click(); } catch (e) { /* noop */ }
    }
    /* 메트로놈 = 꺼짐 */
    var click = $('#rflClickBtn');
    if (click) {
      var on = click.getAttribute('aria-pressed') === 'true' || click.classList.contains('on');
      if (on) { try { click.click(); } catch (e) { /* noop */ } }
    }
    /* 볼륨 슬라이더도 0 에 가깝게 (비트를 다시 켜는 실수 대비) */
    var vol = $('#rflBeatVol');
    if (vol && +vol.value > 0) { try { vol.value = 0; vol.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) { /* noop */ } }
  }
  var rapSeen = 0;
  function watchRap() {
    var rap = $('#rapRoot');
    if (!rap) return;
    var open = !rap.hidden && rap.getClientRects().length > 0;
    if (open && !rapSeen) {
      rapSeen = 1;
      setTimeout(fermerRapSounds, 120);
      setTimeout(fermerRapSounds, 700);
    } else if (!open) {
      rapSeen = 0;
    }
  }

  /* ---------------- ③ 데일리 무대 — 무대 음악 정리 ---------------- */
  function hushStage() {
    try { if (window.YH865SP && YH865SP.on && YH865SP.on()) YH865SP.stop(); } catch (e) { /* noop */ }
  }

  /* ---------------- 배선 ---------------- */
  document.addEventListener('pointerdown', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    /* 화음 쌓기 입장 · 화음 안의 단계 이동 */
    var toHarmony = t.closest('#modeHarmony') || t.closest('[data-hxprev]') || t.closest('[data-next]') || t.closest('#hxTabs .hx-tab');
    if (toHarmony) {
      quietOld();
      setTimeout(pageChords, 30);
    }
    /* 데일리 레슨 파트 시작 — 무대 음악 끄기 */
    if (t.closest('[data-axis]') || t.closest('#modeDaily') || t.closest('#dlV9Play')) hushStage();
  }, true);

  /* 화면이 바뀔 때마다 훈련소 상태를 살핀다 */
  setInterval(watchRap, 700);

  window.YH885 = {
    chords: pageChords,
    stopChords: stopChords,
    rapNoBeat: fermerRapSounds,
    hush: hushStage
  };
})();
