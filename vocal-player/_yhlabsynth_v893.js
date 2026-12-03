/* =====================================================================
   v8.9.3 · 🎙️ 지도/가수 팝업의 「음정 + 4동굴 믹스」 즐겨찾기 재생기
   · 비밀 연구실 v7.6.1 의 부드러운 성악 뼈대(오실레이터 1개 + 4동굴 대역
     필터 + 5.2Hz 비브라토)를 이 플레이어 안에 경량으로 담았다.
     컴프레서·고역 에지 오실레이터·인위적 지터 없음.
   · 동시 믹스 / 순서 릴레이(휘→나→전→상→전→나→휘) + 속도(0.25·0.5·1·2x)
   · 동굴별 생리적 발성 한계 밖에서는 게인 0 (무음)
   ===================================================================== */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, noiseBuf = null, waves = {};
  var LAB_OCT0 = 131, ETH_FLOOR = 0.06, SPH_FLOOR = 0.16;
  var TRIM = [1.00, 1.00, 1.00, 1.00];
  var CAL = [0.704, 0.404, 0.175, 1.223];
  var RANGE = [[0, 0, 740, 784], [152, 262, 1047, 1319], [100, 196, 1568, 2093], [0, 0, 3000, 4000]];
  var LOUD_F = [131, 165, 196, 233, 262, 330, 392, 466, 523, 660, 740, 784, 880, 932, 1047, 1319, 1568, 2093, 2637];
  var LOUD_V = [1.82, 1.43, 1.18, 1.07, 0.94, 0.80, 0.70, 0.58, 0.55, 0.54, 0.57, 0.50, 0.61, 0.65, 0.63, 0.35, 0.32, 0.25, 0.14];
  var CAVE_E = [
    [0.126, 0.143, 0.114, 0.119, 0.130, 0.128, 0.114, 0.154, 0.117, 0.124, 0.164, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0.463, 0.381, 0.343, 0.302, 0.258, 0.227, 0.192, 0.182, 0.178, 0.196, 0.177, 0.211, 0.224, 0.219, 0, 0, 0, 0],
    [3.122, 2.437, 2.017, 1.815, 1.594, 1.357, 1.197, 0.985, 0.929, 0.851, 0.829, 0.698, 0.791, 0.814, 0.740, 0.385, 0.348, 0, 0],
    [0.400, 0.102, 0.058, 0.020, 0.016, 0.017, 0.018, 0.018, 0.022, 0.026, 0.028, 0.029, 0.048, 0.038, 0.068, 0.106, 0.113, 0.104, 0.104]
  ];
  var VOICE_VOL = 0.44;
  var RELAY_PATH = [3, 2, 1, 0, 1, 2, 3];
  var RELAY_MS = { 0.25: 450, 0.5: 220, 1: 95, 2: 45 };

  var STD = { id: 'std', label: '표준 목소리', fscale: 1.00, slope: 1.62, even: 0.66, vib: 5.2, depth: 0.0042,
    air: 0.50, edge: 0.50, fmt: [1, 1, 1, 1], q: [1, 1, 1, 1], bias: [1, 1, 1, 1] };
  var CHARS = {
    bieber:   { label: '저스틴 비버', fscale: 1.01, slope: 1.55, even: 0.60, vib: 5.4, depth: 0.0036, air: 0.55, edge: 0.44, fmt: [1.02, 1.03, 0.98, 1.02], q: [1.00, 1.05, 0.95, 1.00], bias: [0.86, 1.32, 0.97, 0.78] },
    ariana:   { label: '아리아나', fscale: 1.22, slope: 1.44, even: 0.50, vib: 5.9, depth: 0.0058, air: 0.62, edge: 0.88, fmt: [1.13, 1.17, 1.09, 1.11], q: [1.04, 1.08, 1.00, 1.06], bias: [1.05, 1.15, 1.03, 0.75] },
    bruno:    { label: '브루노', fscale: 0.99, slope: 1.58, even: 0.64, vib: 5.2, depth: 0.0040, air: 0.45, edge: 0.52, fmt: [0.98, 1.03, 1.01, 1.00], q: [1.05, 1.10, 1.05, 1.00], bias: [0.83, 1.26, 1.06, 0.77] },
    pavarotti:{ label: '성악 정석', fscale: 0.92, slope: 1.78, even: 0.78, vib: 5.7, depth: 0.0046, air: 0.22, edge: 0.40, fmt: [0.92, 0.96, 0.97, 1.03], q: [1.10, 1.15, 1.16, 1.20], bias: [0.82, 1.15, 0.93, 1.17] },
    mariah:   { label: '머라이어', fscale: 1.23, slope: 1.45, even: 0.50, vib: 6.1, depth: 0.0062, air: 0.62, edge: 0.98, fmt: [1.14, 1.18, 1.10, 1.13], q: [1.00, 1.05, 1.00, 1.08], bias: [0.75, 1.30, 1.11, 0.77] },
    kr1:      { label: '나얼', fscale: 0.95, slope: 1.76, even: 0.76, vib: 4.8, depth: 0.0036, air: 0.24, edge: 0.30, fmt: [0.94, 0.96, 1.01, 0.97], q: [1.12, 1.04, 1.22, 0.94], bias: [1.00, 1.05, 1.28, 0.66] },
    kr2:      { label: '우즈', fscale: 1.04, slope: 1.50, even: 0.58, vib: 5.6, depth: 0.0040, air: 0.52, edge: 0.58, fmt: [1.04, 1.06, 1.00, 1.02], q: [1.03, 1.08, 1.00, 1.00], bias: [0.84, 1.22, 1.04, 0.88] },
    kr3:      { label: '아이유', fscale: 1.19, slope: 1.40, even: 0.48, vib: 5.7, depth: 0.0050, air: 0.64, edge: 0.78, fmt: [1.14, 1.16, 1.08, 1.12], q: [1.00, 1.02, 1.00, 1.06], bias: [1.17, 0.99, 1.10, 0.62] },
    kr4:      { label: '박혜원', fscale: 1.15, slope: 1.50, even: 0.56, vib: 5.8, depth: 0.0052, air: 0.46, edge: 0.70, fmt: [1.08, 1.13, 1.06, 1.06], q: [1.04, 1.13, 1.05, 1.05], bias: [0.98, 1.14, 1.11, 0.79] },
    kr5:      { label: '백지영', fscale: 1.14, slope: 1.54, even: 0.58, vib: 5.3, depth: 0.0048, air: 0.44, edge: 0.62, fmt: [1.05, 1.10, 1.04, 1.02], q: [1.03, 1.12, 1.08, 1.02], bias: [1.05, 1.02, 1.18, 0.72] }
  };
  function profile(id) {
    if (!id || id === 'std' || !CHARS[id]) return STD;
    var c = CHARS[id];
    return { id: id, label: c.label, fscale: c.fscale, slope: c.slope, even: c.even, vib: c.vib,
      depth: c.depth, air: c.air, edge: c.edge, fmt: c.fmt, q: c.q, bias: c.bias };
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lg01(z) { return 1 / (1 + Math.exp(-Math.max(-60, Math.min(60, z)))); }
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
  function voiceWeightsAt(f, voice) {
    var w = caveWeightsAt(f), b = profile(voice).bias;
    var o = [w[0] * b[0], w[1] * b[1], w[2] * b[2], w[3] * b[3]];
    var t = o[0] + o[1] + o[2] + o[3];
    return t > 0 ? [o[0] / t, o[1] / t, o[2] / t, o[3] / t] : w;
  }
  function rangeGain(i, f) {
    var r = RANGE[i], g = 1;
    if (r[1] > r[0]) g *= clamp((f - r[0]) / (r[1] - r[0]), 0, 1);
    if (r[3] > r[2]) g *= clamp((r[3] - f) / (r[3] - r[2]), 0, 1);
    return g;
  }
  function mixAt(f, voice, caves) {
    var w = voiceWeightsAt(f, voice), m = [0, 0, 0, 0], t = 0;
    for (var i = 0; i < 4; i++) {
      if (!caves[i]) continue;
      var rg = rangeGain(i, f);
      if (rg <= 0) continue;
      m[i] = w[i] * rg; t += m[i];
    }
    if (!(t > 0)) return [0, 0, 0, 0];
    return [m[0] / t, m[1] / t, m[2] / t, m[3] / t];
  }
  function layerGains(f, voice, caves) {
    var sh = mixAt(f, voice, caves), sum = 0, n = 0;
    for (var i = 0; i < 4; i++) if (sh[i] > 0) { sum += CAL[i] * TRIM[i] * sh[i]; n++; }
    if (!(sum > 0)) return [0, 0, 0, 0];
    var solo = 1 + 0.55 * (4 - n) / 3;
    var norm = (4 * 0.535 / sum) * solo;
    return sh.map(function (v, k) { return v > 0 ? v * CAL[k] * TRIM[k] * norm : 0; });
  }
  function interp(arr, f) {
    var x = Math.log2(Math.max(100, Math.min(3000, f)));
    if (x <= Math.log2(LOUD_F[0])) return arr[0];
    for (var k = 1; k < LOUD_F.length; k++) {
      var x1 = Math.log2(LOUD_F[k]);
      if (x <= x1) {
        var x0 = Math.log2(LOUD_F[k - 1]), u = (x - x0) / (x1 - x0);
        return arr[k - 1] + (arr[k] - arr[k - 1]) * u;
      }
    }
    return arr[arr.length - 1];
  }
  function comboLevel(f, voice, caves) {
    var gs = layerGains(f, voice, caves), ga = layerGains(f, voice, [true, true, true, true]);
    var now = 0, ref = 0;
    for (var i = 0; i < 4; i++) {
      var e = interp(CAVE_E[i], f);
      if (!(e > 0)) continue;
      now += (gs[i] * e) * (gs[i] * e);
      ref += (ga[i] * e) * (ga[i] * e);
    }
    if (!(now > 1e-12) || !(ref > 1e-12)) return 1;
    return Math.min(12, Math.max(0.05, Math.sqrt(ref / now)));
  }
  function audioCtx() {
    if (!AC) return null;
    if (!ctx) { try { ctx = new AC(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* noop */ } }
    return ctx;
  }
  function noise(ac) {
    if (noiseBuf && noiseBuf.sampleRate === ac.sampleRate) return noiseBuf;
    var n = Math.round(ac.sampleRate * 2), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    var seed = 20261203;
    for (var i = 0; i < n; i++) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; d[i] = (seed / 0x3fffffff) - 1; }
    noiseBuf = b;
    return b;
  }
  function wave(ac, prof) {
    var key = prof.slope.toFixed(2) + '|' + prof.even.toFixed(2);
    if (waves[key]) return waves[key];
    var N = 32, re = new Float32Array(N + 1), im = new Float32Array(N + 1);
    for (var k = 1; k <= N; k++) im[k] = Math.pow(k, -prof.slope) * (k % 2 ? 1 : prof.even);
    var w;
    try { w = ac.createPeriodicWave(re, im, { disableNormalization: false }); } catch (e) { w = ac.createPeriodicWave(re, im); }
    waves[key] = w;
    return w;
  }
  function shift(f) { return 1 + 0.30 * Math.min(1, Math.max(0, Math.log2(f / 131)) / 4); }
  function formantTargets(f, prof) {
    var u = Math.max(0, Math.log2(f / 131));
    var br = Math.min(1, Math.max(0, (u - 2) / 2.4));
    var F = prof.fmt, Q = prof.q;
    var fs = prof.fscale * shift(f) * (1 + 0.10 * br);
    return {
      f1: clamp(820 * fs * F[0], 380, 1600), q1: 5.6 * Q[0], g1: 1.00 * (1 - 0.35 * br),
      f2: clamp(1280 * fs * F[1], 700, 2300), q2: 7.4 * Q[1], g2: 0.52 * (1 + 0.12 * br),
      body: clamp(f * 2.2 * F[2], 200, 950), qb: 0.50 * Q[2], gb: 0.16,
      hp: clamp(2400 * prof.fscale * F[3], 1900, 3400),
      f3: clamp(2650 * prof.fscale * F[3], 2100, 4400),
      f4: clamp(3400 * prof.fscale * F[3], 2800, 5400)
    };
  }
  function layer(ac, i, f, src, nz, bus, prof) {
    var t0 = ac.currentTime;
    var g = ac.createGain(); g.gain.value = 0; g.connect(bus);
    var nodes = [g], T = formantTargets(f, prof), Q = prof.q, F = prof.fmt;
    function mk(type, hz, q) { var n = ac.createBiquadFilter(); n.type = type; n.frequency.value = hz; n.Q.value = q; nodes.push(n); return n; }
    function gn(v) { var n = ac.createGain(); n.gain.value = v; nodes.push(n); return n; }
    if (i === 0) {
      var bp = mk('bandpass', T.f1, T.q1), bg = gn(T.g1);
      src.connect(bp); bp.connect(bg); bg.connect(g);
    } else if (i === 1) {
      var bp2 = mk('bandpass', T.f2, T.q2), bg2 = gn(T.g2);
      var fb = mk('bandpass', clamp(f, 90, 1400), 1.6), fbg = gn(0.30);
      src.connect(bp2); bp2.connect(bg2); bg2.connect(g);
      src.connect(fb); fb.connect(fbg); fbg.connect(g);
    } else if (i === 2) {
      var lp = mk('lowpass', T.body, T.qb), lg = gn(T.gb);
      var pk = mk('peaking', clamp(f * 1.02 * F[2], 90, 560), 1.6 * Q[2]); pk.gain.value = 3.0;
      src.connect(lp); lp.connect(lg); lg.connect(g);
      src.connect(pk); pk.connect(g);
    } else {
      var b3 = mk('bandpass', T.f3, 8.0 * Q[3]), g3 = gn(0.30);
      var b4 = mk('bandpass', T.f4, 9.0 * Q[3]), g4 = gn(0.16);
      var hp = mk('highpass', T.hp, 0.55 * Q[3]), hg = gn(0.10);
      var ft = mk('bandpass', clamp(f, 180, 4200), 1.8), ftg = gn(0.35 * clamp((f - 900) / 500, 0, 1));
      src.connect(b3); b3.connect(g3); g3.connect(g);
      src.connect(b4); b4.connect(g4); g4.connect(g);
      src.connect(hp); hp.connect(hg); hg.connect(g);
      src.connect(ft); ft.connect(ftg); ftg.connect(g);
      var wh = mk('bandpass', clamp(3050 * prof.fscale, 2500, 3900), 3.2), wg = gn(0.020 * prof.edge);
      nz.connect(wh); wh.connect(wg); wg.connect(g);
      if (f < 240) {
        var le = clamp((240 - f) / 110, 0, 1);
        var scb = mk('bandpass', clamp(560 * prof.fscale, 420, 720), 1.4), scg = gn(0.30 * le);
        src.connect(scb); scb.connect(scg); scg.connect(g);
        var subo = ac.createOscillator(); subo.setPeriodicWave(wave(ac, prof));
        subo.frequency.setValueAtTime(f * 0.5, t0);
        var subg = gn(0.16 * le);
        subo.connect(subg); subg.connect(g);
        nodes.push(subo, subg);
        g.__extra = [subo];
      }
    }
    return { g: g, nodes: nodes };
  }

  function play(spec) {
    spec = spec || {};
    var ac = audioCtx();
    if (!ac) return null;
    var f = clamp(+spec.f || 392, 131, 3200);
    var prof = profile(spec.voice);
    var caves = (spec.caves && spec.caves.length === 4) ? spec.caves.map(Boolean) : [true, true, true, true];
    if (!caves[0] && !caves[1] && !caves[2] && !caves[3]) caves = [true, true, true, true];
    var t = ac.currentTime;
    var w = wave(ac, prof);
    var osc = ac.createOscillator(); osc.setPeriodicWave(w); osc.frequency.setValueAtTime(f, t);
    var src = ac.createGain(); src.gain.value = 1; osc.connect(src);
    var bus = ac.createGain(); bus.gain.value = 1;
    var env = ac.createGain(); env.gain.value = 0.0001;
    bus.connect(env); env.connect(ac.destination);
    var nz = ac.createBufferSource(); nz.buffer = noise(ac); nz.loop = true;

    var layers = [];
    for (var i = 0; i < 4; i++) layers.push(layer(ac, i, f, src, nz, bus, prof));

    var lfo = ac.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = prof.vib;
    var lfoG = ac.createGain(); lfoG.gain.value = 0;
    lfo.connect(lfoG); lfoG.connect(osc.frequency);
    try {
      lfoG.gain.setValueAtTime(0, t);
      lfoG.gain.linearRampToValueAtTime(f * prof.depth, t + 0.55);
    } catch (e) { /* noop */ }

    var mode = spec.mode === 'relay' ? 'relay' : 'mix';
    var spd = RELAY_MS[spec.speed] ? spec.speed : 1;
    var stepMs = RELAY_MS[spd];
    var path = RELAY_PATH.filter(function (c) { return caves[c] && rangeGain(c, f) > 0.02; });
    if (!path.length) path = [0];
    var dur = mode === 'relay' ? path.length * stepMs / 1000 : 1.8;
    var gs = layerGains(f, spec.voice, caves);
    layers.forEach(function (L, k) {
      try { L.g.gain.setValueAtTime(mode === 'relay' ? 0 : gs[k], t); } catch (e) { L.g.gain.value = gs[k]; }
    });
    var vol = VOICE_VOL * interp(LOUD_V, f) * comboLevel(f, spec.voice, caves);
    try {
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(vol, t + 0.05);
      var tail = mode === 'relay' ? 0.20 : 0.18;
      env.gain.setValueAtTime(vol, t + Math.max(0.06, dur - tail));
      env.gain.linearRampToValueAtTime(0.0001, t + dur);
    } catch (e) { /* noop */ }

    var oscs = [osc, lfo, nz];
    layers.forEach(function (L) { if (L.g.__extra) L.g.__extra.forEach(function (o) { oscs.push(o); }); });
    oscs.forEach(function (o) { try { o.start(t); } catch (e) { /* noop */ } });

    var timers = [];
    if (mode === 'relay') {
      path.forEach(function (c, idx) {
        timers.push(setTimeout(function () {
          try {
            var sg = layerGains(f, spec.voice, [c === 0, c === 1, c === 2, c === 3]);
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
        env.gain.setTargetAtTime(0.0001, ac.currentTime, 0.05);
      } catch (e) { /* noop */ }
      oscs.forEach(function (o) { try { o.stop(ac.currentTime + 0.25); } catch (e) { /* noop */ } });
      setTimeout(function () {
        layers.forEach(function (L) { L.nodes.forEach(function (n) { try { n.disconnect(); } catch (e) { /* noop */ } }); });
        try { env.disconnect(); bus.disconnect(); src.disconnect(); } catch (e) { /* noop */ }
      }, 400);
    }
    setTimeout(function () { if (!stopped) { try { env.gain.setTargetAtTime(0.0001, ac.currentTime, 0.06); } catch (e) { /* noop */ } } }, dur * 1000 + 80);
    return { stop: stop, dur: dur };
  }

  window.YHLabSynth = { play: play, profile: profile, voiceWeightsAt: voiceWeightsAt, caveWeightsAt: caveWeightsAt, mixAt: mixAt, RELAY_MS: RELAY_MS };
})();
