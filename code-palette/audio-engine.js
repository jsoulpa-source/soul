/* CHORD PALETTE — audio-engine.js
 * WebAudio 합성(전기피아노/패드 코드 · 드럼 · 베이스 · 메트로놈) + 16분 스텝 Transport + 흥얼거리기 피치 감지
 */
(function () {
  'use strict';
  var CP = (window.CP = window.CP || {});

  var ctx = null, master = null, comp = null, reverb = null, revGain = null, noiseBuf = null;
  var voices = [];          /* 활성 음원 목록 — 정지 시 빠르게 페이드아웃 */
  /* v3 음색: 'ep'(따뜻한 일렉트릭 피아노 · 기본) / 'guitar'(어쿠스틱 기타 플럭 + 가벼운 스트럼) */
  var timbre = 'ep';
  function setTimbre(t) { timbre = (t === 'guitar') ? 'guitar' : 'ep'; }
  function getTimbre() { return timbre; }

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      return ctx;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.78;
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 18; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.18;
    master.connect(comp);
    comp.connect(ctx.destination);

    /* 부드러운 공간감 — 짧은 합성 리버브 */
    var len = Math.floor(ctx.sampleRate * 1.6);
    var ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = ir.getChannelData(ch);
      for (var i = 0; i < len; i++) {
        var tt = i / len;
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - tt, 2.6) * 0.55;
      }
    }
    reverb = ctx.createConvolver();
    reverb.buffer = ir;
    revGain = ctx.createGain(); revGain.gain.value = 0.22;
    reverb.connect(revGain); revGain.connect(master);

    /* 노이즈 버퍼 (드럼·햇) */
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    var nd = noiseBuf.getChannelData(0);
    for (var k = 0; k < nd.length; k++) nd[k] = Math.random() * 2 - 1;
    return ctx;
  }

  function reg(voice) { voices.push(voice); }
  function unreg(voice) { var i = voices.indexOf(voice); if (i >= 0) voices.splice(i, 1); }

  function fadeVoice(v, when) {
    try {
      v.g.gain.cancelScheduledValues(when);
      v.g.gain.setValueAtTime(v.g.gain.value, when);
      v.g.gain.linearRampToValueAtTime(0.0001, when + 0.05);
      v.srcs.forEach(function (s) { try { s.stop(when + 0.07); } catch (e) {} });
    } catch (e) {}
  }
  function stopAllVoices() {
    if (!ctx) return;
    var now = ctx.currentTime;
    voices.slice().forEach(function (v) { fadeVoice(v, now); });
    voices = [];
  }

  /* ---------- 악기: 따뜻한 일렉트릭 피아노 (Rhodes 계열 EP) 한 음 ----------
   * 부드러운 사인 캐리어 + 반짝이는 벨 어택(FM 모듈레이터가 빠르게 잦아듬) + 살짝 어긋난 코러스 성분 + 낮은 로우패스. */
  function epNote(midi, t, dur, vel) {
    var c = ensure(); if (!c) return;
    var f = mtof(midi);
    var g = c.createGain();
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(2200, 520 + f * 2.1); lp.Q.value = 0.5;
    var o1 = c.createOscillator(); o1.type = 'sine'; o1.frequency.value = f;
    var o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 1.0035;   /* 코러스: 살짝 어긋난 쌍둥이 */
    var o3 = c.createOscillator(); o3.type = 'triangle'; o3.frequency.value = f * 0.998;
    var o4 = c.createOscillator(); o4.type = 'sine'; o4.frequency.value = f * 2.002;    /* 벨 어택 배음 */
    /* FM 벨 어택: 모듈레이터 인덱스가 빠르게 잦아들어 '딩—' 대신 '툼—' 따뜻한 어택 */
    var mod = c.createOscillator(); mod.type = 'sine'; mod.frequency.value = f * 2.0;
    var modG = c.createGain(); modG.gain.setValueAtTime(f * 1.5, t); modG.gain.exponentialRampToValueAtTime(Math.max(1, f * 0.05), t + 0.16);
    mod.connect(modG); modG.connect(o1.frequency);
    var g1 = c.createGain(); g1.gain.value = 0.36;
    var g2 = c.createGain(); g2.gain.value = 0.20;
    var g3 = c.createGain(); g3.gain.value = 0.14;
    var g4 = c.createGain(); g4.gain.setValueAtTime(0.0001, t); g4.gain.linearRampToValueAtTime(0.13, t + 0.006); g4.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    o1.connect(g1); o2.connect(g2); o3.connect(g3); o4.connect(g4);
    g1.connect(lp); g2.connect(lp); g3.connect(lp); g4.connect(lp);
    lp.connect(g); g.connect(master);
    if (reverb) g.connect(reverb);

    var v = vel == null ? 0.5 : vel;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.012);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * 0.62), t + Math.min(0.34, Math.max(0.05, dur * 0.4)));
    g.gain.setTargetAtTime(0.0001, t + Math.max(0.08, dur * 0.9), 0.12);

    [o1, o2, o3, o4, mod].forEach(function (o) { o.start(t); o.stop(t + dur + 0.7); });
    var voice = { g: g, srcs: [o1, o2, o3, o4, mod], t0: t, t1: t + dur + 0.7 };
    reg(voice);
    o1.onended = function () { unreg(voice); };
    return voice;
  }

  /* ---------- 악기: 어쿠스틱 기타 플럭 한 음 (플럭 필터 감쇠 + 가벼운 스트럼) ---------- */
  function guitarNote(midi, t, dur, vel) {
    var c = ensure(); if (!c) return;
    var f = mtof(midi);
    var g = c.createGain();
    /* 플럭 필터: 손가락으로 튕긴 순간만 밝고, 곧 부드럽게 잦아든다 */
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.8;
    lp.frequency.setValueAtTime(Math.min(5200, 2200 + f * 4), t);
    lp.frequency.exponentialRampToValueAtTime(Math.min(1400, 520 + f * 1.1), t + 0.24);
    var o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = f;
    var o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 2.001;
    var o3 = c.createOscillator(); o3.type = 'sine'; o3.frequency.value = f * 0.5;     /* 명기 몸통의 낮은 울림 */
    var g1 = c.createGain(); g1.gain.value = 0.30;
    var g2 = c.createGain(); g2.gain.value = 0.16;
    var g3 = c.createGain(); g3.gain.value = 0.08;
    o1.connect(g1); o2.connect(g2); o3.connect(g3);
    g1.connect(lp); g2.connect(lp); g3.connect(lp);
    lp.connect(g); g.connect(master);
    if (reverb) g.connect(reverb);
    /* 손톱·피크가 현을 스치는 짧은 노이즈 어택 */
    var pick = c.createBufferSource(); pick.buffer = noiseBuf;
    var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(4200, 1800 + f * 2.2); bp.Q.value = 1.1;
    var pg = c.createGain();
    pg.gain.setValueAtTime(0.0001, t); pg.gain.linearRampToValueAtTime(0.16, t + 0.003); pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.026);
    pick.connect(bp); bp.connect(pg); pg.connect(g);

    var v = vel == null ? 0.5 : vel;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.006);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * 0.5), t + Math.min(0.28, Math.max(0.05, dur * 0.35)));
    g.gain.setTargetAtTime(0.0001, t + Math.max(0.1, dur * 0.85), 0.09);

    o1.start(t); o2.start(t); o3.start(t); pick.start(t); pick.stop(t + 0.05);
    o1.stop(t + dur + 0.5); o2.stop(t + dur + 0.5); o3.stop(t + dur + 0.5);
    var voice = { g: g, srcs: [o1, o2, o3, pick], t0: t, t1: t + dur + 0.5 };
    reg(voice);
    o1.onended = function () { unreg(voice); };
    return voice;
  }

  function bassNote(midi, t, dur, vel) {
    var c = ensure(); if (!c) return;
    var f = mtof(midi);
    var g = c.createGain();
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320; lp.Q.value = 0.6;
    var o1 = c.createOscillator(); o1.type = 'sine'; o1.frequency.value = f;
    var o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 2;
    var g2 = c.createGain(); g2.gain.value = 0.18;
    o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(master);
    var v = vel == null ? 0.42 : vel;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.02);
    g.gain.exponentialRampToValueAtTime(v * 0.5, t + dur * 0.55);
    g.gain.setTargetAtTime(0.0001, t + dur * 0.95, 0.08);
    o1.start(t); o2.start(t); o1.stop(t + dur + 0.4); o2.stop(t + dur + 0.4);
    var voice = { g: g, srcs: [o1, o2], t0: t, t1: t + dur + 0.4 };
    reg(voice);
    o1.onended = function () { unreg(voice); };
  }

  /* ---------- 드럼 ---------- */
  function kick(t, vel) {
    var c = ensure(); if (!c) return;
    var v = vel == null ? 1 : vel;
    var o = c.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.3);
    var voice = { g: g, srcs: [o], t0: t, t1: t + 0.3 }; reg(voice);
    o.onended = function () { unreg(voice); };
  }
  function snare(t, vel) {
    var c = ensure(); if (!c) return;
    var v = vel == null ? 0.8 : vel;
    var src = c.createBufferSource(); src.buffer = noiseBuf;
    var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 0.7;
    var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.7, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    src.connect(bp); bp.connect(hp); hp.connect(g); g.connect(master); if (reverb) g.connect(reverb);
    var o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(120, t + 0.09);
    var og = c.createGain(); og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(v * 0.35, t + 0.003); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    o.connect(og); og.connect(master);
    src.start(t); src.stop(t + 0.2); o.start(t); o.stop(t + 0.15);
    var voice = { g: g, srcs: [src, o], t0: t, t1: t + 0.2 }; reg(voice);
    src.onended = function () { unreg(voice); };
  }
  function hat(t, vel, open) {
    var c = ensure(); if (!c) return;
    var v = vel == null ? 0.5 : vel;
    var src = c.createBufferSource(); src.buffer = noiseBuf;
    var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7200;
    var g = c.createGain();
    var len = open ? 0.22 : 0.045;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.42, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(hp); hp.connect(g); g.connect(master);
    src.start(t); src.stop(t + len + 0.05);
    var voice = { g: g, srcs: [src], t0: t, t1: t + len + 0.05 }; reg(voice);
    src.onended = function () { unreg(voice); };
  }
  function rim(t, vel) {
    var c = ensure(); if (!c) return;
    var v = vel == null ? 0.5 : vel;
    var o = c.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(820, t); o.frequency.exponentialRampToValueAtTime(520, t + 0.03);
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.35, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.06);
    var voice = { g: g, srcs: [o], t0: t, t1: t + 0.06 }; reg(voice);
    o.onended = function () { unreg(voice); };
  }
  function click(t, accent) {
    var c = ensure(); if (!c) return;
    var o = c.createOscillator(); o.type = 'square'; o.frequency.value = accent ? 1500 : 1000;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(accent ? 0.3 : 0.16, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.07);
    var voice = { g: g, srcs: [o], t0: t, t1: t + 0.07 }; reg(voice);
    o.onended = function () { unreg(voice); };
  }
  /* 멜로디(흥얼거린 음) 재생용 부드러운 리드 */
  function leadNote(midi, t, dur, vel) {
    var c = ensure(); if (!c) return;
    var f = mtof(midi);
    var g = c.createGain();
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; lp.Q.value = 0.3;
    var o1 = c.createOscillator(); o1.type = 'sine'; o1.frequency.value = f;
    var o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f; o2.detune.value = 5;
    var g2 = c.createGain(); g2.gain.value = 0.22;
    o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(master); if (reverb) g.connect(reverb);
    var v = vel == null ? 0.3 : vel;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.03);
    g.gain.setValueAtTime(v * 0.8, t + Math.max(0.05, dur - 0.06));
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.08);
    o1.start(t); o2.start(t); o1.stop(t + dur + 0.15); o2.stop(t + dur + 0.15);
    var voice = { g: g, srcs: [o1, o2], t0: t, t1: t + dur + 0.15 };
    reg(voice);
    o1.onended = function () { unreg(voice); };
  }

  /* ---------- 아르페지오 음 배열 ---------- */
  function arpNotes(tones, style, beats) {
    var perBeat = 2;                          /* 8분음 = 한 박에 2음 */
    var total = Math.max(2, Math.round(beats * perBeat));
    function asc(n) {
      var out = [];
      for (var i = 0; i < n; i++) out.push(tones[i % tones.length] + 12 * Math.floor(i / tones.length));
      return out;
    }
    if (style === 'arpUp') return asc(total);
    if (style === 'arpDown') return asc(total).reverse();
    if (style === 'arpUpDown') {
      var up = asc(Math.max(2, total / 2));
      return up.concat(up.slice(0, -1).reverse());
    }
    return [tones];
  }

  function scheduleChordAt(c, chord, t, beatDur) {
    if (!chord || !chord.notes || !chord.notes.length) return;
    var beats = chord.beats || 4;
    var dur = beats * beatDur;
    var style = chord.style || 'block';
    if (timbre === 'guitar') {
      if (style === 'block') {
        /* 가벼운 스트럼: 낮은 현부터 22ms씩 살짝 굴려 준다 */
        var n = chord.notes.length;
        var vg = n >= 4 ? 0.42 : 0.52;
        chord.notes.forEach(function (m, i) { guitarNote(m, t + i * 0.022, dur * 0.95, vg); });
      } else {
        var seqG = arpNotes(chord.notes, style, beats);
        var stepG = dur / seqG.length;
        seqG.forEach(function (m, i) { guitarNote(m, t + i * stepG, stepG * 1.6, 0.48); });
      }
    } else {
      if (style === 'block') {
        var n2 = chord.notes.length;
        var vel = n2 >= 4 ? 0.38 : 0.46;
        chord.notes.forEach(function (m) { epNote(m, t, dur * 0.97, vel); });
      } else {
        var seq = arpNotes(chord.notes, style, beats);
        var step = dur / seq.length;
        seq.forEach(function (m, i) { epNote(m, t + i * step, step * 1.8, 0.42); });
      }
    }
    if (chord.bass != null) bassNote(chord.bass, t, dur * 0.92, 0.4);
  }

  function scheduleDrumBar(p, barT, stepDur) {
    if (!p) return;
    for (var s = 0; s < 16; s++) {
      var t = barT + s * stepDur;
      var off = (s % 4) !== 0;
      if (p.kick && p.kick[s]) kick(t, 0.95);
      if (p.snare && p.snare[s]) snare(t, off ? 0.34 : 0.8);
      if (p.ohat && p.ohat[s]) hat(t, 0.55, true);
      else if (p.hat && p.hat[s]) hat(t, off ? 0.3 : 0.5, false);
    }
  }

  /* ---------- Transport (16분 스텝 lookahead 스케줄러) ---------- */
  var T = {
    playing: false,
    seq: null,
    step: 0,
    nextTime: 0,
    stepDur: 0.18,
    timer: null,
    queue: [],          /* {step, time} — UI 위치 표시용 */
    endAt: 0,
    loop: true
  };

  function tick() {
    if (!T.playing || !ctx) return;
    var horizon = ctx.currentTime + 0.14;
    while (T.nextTime < horizon) {
      if (T.step >= T.seq.bars * 16) {
        if (T.loop) T.step = 0;
        else {
          T.endAt = T.nextTime + T.seq.bars * 16 * 0 + T.stepDur * 20;
          break;
        }
      }
      scheduleStep(T.step, T.nextTime);
      T.queue.push({ step: T.step, time: T.nextTime });
      T.step += 1;
      T.nextTime += T.stepDur;
    }
    if (T.queue.length > 64) T.queue = T.queue.slice(-32);
    if (!T.loop && T.step >= T.seq.bars * 16 && T.endAt && ctx.currentTime > T.endAt) {
      var cb = T.seq.onEnd;
      stopTransport();
      if (cb) cb();
    }
  }

  function scheduleStep(step, t) {
    var seq = T.seq;
    var bars = seq.bars;
    var bar = Math.floor(step / 16) % bars;
    var s = step % 16;
    var beatDur = T.stepDur * 4;

    if (s === 0 && seq.chords && seq.chords.length) {
      var ch = seq.chords[bar % seq.chords.length];
      if (ch) scheduleChordAt(ctx, ch, t, beatDur);
    }
    /* 임의 박자에 놓인 코드 이벤트 (리드 시트·흥얼 멜로디 재생) */
    if (seq.events && seq.events.length) {
      for (var ei = 0; ei < seq.events.length; ei++) {
        var ev = seq.events[ei];
        if (Math.round(ev.beat * 4) === step) {
          scheduleChordAt(ctx, { notes: ev.notes, style: ev.style || 'block', beats: ev.beats || 4, bass: ev.bass != null ? ev.bass : null }, t, beatDur);
        }
      }
    }
    if (seq.melody && seq.melody.length) {
      for (var mi = 0; mi < seq.melody.length; mi++) {
        var mn = seq.melody[mi];
        if (Math.round(mn.beat * 4) === step) {
          leadNote(mn.midi, t, Math.max(0.1, mn.durBeats * beatDur), 0.3);
        }
      }
    }
    if (seq.drums && seq.drums.length) {
      var pat = seq.drums[bar % seq.drums.length];
      if (pat) {
        var off = (s % 4) !== 0;
        if (pat.kick[s]) kick(t, 0.95);
        if (pat.snare[s]) snare(t, off ? 0.34 : 0.8);
        if (pat.ohat && pat.ohat[s]) hat(t, 0.55, true);
        else if (pat.hat[s]) hat(t, off ? 0.3 : 0.5, false);
      }
    }
    if (seq.metronome && s % 4 === 0) click(t, s === 0);
    if (seq.onBar && s === 0) {
      try { seq.onBar(bar, t); } catch (e) {}
    }
  }

  function stopTransport(fireStop) {
    if (T.timer) { clearInterval(T.timer); T.timer = null; }
    T.playing = false;
    T.queue = [];
    T.endAt = 0;
    var cb = T.seq && T.seq.onStop;
    stopAllVoices();
    if (fireStop !== false && cb) { try { cb(); } catch (e) {} }
    T.seq = null;
  }

  var Transport = {
    play: function (seq) {
      var c = ensure();
      if (!c) return false;
      if (T.playing) stopTransport(false);
      T.seq = seq;
      T.loop = seq.loop !== false;
      T.stepDur = 60 / (seq.bpm || 84) / 4;
      T.step = 0;
      T.nextTime = c.currentTime + 0.09;
      T.queue = [];
      T.endAt = 0;
      T.playing = true;
      T.timer = setInterval(tick, 24);
      tick();
      return true;
    },
    stop: function () { if (T.playing || T.timer) stopTransport(true); },
    isPlaying: function () { return T.playing; },
    /* 현재 재생 위치: {bar, step, inBar(0..15)} 또는 null */
    position: function () {
      if (!T.playing || !ctx || !T.seq) return null;
      var now = ctx.currentTime;
      var best = null;
      for (var i = 0; i < T.queue.length; i++) {
        if (T.queue[i].time <= now + 0.02) best = T.queue[i]; else break;
      }
      if (!best) return null;
      var bars = T.seq.bars;
      return { bar: Math.floor(best.step / 16) % bars, step: best.step % 16, absStep: best.step, bars: bars };
    }
  };

  /* ---------- 즉시 미리듣기 ---------- */
  function previewChord(notes, style, opts) {
    var c = ensure();
    if (!c) return;
    opts = opts || {};
    var t = c.currentTime + 0.02;
    var beatDur = 60 / (opts.bpm || 84);
    var beats = opts.beats || 4;
    var chord = { notes: notes, style: style || 'block', beats: beats, bass: opts.bass != null ? opts.bass : null };
    scheduleChordAt(c, chord, t, beatDur);
  }
  function previewDrums(pat, bpm, bars) {
    var c = ensure(); if (!c) return;
    var stepDur = 60 / (bpm || 100) / 4;
    var start = c.currentTime + 0.03;
    for (var b = 0; b < bars; b++) scheduleDrumBar(pat, start + b * 16 * stepDur, stepDur);
  }

  /* ---------- 흥얼거리기 피치 감지 (autocorrelation) ---------- */
  function detectPitch(buf, sampleRate) {
    var n = buf.length;
    var rms = 0, i;
    for (i = 0; i < n; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / n);
    if (rms < 0.012) return null;
    var minLag = Math.floor(sampleRate / 1100);
    var maxLag = Math.min(n - 2, Math.floor(sampleRate / 65));
    var energy0 = 0;
    for (i = 0; i < n; i++) energy0 += buf[i] * buf[i];
    if (energy0 < 1e-6) return null;
    var corrs = new Float32Array(maxLag + 2);
    var best = 0, bestLag = -1;
    for (var lag = minLag; lag <= maxLag; lag++) {
      var sum = 0;
      var lim = n - lag;
      for (i = 0; i < lim; i++) sum += buf[i] * buf[i + lag];
      var corr = sum / energy0;
      corrs[lag] = corr;
      if (corr > best) { best = corr; bestLag = lag; }
    }
    if (bestLag < 0 || best < 0.45) return null;
    /* 가장 먼저 나오는 진짜 주기(첫 국부 피크)를 고체 — 배음/2배 주기 오류 방지 */
    var pick = bestLag;
    for (var l = minLag + 1; l < maxLag; l++) {
      if (corrs[l] >= corrs[l - 1] && corrs[l] >= corrs[l + 1] && corrs[l] >= best * 0.86) { pick = l; break; }
    }
    /* 포물선 보간으로 정밀한 주기 */
    var cL = corrs[pick - 1] || 0, c0 = corrs[pick], cR = corrs[pick + 1] || 0;
    var denom = (cL - 2 * c0 + cR);
    var delta = denom !== 0 ? 0.5 * (cL - cR) / denom : 0;
    if (delta > 0.6) delta = 0.6; if (delta < -0.6) delta = -0.6;
    var freq = sampleRate / (pick + delta);
    if (freq < 65 || freq > 1100) return null;
    var midi = 69 + 12 * Math.log2(freq / 440);
    return { freq: freq, midi: Math.round(midi), cents: Math.round((midi - Math.round(midi)) * 100), clarity: c0, rms: rms };
  }

  /* 녹음한 목소리 Blob(AudioBuffer) 재생 — 정지 시 함께 페이드아웃 */
  function playBuffer(buf, when, gainVal) {
    var c = ensure(); if (!c || !buf) return null;
    var src = c.createBufferSource();
    src.buffer = buf;
    var g = c.createGain(); g.gain.value = gainVal == null ? 1 : gainVal;
    src.connect(g); g.connect(master);
    src.start(when == null ? c.currentTime + 0.02 : when);
    var voice = { g: g, srcs: [src], t0: c.currentTime, t1: c.currentTime + 60 };
    reg(voice);
    src.onended = function () { unreg(voice); };
    return src;
  }

  CP.Audio = {
    ensure: ensure,
    ctx: function () { return ctx; },
    now: function () { return ctx ? ctx.currentTime : 0; },
    Transport: Transport,
    epNote: epNote, guitarNote: guitarNote, bassNote: bassNote, leadNote: leadNote,
    setTimbre: setTimbre, getTimbre: getTimbre,
    kick: kick, snare: snare, hat: hat, rim: rim, click: click,
    previewChord: previewChord, previewDrums: previewDrums, playBuffer: playBuffer,
    stopAll: function () { Transport.stop(); stopAllVoices(); },
    mtof: mtof, detectPitch: detectPitch, arpNotes: arpNotes
  };
})();
