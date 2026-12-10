/* ==========================================================================
   v8.62 · 🎙️ 목소리 저장 (보이스 북마크) + 보관함
   --------------------------------------------------------------------------
   정현호 님 요청 (2026-12-10):
     "목소리 저장 기능을 다시 살렸으면 좋겠어. 즐겨찾기 하는 거.
      그리고 대신에 아이콘 좀 예쁘게 해 주고, 내가 소리를 내는 그런 곳엔 그것을 배치해 줘."
   --------------------------------------------------------------------------
   · 저장되는 것
       ① 내가 낸 소리 — 비브라토 녹음 · 화음 집중 모드 녹음 · 피치 노트 테이크 ·
          작곡 가이드 보컬(렌더)  → 22.05kHz 모노 16bit WAV 로 담아 둔다(최대 5초)
       ② 들려준 소리 — 비브라토 시범(직선음·속도) · 가수 클립 · 실제 목소리 파일
          → 다시 재생할 수 있는 '참조'만 담는다 (용량 거의 0)
   · 붙는 곳 : 🎢 비브라토(자유 연습실·집중 팝업) · 🎶 화음 집중 모드 · 🎹 피치 노트 ·
               🎤 데일리 발성 퀴즈 피드백 · 🎼 작곡 3단계 가이드 보컬
   · 데이터는 이 기기에만 (localStorage · yhVoiceV862)
   ========================================================================== */
(function () {
  'use strict';
  if (window.YHVOICE) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var KEY = 'yhVoiceV862';
  var MAXTAKE = 5.0;          /* 한 녹음 최대 길이(초) */
  var MAXN = 14;              /* 보관함 최대 개수 */
  var SR_OUT = 22050;

  var ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M7.2 4.2h9.6a1.4 1.4 0 0 1 1.4 1.4v14.2l-6.2-3.5-6.2 3.5V5.6a1.4 1.4 0 0 1 1.4-1.4z"/>' +
    '<path d="M12 8.1v4.6M9.9 9.2c0-.9.9-1.6 2.1-1.6s2.1.7 2.1 1.6"/></svg>';

  /* ------------------------------------------------------------ 저장소 */
  function all() {
    try {
      var a = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {
      /* 용량 초과 — 오래된 테이크부터 버리고 다시 */
      var keep = list.filter(function (x) { return x.kind === 'ref'; });
      try { localStorage.setItem(KEY, JSON.stringify(keep.slice(-MAXN))); } catch (e2) { /* 포기 */ }
    }
    paintCounts();
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function add(entry) {
    var list = all();
    var e = entry;
    e.id = uid();
    e.at = Date.now();
    list.push(e);
    while (list.length > MAXN) list.shift();
    write(list);
    toast('🎙️ 보관함에 담았어요 — 보관함에서 다시 들을 수 있어요');
    paintCounts();
    return e;
  }
  function remove(id) {
    write(all().filter(function (x) { return x.id !== id; }));
  }

  /* ---------------------------------------------------- 오디오 → WAV */
  function bufToWav(b64buf) { /* AudioBuffer → {b64, dur} */
    var chs = [b64buf.getChannelData(0)];
    var srcRate = b64buf.sampleRate;
    var dur = Math.min(MAXTAKE, b64buf.duration);
    var n = Math.max(1, Math.round(dur * SR_OUT));
    var pcm = new Float32Array(n);
    /* 간단 다운샘플(영역 평균) — 목소리 확인용이라 충분하다 */
    var ratio = srcRate / SR_OUT;
    for (var i = 0; i < n; i++) {
      var s0 = Math.floor(i * ratio), s1 = Math.min(chs[0].length, Math.floor((i + 1) * ratio) + 1);
      var sum = 0, cnt = 0;
      for (var k = s0; k < s1; k += 1) { sum += chs[0][k]; cnt++; }
      pcm[i] = cnt ? sum / cnt : 0;
    }
    var peak = 0;
    for (var j = 0; j < pcm.length; j++) peak = Math.max(peak, Math.abs(pcm[j]));
    var g = peak > 0.02 ? Math.min(3.2, 0.86 / peak) : 1;
    var out = new Int16Array(n);
    for (var m = 0; m < n; m++) out[m] = Math.max(-32767, Math.min(32767, Math.round(pcm[m] * g * 32767)));
    var head = 44, bytes = head + n * 2;
    var ab = new ArrayBuffer(bytes), dv = new DataView(ab);
    function str(off, s) { for (var i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i)); }
    str(0, 'RIFF'); dv.setUint32(4, bytes - 8, true); str(8, 'WAVEfmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, SR_OUT, true); dv.setUint32(28, SR_OUT * 2, true);
    dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
    str(36, 'data'); dv.setUint32(40, n * 2, true);
    var u8 = new Uint8Array(ab);
    for (var q = 0; q < n; q++) {
      var v = out[q];
      u8[head + q * 2] = v & 255;
      u8[head + q * 2 + 1] = (v >> 8) & 255;
    }
    return { b64: b64FromU8(u8), dur: +(n / SR_OUT).toFixed(2) };
  }
  function b64FromU8(u8) {
    var s = '', CH = 0x8000;
    for (var i = 0; i < u8.length; i += CH) {
      s += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
    }
    return btoa(s);
  }
  function b64ToU8(b64) {
    var bin = atob(b64), n = bin.length, u = new Uint8Array(n);
    for (var i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    return u;
  }

  /* --------------------------------------------------------- 재생 */
  var PLAY = { el: null, src: null, ctx: null };
  function ctx() {
    if (!PLAY.ctx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (C) { try { PLAY.ctx = new C(); } catch (e) { PLAY.ctx = null; } }
    }
    if (PLAY.ctx && PLAY.ctx.state === 'suspended') { try { PLAY.ctx.resume(); } catch (e) { /* noop */ } }
    return PLAY.ctx;
  }
  function stopPlay() {
    if (PLAY.el) { try { PLAY.el.pause(); } catch (e) { /* noop */ } PLAY.el.currentTime = 0; }
    if (PLAY.src) { try { PLAY.src.stop(); } catch (e) { /* noop */ } try { PLAY.src.disconnect(); } catch (e2) { /* noop */ } }
    PLAY.src = null;
  }
  function playRef(ref) {
    if (!ref) return false;
    stopPlay();
    if (ref.t === 'vib') {
      var f = ref.mode === 'straight' ? ('straight_' + ref.note)
        : (ref.mode === 'demo' ? ('demo_' + ref.speed) : ('vib_' + ref.note + '_' + ref.speed));
      var a = new Audio('audio/vibrato/' + f + '.mp3');
      a.volume = 0.95;
      PLAY.el = a;
      var p = a.play(); if (p && p.catch) p.catch(function () { /* noop */ });
      return true;
    }
    if (ref.t === 'file') {
      var b = new Audio(ref.src);
      b.volume = 0.95;
      PLAY.el = b;
      var q = b.play(); if (q && q.catch) q.catch(function () { /* noop */ });
      return true;
    }
    if (ref.t === 'clip') {
      var c = ctx();
      var raw = (window.YH_SINGER_CLIPS || {})[ref.id];
      if (!c || !raw) { toast('이 소리는 지금 다시 틀 수 없어요'); return false; }
      var u8 = new Uint8Array(raw.length);
      for (var i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i);
      c.decodeAudioData(u8.buffer, function (buf) {
        var src = c.createBufferSource();
        src.buffer = buf;
        var g = c.createGain(); g.gain.value = 0.95;
        src.connect(g); g.connect(c.destination);
        PLAY.src = src;
        try { src.start(); } catch (e) { /* noop */ }
      }, function () { /* noop */ });
      return true;
    }
    return false;
  }
  function playTake(e) {
    var c = ctx(); if (!c || !e.audio) return false;
    stopPlay();
    var u8 = b64ToU8(e.audio);
    c.decodeAudioData(u8.buffer, function (buf) {
      var src = c.createBufferSource();
      src.buffer = buf;
      var g = c.createGain(); g.gain.value = 0.95;
      src.connect(g); g.connect(c.destination);
      PLAY.src = src;
      try { src.start(); } catch (err) { /* noop */ }
    }, function () { toast('녹음을 읽지 못했어요'); });
    return true;
  }

  /* --------------------------------------------------------- 화면 */
  function toast(msg) {
    try { if (window.toast) { window.toast(msg); return; } } catch (e) { /* noop */ }
    var t = document.createElement('div');
    t.className = 'v862-toast';
    t.textContent = msg;
    Object.assign(t.style, {
      position: 'fixed', left: '50%', top: 'calc(12px + env(safe-area-inset-top))', transform: 'translateX(-50%)',
      padding: '9px 14px', borderRadius: '999px', zIndex: 1400,
      background: 'rgba(30,18,58,.92)', color: '#fff', fontSize: '12px', fontWeight: '800',
      boxShadow: '0 10px 24px -16px #000', maxWidth: '84vw', textAlign: 'center'
    });
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }

  function paintCounts() {
    var n = all().length;
    $$('.v862-bookmark .n').forEach(function (b) { b.textContent = String(n); b.hidden = !n; });
  }

  function chip(label, id) {
    return '<button class="v862-bookmark" type="button" id="' + id + '" aria-label="' + label + '">' +
      ICO + '<span>' + label + '</span><span class="n" hidden>0</span></button>';
  }

  /* 사운드가 있는 화면들에 저장 버튼을 붙인다 */
  function mount() {
    /* ① 🎢 비브라토 카드 (자유 연습실) */
    var vib = $('#v862VibCard');
    if (vib && !$('#v862VibSave')) {
      var row = document.createElement('div');
      row.className = 'v862-saverow';
      row.id = 'v862VibSave';
      row.innerHTML = chip('시범 저장', 'v862SaveVib') +
        '<span class="sp"></span>' +
        chip('보관함', 'v862OpenLib1');
      vib.appendChild(row);
    }
    /* ①-2 집중 팝업 */
    var vbf = $('#vbfBox');
    if (vbf && !$('#v862VbfSave')) {
      var r2 = document.createElement('div');
      r2.className = 'v862-saverow';
      r2.id = 'v862VbfSave';
      r2.innerHTML = chip('내 소리 저장', 'v862SaveVbfMine') + '<span class="sp"></span>' + chip('보관함', 'v862OpenLib2');
      vbf.appendChild(r2);
    }
    /* ② 🎶 화음 집중 모드 — 내 녹음 */
    var fm = $('#hxFMine');
    if (fm && !$('#v862FmSave')) {
      var r3 = document.createElement('div');
      r3.className = 'v862-saverow';
      r3.id = 'v862FmSave';
      r3.innerHTML = chip('내 녹음 저장', 'v862SaveFm') + '<span class="sp"></span>' + chip('보관함', 'v862OpenLib3');
      fm.appendChild(r3);
    }
    /* ③ 🎹 피치 노트 */
    var pt = $('#pitchRoot');
    if (pt && !$('#v862PtSave')) {
      var host = $('.pt-cvwrap', pt) || pt;
      var r4 = document.createElement('div');
      r4.className = 'v862-saverow';
      r4.id = 'v862PtSave';
      r4.style.padding = '0 2px';
      r4.innerHTML = chip('이 테이크 저장', 'v862SavePt') + '<span class="sp"></span>' + chip('보관함', 'v862OpenLib4');
      if (host.nextSibling) host.parentNode.insertBefore(r4, host.nextSibling);
      else host.parentNode.appendChild(r4);
    }
    /* ③-2 🎼 작곡 체험 3단계 — 가이드 보컬 보관함 */
    var melc = $('#v862MelCard');
    if (melc && !$('#v862MelLib')) {
      var r6 = document.createElement('div');
      r6.className = 'v862-saverow';
      r6.id = 'v862MelLib';
      r6.innerHTML = chip('보관함', 'v862OpenLib5');
      melc.appendChild(r6);
    }
    /* ④ 🎤 데일리 발성 퀴즈 — 들려준 소리(가수 클립) */
    var qzNote = $('#qzNote');
    if (qzNote && !$('#v862QzSave')) {
      var r5 = document.createElement('div');
      r5.className = 'v862-saverow';
      r5.id = 'v862QzSave';
      r5.innerHTML = chip('이 소리 저장', 'v862SaveQz');
      var wrap = qzNote.closest('.qz-listen') || qzNote.parentNode;
      if (wrap) wrap.appendChild(r5);
    }
    paintCounts();
  }

  /* ------------------------------------------------------- 각 저장 동작 */
  function saveVib() {
    var s = window.YH862VIB ? YH862VIB.state() : null;
    if (!s) return;
    var KO = { mi5: '미5', sol5: '솔5', do6: '도6' };
    var SPK = { slow: '느림', mid: '중간', fast: '빠름' };
    add({ kind: 'take', type: '시범', title: KO[s.note] + ' · ' + SPK[s.speed] + ' 비브라토 시범',
      sub: '직선음·속도 샘플', ref: { t: 'vib', note: s.note, speed: s.speed, mode: 'speed' } });
  }
  function saveVibMine() {
    var v = (window.VP && VP.harmony && VP.harmony.vibrato) ? VP.harmony.vibrato : null;
    var buf = v && v.mine ? v.mine() : null;
    if (!buf) { toast('먼저 🎤 따라 부르기로 내 소리를 담아 주세요'); return; }
    var w = bufToWav(buf);
    add({ kind: 'take', type: '내 소리', title: '내 비브라토 · ' + w.dur + '초',
      sub: '비브라토 따라 부르기', audio: w.b64, dur: w.dur });
  }
  function saveFocusMine() {
    var buf = null;
    try { buf = (window.VP && VP.harmony && VP.harmony.focusRec) ? VP.harmony.focusRec() : null; } catch (e) { /* noop */ }
    if (!buf) { toast('먼저 🎙️ 녹음 시작으로 내 소리를 담아 주세요'); return; }
    var w = bufToWav(buf);
    add({ kind: 'take', type: '내 소리', title: '화음 내 녹음 · ' + w.dur + '초',
      sub: '화음 집중 모드', audio: w.b64, dur: w.dur });
  }
  function savePitchTake() {
    var api = window.YHPitch;
    var t = api && api.takeWav ? api.takeWav() : null;
    if (!t) { toast('먼저 🎤 시작으로 내 소리를 담아 주세요'); return; }
    var b = ctx();
    if (!b) { toast('오디오를 쓸 수 없어요'); return; }
    var buf = b.createBuffer(1, t.pcm.length, t.sr);
    buf.getChannelData(0).set(t.pcm);
    var w = bufToWav(buf);
    add({ kind: 'take', type: '내 소리', title: '피치 노트 테이크 · ' + w.dur + '초',
      sub: '피치 노트 & 건반', audio: w.b64, dur: w.dur });
  }
  function saveQuizSound() {
    var q = window.__YHQ862;
    if (!q) { toast('지금 문제의 소리를 찾지 못했어요'); return; }
    if (q.clipId) {
      var m = (window.YH_SINGER_META || {})[q.clipId] || {};
      add({ kind: 'ref', type: '가수', title: (q.singer && q.singer.name ? q.singer.name : '가수') + ' · ' + (q.stage && q.stage.short ? q.stage.short : ''),
        sub: '데일리 발성 퀴즈', ref: { t: 'clip', id: q.clipId } });
      return;
    }
    if (q.realFile) {
      add({ kind: 'ref', type: '실제 목소리', title: (q.realName || '실제 목소리'),
        sub: '데일리 발성 퀴즈', ref: { t: 'file', src: q.realFile } });
      return;
    }
    toast('이 문제는 저장할 음원이 없어요');
  }

  /* --------------------------------------------------------- 보관함 */
  var SHEET = null;
  function sheet() {
    if (SHEET) return SHEET;
    var d = document.createElement('div');
    d.className = 'v862-sheet';
    d.id = 'v862Sheet';
    d.innerHTML =
      '<div class="mask"></div>' +
      '<div class="card" role="dialog" aria-modal="true" aria-label="목소리 보관함">' +
        '<div class="hd"><b>🎙️ 목소리 보관함</b><button type="button" id="v862LibClose" aria-label="닫기">✕</button></div>' +
        '<div class="v862-lib" id="v862LibList"></div>' +
      '</div>';
    document.body.appendChild(d);
    $('.mask', d).addEventListener('click', closeSheet);
    $('#v862LibClose', d).addEventListener('click', closeSheet);
    $('#v862LibList', d).addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null;
      if (!b) return;
      var id = b.getAttribute('data-eid');
      if (b.classList.contains('del')) {
        remove(id); paintLib();
        toast('보관함에서 지웠어요');
        return;
      }
      var e2 = all().filter(function (x) { return x.id === id; })[0];
      if (!e2) return;
      if (e2.audio) playTake(e2); else playRef(e2.ref);
    });
    SHEET = d;
    return d;
  }
  function openSheet() { sheet().classList.add('on'); paintLib(); }
  function closeSheet() { if (SHEET) SHEET.classList.remove('on'); stopPlay(); }
  function paintLib() {
    var list = all();
    var el = $('#v862LibList');
    if (!el) return;
    if (!list.length) {
      el.innerHTML = '<div class="v862-libempty">아직 담은 소리가 없어요.<br>소리를 내는 화면의 <b>🎙️ 저장</b>을 눌러 보세요.</div>';
      return;
    }
    el.innerHTML = list.slice().reverse().map(function (e) {
      var t = new Date(e.at);
      var when = (t.getMonth() + 1) + '/' + t.getDate() + ' ' +
        ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2);
      return '<div class="v862-libitem">' +
        '<button type="button" data-eid="' + e.id + '" aria-label="재생">▶</button>' +
        '<span class="t"><b>' + esc(e.title) + '</b><span>' + esc(e.type) + ' · ' + esc(e.sub || '') + ' · ' + when + '</span></span>' +
        '<button type="button" class="del" data-eid="' + e.id + '" aria-label="지우기">🗑</button>' +
        '</div>';
    }).join('');
    paintCounts();
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ---------------------------------------------------------- 부팅 */
  function wire() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#v862SaveVib')) { saveVib(); return; }
      if (t.closest('#v862SaveVbfMine')) { saveVibMine(); return; }
      if (t.closest('#v862SaveFm')) { saveFocusMine(); return; }
      if (t.closest('#v862SavePt')) { savePitchTake(); return; }
      if (t.closest('#v862SaveQz')) { saveQuizSound(); return; }
      if (t.closest('#v862OpenLib1') || t.closest('#v862OpenLib2') || t.closest('#v862OpenLib3') ||
          t.closest('#v862OpenLib4') || t.closest('#v862OpenLib5')) { openSheet(); return; }
    }, false);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  }
  function boot() {
    wire();
    mount();
    var n = 0, iv = setInterval(function () { mount(); if (++n > 15) clearInterval(iv); }, 600);
    setInterval(mount, 1500);
  }
  window.YH862Toast = toast;
  window.YHVOICE = {
    list: all, add: add, remove: remove, open: openSheet, close: closeSheet,
    play: function (id) {
      var e = all().filter(function (x) { return x.id === id; })[0];
      if (!e) return false;
      return e.audio ? playTake(e) : playRef(e.ref);
    },
    saveBuffer: function (buf, title, sub) {
      if (!buf) return null;
      var w = bufToWav(buf);
      return add({ kind: 'take', type: '내 소리', title: title, sub: sub || '', audio: w.b64, dur: w.dur });
    },
    saveRef: function (ref, title, sub, type) {
      return add({ kind: 'ref', type: type || '소리', title: title, sub: sub || '', ref: ref });
    },
    state: function () { return { n: all().length, items: all().map(function (x) { return { id: x.id, title: x.title, type: x.type, dur: x.dur || 0 }; }) }; }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
