/* ==========================================================================
   연호 스튜디오 v8.76 · 소리 정지 스위치 + 작은 도우미
   --------------------------------------------------------------------------
   ① 「다음 문제」를 누르면 지금 나오고 있는 소리는 무조건 즉시 꺼진다.
      · Web Audio 로 만든 소리(킥·스네어·화음·비트·클립)를 전부 기억해 두었다가
        한 번에 stop(0) 시킨다. (예약만 해 두고 아직 안 울린 소리까지 포함)
      · <audio> 태그로 재생 중인 소리도 pause + 되감기.
      · speechSynthesis 로 읽어 주던 목소리도 cancel.
      · 랩 박자 훈련소 엔진(VP.rap.stop)도 함께 멈춘다.
   ② window.YH_AUDIO_KILL() / window.YH_RHYTHM_STOP() 를 밖에서 부를 수 있다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__YH876) return;
  window.__YH876 = 1;

  var LIVE = [];
  window.__YH876_STAT = { made: 0, killed: 0 };   /* 검수용 — 만든 소리 수 / 한 번에 끈 소리 수 */
  function track(node) {
    try {
      LIVE.push(node);
      window.__YH876_STAT.made++;
      if (LIVE.length > 600) LIVE.splice(0, LIVE.length - 600);   /* 오래된 것부터 버린다 */
      node.addEventListener('ended', function () {
        var i = LIVE.indexOf(node);
        if (i >= 0) LIVE.splice(i, 1);
      });
    } catch (e) { /* noop */ }
  }

  var AC = window.AudioContext || window.webkitAudioContext;
  if (AC && AC.prototype) {
    ['createBufferSource', 'createOscillator', 'createConstantSource'].forEach(function (fn) {
      var orig = AC.prototype[fn];
      if (typeof orig !== 'function') return;
      AC.prototype[fn] = function () {
        var n = orig.apply(this, arguments);
        track(n);
        return n;
      };
    });
  }

  function stopNode(node) {
    var did = false;
    try { node.stop(0); did = true; } catch (e) { /* 이미 멈췄거나 start 전 */ }
    if (!did) { try { node.stop(); did = true; } catch (e2) { /* noop */ } }
    try { node.disconnect(); } catch (e3) { /* noop */ }
  }

  /* v8.78 — 지금 살아 있는 소리가 있는지 (정지 버튼 표시등이 쓴다) */
  window.YH_AUDIO_HAS = function () {
    if (LIVE.length > 0) return true;
    try {
      var auds = document.querySelectorAll('audio');
      for (var a = 0; a < auds.length; a++) {
        if (!auds[a].paused && !auds[a].ended) return true;
      }
    } catch (e) { /* noop */ }
    return false;
  };

  window.YH_AUDIO_KILL = function () {
    var n = 0;
    var list = LIVE.slice();
    LIVE.length = 0;
    for (var i = 0; i < list.length; i++) { stopNode(list[i]); n++; }
    window.__YH876_STAT.killed += n;
    /* <audio> 재생 중인 것 */
    try {
      var auds = document.querySelectorAll('audio');
      for (var a = 0; a < auds.length; a++) {
        try {
          if (!auds[a].paused) { auds[a].pause(); n++; }
          auds[a].currentTime = 0;
        } catch (e) { /* noop */ }
      }
    } catch (e) { /* noop */ }
    /* 읽어 주는 목소리 */
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* noop */ }
    return n;
  };

  /* 리듬 파트 전용 — 소리 + 훈련소 엔진 + 떨어지는 노트 타이머까지 */
  window.YH_RHYTHM_STOP = function () {
    var n = window.YH_AUDIO_KILL();
    try { if (window.VP && VP.rap && typeof VP.rap.stop === 'function') VP.rap.stop(); } catch (e) { /* noop */ }
    try {
      if (window.__YH876_TAP_RAF) { cancelAnimationFrame(window.__YH876_TAP_RAF); window.__YH876_TAP_RAF = 0; }
    } catch (e) { /* noop */ }
    return n;
  };
})();
