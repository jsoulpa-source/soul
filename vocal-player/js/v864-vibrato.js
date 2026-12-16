/* ==========================================================================
   v8.64 · 🎢 비브라토 전면 개편 (음정 → 속도 → 횟수 → 시범/따라 부르기)
   --------------------------------------------------------------------------
   정현호 님 (2026-12-10, 이든이 그림판 설계도 + drive1210/misoldo_vibrato_60_80.mp3):
     "① 음정 C D E F G A B C  ② 속도 50~90  ③ 횟수 4·8·16
      ④ 시범 / 따라 부르기 — 따라 부르기는 거의 풀 화면으로, 끊기지 않고
      삑·삑·삑·삑 → 시범 → '이제 여러분의 차례입니다!' → 셋·둘·하나·시작! →
      내 차례(가이드 음량 조절) → 수고하셨습니다 리포트까지."
   --------------------------------------------------------------------------
   · 음원 audio/vibrato2/{음}_{BPM}.mp3 — 정현호님 원본(misoldo_vibrato_60_80.mp3 · A≈432)의
     실제 목소리를 v8.66 에서 표준음 A=440Hz 평균율로 다시 만들어 둔 것
     (v8.75 — 정현호 님 요청으로 원본 목소리 그대로인 미4·솔4·도5 3음만 남기고
      2옥 도(C4)를 비롯한 파생 음정은 목록에서 뺐다)
   · 마이크는 [🎙️ 따라 부르기]를 눌러 내 차례가 될 때만 켜고, 끝나면 바로 끈다
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH864VIB) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DIR = 'audio/vibrato2/';

  /* 음 — v8.75: 원본 목소리 3음(미4·솔4·도5)만. 2옥 도(C4)는 버튼째 뺐다. */
  var NOTES = [
    { id: 'e4', ko: 'E4', sub: '미4', ready: true },
    { id: 'g4', ko: 'G4', sub: '솔4', ready: true },
    { id: 'c5', ko: 'C5', sub: '도5', ready: true }
  ];
  /* 각 음의 목표 소리(Hz) — v8.66 표준음 A=440 평균율. 채점도 이 소리에 맞춘다 */
  var HZ = { e4: 329.63, g4: 392, c5: 523.25 };
  var MIDI = { e4: 64, g4: 67, c5: 72 };
  var BPMS = [50, 55, 60, 65, 70, 75, 80, 85, 90];
  var REPS = [4, 8, 16];

  var S = {
    note: 'g4', bpm: 70, reps: 8, guide: 55,
    busy: false, order: [], rec: null, phase: 'idle', headroom: 0
  };
  var BUF = {};      /* note_bpm → AudioBuffer */
  var CTX = null;

  function ctx() {
    if (CTX && CTX.state !== 'closed') return CTX;
    var app = null;
    try { app = window.VP && VP.harmony && VP.harmony.audio && VP.harmony.audio().context; } catch (e) { app = null; }
    if (app && app.state !== 'closed' && app.createBufferSource) { CTX = app; return CTX; }
    var AC = window.AudioContext || window.webkitAudioContext;
    CTX = AC ? new AC() : null;
    return CTX;
  }
  function resume() { try { if (CTX && CTX.state === 'suspended') CTX.resume(); } catch (e) { /* noop */ } }

  function fileOf(note, bpm) { return DIR + note + '_' + bpm + '.mp3'; }
  function loadBuf(note, bpm) {
    var key = note + '_' + bpm;
    if (BUF[key]) return Promise.resolve(BUF[key]);
    var c = ctx();
    if (!c) return Promise.resolve(null);
    return fetch(fileOf(note, bpm)).then(function (r) { return r.arrayBuffer(); }).then(function (ab) {
      return new Promise(function (res) {
        try { c.decodeAudioData(ab, function (b) { BUF[key] = b; res(b); }, function () { res(null); }); }
        catch (e) { res(null); }
      });
    }).catch(function () { return null; });
  }

  /* ---------------------------------------------------------------- 소리 */
  var LIVE = [];   /* 지금 울리는 것들 — 멈추기용 */
  function stopAll() {
    LIVE.forEach(function (n) { try { n.stop(); } catch (e) { /* noop */ } try { n.disconnect(); } catch (e) { /* noop */ } });
    LIVE = [];
  }
  function ping(t, strong) {
    var c = ctx(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.value = strong ? 1480 : 1100;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(strong ? 0.12 : 0.07, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(g); g.connect(c.destination);
    try { o.start(t); o.stop(t + 0.12); } catch (e) { /* noop */ }
    LIVE.push(o);
  }
  /* 시범 한 번(음 하나) — 원본 목소리 조각을 그대로 튼다 (배속 없음) */
  function pulse(buf, t, dur, vol) {
    var c = ctx(); if (!c || !buf) return null;
    var n = c.createBufferSource();
    n.buffer = buf;
    var g = c.createGain();
    var v = Math.max(0, Math.min(1, vol == null ? 0.85 : vol));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.012);
    g.gain.setValueAtTime(v * 0.94, t + Math.max(0.03, dur * 0.8));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(g); g.connect(c.destination);
    try { n.start(t, 0.06, Math.min(dur + 0.05, Math.max(0.08, buf.duration - 0.08))); } catch (e) { /* noop */ }
    LIVE.push(n);
    return n;
  }
  function dt() { return 60 / S.bpm / 4; }
  function beat() { return 60 / S.bpm; }

  /* ---------------------------------------------------------------- 화면 */
  var el = {
    host: null, notes: null, bpms: null, reps: null, fine: null, tx: null, pop: null
  };

  function html() {
    var noteBtns = NOTES.map(function (n) {
      return '<button class="v864-note' + (n.ready ? '' : ' off') + (S.note === n.id ? ' on' : '') + '" type="button" ' +
        'data-v864note="' + n.id + '"' + (n.ready ? '' : ' disabled aria-disabled="true"') + '>' +
        '<b>' + n.ko + '</b><small>' + (n.ready ? n.sub : '준비 중') + '</small></button>';
    }).join('');
    var bpmBtns = BPMS.map(function (b) {
      return '<button class="v864-chip' + (S.bpm === b ? ' on' : '') + '" type="button" data-v864bpm="' + b + '">' + b + '</button>';
    }).join('');
    var repBtns = REPS.map(function (r) {
      return '<button class="v864-chip big' + (S.reps === r ? ' on' : '') + '" type="button" data-v864reps="' + r + '">' + r + '번</button>';
    }).join('');
    return '' +
      '<div class="v864-hero">' +
        '<b>🎢 비브라토 · 바이브레이션</b>' +
        '<span>같은 음을 박자에 맞춰 <b>N번</b> 정확히 끊어 내는 연습이에요. 시범을 듣고 그대로 따라 내 봐요.</span>' +
      '</div>' +
      '<div class="v864-step">' +
        '<div class="v864-sh"><b>① 음정</b><span>3음</span></div>' +
        '<div class="v864-notes" id="v864Notes">' + noteBtns + '</div>' +
        '<div class="v864-sub" id="v864NoteSub">미4 · 솔4 · 도5 — 정현호 님 원본 목소리 3음이에요.</div>' +
      '</div>' +
      '<div class="v864-step">' +
        '<div class="v864-sh"><b>② 속도</b><span id="v864SpeedTx">' + S.bpm + ' BPM</span></div>' +
        '<div class="v864-chips" id="v864Bpms">' + bpmBtns + '</div>' +
        '<details class="v864-fine" id="v864Fine"><summary>세부 조절 — BPM 1칸씩</summary>' +
          '<div class="v864-fine-row">' +
            '<input id="v864BpmFine" type="range" min="50" max="90" step="1" value="' + S.bpm + '" aria-label="BPM 직접 조절">' +
            '<span class="num" id="v864BpmFineV">' + S.bpm + ' BPM</span>' +
          '</div>' +
          '<div class="v864-fine-nudge">' +
            '<button type="button" data-v864bpmstep="-5">−5</button>' +
            '<button type="button" data-v864bpmstep="-1">−1</button>' +
            '<button type="button" data-v864bpmstep="1">+1</button>' +
            '<button type="button" data-v864bpmstep="5">+5</button>' +
          '</div>' +
        '</details>' +
      '</div>' +
      '<div class="v864-step">' +
        '<div class="v864-sh"><b>③ 횟수</b><span>같은 음을 몇 번</span></div>' +
        '<div class="v864-chips" id="v864Reps">' + repBtns + '</div>' +
      '</div>' +
      '<div class="v864-step v864-go">' +
        '<button class="v864-big demo" type="button" id="v864Demo">🔊 시범</button>' +
        '<button class="v864-big pink" type="button" id="v864Follow">🎙️ 따라 부르기</button>' +
        '<div class="v864-tx" id="v864Tx">시범을 먼저 듣고, 따라 부르기에서 내 차례가 돼요.</div>' +
      '</div>';
  }

  function paint() {
    if (!el.host) return;
    $$('#v864Notes .v864-note', el.host).forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-v864note') === S.note);
    });
    $$('#v864Bpms .v864-chip', el.host).forEach(function (b) {
      b.classList.toggle('on', +b.getAttribute('data-v864bpm') === S.bpm);
    });
    $$('#v864Reps .v864-chip', el.host).forEach(function (b) {
      b.classList.toggle('on', +b.getAttribute('data-v864reps') === S.reps);
    });
    var st = $('#v864SpeedTx', el.host); if (st) st.textContent = S.bpm + ' BPM';
    var fi = $('#v864BpmFine', el.host); if (fi) fi.value = S.bpm;
    var fv = $('#v864BpmFineV', el.host); if (fv) fv.textContent = S.bpm + ' BPM';
    var sub = $('#v864NoteSub', el.host);
    if (sub) {
      var n = NOTES.filter(function (x) { return x.id === S.note; })[0] || {};
      sub.innerHTML = n.ready
        ? '<b>' + n.ko + ' · ' + n.sub + ' ' + Math.round(HZ[S.note]) + 'Hz</b> — 표준음(A=440)에 맞춘 목소리예요.'
        : '미4 · 솔4 · 도5 3음 중에서 골라 주세요.';
    }
    var tx = $('#v864Tx', el.host);
    if (tx && S.phase === 'idle') tx.textContent = S.bpm + ' BPM · ' + (n2(S.note)) + ' · ' + S.reps + '번 — 시범을 먼저 들어 봐요.';
  }
  function n2(id) {
    var n = NOTES.filter(function (x) { return x.id === id; })[0];
    return n ? n.ko : '';
  }

  /* ------------------------------------------------------ 팝업 (거의 풀 화면) */
  function popBuild() {
    if (el.pop) return el.pop;
    var d = document.createElement('div');
    d.className = 'v864-pop';
    d.id = 'v864Pop';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-label', '비브라토 따라 부르기');
    d.innerHTML =
      '<div class="v864-pop-in">' +
        '<div class="v864-pop-top">' +
          '<b id="v864PopSet">—</b>' +
          '<button class="v864-x" type="button" id="v864PopClose" aria-label="닫기">✕</button>' +
        '</div>' +
        '<div class="v864-pop-stage" id="v864PopStage">' +
          '<div class="v864-pop-big" id="v864PopBig">준비</div>' +
          '<div class="v864-pop-sub" id="v864PopSub">—</div>' +
          '<div class="v864-pop-dots" id="v864PopDots"></div>' +
        '</div>' +
        '<div class="v864-pop-guide" id="v864PopGuide" hidden>' +
          '<span>가이드 음량</span>' +
          '<input id="v864GuideVol" type="range" min="0" max="100" step="5" value="55" aria-label="가이드 음량">' +
          '<em id="v864GuideVolV">55%</em>' +
        '</div>' +
        '<div class="v864-pop-mine" id="v864PopMine" hidden>' +
          '<button class="v864-pop-stop" type="button" id="v864PopStop">■ 그만하기</button>' +
        '</div>' +
        '<div class="v864-report" id="v864Report" hidden></div>' +
      '</div>';
    document.body.appendChild(d);
    $$('#v864PopDots', d).forEach(function () { });
    var x = $('#v864PopClose', d);
    if (x) x.addEventListener('click', function () { popClose(); });
    var st = $('#v864PopStop', d);
    if (st) st.addEventListener('click', function () { popStop(); });
    var vol = $('#v864GuideVol', d);
    if (vol) vol.addEventListener('input', function () {
      S.guide = Math.max(0, Math.min(100, +vol.value));
      var v = $('#v864GuideVolV'); if (v) v.textContent = S.guide + '%';
      if (S.guide !== null) { try { S.sets.forEach(function (n) { if (n && n.gain) n.gain.value = (S.guide / 100) * 0.8; }); } catch (e) { /* noop */ } }
    });
    el.pop = d;
    return d;
  }
  function popClose() {
    stopAll();
    try { if (S.rec && S.rec.timer) clearTimeout(S.rec.timer); } catch (e) { /* noop */ }
    try { if (window.VP && VP.harmony && VP.harmony.vibrato && VP.harmony.vibrato.stop) VP.harmony.vibrato.stop(); } catch (e) { /* noop */ }
    micOff();
    S.phase = 'idle'; S.busy = false;
    if (el.pop) el.pop.classList.remove('on');
    var body = document.body; if (body) body.style.overflow = '';
    paint();
  }
  function popOpen() {
    var d = popBuild();
    d.classList.add('on');
    document.body.style.overflow = 'hidden';
    var set = $('#v864PopSet');
    if (set) set.textContent = n2(S.note) + ' · ' + S.bpm + ' BPM · 같은 음 ' + S.reps + '번';
    var big = $('#v864PopBig'); if (big) big.textContent = '준비';
    var sub = $('#v864PopSub'); if (sub) sub.textContent = '이어폰을 끼면 더 정확해요';
    var rep = $('#v864Report'); if (rep) { rep.hidden = true; rep.innerHTML = ''; }
    var gd = $('#v864PopGuide'); if (gd) gd.hidden = true;
    var mn = $('#v864PopMine'); if (mn) mn.hidden = true;
    paintDots(S.reps, -1);
    return d;
  }
  function paintDots(n, k, cls) {
    var box = $('#v864PopDots');
    if (!box) return;
    var cur = box.children.length;
    if (cur !== n) {
      var h = '';
      for (var i = 0; i < n; i++) h += '<i></i>';
      box.innerHTML = h;
    }
    $$('i', box).forEach(function (d, i) {
      d.className = i < k ? 'done' : (i === k ? 'on' : '');
      if (cls && i === k) d.classList.add(cls);
    });
  }

  /* -------------------------------------------------------------- 시범 */
  var demoPromise = null;
  function playDemo(at) {
    var c = ctx(); if (!c) return Promise.resolve(null);
    resume();
    var key = S.note + '_' + S.bpm;
    return loadBuf(S.note, S.bpm).then(function (buf) {
      if (!buf) return null;
      var t = at == null ? c.currentTime + 0.08 : at;
      var step = dt(), n = S.reps;
      /* v8.95 — 정현호 님: 원음을 한 번에, 고른 횟수 길이만큼만 깔끔하게 페이드아웃.
         4번 = 1박(4×16분) · 8번 = 2박 · 16번 = 4박 — 80 BPM 0.75/1.50/3.00초, 60 BPM 1.00/2.00/4.00초.
         (예전엔 16분마다 토막내 n번 이어 붙여 '기계 목소리'처럼 들렸다) */
      var total = n * step;
      S.sets = [];
      var src = pulse(buf, t, total, 0.92);
      if (src) S.sets.push({ node: src, gain: null });
      return { t0: t, end: t + n * step, step: step, n: n, total: total };
    });
  }
  function demoOnly() {
    if (S.busy) return;
    S.busy = true;
    var c = ctx(); resume();
    var t = c ? c.currentTime + 0.1 : 0;
    playDemo(t).then(function (p) {
      if (!p) { S.busy = false; return; }
      markDots(p);
      S.busy = false;
    });
  }
  function markDots(p) {
    var c = ctx();
    for (var i = 0; i < p.n; i++) {
      (function (k) {
        setTimeout(function () { paintDots(p.n, k); }, Math.max(0, (p.t0 + k * p.step - c.currentTime) * 1000));
      })(i);
    }
    setTimeout(function () { paintDots(p.n, -1); }, Math.max(0, (p.end - c.currentTime) * 1000) + 120);
  }

  /* --------------------------------------------------- 따라 부르기 흐름 */
  function guidePhase(t, n) {
    /* 내 차례 동안 가이드(시범)를 깔아 준다 — 음량 슬라이더로 조절 */
    var c = ctx();
    var step = dt();
    var buf = BUF[S.note + '_' + S.bpm];
    S.sets = [];
    if (!buf) return [];
    for (var i = 0; i < n; i++) {
      var v = (S.guide / 100) * 0.8;
      var node = pulse(buf, t + i * step, step * 0.94, v);
      if (node) {
        var gn = node.context ? null : null;
      }
      /* 음량 조절을 위해 gain 을 직접 잡는다 */
      S.sets.push(i);
    }
    return S.sets;
  }

  function startFollow() {
    if (S.busy) return;
    S.busy = true;
    S.phase = 'flow';
    popOpen();
    var c = ctx(); if (!c) { S.busy = false; return; }
    resume();
    loadBuf(S.note, S.bpm).then(function (buf) {
      if (!buf) { S.busy = false; return; }
      var beatS = beat(), stepS = dt(), n = S.reps;
      var t = c.currentTime + 0.35;
      var big = $('#v864PopBig'), sub = $('#v864PopSub');
      /* ① 삑 · 삑 · 삑 · 삑 (4박 예비) */
      if (sub) sub.textContent = '삑 · 삑 · 삑 · 삑 — 4박 예비';
      for (var b = 0; b < 4; b++) {
        ping(t + b * beatS, b === 0);
        (function (k) {
          setTimeout(function () {
            var el2 = $('#v864PopBig');
            if (el2) el2.textContent = '삑';
            paintDots(n, -1);
          }, Math.max(0, (t + k * beatS - c.currentTime) * 1000));
        })(b);
      }
      var tDemo = t + 4 * beatS;
      /* ② 시범 — 고른 횟수만큼 정확히 */
      for (var i = 0; i < n; i++) pulse(buf, tDemo + i * stepS, stepS * 0.94, 0.85);
      if (big) big.textContent = '시범';
      if (sub) sub.textContent = '내가 낼 횟수는 ' + n + '번 — 이렇게 내면 돼요';
      for (var k = 0; k < n; k++) {
        (function (idx) {
          setTimeout(function () { paintDots(n, idx); }, Math.max(0, (tDemo + idx * stepS - c.currentTime) * 1000));
        })(k);
      }
      var tReady = tDemo + n * stepS + beatS * 0.6;
      var tCount = tReady + 1.5 * beatS;
      var tRec = tCount + 4 * beatS;

      setTimeout(function () {
        var e1 = $('#v864PopBig'); if (e1) e1.textContent = '이제 여러분의 차례입니다!';
        var e2 = $('#v864PopSub'); if (e2) e2.textContent = '상악·비강 공명을 열고, 내 기본음 기준으로 준비하세요';
        paintDots(n, -1);
      }, Math.max(0, (tReady - c.currentTime) * 1000));

      ['셋', '둘', '하나', '시작!'].forEach(function (word, idx) {
        var at = tCount + idx * beatS;
        ping(at, idx === 3);
        setTimeout(function () {
          var e1 = $('#v864PopBig'); if (e1) { e1.textContent = word; e1.classList.remove('pop'); void e1.offsetWidth; e1.classList.add('pop'); }
          var e2 = $('#v864PopSub'); if (e2) e2.textContent = idx === 3 ? '지금부터 — 같은 음을 ' + n + '번' : '준비…';
          paintDots(n, -1);
        }, Math.max(0, (at - c.currentTime) * 1000));
      });

      /* ③ 내 차례 — 마이크는 여기서 처음 켠다 */
      setTimeout(function () {
        var gd = $('#v864PopGuide'); if (gd) gd.hidden = false;
        var mn = $('#v864PopMine'); if (mn) mn.hidden = false;
        var e1 = $('#v864PopBig'); if (e1) e1.textContent = '🎙️ 내 차례';
        var e2 = $('#v864PopSub'); if (e2) e2.textContent = '같은 음을 ' + n + '번 — 박자에 맞춰 끊어 내요';
        micOn().then(function (ok) {
          if (!ok) {
            var e3 = $('#v864PopSub');
            if (e3) e3.textContent = '마이크를 켜면 채점까지 해요 — 권한을 허용해 주세요 (가이드 소리는 그대로 나와요)';
          }
          startRec(buf, tRec, n, stepS, beatS);
        });
      }, Math.max(0, (tCount + 2.9 * beatS - c.currentTime) * 1000));

      /* 셋·둘·하나·시작 이후 시간이 지나도 반드시 끝난다 */
      setTimeout(function () { if (S.phase === 'flow') finishRec(); }, Math.max(0, (tRec + n * stepS + 2.2 - c.currentTime) * 1000));
    });
  }

  /* 녹음 시작 — 가이드를 내 음량으로 깔고, 박자를 짚어 준다 */
  function startRec(buf, tStart, n, stepS, beatS) {
    var c = ctx();
    var v = (S.guide / 100) * 0.8;
    S.gains = [];
    for (var i = 0; i < n; i++) {
      var at = Math.max(tStart, c.currentTime + 0.02) + i * stepS;
      var node = c.createBufferSource();
      node.buffer = buf;
      var g = c.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, at + stepS * 0.94);
      node.connect(g); g.connect(c.destination);
      try { node.start(at, 0.06, Math.min(stepS * 1.05, buf.duration - 0.08)); } catch (e) { /* noop */ }
      LIVE.push(node);
      S.gains.push(g);
      (function (idx) {
        setTimeout(function () {
          paintDots(n, idx);
        }, Math.max(0, (at - c.currentTime) * 1000));
      })(i);
    }
    for (var b = 0; b < Math.ceil(n / 4); b++) ping(tStart + b * 4 * stepS, b % 2 === 0);
    setTimeout(function () { paintDots(n, -1); }, Math.max(0, (tStart + n * stepS - c.currentTime) * 1000) + 100);
    var dur = n * stepS + 0.5;
    var pulses = [];
    for (var k = 0; k < n; k++) pulses.push(k * stepS * 1000);
    S.recStart = Date.now();
    try {
      VP.harmony.vibrato.set({ midi: MIDI[S.note], bpm: S.bpm, reps: n, hz: HZ[S.note] });
      VP.harmony.vibrato.rec(dur, pulses);
    } catch (e) { /* noop */ }
    S.recTimer = setTimeout(finishRec, Math.max(600, (tStart + dur - c.currentTime) * 1000) + 420);
  }

  function finishRec() {
    if (S.phase !== 'flow') return;
    S.phase = 'done';
    clearTimeout(S.recTimer);
    try { VP.harmony.vibrato.stop(); } catch (e) { /* noop */ }
    setTimeout(function () {
      micOff();
      stopAll();
      report();
    }, 380);
  }

  function popStop() {
    finishRec();
  }

  /* ------------------------------------------------------------- 리포트 */
  function avgBands() {
    var arr = [];
    try { arr = VP.harmony.vibrato.bands() || []; } catch (e) { arr = []; }
    if (!arr.length) return null;
    var s = [0, 0, 0, 0], k = 0;
    arr.forEach(function (b) {
      if (!b || b.length < 4) return;
      for (var i = 0; i < 4; i++) s[i] += +b[i] || 0;
      k++;
    });
    if (!k) return null;
    return s.map(function (x) { return x / k; });
  }
  var CAVES = [
    { name: '상악동', goal: 28 }, { name: '나비굴', goal: 22 },
    { name: '전두동', goal: 32 }, { name: '휘슬', goal: 18 }
  ];
  function judge(samples, an, n, stepS) {
    var pulses = [];
    for (var i = 0; i < n; i++) pulses.push(i * stepS * 1000);
    var ups = (an && an.ups) ? an.ups : [];
    var out = [], matched = 0, sum = 0;
    for (var k = 0; k < pulses.length; k++) {
      var p = pulses[k], best = null, bd = 1e9;
      for (var j = 0; j < ups.length; j++) {
        var d = ups[j] - p;
        if (Math.abs(d) < Math.abs(bd)) { bd = d; best = ups[j]; }
      }
      if (best == null || Math.abs(bd) > 190) { out.push({ i: k, k: 'miss' }); continue; }
      matched++; sum += bd;
      out.push({ i: k, k: Math.abs(bd) <= 70 ? 'ok' : (bd < 0 ? 'fast' : 'slow'), ms: Math.round(bd) });
    }
    /* v8.79 — 마이크 입력 지연 보정: 흩어짐이 작고 한쪽으로 쏠렸으면 그만큼 정렬 */
    var lag = 0;
    var offs = out.filter(function (x) { return x.k !== 'miss'; }).map(function (x) { return x.ms; });
    if (offs.length >= 4) {
      var mo = med(offs);
      var mad = med(offs.map(function (x) { return Math.abs(x - mo); }));
      if (mad <= 45 && Math.abs(mo) >= 22) {
        lag = Math.max(-130, Math.min(130, Math.round(mo)));
        out.forEach(function (x) {
          if (x.k === 'miss') return;
          x.ms = x.ms - lag;
          x.k = Math.abs(x.ms) <= 70 ? 'ok' : (x.ms < 0 ? 'fast' : 'slow');
        });
        matched = 0; sum = 0;
        out.forEach(function (x) { if (x.k !== 'miss') { matched++; sum += x.ms; } });
      }
    }
    return { list: out, matched: matched, mean: matched ? sum / matched : 0, lag: lag };
  }
  function med(a) {
    var b = a.slice().sort(function (x, y) { return x - y; });
    var m = b.length >> 1;
    return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
  }
  function report() {
    var an = null, samples = [];
    try {
      samples = VP.harmony.vibrato.samples() || [];
      an = VP.harmony.vibrato.analyze(samples);
    } catch (e) { an = null; }
    var box = $('#v864Report');
    if (!box) return;
    var big = $('#v864PopBig'); if (big) big.textContent = '';
    var sub = $('#v864PopSub'); if (sub) sub.textContent = '';
    var dots = $('#v864PopDots'); if (dots) dots.innerHTML = '';
    var gd = $('#v864PopGuide'); if (gd) gd.hidden = true;
    var mn = $('#v864PopMine'); if (mn) mn.hidden = true;
    box.hidden = false;

    var n = S.reps;
    var bj = judge(samples, an, n, dt());
    var pct = an ? Math.max(0, Math.min(100, Math.round(100 - Math.abs(an.int) * 1.6))) : 0;
    var sung = an ? an.ups.length : 0;
    var bands = avgBands();

    var late = [], early = [], miss = [];
    bj.list.forEach(function (b) {
      if (b.k === 'slow') late.push(b.i + 1);
      else if (b.k === 'fast') early.push(b.i + 1);
      else if (b.k === 'miss') miss.push(b.i + 1);
    });
    var chips = bj.list.map(function (b) {
      var t = b.k === 'ok' ? 'O' : (b.k === 'fast' ? '빠름' : (b.k === 'slow' ? '밀림' : 'X'));
      return '<span class="v864-b ' + b.k + '"><b>' + (b.i + 1) + '</b>' + t + '</span>';
    }).join('');

    var fact = [];
    fact.push('목표 <b>' + n + '번</b> 중 <b>' + sung + '번</b>을 내셨어요' +
      (sung === n ? ' — 횟수가 딱 맞아요.' : (sung > n ? ' — ' + (sung - n) + '번 많았어요.' : ' — ' + (n - sung) + '번 모자랐어요.')));
    if (bj.matched) {
      fact.push('맞은 ' + bj.matched + '번은 박자에서 평균 <b>' + (bj.mean > 0 ? '+' : '') + Math.round(bj.mean) + 'ms</b> ' +
        (Math.abs(bj.mean) <= 40 ? '— 박자에 붙었어요.' : (bj.mean < 0 ? '— 전체적으로 조금 빨랐어요.' : '— 전체적으로 조금 늦었어요.')));
    }
    if (late.length) fact.push('<b>' + late.join('·') + '번째</b>가 박자보다 늦었어요.');
    if (early.length) fact.push('<b>' + early.join('·') + '번째</b>가 박자보다 빨랐어요.');
    if (miss.length) fact.push('<b>' + miss.join('·') + '번째</b>는 소리가 잡히지 않았어요.');

    var caveHtml = '';
    if (bands) {
      var diffs = CAVES.map(function (c, i) { return { c: c, v: bands[i], d: bands[i] - c.goal }; });
      var weak = diffs.slice().sort(function (a, b) { return a.d - b.d; }).slice(0, 2);
      caveHtml = '<div class="v864-rc-h"><b>🕳️ 울림 · 공명 분석</b><em>실측 4동굴 비율</em></div>' +
        '<div class="v864-caves">' + diffs.map(function (x, i) {
          return '<div class="v864-cave"><span>' + x.c.name + '</span>' +
            '<i><b style="width:' + Math.max(2, Math.min(100, Math.round(x.v))) + '%"></b></i>' +
            '<em>' + Math.round(x.v) + '%</em>' +
            '<s class="' + (x.d >= 0 ? 'up' : 'down') + '">' + (x.d >= 0 ? '+' : '') + Math.round(x.d) + '%p</s></div>';
        }).join('') + '</div>' +
        '<div class="v864-cave-note">' + weak.map(function (x) {
          return x.c.name + ' <b>' + Math.round(x.v) + '%</b> — 목표 ' + x.c.goal + '% 대비 <b>' + (x.d >= 0 ? '+' : '') + Math.round(x.d) + '%p</b>';
        }).join(' · ') + '</div>';
    } else {
      caveHtml = '<div class="v864-rc-h"><b>🕳️ 울림 · 공명 분석</b></div>' +
        '<div class="v864-cave-note">공명 분석은 소리가 ' + Math.max(1, Math.round(n * 0.6)) + '번 이상 잡혀야 나와요 — 한 번 더 불러 봐요.</div>';
    }

    box.innerHTML =
      '<div class="v864-wow"><b>수고하셨습니다!</b><span>' + n2(S.note) + ' · ' + S.bpm + ' BPM · 같은 음 ' + n + '번</span></div>' +
      '<div class="v864-score"><div class="v864-sc"><em>' + pct + '</em><span>음정 점수</span></div>' +
        '<div class="v864-sc"><em>' + bj.matched + '/' + n + '</em><span>박자 정확</span></div>' +
        '<div class="v864-sc"><em>' + sung + '</em><span>실제로 낸 횟수</span></div></div>' +
      '<div class="v864-rc-h"><b>🎯 개수 · 박자 판정</b><em>' + n + '칸</em></div>' +
      '<div class="v864-bs">' + chips + '</div>' +
      '<div class="v864-facts">' + fact.map(function (x) { return '<p>' + x + '</p>'; }).join('') + '</div>' +
      caveHtml +
      '<div class="v864-again">' +
        '<button class="v864-big demo" type="button" id="v864DemoAgain">🔊 시범 다시 듣기</button>' +
        '<button class="v864-big" type="button" id="v864MineAgain">🎙️ 내 목소리 다시 듣기</button>' +
      '</div>';
    sparkle(box);
    chime();
  }

  function chime() {
    try {
      var f = Math.random() < 0.5 ? 'audio/chime-major-vibraphone.mp3' : 'audio/chime-major-acoustic.mp3';
      var a = new Audio(f);
      a.volume = 0.5;
      var p = a.play();
      if (p && p.catch) p.catch(function () { /* noop */ });
    } catch (e) { /* noop */ }
  }
  function sparkle(box) {
    var wrap = document.createElement('div');
    wrap.className = 'v864-spark';
    var h = '';
    for (var i = 0; i < 14; i++) {
      h += '<i style="--x:' + (6 + Math.random() * 88).toFixed(1) + '%;--d:' + (0.5 + Math.random() * 0.9).toFixed(2) + 's;--t:' + (Math.random() * 0.5).toFixed(2) + 's"></i>';
    }
    wrap.innerHTML = h;
    box.appendChild(wrap);
    setTimeout(function () { try { wrap.remove(); } catch (e) { /* noop */ } }, 2600);
  }

  /* ------------------------------------------------------------- 마이크 */
  function micOn() {
    return new Promise(function (res) {
      try {
        VP.harmony.vibrato.micOn().then(function (ok) { res(!!ok); }, function () { res(false); });
      } catch (e) { res(false); }
    });
  }
  function micOff() {
    try { if (VP.harmony.mic && VP.harmony.mic.off) VP.harmony.mic.off(); } catch (e) { /* noop */ }
  }
  function playMine() {
    var buf = null;
    try { buf = VP.harmony.vibrato.mine(); } catch (e) { buf = null; }
    if (!buf) { toast('방금 따라 부른 뒤에 다시 들을 수 있어요'); return; }
    var c = ctx(); if (!c) return;
    try { if (VP.harmony.vibrato.stop) VP.harmony.vibrato.stop(); } catch (e) { /* noop */ }
    var n = c.createBufferSource();
    n.buffer = buf;
    var g = c.createGain(); g.gain.value = 0.95;
    n.connect(g); g.connect(c.destination);
    try { n.start(c.currentTime + 0.03); } catch (e) { /* noop */ }
    LIVE.push(n);
  }
  function toast(msg) {
    try {
      if (window.YH862Toast) { window.YH862Toast(msg); return; }
      if (window.toast) { window.toast(msg); return; }
    } catch (e) { /* noop */ }
  }

  /* -------------------------------------------------------------- 이벤트 */
  function wire() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var nb = t.closest('[data-v864note]');
      if (nb) {
        var id = nb.getAttribute('data-v864note');
        var n = NOTES.filter(function (x) { return x.id === id; })[0];
        if (!n || !n.ready) return;
        S.note = id; S.phase = 'idle'; paint(); return;
      }
      var bb = t.closest('[data-v864bpm]');
      if (bb) { S.bpm = +bb.getAttribute('data-v864bpm'); paint(); return; }
      var bs = t.closest('[data-v864bpmstep]');
      if (bs) {
        S.bpm = Math.max(50, Math.min(90, S.bpm + (+bs.getAttribute('data-v864bpmstep'))));
        paint(); return;
      }
      var rb = t.closest('[data-v864reps]');
      if (rb) { S.reps = +rb.getAttribute('data-v864reps'); paint(); return; }
      if (t.closest('#v864Demo')) { demoOnly(); return; }
      if (t.closest('#v864Follow')) { startFollow(); return; }
      if (t.closest('#v864DemoAgain')) {
        playDemo().then(function (p) { if (p) markDots(p); });
        return;
      }
      if (t.closest('#v864MineAgain')) { playMine(); return; }
    }, false);
    document.addEventListener('input', function (e) {
      var t = e.target;
      if (t && t.id === 'v864BpmFine') { S.bpm = Math.max(50, Math.min(90, +t.value || 70)); paint(); }
    }, false);
  }

  /* 마이크는 화면을 떠나면 반드시 끈다 */
  function watchLeave() {
    var prev = null;
    setInterval(function () {
      var on = !!(el.host && el.host.offsetParent && document.body.contains(el.host));
      if (prev === true && on === false) {
        if (S.phase !== 'flow') { micOff(); stopAll(); if (el.pop) el.pop.classList.remove('on'); }
      }
      prev = on;
    }, 1200);
  }

  function mount() {
    var p6 = $('#hxP6');
    if (!p6 || $('#v864Vib')) return;
    var host = document.createElement('div');
    host.className = 'v864-vib';
    host.id = 'v864Vib';
    host.innerHTML = html();
    var nav = p6.querySelector('.rt-nextrow');
    if (nav) p6.insertBefore(host, nav); else p6.appendChild(host);
    el.host = host;
    paint();
  }

  /* 데일리 발성(비브라토) 문제도 같은 음원으로 시범을 들려준다 — v8.75: 3음만 */
  var BY_MIDI = { 64: 'e4', 67: 'g4', 72: 'c5' };
  function nearNote(midi) {
    if (BY_MIDI[midi]) return BY_MIDI[midi];
    var best = 'g4', bd = 99;
    Object.keys(BY_MIDI).forEach(function (k) {
      var d = Math.abs(+k - midi);
      if (d < bd) { bd = d; best = BY_MIDI[k]; }
    });
    return best;
  }
  function nearBpm(bpm) {
    var best = 70, bd = 999;
    BPMS.forEach(function (b) { var d = Math.abs(b - bpm); if (d < bd) { bd = d; best = b; } });
    return best;
  }
  function demoFor(o) {
    o = o || {};
    var note = nearNote(+o.midi || 67);
    var bpm = nearBpm(+o.bpm || 70);
    var n = Math.max(1, Math.min(16, +o.reps || 8));
    S.note = note; S.bpm = bpm; S.reps = n; paint();
    playDemo().then(function (p) {
      if (!p) return;
      for (var i = 0; i < p.n; i++) {
        (function (k) {
          setTimeout(function () { }, 0);
        })(i);
      }
    });
    return true;
  }
  function hookDaily() {
    try {
      if (!VP.harmony || !VP.harmony.vibrato || VP.harmony.vibrato.__v864) return;
      var orig = VP.harmony.vibrato.demo;
      VP.harmony.vibrato.demo = function (o) {
        if (o && o.midi) return demoFor(o);
        return orig ? orig(o) : demoOnly();
      };
      VP.harmony.vibrato.__v864 = 1;
    } catch (e) { /* noop */ }
  }

  function boot() {
    wire();
    mount();
    hookDaily();
    setInterval(function () { mount(); hookDaily(); }, 1500);
    watchLeave();
  }
  window.YH864VIB = {
    mount: mount,
    state: function () { return { note: S.note, bpm: S.bpm, reps: S.reps, phase: S.phase, guide: S.guide }; },
    note: function (id) { if (HZ[id]) { S.note = id; paint(); } return S.note; },
    bpm: function (v) { S.bpm = Math.max(50, Math.min(90, +v || 70)); paint(); return S.bpm; },
    reps: function (v) { S.reps = +v || 8; paint(); return S.reps; },
    demo: demoOnly, follow: startFollow, close: popClose,
    hz: function () { return HZ[S.note] || null; }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
