/* CHORD PALETTE — midi-export.js
 * 표준 MIDI 파일(SMF Type 1) 바이너리 생성 — Chords · Drums · Melody 트랙 분리
 */
(function () {
  'use strict';
  var CP = (window.CP = window.CP || {});

  var TPQ = 480;      /* ticks per quarter note */
  var DRUM_MAP = { kick: 36, snare: 38, hat: 42, ohat: 46 };

  function vlq(n) {
    n = Math.max(0, Math.round(n));
    var bytes = [n & 0x7f];
    n >>= 7;
    while (n > 0) { bytes.unshift((n & 0x7f) | 0x80); n >>= 7; }
    return bytes;
  }
  function str(s) {
    var out = [];
    var esc = unescape(encodeURIComponent(String(s)));
    for (var i = 0; i < esc.length; i++) out.push(esc.charCodeAt(i));
    return out;
  }
  function u32(n) { return [(n >> 24) & 0xff, (n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff]; }
  function u16(n) { return [(n >> 8) & 0xff, n & 0xff]; }

  /* events: [{tick, order, data:[...]}] → MTrk 청크 */
  function trackChunk(events) {
    events.sort(function (a, b) { return a.tick - b.tick || a.order - b.order; });
    var body = [];
    var last = 0;
    events.forEach(function (ev) {
      var delta = ev.tick - last;
      last = ev.tick;
      body = body.concat(vlq(delta), ev.data);
    });
    body = body.concat([0x00, 0xff, 0x2f, 0x00]);
    return [0x4d, 0x54, 0x72, 0x6b].concat(u32(body.length), body);
  }
  function meta(type, data) { return [0xff, type].concat(vlq(data.length), data); }
  function nameEvent(tick, text, order) { return { tick: tick, order: order || 0, data: meta(0x03, str(text)) }; }

  /* spec: { bpm, bars, beatsPerBar, chords:[{notes:[midi], startBeat, durBeats}], drums:[{bar, steps}], melody:[{startBeat, durBeats, midi}], title } */
  function build(spec) {
    spec = spec || {};
    var bpm = spec.bpm || 84;
    var chords = spec.chords || [];
    var drums = spec.drums || [];
    var melody = spec.melody || [];
    var beat = function (b) { return Math.round(b * TPQ); };

    /* ---- Track 0: conductor (tempo · 박자 · 이름) ---- */
    var usPerQuarter = Math.round(60000000 / bpm);
    var t0 = [
      nameEvent(0, spec.title || 'CHORD PALETTE', 0),
      { tick: 0, order: 1, data: meta(0x51, [(usPerQuarter >> 16) & 0xff, (usPerQuarter >> 8) & 0xff, usPerQuarter & 0xff]) },
      { tick: 0, order: 2, data: meta(0x58, [4, 2, 24, 8]) },
      { tick: 0, order: 3, data: meta(0x59, [0, 0]) }
    ];

    /* ---- Track 1: Chords (ch 0, 전기피아노 program 4) ---- */
    var t1 = [nameEvent(0, 'Chords', 0), { tick: 0, order: 1, data: [0xc0, 4] }];
    chords.forEach(function (c) {
      var s = Math.max(0, c.startBeat || 0);
      var d = Math.max(0.25, c.durBeats || 4);
      (c.notes || []).forEach(function (m) {
        t1.push({ tick: beat(s), order: 3, data: [0x90, m & 0x7f, 84] });
        t1.push({ tick: beat(s + d * 0.96), order: 2, data: [0x80, m & 0x7f, 0] });
      });
    });

    /* ---- Track 2: Drums (ch 9) ---- */
    var t2 = [nameEvent(0, 'Drums', 0)];
    drums.forEach(function (barObj) {
      var st = barObj.steps || {};
      var bar = barObj.bar || 0;
      Object.keys(DRUM_MAP).forEach(function (k) {
        var arr = st[k] || [];
        for (var s = 0; s < 16; s++) {
          if (!arr[s]) continue;
          var tick = beat(bar * 4 + s * 0.25);
          t2.push({ tick: tick, order: 3, data: [0x99, DRUM_MAP[k], k === 'hat' ? 70 : 96] });
          t2.push({ tick: tick + 60, order: 2, data: [0x89, DRUM_MAP[k], 0] });
        }
      });
    });

    /* ---- Track 3: Melody (ch 2, program 73 플루트) ---- */
    var t3 = [nameEvent(0, 'Melody', 0), { tick: 0, order: 1, data: [0xc2, 73] }];
    melody.forEach(function (n) {
      var s = Math.max(0, n.startBeat || 0);
      var d = Math.max(0.125, n.durBeats || 0.5);
      var m = Math.max(0, Math.min(127, Math.round(n.midi)));
      t3.push({ tick: beat(s), order: 3, data: [0x92, m, 88] });
      t3.push({ tick: beat(s + d * 0.92), order: 2, data: [0x82, m, 0] });
    });

    var chunks = [trackChunk(t0), trackChunk(t1), trackChunk(t2), trackChunk(t3)];
    var header = [0x4d, 0x54, 0x68, 0x64].concat(u32(6), u16(1), u16(chunks.length), u16(TPQ));
    var out = header;
    chunks.forEach(function (c) { out = out.concat(c); });
    return new Uint8Array(out);
  }

  function download(data, filename) {
    var blob = new Blob([data], { type: 'audio/midi' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename || 'code-palette.mid';
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1500);
  }

  CP.MIDI = { build: build, download: download, TPQ: TPQ, DRUM_MAP: DRUM_MAP };
})();
