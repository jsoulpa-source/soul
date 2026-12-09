/* ==========================================================================
   v8.62 · 🎢 비브라토 시범 음원 세트 + 하나·둘·셋·넷 카운트다운
   --------------------------------------------------------------------------
   정현호 님 요청 (2026-12-10, work/vibrato_1210):
     "비브라토 샘플 올렸어 — 저걸 바탕으로 비브라토가 없는 음들과 속도 샘플 만들어 줘.
      시범을 저걸로 하고, 테스트할 때도 저걸 먼저 들려주고 하나·둘·셋·넷 하고
      들어가는 그래픽도 해 준 다음에 학생이 할 수 있게 해 줘. 데일리 테스트 때도 마찬가지야."
   --------------------------------------------------------------------------
   · 음원 audio/vibrato/ : straight_*(비브라토 없음) · vib_*_{slow,mid,fast} ·
                          count4_*bpm(하나·둘·셋·넷) · demo_*(완성 시범)
   · 자유 연습실 🎢 비브라토 탭 · 집중 팝업 · 데일리 발성 퀴즈(비브라토) 모두 같은 흐름:
       ① 시범(직선음 또는 속도별 비브라토) ② 하나·둘·셋·넷 카운트 그래픽 + 클릭
       ③ 학생 차례(녹음·채점)
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH862VIB) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DIR = 'audio/vibrato/';

  /* 음 — 미5 · 솔5 · 도6 (정현호 님 12/10 원본에서 잰 세 음) */
  var NOTES = {
    mi5: { id: 'mi5', ko: '미5', midi: 76, file: 'mi5' },
    sol5: { id: 'sol5', ko: '솔5', midi: 79, file: 'sol5' },
    do6: { id: 'do6', ko: '도6', midi: 84, file: 'do6' }
  };
  /* 속도 — 16분 간격이 곧 비브라토 속도 (60·80·100 BPM) */
  var SPEEDS = {
    slow: { id: 'slow', ko: '느림', bpm: 60, gap: 250, hz: '4.0Hz' },
    mid: { id: 'mid', ko: '중간', bpm: 80, gap: 188, hz: '5.5Hz' },
    fast: { id: 'fast', ko: '빠름', bpm: 100, gap: 150, hz: '6.6Hz' }
  };
  var ST = { note: 'sol5', speed: 'mid', busy: false, audio: null, timers: [] };

  function enName(m) {
    var EN = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
    return EN[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
  }
  function koOf(m) {
    var KO = ['도', '도♯', '레', '레♯', '미', '파', '파♯', '솔', '솔♯', '라', '라♯', '시'];
    return KO[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 3);
  }
  function nearestNote(midi) {
    var best = null, bd = 99;
    Object.keys(NOTES).forEach(function (k) {
      var d = Math.abs(NOTES[k].midi - midi);
      if (d < bd) { bd = d; best = k; }
    });
    return bd <= 2 ? best : null;
  }
  function nearestSpeed(bpm) {
    var best = 'mid', bd = 999;
    Object.keys(SPEEDS).forEach(function (k) {
      var d = Math.abs(SPEEDS[k].bpm - bpm);
      if (d < bd) { bd = d; best = k; }
    });
    return best;
  }
  function vibState() {
    try { return window.VP && VP.harmony && VP.harmony.vibrato ? VP.harmony.vibrato : null; } catch (e) { return null; }
  }
  function reps() {
    var v = vibState();
    var s = v && v.state ? v.state() : null;
    return (s && s.reps) ? s.reps : 8;
  }

  /* ---------------------------------------------------------------- 재생 */
  function playFile(name, opts) {
    var o = opts || {};
    stopAudio();
    var a = new Audio();
    a.preload = 'auto';
    a.src = DIR + name + '.mp3';
    a.volume = o.vol == null ? 0.95 : o.vol;
    ST.audio = a;
    var p = a.play();
    if (p && p.catch) p.catch(function () { /* 한 번 더 누르면 재생 */ });
    return a;
  }
  function stopAudio() {
    if (ST.audio) { try { ST.audio.pause(); } catch (e) { /* noop */ } }
    ST.audio = null;
    ST.timers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
    ST.timers = [];
  }
  function straightFile() { return 'straight_' + NOTES[ST.note].file; }
  function speedFile() { return 'vib_' + NOTES[ST.note].file + '_' + ST.speed; }
  function demoFile() { return 'demo_' + ST.speed; }
  function countFile() { return 'count4_' + SPEEDS[ST.speed].bpm + 'bpm'; }

  /* -------------------------------------------------- 카운트다운 그래픽 */
  var CD = { el: null, on: false, done: null };
  function cdBuild() {
    if (CD.el) return CD.el;
    var d = document.createElement('div');
    d.className = 'v862-cd';
    d.id = 'v862Cd';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', '하나 둘 셋 넷 카운트다운');
    d.innerHTML =
      '<button class="v862-cdx" type="button" aria-label="닫기">✕</button>' +
      '<div class="v862-cdbox">' +
        '<div class="v862-cdnow" id="v862CdNow">시범을 듣고 — 하나 · 둘 · 셋 · 넷</div>' +
        '<div class="v862-dots" id="v862Dots">' +
          '<span class="v862-dot"><b>1</b><span class="ko">하나</span></span>' +
          '<span class="v862-dot"><b>2</b><span class="ko">둘</span></span>' +
          '<span class="v862-dot"><b>3</b><span class="ko">셋</span></span>' +
          '<span class="v862-dot"><b>4</b><span class="ko">넷</span></span>' +
        '</div>' +
        '<div class="v862-cdsub" id="v862CdSub">넷이 끝나면 바로 내 차례 — ‘아—’를 준비하세요</div>' +
        '<button class="v862-cdgo" id="v862CdGo" type="button" hidden>🎤 내 차례 시작</button>' +
      '</div>';
    document.body.appendChild(d);
    var x = $('.v862-cdx', d);
    if (x) x.addEventListener('click', function () { cdClose(true); });
    CD.el = d;
    return d;
  }
  function cdOpen() {
    var d = cdBuild();
    d.classList.add('on');
    CD.on = true;
    var go = $('#v862CdGo'); if (go) go.hidden = true;
    $$('#v862Dots .v862-dot', d).forEach(function (dot) { dot.classList.remove('on', 'done'); });
    var now = $('#v862CdNow'); if (now) now.textContent = '시범을 듣고 — 하나 · 둘 · 셋 · 넷';
    return d;
  }
  function cdClose(byUser) {
    var d = CD.el;
    if (d) d.classList.remove('on');
    CD.on = false;
    if (byUser) { stopAudio(); if (CD.done) { var f = CD.done; CD.done = null; f(false); } }
  }
  /* countin 클릭에 맞춰 네 원을 차례로 채운다 → 끝나면 done(true) */
  function cdRun(gapMs, done) {
    cdOpen();
    CD.done = done;
    var dots = $$('#v862Dots .v862-dot');
    var now = $('#v862CdNow');
    var k = 0, closed = false;
    function finish() {
      if (closed || !CD.on) return;
      closed = true;
      dots.forEach(function (d) { d.classList.remove('on'); d.classList.add('done'); });
      var sub = $('#v862CdSub');
      if (sub) sub.textContent = '🎤 내 차례 — ‘아—’를 같은 폭으로 흔들어 보세요';
      var f = CD.done; CD.done = null;
      cdClose(false);
      if (f) f(true);
    }
    function tick() {
      if (closed || !CD.on) return;
      dots.forEach(function (d, i) {
        d.classList.toggle('on', i === k);
        d.classList.toggle('done', i < k);
      });
      if (now) now.textContent = ['하나', '둘', '셋', '넷'][k] + ' — ' + (k < 3 ? '숨을 준비' : '바로 시작!');
      k++;
      if (k <= 3) ST.timers.push(setTimeout(tick, gapMs));
      else ST.timers.push(setTimeout(finish, gapMs));
    }
    /* 안전장치 — 어떤 이유로 박이 밀려도 카운트는 반드시 끝난다 */
    ST.timers.push(setTimeout(finish, gapMs * 4 + 500));
    tick();
  }

  var DEMO_MS = 3050;   /* speed 시범 길이(2.6초) + 여유 */

  /* ------------------------------------------------------------ 흐름 넷 */
  /* ① 직선음만 듣기 */
  function playStraight() {
    if (ST.busy) return false;
    playFile(straightFile());
    setTx('🔊 비브라토 없는 <b>' + NOTES[ST.note].ko + '</b> 직선음 — 흔들리지 않는 ‘아—’');
    return true;
  }
  /* ② 속도별 비브라토 시범만 듣기 */
  function playSpeed() {
    if (ST.busy) return false;
    playFile(speedFile());
    var sp = SPEEDS[ST.speed];
    setTx('🔊 <b>' + NOTES[ST.note].ko + '</b> · ' + sp.ko + '(16분 ' + sp.bpm + ' BPM · ' + sp.hz + ') 비브라토');
    return true;
  }
  /* ③ 완성 시범(미·솔·도) */
  function playDemo() {
    if (ST.busy) return false;
    playFile(demoFile());
    setTx('🔊 완성 시범 — 하나·둘·셋·넷 → 미 · 솔 · 도 (' + SPEEDS[ST.speed].ko + ')');
    return true;
  }
  /* ④ 시범 → 카운트 → 내 차례 (핵심) */
  function runFlow() {
    if (ST.busy) return;
    var v = vibState();
    if (!v) { setTx('비브라토 엔진을 찾지 못했어요 — 화면을 새로 열어 주세요'); return; }
    ST.busy = true;
    var n = reps();
    var sp = SPEEDS[ST.speed];
    /* 비브라토 설정을 지금 고른 음·속도로 맞춘다 (채점이 같은 기준) */
    try { v.set({ midi: NOTES[ST.note].midi, bpm: sp.bpm, reps: n }); } catch (e) { /* noop */ }
    setTx('▶ 시범 → 하나·둘·셋·넷 → 내 차례');
    /* ① 시범은 마이크와 상관없이 먼저 들려준다 */
    playFile(speedFile());
    ST.timers.push(setTimeout(function () {
      stopAudio();
      playFile(countFile(), { vol: 0.9 });
      /* ② 하나·둘·셋·넷 그래픽 → ③ 내 차례 (이때 마이크를 켠다) */
      cdRun(sp.gap, function (go) {
        if (!go) { ST.busy = false; return; }
        var dur = n * (sp.gap / 1000) + 0.45;
        var pulses = [];
        for (var i = 0; i < n; i++) pulses.push(i * sp.gap);
        var start = function (ok) {
          if (!ok) {
            setTx('🎤 마이크를 켜면 내 소리도 채점해요 — 권한을 허용해 주세요 (시범·카운트는 그대로 나와요)');
            ST.busy = false;
            return;
          }
          try { v.rec(dur, pulses); } catch (e) { /* noop */ }
          setTx('🎤 내 차례 — ‘아—’를 같은 폭으로 ' + n + '번');
          ST.timers.push(setTimeout(function () { ST.busy = false; }, dur * 1000 + 300));
        };
        if (v.micOn) v.micOn().then(start, function () { start(false); });
        else start(true);
      });
    }, DEMO_MS));
  }
  function setTx(html) {
    ['#v862VibTx', '#v862VibTx2'].forEach(function (s) {
      var el = $(s); if (el) el.innerHTML = html;
    });
  }



  /* ------------------------------------------------------------- 화면 ① */
  function waveSvg(kind) {
    var d = kind === 'straight'
      ? 'M2 17 L198 17'
      : 'M2 17 C 12 4, 22 30, 32 17 S 52 4, 62 17 S 82 30, 92 17 S 112 4, 122 17 S 142 30, 152 17 S 172 4, 182 17 L198 17';
    return '<svg viewBox="0 0 200 34" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="' + d + '"' + (kind === 'straight' ? '' : ' stroke-dasharray="60 5"') + '/></svg>';
  }
  function cardHtml() {
    var notesHtml = Object.keys(NOTES).map(function (k) {
      return '<button type="button" data-v862note="' + k + '"' + (ST.note === k ? ' class="on"' : '') + '>' +
        NOTES[k].ko + '<small>' + enName(NOTES[k].midi) + '</small></button>';
    }).join('');
    var speedsHtml = Object.keys(SPEEDS).map(function (k) {
      return '<button type="button" data-v862speed="' + k + '"' + (ST.speed === k ? ' class="on"' : '') + '>' +
        SPEEDS[k].ko + '<small>' + SPEEDS[k].hz + '</small></button>';
    }).join('');
    return '<div class="v862-card v862-vib" id="v862VibCard">' +
      '<div class="v862-hd"><span class="v862-em">' + ICO_WAVE + '</span><b>비브라토 시범 음원</b>' +
        '<span>직선음 · 속도별 · 하나 둘 셋 넷</span></div>' +
      '<div class="v862-lab">음 <em style="font-style:normal;font-weight:800;color:var(--dim)">— 정현호 님 12/10 음원에서</em></div>' +
      '<div class="v862-vgrid" id="v862VibNotes">' + notesHtml + '</div>' +
      '<div class="v862-lab">속도</div>' +
      '<div class="v862-vgrid" id="v862VibSpeeds">' + speedsHtml + '</div>' +
      '<div class="v862-wave" id="v862VibWave">' + waveSvg('vib') + '</div>' +
      '<div class="v862-row" style="margin-top:6px">' +
        '<button class="v862-btn" type="button" id="v862VibStraight">🔊 직선음</button>' +
        '<button class="v862-btn" type="button" id="v862VibSpeed">🔊 비브라토 시범</button>' +
      '</div>' +
      '<button class="v862-btn primary" type="button" id="v862VibFlow" style="width:100%;margin-top:6px;min-height:46px">' +
        '🎬 시범 → 하나·둘·셋·넷 → 내 차례</button>' +
      '<div class="v862-note" id="v862VibTx" style="margin-top:7px">시범을 먼저 듣고, 카운트 뒤에 따라 불러요 — 데일리 테스트도 같은 순서예요.</div>' +
      '</div>';
  }
  var ICO_WAVE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M3 12h2.4M18.6 12H21"/><path d="M6.6 12c1.2-5 2.4 5 3.6 0s2.4 5 3.6 0 2.4 5 3.6 0"/></svg>';

  function paintCard() {
    $$('#v862VibNotes button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v862note') === ST.note); });
    $$('#v862VibSpeeds button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v862speed') === ST.speed); });
    var w = $('#v862VibWave'); if (w) w.innerHTML = waveSvg('vib');
    var tx = $('#v862VibTx');
    if (tx) tx.innerHTML = '시범을 먼저 듣고, 카운트 뒤에 따라 불러요 — 데일리 테스트도 같은 순서예요.';
  }

  function mountPanel() {
    var p6 = $('#hxP6');
    if (p6 && !$('#v862VibCard')) {
      var host = p6.querySelector('.vb-hero');
      var div = document.createElement('div');
      div.innerHTML = cardHtml();
      var card = div.firstChild;
      if (host && host.nextSibling) p6.insertBefore(card, host.nextSibling);
      else p6.insertBefore(card, p6.firstChild);
    }
    /* 집중 팝업 — 속도 · 시범 · 시작 바로 위에 같은 흐름 */
    var box = $('#vbfBox');
    if (box && !$('#v862VibMini')) {
      var m = document.createElement('div');
      m.className = 'v862-row';
      m.id = 'v862VibMini';
      m.style.margin = '2px 0 8px';
      m.innerHTML =
        '<button class="v862-btn" type="button" id="v862MiniStraight" style="min-height:36px;font-size:12px">🔊 직선음</button>' +
        '<button class="v862-btn" type="button" id="v862MiniSpeed" style="min-height:36px;font-size:12px">🔊 시범</button>' +
        '<button class="v862-btn primary" type="button" id="v862MiniFlow" style="min-height:36px;font-size:12px">🎬 시범→카운트→내 차례</button>';
      var top = box.querySelector('.vbf-top');
      if (top && top.nextSibling) box.insertBefore(m, top.nextSibling);
      else box.appendChild(m);
    }
  }

  function wire() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var nb = t.closest('[data-v862note]');
      if (nb) { ST.note = nb.getAttribute('data-v862note'); paintCard(); return; }
      var sb = t.closest('[data-v862speed]');
      if (sb) { ST.speed = sb.getAttribute('data-v862speed'); paintCard(); return; }
      if (t.closest('#v862VibStraight') || t.closest('#v862MiniStraight')) { playStraight(); return; }
      if (t.closest('#v862VibSpeed') || t.closest('#v862MiniSpeed')) { playSpeed(); return; }
      if (t.closest('#v862VibFlow') || t.closest('#v862MiniFlow')) { runFlow(); return; }
    }, false);
  }

  /* --------------------------------------------- 데일리 발성 퀴즈(비브라토) */
  /* 기존 '따라 부르기'를 가로채 — 시범 → 하나·둘·셋·넷 → (원래 녹음) */
  function dailyFlow(btn) {
    var sp = nearestSpeed(currentBpm());
    var v = vibState();
    var q = currentQ();
    if (!v) return false;
    try { v.demo({ midi: q && q.midi, bpm: q && q.bpm, reps: q && q.reps }); } catch (e) { /* noop */ }
    var n = (q && q.reps) || 8;
    var gap = sp.gap;
    var qbpm = (q && q.bpm) || 70;
    /* 시범(16분 펄스 + 앞 카운트인)이 끝난 뒤에 우리 카운트가 시작된다 */
    var waitMs = Math.round((1.6 + n * (60 / qbpm / 4)) * 1000) + 120;
    ST.timers.push(setTimeout(function () {
      playFile('count4_' + sp.bpm + 'bpm', { vol: 0.85 });
      cdRun(gap, function (go) {
      if (!go) return;
      /* 원래 녹음 흐름으로 — 우리 훅을 잠시 끈다 */
        SKIP = true;
        try { btn.click(); } catch (e) { /* noop */ }
        setTimeout(function () { SKIP = false; }, 60);
      });
    }, waitMs));
    setTxDaily();
    return true;
  }
  var SKIP = false;
  function currentQ() {
    try { return (window.YHDailyQ && YHDailyQ.cur) ? YHDailyQ.cur : (window.Q && Q.cur ? Q.cur : null); } catch (e) { return null; }
  }
  function currentBpm() {
    var q = currentQ();
    return (q && q.bpm) ? q.bpm : 70;
  }
  function setTxDaily() {
    var h = $('#qzHint');
    if (h) h.innerHTML = '시범 → <b>하나 · 둘 · 셋 · 넷</b> → 내 차례 — 끝나면 바로 ‘아—’를 흔들어요';
  }

  /* ------------------------------------------------------------ 부팅 */
  function boot() {
    wire();
    mountPanel();
    /* 데일리 qzSing 가로채기 (비브라토 문제일 때만) */
    document.addEventListener('click', function (e) {
      if (SKIP) return;
      var b = e.target && e.target.closest ? e.target.closest('#qzSing') : null;
      if (!b) return;
      var q = currentQ();
      if (!q || q.type !== 'vibrato') return;
      e.preventDefault();
      e.stopPropagation();
      if (ST.busy) return;
      ST.busy = true;
      var sp = nearestSpeed(q.bpm || 70);
      ST.speed = sp; ST.note = nearestNote(q.midi || 67) || ST.note;
      paintCard();
      dailyFlow(b);
      setTimeout(function () { ST.busy = false; }, ((q.reps || 8) * (sp.gap / 1000) + 6) * 1000);
    }, true);
    setInterval(mountPanel, 1200);
    var n = 0, iv = setInterval(function () { mountPanel(); if (++n > 20) clearInterval(iv); }, 500);
  }
  window.YH862VIB = {
    open: runFlow, straight: playStraight, speed: playSpeed, demo: playDemo,
    note: function (k) { if (NOTES[k]) { ST.note = k; paintCard(); } return ST.note; },
    rate: function (k) { if (SPEEDS[k]) { ST.speed = k; paintCard(); } return ST.speed; },
    state: function () { return { note: ST.note, speed: ST.speed, busy: ST.busy, cd: CD.on }; },
    countdown: function (gap) { cdRun(gap || 250, function () { /* 검증용 */ }); return true; }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
