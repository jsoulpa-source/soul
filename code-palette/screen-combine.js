/* CHORD PALETTE — screen-combine.js : 심화 연습 ③ 합치기 · 멜로디 연습 (화음+리듬 · 목소리 녹음 · 습작 · MIDI) */
(function () {
  'use strict';
  var CP = window.CP, UI = CP.UI, Th = CP.Theory, Store = CP.Store, Rh = CP.Rhythms;
  var icon = UI.icon;

  var BUILTIN_CHORDS = [
    { id: 'builtin:fourchord', name: '(기본) 포코드 진행', pid: 'fourchord' },
    { id: 'builtin:doowop', name: '(기본) 두왑 진행', pid: 'doowop' },
    { id: 'builtin:canon', name: '(기본) 캐논 진행', pid: 'canon' }
  ];
  var BUILTIN_RHYTHMS = [
    { id: 'builtin:pop', name: '(기본) 팝 4마디', genreId: 'pop' },
    { id: 'builtin:bossa', name: '(기본) 보사노바 4마디', genreId: 'bossa' },
    { id: 'builtin:house', name: '(기본) 하우스 4마디', genreId: 'house' }
  ];

  var C = {
    chordId: null, rhythmId: null,
    bpm: 104, loop: true,
    rec: { phase: 'idle', count: 0, blob: null, url: null, dur: 0, mr: null, stream: null, timer: null, tick: null, chords: null, rhythm: null, bpm: 104, bars: 0 }
  };
  var root = null;

  function st() { return Store.load().settings; }

  /* ---------- 선택지 ---------- */
  function chordOptions() {
    var stt = Store.load();
    var out = stt.patterns.slice().reverse().map(function (p) { return { id: p.id, name: p.name, chords: p.chords }; });
    BUILTIN_CHORDS.forEach(function (b) {
      var p = null; Th.PATTERNS.forEach(function (x) { if (x.id === b.pid) p = x; });
      if (p) out.push({ id: b.id, name: b.name, chords: p.chords });
    });
    return out;
  }
  function rhythmOptions() {
    var stt = Store.load();
    var out = stt.rhythmPatterns.slice().reverse().map(function (p) {
      return { id: p.id, name: p.name, genreId: p.genreId, genreName: p.genreName, bpm: p.bpm, bars: p.bars };
    });
    BUILTIN_RHYTHMS.forEach(function (b) {
      var g = Rh.GENRE_BY_ID[b.genreId];
      out.push({ id: b.id, name: b.name, genreId: b.genreId, genreName: g.name, bpm: g.bpm, bars: Rh.barsFromGenre(b.genreId, 4) });
    });
    return out;
  }
  function ensureSelection() {
    var co = chordOptions(), ro = rhythmOptions();
    if (!C.chordId || !co.some(function (o) { return o.id === C.chordId; })) { C.chordId = co[0].id; if (co[0].id.indexOf('builtin:') === 0) C.bpm = C.bpm || 104; }
    if (!C.rhythmId || !ro.some(function (o) { return o.id === C.rhythmId; })) { C.rhythmId = ro[0].id; var r0 = ro[0]; C.bpm = r0.bpm; }
  }
  function curChord() {
    var co = chordOptions();
    for (var i = 0; i < co.length; i++) if (co[i].id === C.chordId) return co[i];
    return co[co.length - 1];
  }
  function curRhythm() {
    var ro = rhythmOptions();
    for (var i = 0; i < ro.length; i++) if (ro[i].id === C.rhythmId) return ro[i];
    return ro[ro.length - 1];
  }
  function comboBars() {
    var c = curChord(), r = curRhythm();
    return Math.max(c.chords.length, r.bars.length);
  }

  /* ---------- 시퀀스 ---------- */
  function comboSeq(loop) {
    var c = curChord(), r = curRhythm(), s = st();
    var bars = comboBars();
    return {
      bpm: C.bpm, bars: bars, loop: loop !== false,
      chords: c.chords.map(function (ch) { var v = Th.voicing(ch); return { notes: v, style: s.style, beats: 4, bass: v[0] - 12 }; }),
      drums: r.bars,
      metronome: false
    };
  }
  function sketchSeq(sk, loop) {
    var s = st();
    var chords = (sk.chords || []).map(function (ch) { var v = Th.voicing(ch); return { notes: v, style: s.style || 'block', beats: 4, bass: v[0] - 12 }; });
    var bars = Math.max(chords.length, sk.rhythm && sk.rhythm.bars ? sk.rhythm.bars.length : 0, 1);
    return { bpm: sk.bpm || 104, bars: bars, loop: loop !== false, chords: chords, drums: sk.rhythm ? sk.rhythm.bars : null, metronome: false };
  }
  function updatePlayer() {
    var c = curChord(), r = curRhythm(), key = CP.App.labKey();
    var chips = c.chords.map(function (ch) { var a = Th.analyze(ch, key); return { text: Th.chordName(ch, key), fn: a.fn + (a.tone ? ' tone-' + a.tone : '') }; });
    chips.push({ text: r.genreName + ' ' + r.bars.length + '마디', fn: 'neutral' });
    CP.App.setPlayer({
      label: '합치기 · ' + c.name + ' + ' + r.name,
      chips: chips,
      buildSeq: function () { return comboSeq(C.loop); }
    });
  }

  /* ---------- 렌더 ---------- */
  function optionTags(list, sel) {
    var h = '';
    list.forEach(function (o) { h += '<option value="' + UI.esc(o.id) + '"' + (o.id === sel ? ' selected' : '') + '>' + UI.esc(o.name) + '</option>'; });
    return h;
  }

  function recHTML() {
    var r = C.rec;
    var h = '<div class="card" style="padding:13px;margin-bottom:10px">';
    h += '<div class="sec-title" style="margin-bottom:8px">' + icon('mic', 15) + '녹음해서 습작에 목소리 얹기</div>';
    if (r.phase === 'idle') {
      h += '<div class="sub" style="margin-bottom:10px">4박 카운트인 뒤 반주와 함께 녹음이 시작돼요 · 1바퀴 녹음하면 미리 듣고 습작으로 저장해요</div>';
      h += '<button type="button" class="btn btn-gold btn-block" data-act="rec-start">' + icon('mic', 16) + '목소리 녹음 시작</button>';
    } else if (r.phase === 'countin') {
      h += '<div class="rec-status" id="cb-rec-status">' + (4 - Math.min(3, r.count) + 1 <= 4 ? (4 - r.count) : 1) + '</div>';
      h += '<div class="sub" style="text-align:center">카운트인 · 곧 녹음이 시작돼요</div>';
    } else if (r.phase === 'rec') {
      h += '<div class="rec-status" id="cb-rec-status"><span class="rec-dot"></span>REC</div>';
      h += '<div class="sub" style="text-align:center;margin-bottom:10px" id="cb-rec-left">반주와 함께 불러 주세요</div>';
      h += '<button type="button" class="btn btn-red btn-block" data-act="rec-stop">' + icon('stop', 15) + '녹음 멈추기</button>';
    } else if (r.phase === 'done') {
      h += '<div class="sub" style="margin-bottom:10px">녹음 완료 · ' + (r.dur || 0).toFixed(1) + '초</div>';
      h += '<div class="row" style="gap:8px;flex-wrap:wrap">';
      h += '<button type="button" class="btn btn-ghost btn-sm" data-act="rec-preview">' + icon('play', 14) + '미리 듣기</button>';
      h += '<button type="button" class="btn btn-gold btn-sm" data-act="rec-save">' + icon('save', 14) + '습작으로 저장</button>';
      h += '<button type="button" class="btn btn-ghost btn-sm" data-act="rec-start">' + icon('repeat', 14) + '다시 녹음</button>';
      h += '<button type="button" class="btn btn-ghost btn-sm" data-act="rec-discard">버리기</button>';
      h += '</div>';
    }
    h += '</div>';
    return h;
  }
  function renderRec() {
    var el = root && root.querySelector('#cb-rec');
    if (el) el.innerHTML = recHTML();
  }

  function sketchesHTML() {
    var list = Store.load().sketches.slice().reverse();
    var html = '<div class="row" style="justify-content:space-between;margin:4px 0 8px"><span class="sec-title" style="margin:0">' + icon('layers', 15) + '습작 목록</span><span class="sub">' + list.length + '개</span></div>';
    if (!list.length) return html + '<div class="empty-box">합친 패턴이나 목소리 녹음을 저장하면 여기에 쌓여요</div>';
    html += '<div class="list">';
    list.forEach(function (sk) {
      var key = CP.App.labKey();
      html += '<div class="list-row" style="flex-direction:column;align-items:stretch;gap:8px"><div class="row" style="gap:8px"><div class="grow" style="flex:1;min-width:0">' +
        '<div class="list-title">' + UI.esc(sk.name) + '</div>' +
        '<div class="list-sub">' + UI.esc((sk.chords || []).map(function (c) { return Th.chordName(c, key); }).join(' ') + (sk.rhythm ? ' · ' + sk.rhythm.genreName + ' ' + (sk.rhythm.bars ? sk.rhythm.bars.length : 0) + '마디' : '') + ' · ' + (sk.bpm || 104) + ' BPM') + '</div></div>' +
        '<button type="button" class="btn btn-ghost btn-xs" data-act="del-sketch" data-id="' + sk.id + '">' + icon('trash', 13) + '</button></div>';
      html += '<div class="row" style="gap:6px;flex-wrap:wrap">';
      html += '<button type="button" class="btn btn-ghost btn-xs" data-act="play-combo" data-id="' + sk.id + '">' + icon('play', 12) + '반주만</button>';
      if (sk.hasAudio) {
        html += '<button type="button" class="btn btn-ghost btn-xs" data-act="play-voice" data-id="' + sk.id + '">' + icon('mic', 12) + '목소리만</button>';
        html += '<button type="button" class="btn btn-gold btn-xs" data-act="play-full" data-id="' + sk.id + '">' + icon('play', 12) + '반주와 같이</button>';
      }
      html += '</div></div>';
    });
    html += '</div>';
    return html;
  }

  function bodyHTML() {
    ensureSelection();
    var c = curChord(), r = curRhythm(), key = CP.App.labKey(), s = st();
    var bars = comboBars();
    var h = '';
    /* 1. 화음 패턴 */
    h += '<div class="flow-label">1. 화음 패턴 고르기</div>';
    h += '<div class="combo-box"><select class="sel" id="cb-chord" aria-label="화음 패턴">' + optionTags(chordOptions(), C.chordId) + '</select>';
    h += '<div class="combo-name" style="margin-top:10px">' + UI.esc(c.chords.map(function (ch) { return Th.chordName(ch, key); }).join(' – ')) + '</div>';
    h += '<div class="chipwrap">';
    c.chords.forEach(function (ch) { var a = Th.analyze(ch, key); h += '<span class="chip sm ' + a.fn + (a.tone ? ' tone-' + a.tone : '') + '">' + UI.esc(Th.chordName(ch, key)) + '</span>'; });
    h += '</div><div class="combo-meta">' + CP.App.keyName(key) + ' · 코드 ' + c.chords.length + '개 · ' + c.chords.length + '마디</div></div>';

    /* 2. 리듬 패턴 */
    h += '<div class="flow-label">2. 리듬 패턴 고르기</div>';
    h += '<div class="combo-box"><select class="sel" id="cb-rhythm" aria-label="리듬 패턴">' + optionTags(rhythmOptions(), C.rhythmId) + '</select>';
    h += '<div class="combo-name" style="margin-top:10px">' + UI.esc(r.name) + '</div>';
    h += '<div class="combo-meta">' + UI.esc(r.genreName + ' · ' + r.bars.length + '마디 · ' + r.bpm + ' BPM') + '</div></div>';

    /* 3. 만나서 연주하기 */
    h += '<div class="card" style="padding:13px;margin-bottom:10px">';
    h += '<div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="sec-title" style="margin:0">3. 만나서 연주하기</span>' +
      '<button type="button" class="btn btn-gold btn-sm" data-act="cb-play">' + icon('play', 14) + '같이 연주하기</button></div>';
    h += '<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">' +
      '<button type="button" class="btn btn-red btn-sm" data-act="cb-stop">' + icon('stop', 13) + '정지</button>' +
      '<button type="button" class="btn btn-ghost btn-sm ' + (C.loop ? 'on' : '') + '" data-act="cb-loop">' + icon('loop', 13) + (C.loop ? '반복 켜짐' : '반복 꺼짐') + '</button>' +
      '<span class="sub">' + bars + '마디 · 짧은 패턴은 반복해서 맞춰요</span></div>';
    h += '<div class="row row-wrap" style="gap:6px;margin-bottom:10px"><span class="lbl">연주 방식</span>';
    [['block', '블록'], ['arpUp', '아르페지오 ↑'], ['arpDown', '아르페지오 ↓'], ['arpUpDown', '아르페지오 ↑↓']].forEach(function (x) {
      h += '<button type="button" class="chip-toggle ' + (s.style === x[0] ? 'on' : '') + '" data-act="cb-style" data-v="' + x[0] + '">' + x[1] + '</button>';
    });
    h += '</div>';
    h += '<div class="row" style="gap:8px"><span class="lbl" id="cb-tempo-lbl">속도 ' + (C.bpm) + '</span><input type="range" class="rng" id="cb-tempo" min="60" max="160" step="1" value="' + C.bpm + '"></div>';
    h += '<div class="row row-gap" style="gap:6px;flex-wrap:wrap;margin-top:10px">' +
      '<button type="button" class="btn btn-ghost btn-sm" data-act="cb-melody">' + icon('mic', 13) + '멜로디 얹기</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-act="cb-save-combo">' + icon('save', 13) + '합친 패턴 저장</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-act="cb-midi">' + icon('midi', 13) + 'MIDI 내보내기</button></div>';
    h += '</div>';

    /* 4. 목소리 녹음 */
    h += '<div class="flow-label">4. 목소리 녹음</div><div id="cb-rec">' + recHTML() + '</div>';

    /* 5. 습작 목록 */
    h += sketchesHTML();
    return h;
  }

  function render(keep) {
    if (!root) return;
    var y = keep === false ? 0 : window.scrollY;
    root.innerHTML = '<div id="cb-root">' + CP.App.header({ title: '합치기 · 멜로디 연습', sub: '화음 + 리듬 + 목소리', right: '<button type="button" class="pill-link" data-act="goto-chord">' + icon('note', 14) + '화음</button>' }) + bodyHTML() + CP.App.footer() + '</div>';
    if (keep !== false) window.scrollTo(0, y);
    updatePlayer();
    if (C.rec.phase === 'rec') startRecTick();
  }

  /* ---------- 녹음 ---------- */
  var recTickTimer = null;
  function startRecTick() {
    clearInterval(recTickTimer);
    recTickTimer = setInterval(function () {
      var el = root && root.querySelector('#cb-rec-left');
      if (!el || C.rec.phase !== 'rec') { clearInterval(recTickTimer); return; }
      var left = Math.max(0, C.rec.dur - C.rec.elapsed());
      el.textContent = '녹음 중 · 남은 시간 ' + left.toFixed(1) + '초';
    }, 200);
  }
  function stopRecResources() {
    clearTimeout(C.rec.timer);
    clearInterval(recTickTimer);
    try { if (C.rec.stream) C.rec.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    C.rec.stream = null;
  }
  function recStart() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { UI.toast('이 기기에서는 녹음을 쓸 수 없어요'); return; }
    CP.Audio.stopAll();
    if (C.rec.url) { try { URL.revokeObjectURL(C.rec.url); } catch (e) {} }
    C.rec = { phase: 'idle', count: 0, blob: null, url: null, dur: 0, mr: null, stream: null, timer: null, tick: null, chords: null, rhythm: null, bpm: C.bpm, bars: 0, t0: 0 };
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var ac = CP.Audio.ensure();
      if (!ac) { stream.getTracks().forEach(function (t) { t.stop(); }); UI.toast('오디오를 열 수 없어요'); return; }
      var mr;
      try {
        var mime = (window.MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) ? 'audio/webm;codecs=opus' : '';
        mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      } catch (e) { try { mr = new MediaRecorder(stream); } catch (e2) { UI.toast('녹음을 시작할 수 없어요'); stream.getTracks().forEach(function (t) { t.stop(); }); return; } }
      var chunks = [];
      mr.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
      mr.onstop = function () {
        var blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
        stopRecResources();
        C.rec.blob = blob;
        C.rec.url = URL.createObjectURL(blob);
        C.rec.phase = 'done';
        C.rec.mr = null;
        renderRec();
      };
      C.rec.mr = mr; C.rec.stream = stream;
      C.rec.chords = curChord().chords.slice();
      C.rec.rhythm = curRhythm();
      C.rec.bpm = C.bpm;
      C.rec.bars = comboBars();
      C.rec.t0 = ac.currentTime + 0.18;
      C.rec.phase = 'countin'; C.rec.count = 0;
      renderRec();
      var beat = 60 / C.bpm;
      for (var i = 0; i < 4; i++) CP.Audio.click(C.rec.t0 + i * beat, i === 0);
      for (var k = 0; k < 4; k++) {
        (function (kk) {
          setTimeout(function () {
            if (C.rec.phase !== 'countin') return;
            C.rec.count = kk + 1;
            var el = root && root.querySelector('#cb-rec-status');
            if (el) el.textContent = String(4 - kk);
          }, Math.max(0, (C.rec.t0 + kk * beat - ac.currentTime) * 1000));
        })(k);
      }
      setTimeout(function () { recBegin(); }, Math.max(0, (C.rec.t0 + 4 * beat - ac.currentTime) * 1000));
    }).catch(function () { UI.toast('마이크 권한이 필요해요'); });
  }
  function recBegin() {
    if (!C.rec.mr || C.rec.phase !== 'countin') return;
    var mr = C.rec.mr;
    try { mr.start(); } catch (e) {}
    C.rec.phase = 'rec';
    C.rec.startReal = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    C.rec.elapsed = function () {
      var nowP = (typeof performance !== 'undefined' ? performance.now() : Date.now());
      return (nowP - C.rec.startReal) / 1000;
    };
    var seq = {
      bpm: C.bpm, bars: C.rec.bars, loop: false,
      chords: C.rec.chords.map(function (ch) { var v = Th.voicing(ch); return { notes: v, style: st().style, beats: 4, bass: v[0] - 12 }; }),
      drums: C.rec.rhythm.bars,
      metronome: false
    };
    seq.onStop = function () { CP.App.refreshBar(); };
    CP.Audio.Transport.play(seq);
    CP.App.refreshBar();
    C.rec.dur = C.rec.bars * 4 * 60 / C.bpm;
    renderRec();
    startRecTick();
    C.rec.timer = setTimeout(function () { recStop(); }, C.rec.dur * 1000 + 180);
  }
  function recStop() {
    if (C.rec.phase !== 'rec') return;
    clearTimeout(C.rec.timer);
    CP.Audio.Transport.stop();
    CP.App.refreshBar();
    try { if (C.rec.mr && C.rec.mr.state !== 'inactive') C.rec.mr.stop(); } catch (e) {}
  }
  function recDiscard() {
    if (C.rec.url) { try { URL.revokeObjectURL(C.rec.url); } catch (e) {} }
    C.rec = { phase: 'idle', count: 0, blob: null, url: null, dur: 0, mr: null, stream: null, timer: null, tick: null, chords: null, rhythm: null, bpm: C.bpm, bars: 0 };
    renderRec();
  }
  function recSave() {
    if (C.rec.phase !== 'done' || !C.rec.blob) return;
    var key = CP.App.labKey();
    var id = Store.uid('sk');
    var name = C.rec.rhythm.genreName + ' ' + C.rec.bars + '마디 + 목소리';
    var stt = Store.load();
    var sk = {
      id: id, name: name, chords: C.rec.chords, bpm: C.rec.bpm, kind: 'rec', hasAudio: true, audioId: id, createdAt: Date.now(),
      rhythm: { genreId: C.rec.rhythm.genreId, genreName: C.rec.rhythm.genreName, bpm: C.rec.rhythm.bpm, bars: C.rec.rhythm.bars.map(function (b) { return Rh.clone(b); }) },
      melody: null
    };
    var blob = C.rec.blob;
    Store.putRecording(id, blob).then(function () {
      stt.sketches.push(sk);
      Store.log('sketch', '목소리 습작 저장', name);
      Store.save();
      C.rec = { phase: 'idle', count: 0, blob: null, url: null, dur: 0, mr: null, stream: null, timer: null, tick: null, chords: null, rhythm: null, bpm: C.bpm, bars: 0 };
      render(true);
      UI.toast('습작으로 저장했어요');
    }).catch(function () { UI.toast('저장에 실패했어요'); });
  }

  /* ---------- 습작 재생 ---------- */
  var audioEl = null;
  var previewAudio = null;
  function playRecPreview() {
    if (!C.rec.url) return;
    if (previewAudio) { try { previewAudio.pause(); } catch (e) {} }
    previewAudio = new Audio(C.rec.url);
    previewAudio.play().catch(function () { UI.toast('재생할 수 없어요'); });
  }
  function stopAllPlayback() {
    if (audioEl) { try { audioEl.pause(); } catch (e) {} audioEl = null; }
    CP.Audio.stopAll();
    CP.App.refreshBar();
  }
  function findSketch(id) { var l = Store.load().sketches; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function playComboOnly(sk) {
    stopAllPlayback();
    ensureAudioReady();
    var seq = sketchSeq(sk, C.loop);
    seq.onStop = function () { CP.App.refreshBar(); };
    CP.Audio.Transport.play(seq);
    CP.App.refreshBar();
  }
  function ensureAudioReady() { CP.Audio.ensure(); }
  function playVoiceOnly(sk) {
    stopAllPlayback();
    Store.getRecording(sk.audioId).then(function (blob) {
      if (!blob) { UI.toast('녹음을 찾을 수 없어요'); return; }
      var url = URL.createObjectURL(blob);
      audioEl = new Audio(url);
      audioEl.onended = function () { URL.revokeObjectURL(url); };
      audioEl.play().catch(function () { UI.toast('재생할 수 없어요'); });
    }).catch(function () { UI.toast('녹음을 찾을 수 없어요'); });
  }
  function playWithBacking(sk) {
    stopAllPlayback();
    var ac = CP.Audio.ensure();
    Store.getRecording(sk.audioId).then(function (blob) {
      if (!blob) { UI.toast('녹음을 찾을 수 없어요'); return; }
      blob.arrayBuffer().then(function (ab) {
        ac.decodeAudioData(ab.slice(0), function (buf) {
          var seq = sketchSeq(sk, false);
          seq.onStop = function () { CP.App.refreshBar(); };
          var when = ac.currentTime + 0.12;
          CP.Audio.Transport.play(seq);
          CP.Audio.playBuffer(buf, ac.currentTime + 0.12, 1);
          CP.App.refreshBar();
        }, function () { UI.toast('녹음을 읽지 못했어요'); });
      });
    }).catch(function () { UI.toast('녹음을 찾을 수 없어요'); });
  }

  /* ---------- 저장 / MIDI ---------- */
  function saveCombo() {
    var c = curChord(), r = curRhythm();
    var stt = Store.load();
    var name = c.name.replace('(기본) ', '') + ' + ' + r.genreName + ' ' + r.bars.length + '마디';
    var sk = {
      id: Store.uid('sk'), name: name, chords: c.chords.map(function (x) { return { r: x.r, q: x.q }; }), bpm: C.bpm, kind: 'combo', hasAudio: false, createdAt: Date.now(),
      rhythm: { genreId: r.genreId, genreName: r.genreName, bpm: r.bpm, bars: r.bars.map(function (b) { return Rh.clone(b); }) }
    };
    stt.sketches.push(sk);
    Store.log('sketch', '합친 패턴 저장', name);
    Store.save();
    render(true);
    UI.toast('합친 패턴을 저장했어요');
  }
  function exportMidi() {
    var c = curChord(), r = curRhythm(), key = CP.App.labKey(), s = st();
    var chords = c.chords.map(function (ch, i) { return { notes: Th.voicing(ch), startBeat: i * 4, durBeats: 4 }; });
    var drums = r.bars.map(function (b, i) { return { bar: i, steps: b }; });
    /* 멜로디: 화음 연습 화면의 흥얼거린 멜로디/악보가 있으면 함께 */
    var melody = [];
    var cs = CP.Screens.chord && CP.Screens.chord._state;
    if (cs) {
      if (cs.sheet && cs.sheet.melody && cs.sheet.melody.length) melody = cs.sheet.melody.map(function (n) { return { startBeat: n.beat, durBeats: n.dur, midi: n.midi }; });
      else if (cs.hum && cs.hum.notes && cs.hum.notes.length) { var bd = 60 / C.bpm; melody = cs.hum.notes.map(function (n) { return { startBeat: n.start / bd, durBeats: Math.max(0.15, n.dur / bd), midi: n.midi }; }); }
    }
    var data = CP.MIDI.build({ bpm: C.bpm, title: 'CHORD PALETTE — ' + c.name + ' + ' + r.name, chords: chords, drums: drums, melody: melody });
    CP.MIDI.download(data, 'code-palette-combine.mid');
    UI.toast('MIDI 파일을 내려받았어요 · 코드·드럼·멜로디 트랙');
  }

  /* ---------- 이벤트 ---------- */
  function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t || !root.contains(t)) return;
    var act = t.getAttribute('data-act');
    if (act === 'goto-chord') { CP.App.go('chord'); return; }
    if (act === 'cb-play') { CP.App.playPlayer(); return; }
    if (act === 'cb-stop') { CP.App.stopPlayer(); return; }
    if (act === 'cb-loop') { C.loop = !C.loop; updatePlayer(); render(true); return; }
    if (act === 'cb-style') { var s2 = st(); s2.style = t.getAttribute('data-v'); Store.save(); render(true); return; }
    if (act === 'cb-melody') { CP.App.go('chord', { tab: 'hum' }); return; }
    if (act === 'cb-save-combo') { saveCombo(); return; }
    if (act === 'cb-midi') { exportMidi(); return; }
    if (act === 'rec-start') { recStart(); return; }
    if (act === 'rec-stop') { recStop(); return; }
    if (act === 'rec-discard') { recDiscard(); return; }
    if (act === 'rec-save') { recSave(); return; }
    if (act === 'rec-preview') { playRecPreview(); return; }
    if (act === 'play-combo') { var sk = findSketch(t.getAttribute('data-id')); if (sk) playComboOnly(sk); return; }
    if (act === 'play-voice') { var sk2 = findSketch(t.getAttribute('data-id')); if (sk2) playVoiceOnly(sk2); return; }
    if (act === 'play-full') { var sk3 = findSketch(t.getAttribute('data-id')); if (sk3) playWithBacking(sk3); return; }
    if (act === 'del-sketch') {
      var id = t.getAttribute('data-id');
      var sk4 = findSketch(id);
      var stt = Store.load();
      stt.sketches = stt.sketches.filter(function (x) { return x.id !== id; });
      Store.save();
      if (sk4 && sk4.hasAudio) Store.deleteRecording(sk4.audioId);
      render(true); return;
    }
  }
  function onChange(e) {
    if (e.target && e.target.id === 'cb-chord') { C.chordId = e.target.value; render(true); }
    if (e.target && e.target.id === 'cb-rhythm') {
      C.rhythmId = e.target.value;
      C.bpm = curRhythm().bpm;
      render(true);
    }
  }
  function onInput(e) {
    if (e.target && e.target.id === 'cb-tempo') {
      C.bpm = Number(e.target.value);
      updatePlayer();
      var lbl = root.querySelector('#cb-tempo-lbl');
      if (lbl) lbl.textContent = '속도 ' + C.bpm;
    }
  }

  CP.Screens.combine = function (rootEl) {
    root = rootEl;
    ensureSelection();
    root.addEventListener('click', onClick);
    root.addEventListener('change', onChange);
    root.addEventListener('input', onInput);
    render(false);
    return function () {
      root.removeEventListener('click', onClick);
      root.removeEventListener('change', onChange);
      root.removeEventListener('input', onInput);
      clearInterval(recTickTimer);
      if (C.rec.phase === 'rec' || C.rec.phase === 'countin') { try { if (C.rec.mr && C.rec.mr.state !== 'inactive') C.rec.mr.stop(); } catch (e) {} stopRecResources(); C.rec.phase = 'idle'; }
      if (audioEl) { try { audioEl.pause(); } catch (e) {} audioEl = null; }
    };
  };
  CP.Screens.combine._state = C;
})();
