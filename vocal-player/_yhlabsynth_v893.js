/* =====================================================================
   v8.9.3-lab763 · 🎙️ 지도/가수 팝업의 「음정 + 4동굴 믹스」 즐겨찾기 재생기
   · 비밀 연구실 v7.6.3 과 같은 한 목소리 — v7.5 「표준 목소리」
     (성문 펄스 1개 + 포만트 4겹 + 5.2Hz 비브라토 · 페이드 20/140ms)
     게인·Q·포만트 값이 연구실 엔진과 같아서 같은 소리가 난다.
   · 가수별 합성 프로필은 없다 (가수는 실제 원곡 클립으로만 들린다)
   · 동시 믹스 / 순서 릴레이(휘→나→전→상→전→나→휘) + 속도(0.25·0.5·1·2x)
   · 4동굴을 하나만 켜면 그 동굴 겹만 남고, 생리적 한계 밖에서는 게인 0
   ===================================================================== */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, waveCache = null;
  var LAB_OCT0 = 131, ETH_FLOOR = 0.06, SPH_FLOOR = 0.16;
  var RANGE = [[0, 0, 740, 784], [152, 262, 1047, 1319], [100, 196, 1568, 2093], [0, 0, 3000, 4000]];
  var SOLO_TRIM = [1.09, 1.30, 0.227, 2.50];
  var SOLO_MAX = 6.0;
  var VOICE_VOL = 0.26;
  var VIB = 5.2, DEPTH = 0.0045, ATTACK = 0.02, RELEASE = 0.14;
  var RELAY_PATH = [3, 2, 1, 0, 1, 2, 3];
  var RELAY_MS = { 0.25: 450, 0.5: 220, 1: 95, 2: 45 };
  var STD = { id: 'std', label: '성악 표준 목소리', vib: VIB, depth: DEPTH };

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lg01(x) { if (x < 0) return 0; if (x > 1) return 1; return x * x * (3 - 2 * x); }
  function caveWeightsAt(f) {
    var a = 392, b = 740, c = 932, d = 2000;
    var u = Math.log2(Math.max(20, f) / LAB_OCT0);
    var uA = Math.log2(a / LAB_OCT0), uB = Math.log2(b / LAB_OCT0), uC = Math.log2(c / LAB_OCT0), uD = Math.log2(d / LAB_OCT0);
    var wMax = Math.pow(1 - lg01((u - (uA + 0.69)) / 0.39), 3.5);
    var wFront = lg01((u - (uA - 0.03)) / 0.30) * (0.004 + 0.996 * (1 - lg01((u - (uC - 0.10)) / 0.215)));
    var wSphen = (SPH_FLOOR + (1 - SPH_FLOOR) * lg01((u - (uB + 0.80)) / 1.60)) * (1 - lg01((u - (uD - 0.96)) / 0.256));
    var wEth = ETH_FLOOR + (1 - ETH_FLOOR) * Math.pow(lg01((u - uC) / 1.30), 1.8);
    var tot = wMax + wFront + wSphen + wEth;
    return tot > 0 ? [wMax / tot, wFront / tot, wSphen / tot, wEth / tot] : [0.25, 0.25, 0.25, 0.25];
  }
  function voiceWeightsAt(f) { return caveWeightsAt(f); }
  function rangeGain(i, f) {
    var r = RANGE[i], g = 1;
    if (r[1] > r[0]) g *= clamp((f - r[0]) / (r[1] - r[0]), 0, 1);
    if (r[3] > r[2]) g *= clamp((r[3] - f) / (r[3] - r[2]), 0, 1);
    return g;
  }
  function mixAt(f, voice, caves) {
    var w = voiceWeightsAt(f), m = [0, 0, 0, 0], t = 0;
    caves = caves || [true, true, true, true];
    for (var i = 0; i < 4; i++) {
      if (!caves[i]) continue;
      var rg = rangeGain(i, f);
      if (rg <= 0) continue;
      m[i] = w[i] * rg; t += m[i];
    }
    if (!(t > 0)) return [0, 0, 0, 0];
    return [m[0] / t, m[1] / t, m[2] / t, m[3] / t];
  }
  function formantTargets(f) {
    var u = Math.max(0, Math.log2(f / 131));
    var shift = 1 + 0.30 * Math.min(1, u / 4);
    var br = Math.min(1, Math.max(0, (u - 2) / 2.4));
    var hi = shift * (1 + 0.12 * br);
    return {
      f1: 820 * shift, q1: 7.0, g1: 1.00 * (1 - 0.45 * br),
      f2: 1280 * hi, q2: 9.0, g2: 0.52 * (1 + 0.10 * br),
      body: Math.min(4000, Math.max(400, f * 2.2)), qb: 0.4, gb: 0.16,
      f3: 2650 * hi, q3: 11.0, g3: 0.30 * (1 + 0.80 * br),
      f4: 3400 * hi, q4: 12.0, g4: 0.16 * (1 + 0.80 * br)
    };
  }
  /* 4동굴 겹 게인 — 넷 다 켜면 [1,1,1,1] (v7.5 그대로) */
  function layerGains(f, voice, caves) {
    caves = caves || [true, true, true, true];
    var n = 0, i;
    for (i = 0; i < 4; i++) if (caves[i]) n++;
    if (n >= 4) return [1, 1, 1, 1];
    var T = formantTargets(f);
    var amp = [T.g1, T.g2, T.gb, T.g3 + T.g4];
    var tot = 0, en = 0;
    for (i = 0; i < 4; i++) {
      var p = amp[i] * amp[i];
      tot += p;
      if (caves[i]) { var rg = rangeGain(i, f); en += p * rg * rg; }
    }
    if (!(en > 1e-9)) return [0, 0, 0, 0];
    var m0 = Math.min(SOLO_MAX, Math.sqrt(tot / en));
    return caves.map(function (v, k) { return v ? m0 * SOLO_TRIM[k] * rangeGain(k, f) : 0; });
  }
  function audioCtx() {
    if (!AC) return null;
    if (!ctx) { try { ctx = new AC(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* noop */ } }
    return ctx;
  }
  function wave(ac) {
    if (waveCache) return waveCache;
    var N = 32, re = new Float32Array(N + 1), im = new Float32Array(N + 1);
    for (var k = 1; k <= N; k++) im[k] = Math.pow(k, -1.18) * (k % 2 ? 1 : 0.55);
    try { waveCache = ac.createPeriodicWave(re, im, { disableNormalization: false }); }
    catch (e) { waveCache = ac.createPeriodicWave(re, im); }
    return waveCache;
  }
  function layer(ac, i, f, src, bus) {
    var g = ac.createGain(); g.gain.value = 1; g.connect(bus);
    var nodes = [g], T = formantTargets(f);
    function mk(type, hz, q) { var n = ac.createBiquadFilter(); n.type = type; n.frequency.value = hz; n.Q.value = q; nodes.push(n); return n; }
    function gn(v) { var n = ac.createGain(); n.gain.value = v; nodes.push(n); return n; }
    if (i === 0) {
      var bp = mk('bandpass', T.f1, T.q1), bg = gn(T.g1);
      src.connect(bp); bp.connect(bg); bg.connect(g);
    } else if (i === 1) {
      var bp2 = mk('bandpass', T.f2, T.q2), bg2 = gn(T.g2);
      src.connect(bp2); bp2.connect(bg2); bg2.connect(g);
    } else if (i === 2) {
      var lp = mk('lowpass', T.body, T.qb), lg = gn(T.gb);
      src.connect(lp); lp.connect(lg); lg.connect(g);
    } else {
      var b3 = mk('bandpass', T.f3, T.q3), g3 = gn(T.g3);
      var b4 = mk('bandpass', T.f4, T.q4), g4 = gn(T.g4);
      src.connect(b3); b3.connect(g3); g3.connect(g);
      src.connect(b4); b4.connect(g4); g4.connect(g);
    }
    return { g: g, nodes: nodes };
  }

  function play(spec) {
    spec = spec || {};
    var ac = audioCtx();
    if (!ac) return null;
    var f = clamp(+spec.f || 392, 131, 3200);
    var caves = (spec.caves && spec.caves.length === 4) ? spec.caves.map(Boolean) : [true, true, true, true];
    if (!caves[0] && !caves[1] && !caves[2] && !caves[3]) caves = [true, true, true, true];
    var t = ac.currentTime;
    var osc = ac.createOscillator(); osc.setPeriodicWave(wave(ac)); osc.frequency.setValueAtTime(f, t);
    var src = ac.createGain(); src.gain.value = 1; osc.connect(src);
    var bus = ac.createGain(); bus.gain.value = 1;
    var env = ac.createGain(); env.gain.value = 0.0001;
    bus.connect(env); env.connect(ac.destination);

    var layers = [];
    for (var i = 0; i < 4; i++) layers.push(layer(ac, i, f, src, bus));

    var lfo = ac.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = VIB;
    var lfoG = ac.createGain(); lfoG.gain.value = 0;
    lfo.connect(lfoG); lfoG.connect(osc.frequency);
    try {
      lfoG.gain.setValueAtTime(0, t);
      lfoG.gain.linearRampToValueAtTime(f * DEPTH, t + 0.45);
    } catch (e) { /* noop */ }

    var mode = spec.mode === 'relay' ? 'relay' : 'mix';
    var spd = RELAY_MS[spec.speed] ? spec.speed : 1;
    var stepMs = RELAY_MS[spd];
    var path = RELAY_PATH.filter(function (c) { return caves[c] && rangeGain(c, f) > 0.02; });
    if (!path.length) path = [0];
    var dur = mode === 'relay' ? path.length * stepMs / 1000 : 1.8;
    var gs = layerGains(f, 'std', caves);
    layers.forEach(function (L, k) {
      try { L.g.gain.setValueAtTime(mode === 'relay' ? 0 : gs[k], t); } catch (e) { L.g.gain.value = gs[k]; }
    });
    try {
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(VOICE_VOL, t + ATTACK);
      var tail = mode === 'relay' ? 0.14 : RELEASE;
      env.gain.setValueAtTime(VOICE_VOL, t + Math.max(0.03, dur - tail));
      env.gain.linearRampToValueAtTime(0.0001, t + dur);
    } catch (e) { /* noop */ }

    var oscs = [osc, lfo];
    layers.forEach(function (L) { L.nodes.forEach(function (n) { if (n instanceof OscillatorNode) oscs.push(n); }); });
    oscs.forEach(function (o) { try { o.start(t); } catch (e) { /* noop */ } });

    var timers = [];
    if (mode === 'relay') {
      path.forEach(function (c, idx) {
        timers.push(setTimeout(function () {
          try {
            var sg = layerGains(f, 'std', [c === 0, c === 1, c === 2, c === 3]);
            layers.forEach(function (L, k) { L.g.gain.setTargetAtTime(k === c ? sg[k] : 0, ac.currentTime, 0.008); });
          } catch (e) { /* noop */ }
        }, idx * stepMs));
      });
    }
    var stopped = false;
    function stop() {
      if (stopped) return;
      stopped = true;
      timers.forEach(function (x) { clearTimeout(x); });
      try {
        env.gain.cancelScheduledValues(ac.currentTime);
        env.gain.setTargetAtTime(0.0001, ac.currentTime, 0.04);
      } catch (e) { /* noop */ }
      oscs.forEach(function (o) { try { o.stop(ac.currentTime + 0.2); } catch (e) { /* noop */ } });
      setTimeout(function () {
        layers.forEach(function (L) { L.nodes.forEach(function (n) { try { n.disconnect(); } catch (e) { /* noop */ } }); });
        try { env.disconnect(); bus.disconnect(); src.disconnect(); } catch (e) { /* noop */ }
      }, 350);
    }
    setTimeout(function () { if (!stopped) { try { env.gain.setTargetAtTime(0.0001, ac.currentTime, 0.05); } catch (e) { /* noop */ } } }, dur * 1000 + 80);
    return { stop: stop, dur: dur };
  }

  window.YHLabSynth = { play: play, profile: function () { return STD; }, voiceWeightsAt: voiceWeightsAt,
    caveWeightsAt: caveWeightsAt, mixAt: mixAt, RELAY_MS: RELAY_MS };
})();
