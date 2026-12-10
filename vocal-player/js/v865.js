/* =====================================================================
   v8.65 · 🔊 스페셜 그룹 무대 — 소리 켜기/끄기
   -------------------------------------------------------------------------
   v8.78 — 소리를 영상에서 떼어 냈다.
     · v8.70 에서 부팅 자동재생(161 BPM 비트가 먼저 새는 것)을 막으려고
       영상(mp4/webm)의 오디오 트랙을 없앴다(-an). 그래서 <video>.muted 만
       풀어서는 아무 소리도 나지 않았다.
     · 이제 무대 영상은 처음부터 끝까지 무음 그대로 두고,
       [🔊 소리 켜기]를 누른 순간에만 따로 뽑아 둔 비트 파일
       (audio/bgm/girlgroup-bgm.mp3 · 영상과 같은 5.0417초)을 루프로 튼다.
     · 부팅 때는 절대 먼저 울리지 않는다. 누를 때만, 그 무대에 있는 동안만.
     · [소리 끄기] · 홈으로 · 다른 무대 · 화면을 닫으면 즉시 멈춘다.
   ===================================================================== */
(function () {
  'use strict';

  var BGM = 'audio/bgm/girlgroup-bgm.mp3';
  var KEY = 'yhSpSoundV865';          /* 예전 버전이 남긴 값 — 읽기만 하고 자동재생은 하지 않는다 */
  var S = { ctx: null, buf: null, src: null, gain: null, loading: false, on: false, err: false };

  function $(s, r) { return (r || document).querySelector(s); }
  function all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pref() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function save(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { /* noop */ } }
  function visible(el) {
    if (!el || el.hidden) return false;
    if (el.closest && el.closest('[hidden]')) return false;
    try { return el.getClientRects().length > 0; } catch (e) { return false; }
  }
  function isGirl(st) { return !!st && st.getAttribute('data-sp') === 'girl'; }

  /* 지금 화면에 서 있는 스페셜 무대 (홈 · 프로필 · 풀밴드 중 보이는 하나) */
  function liveStage() {
    var list = all('.pf-sp');
    for (var i = 0; i < list.length; i++) if (visible(list[i])) return list[i];
    return null;
  }
  /* 화면에 보이는 걸그룹 무대 — 프로필↔홈을 오가도 같은 무대면 소리는 이어진다 */
  function liveGirl() {
    var list = all('.pf-sp');
    for (var i = 0; i < list.length; i++) {
      if (visible(list[i]) && isGirl(list[i])) return list[i];
    }
    return null;
  }

  /* ---------------- 버튼 모양 ---------------- */
  function paint(st, on) {
    if (!st) return;
    var b = $('.pf-sp-snd', st);
    if (!b) return;
    var v = on ? 'true' : 'false';
    if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);
    b.setAttribute('aria-label', on ? '무대 음악 끄기' : '무대 음악 켜기');
    b.setAttribute('title', on ? '무대 음악 끄기' : '무대 음악 켜기');
    if (b.classList.contains('on') !== on) b.classList.toggle('on', on);
    var ico = b.querySelector('span'), tx = b.querySelector('b');
    if (ico && ico.textContent !== (on ? '🔊' : '🔇')) ico.textContent = on ? '🔊' : '🔇';
    if (tx && tx.textContent !== (on ? '소리 켜짐' : '소리')) tx.textContent = on ? '소리 켜짐' : '소리';
  }
  function paintAll() {
    all('.pf-sp').forEach(function (st) { paint(st, !!S.on && isGirl(st)); });
  }

  /* ---------------- 소리 ---------------- */
  function ctxOn() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      if (!S.ctx) S.ctx = new AC();
      if (S.ctx.state === 'suspended') { try { S.ctx.resume(); } catch (e) { /* noop */ } }
    } catch (e) { return null; }
    return S.ctx;
  }
  function load() {
    if (S.buf) return Promise.resolve(S.buf);
    var c = ctxOn();
    if (!c) return Promise.resolve(null);
    if (S.loading) {
      return new Promise(function (res) {
        var n = 0;
        var t = setInterval(function () {
          n++;
          if (S.buf || S.err || n > 60) { clearInterval(t); res(S.buf || null); }
        }, 100);
      });
    }
    S.loading = true;
    return fetch(BGM, { cache: 'force-cache' })
      .then(function (r) { if (!r.ok) throw new Error('bgm ' + r.status); return r.arrayBuffer(); })
      .then(function (a) { return new Promise(function (res, rej) { c.decodeAudioData(a, res, rej); }); })
      .then(function (buf) { S.buf = buf; S.loading = false; return buf; })
      .catch(function () { S.err = true; S.loading = false; return null; });
  }
  function start(onDone) {
    var c = ctxOn();
    if (!c) { onDone && onDone(false); return; }
    load().then(function (buf) {
      if (!buf) { onDone && onDone(false); return; }
      stopRaw();
      var src = c.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      var g = c.createGain();
      g.gain.value = 0.85;
      src.connect(g); g.connect(c.destination);
      src.onended = function () {
        if (S.src === src) { S.src = null; S.on = false; paintAll(); }
      };
      try { src.start(0); } catch (e) { onDone && onDone(false); return; }
      S.src = src; S.gain = g; S.on = true;
      save(true);
      paintAll();
      onDone && onDone(true);
    });
  }
  function stopRaw() {
    if (S.src) {
      try { S.src.onended = null; } catch (e) { /* noop */ }
      try { S.src.stop(0); } catch (e) { /* noop */ }
      try { S.src.disconnect(); } catch (e) { /* noop */ }
      S.src = null;
    }
    if (S.gain) { try { S.gain.disconnect(); } catch (e) { /* noop */ } S.gain = null; }
  }
  function stop() {
    stopRaw();
    S.on = false;
    save(false);
    paintAll();
  }
  function toggle() {
    if (S.on) { stop(); return; }
    start();
  }

  /* ---------------- 누르면 ---------------- */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.pf-sp-snd') : null;
    if (!b) return;
    var st = b.closest('.pf-sp');
    if (!st) return;
    e.preventDefault();
    e.stopPropagation();
    if (!isGirl(st)) return;            /* 보이그룹 영상은 소리 트랙이 없다 — 예전 그대로 둔다 */
    toggle();
  }, true);

  /* ---------------- 무대가 바뀌면 ---------------- */
  var lastStage = null, goneAt = 0;
  function sweep() {
    var st = liveGirl();
    if (S.on) {
      /* 무대가 화면에서 사라졌다 → 1.2초 뒤에도 없으면 즉시 정지.
         (프로필↔홈처럼 화면이 바뀌는 잠깐 사이에 끊기지 않게 여유를 둔다) */
      if (st) goneAt = 0;
      else {
        if (!goneAt) goneAt = Date.now();
        else if (Date.now() - goneAt > 1200) stop();
      }
    }
    if (st !== lastStage) {
      lastStage = st;
      paintAll();
    }
  }

  /* 화면을 닫거나 가리면 즉시 정지 (다른 화면으로 나간 소리가 남지 않게) */
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); }, true);
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    /* 무대가 그대로 따라가는 이동(프로필↔홈)은 끊지 않는다 */
    if (t.closest('#hmProfBtn, #homeBtn, .pf-sp-tag')) return;
    /* 다른 화면으로 나가는 이동은 곷바로 */
    if (t.closest('#modeDaily, #modeStudio, #modePlayer, #modeRhythm, #modeVocal, #modeHarmony, #modeProduce, #rtHomeBtn, #rtVocalBtn')) {
      setTimeout(function () { if (!liveGirl()) stop(); }, 80);
    }
  }, true);

  setInterval(sweep, 700);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(sweep, 400); });
  else setTimeout(sweep, 400);

  window.YH865SP = {
    pref: pref, set: save, sweep: sweep,
    on: function () { return !!S.on; },
    play: function () { if (S.on) return; start(); },
    stop: stop, toggle: toggle,
    audio: function () { return { on: !!S.on, buf: !!S.buf, ctx: S.ctx ? S.ctx.state : 'none' }; }
  };
})();
