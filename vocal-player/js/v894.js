/* =========================================================================
   연호 스튜디오 v8.94 (2026-12-13) — 🎶 화음 이론 1장 위→아래 개편
   -------------------------------------------------------------------------
   정현호 님(이비 경유) 요청
     ① 옛 제목「같은 세 음, 다른 색」·3줄 설명 삭제
     ② 맨 위 — 8가지 화음의 느낌 · 구성음 · 암기 한 줄 (보기 좋게 2열)
     ③ 한자어(장3화음·단3화음·장7화음·속7화음…) → 영어 정식 표기
        (Major · Minor · Maj7 · m7 · 7th · Sus4 · Dim · Aug)
     ④ 퀴즈 버튼 바로 위에 🎹 화음 종류 터치패드 8개
     ⑤ 중복 버튼 3개(🔊 장3화음/단3화음/세븐스) 제거
   -------------------------------------------------------------------------
   theoryFor('chord') 가 이 카드를 쓰도록 index.html 에서 훅을 건다.
   ========================================================================= */
(function () {
  'use strict';
  if (window.__YH_894CARD) return;
  window.__YH_894CARD = 1;

  /* 영어 표기 + 느낌 + 구성음(근음 기준 반음) + 암기 한 줄 */
  var ROWS = [
    { q: 'maj',  n: 'Major', sym: '',      feel: '☀️ 밝고 열림',      iv: '0 · 4 · 7',
      mem: '창문 활짝 — 장3도(4)가 방을 연다' },
    { q: 'min',  n: 'Minor', sym: 'm',     feel: '🌙 어둡고 포근',    iv: '0 · 3 · 7',
      mem: '3음만 반음 내리면 커튼 철렁' },
    { q: 'maj7', n: 'Maj7',  sym: 'maj7',  feel: '🫧 세련·몽글',      iv: '0 · 4 · 7 · 11',
      mem: '메이저에 7음 한 겹 — 영화 속 아침 거실' },
    { q: 'min7', n: 'm7',    sym: 'm7',    feel: '💧 부드럽고 촉촉',  iv: '0 · 3 · 7 · 10',
      mem: '마이너에 7음 — 비 오는 재즈 바' },
    { q: 'dom7', n: '7th',   sym: '7',     feel: '✨ 긴장·다음 코드 부름', iv: '0 · 4 · 7 · 10',
      mem: '7시, 집(다음 코드)에 가고 싶다' },
    { q: 'sus4', n: 'Sus4',  sym: 'sus4',  feel: '🌫 걸려서 기다림',  iv: '0 · 5 · 7',
      mem: '3번 자리에 4번 손님 — 3음이 비켜 있다' },
    { q: 'dim',  n: 'Dim',   sym: 'dim',   feel: '🕳 불안·아슬아슬',  iv: '0 · 3 · 6',
      mem: '3음·5음 둘 다 반음 내려감 — 꺼진 전구' },
    { q: 'aug',  n: 'Aug',   sym: 'aug',   feel: '🌀 부풀어 오름',    iv: '0 · 4 · 8',
      mem: '5음이 반음 올라감 — 부푼 풍선' }
  ];
  var ROOTNAME = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  function symOf(root, r) { return ROOTNAME[((root % 12) + 12) % 12] + (r.sym || ''); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* 가운데 정렬 카드 — 위(설명) → 가운데(터치패드 자리) → 아래(퀴즈) */
  window.__YH894_THEORY = function (id) {
    if (id !== 'chord') return '';
    var root = 60;   /* 이 카드는 늘 C(도) 위에서 비교한다 — 터치패드와 같은 근음 */
    var cells = ROWS.map(function (r) {
      return '<div class="v894-ch">' +
        '<div class="v894-ch-n"><b>' + esc(r.n) + '</b><i>' + esc(symOf(root, r)) + '</i></div>' +
        '<div class="v894-ch-f">' + esc(r.feel) + '</div>' +
        '<div class="v894-ch-m">' + esc(r.mem) + '</div>' +
        '<div class="v894-ch-i">구성음 ' + esc(r.iv) + '</div>' +
        '</div>';
    }).join('');
    return '<div class="th-card v894-card">' +
      '<span class="th-kick">🎶 화음 · 이론 1장</span>' +
      '<div class="v894-chwrap">' +
        '<div class="v894-chhd"><b>8가지 화음, 이렇게 외워요</b><span>이름 · 느낌 · 암기 · 구성음</span></div>' +
        '<div class="v894-chgrid">' + cells + '</div>' +
      '</div>' +
      '<div class="v894-chpad-slot"></div>' +
      '<button class="th-go" id="dlV9TheoryGo" type="button">듣고 바로 퀴즈 5문제 →</button>' +
      '</div>';
  };

  /* 검수용 */
  window.__YH894 = { rows: ROWS, root: 60 };

  /* ======================================================================
     v8.94 — 「빠진 음 찾기」 답지: 4단계 시각+청각 시퀀스
       ① 들린 음 아르페지오(0.43초 간격, 한 음씩) → ② 들린 화음(동시)
       → ③ 빠진 음 하나(강조) → ④ 전체 화음(동시)
     그래픽(구성음 노드)이 소리에 맞춰 차례로 켜진다.
     ====================================================================== */
  var TIMERS = [];
  function clearTimers() { TIMERS.forEach(function (t) { clearTimeout(t); }); TIMERS = []; }
  function later(ms, fn) { TIMERS.push(setTimeout(fn, ms)); }
  function toneAt(midi, dur, gain) {
    if (typeof window.__yhTone === 'function') return window.__yhTone(midi, dur, gain);
    return false;
  }
  function chordAt(list, dur, gain) {
    if (typeof window.__yhChordPlay === 'function') return window.__yhChordPlay(list, dur, gain);
    return false;
  }
  function nodesOf(root) {
    return Array.prototype.slice.call((root || document).querySelectorAll('.q894-node'));
  }
  function lightsOff(root) {
    nodesOf(root).forEach(function (n) { n.classList.remove('lit', 'litmiss', 'litall'); });
  }
  /* 구성음마다 그 음만 짧게 */
  function pingNode(n) {
    if (!n) return;
    var m = +n.getAttribute('data-midi');
    var miss = n.getAttribute('data-miss') === '1';
    clearTimers();
    lightsOff(n.parentNode);
    n.classList.add(miss ? 'litmiss' : 'lit');
    toneAt(m, 1.0, 1);
    later(1100, function () { n.classList.remove('lit', 'litmiss'); });
  }

  var SEQ_GAP = 0.43, SEQ_ND = 0.6, SEQ_REST = 0.55;
  function runSeq(root) {
    var box = root || document.querySelector('.q894-mseq');
    if (!box) return false;
    var nodes = nodesOf(box);
    if (!nodes.length) return false;
    clearTimers();
    lightsOff(box);
    var heard = [], miss = [];
    nodes.forEach(function (n) { (n.getAttribute('data-miss') === '1' ? miss : heard).push(n); });
    var heardM = heard.map(function (n) { return +n.getAttribute('data-midi'); });
    var missM = miss.map(function (n) { return +n.getAttribute('data-midi'); });
    var allM = nodes.map(function (n) { return +n.getAttribute('data-midi'); });
    var at = 0.15;
    /* ① 아르페지오 — 한 음씩 또박또박 */
    heard.forEach(function (n, i) {
      later((at + i * SEQ_GAP) * 1000, function () {
        lightsOff(box); nodes.forEach(function (x) { x.classList.remove('lit', 'litmiss', 'litall'); });
        n.classList.add('lit');
        toneAt(+n.getAttribute('data-midi'), SEQ_ND, 1);
      });
    });
    /* ② 들린 화음 (동시) */
    var t2 = at + Math.max(0, heard.length - 1) * SEQ_GAP + SEQ_ND + SEQ_REST;
    later(t2 * 1000, function () {
      lightsOff(box);
      heard.forEach(function (n) { n.classList.add('lit'); });
      chordAt(heardM, 1.0, 1);
    });
    /* ③ 빠진 음 하나 */
    var t3 = t2 + 1.0 + 0.5;
    later(t3 * 1000, function () {
      lightsOff(box);
      miss.forEach(function (n) { n.classList.add('litmiss'); });
      chordAt(missM, 0.85, 1);
    });
    /* ④ 전체 화음 (동시) */
    var t4 = t3 + 0.85 + 0.45;
    later(t4 * 1000, function () {
      lightsOff(box);
      nodes.forEach(function (n) { n.classList.add('litall'); });
      chordAt(allM, 1.4, 1);
    });
    later((t4 + 1.5) * 1000, function () { lightsOff(box); });
    return true;
  }
  window.__YH894.seq = runSeq;
  window.__YH894.ping = pingNode;
  window.__YH894.seqState = function () {
    return TIMERS.length;
  };

  /* 버튼 — 문서 하나에만 걸어 두면 카드가 새로 그려져도 그대로 동작한다 */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var sb = t.closest('.q894-seq');
    if (sb) { e.preventDefault(); runSeq(sb.closest('.q894-mseq')); return; }
    var nb = t.closest('.q894-node');
    if (nb) { e.preventDefault(); pingNode(nb); }
  }, true);
})();
