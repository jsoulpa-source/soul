/* ============================================================================
   연호 스튜디오 v9.04 — 🎶 데일리 레슨 「음정」 5번 = 항상 멜리즈마 문제
   ─────────────────────────────────────────────────────────────────────────
   · 앱의 멜리즈마 패턴(화음 및 기교 5단계의 표준 런 15개 + R&B 명인 런 8개)을
     쉬움 → 어려움 순서로 정렬해 두고, 하루에 하나씩 차례로 나오게 한다(날짜 기준 순환).
   · 속도 3단계: 천천히(0.7배) · 중간(1.0배)는 늘 열려 있고,
     빠르게(1.35배)는 멜리즈마 문제를 3번 성공하면 열린다(자물쇠 → 안내 문구).
   · 고른 속도가 시범 연주(기준음 → 런)·보기 비교 듣기·따라 부르기 템포에 그대로 쓰인다.
   · 정답·오답은 기존 데일리 채점(answerChoice → listenPts → 축 점수·진도)을 그대로 탄다.
   ============================================================================ */
(function () {
  'use strict';
  if (window.__YH_MEL904) return;
  window.__YH_MEL904 = 1;

  var NEED_FAST = 3;                 /* 빠르게 해금에 필요한 성공 횟수 */
  var K_SUCCESS = 'yhMel904ok';      /* 누적 성공 */
  var K_FIRST = 'yhMel904day';       /* 처음 시작한 날 (패턴 순환 기준) */

  /* ---------------- ① 멜리즈마 패턴 은행 — 쉬움 → 어려움 ---------------- */
  /*  kind: 'std' = 화음 및 기교 5단계 표준 런(chord 안의 idx), 'rnb' = R&B 명인 런(idx)
      notes: 2옥 도(60)에서의 반음 거리 */
  var BANK = [
    { lv: 1, kind: 'std', chord: 'maj',  idx: 2, name: '3도 꾸밈 3연음',        notes: [4, 2, 4] },
    { lv: 1, kind: 'std', chord: 'min',  idx: 2, name: '단3도 꾸밈',            notes: [3, 2, 3] },
    { lv: 1, kind: 'std', chord: 'm7',   idx: 2, name: '3음 꾸밈',              notes: [3, 2, 3, 0] },
    { lv: 2, kind: 'std', chord: 'maj',  idx: 0, name: '상행 5음 런',           notes: [0, 4, 7, 12] },
    { lv: 2, kind: 'std', chord: 'min',  idx: 0, name: '단조 상행 런',          notes: [0, 3, 7, 12] },
    { lv: 2, kind: 'std', chord: 'maj7', idx: 0, name: 'Maj7 아르페지오 런',    notes: [0, 4, 7, 11, 12] },
    { lv: 2, kind: 'std', chord: 'add9', idx: 0, name: '9th 상행 런',           notes: [0, 4, 7, 14] },
    { lv: 2, kind: 'std', chord: 'm7',   idx: 0, name: 'm7 펑크 런',            notes: [0, 3, 7, 10, 12] },
    { lv: 3, kind: 'std', chord: 'maj',  idx: 1, name: '솔에서 미끄러지기',      notes: [7, 5, 4, 2, 0] },
    { lv: 3, kind: 'std', chord: 'min',  idx: 1, name: '5도에서 내려오기',       notes: [7, 3, 2, 0] },
    { lv: 3, kind: 'std', chord: 'add9', idx: 1, name: '9th에서 미끄러지기',     notes: [14, 12, 7, 4] },
    { lv: 3, kind: 'std', chord: 'maj7', idx: 1, name: '7th에서 녹아내리기',     notes: [11, 7, 4, 0] },
    { lv: 3, kind: 'std', chord: 'm7',   idx: 1, name: '♭7에서 문지르기',        notes: [10, 9, 7, 3] },
    { lv: 4, kind: 'rnb', chord: null,   idx: 4, name: '나얼식 꺾기 3연음',      notes: [4, 5, 4, 2, 0] },
    { lv: 4, kind: 'rnb', chord: null,   idx: 0, name: '펜타토닉 6연음 폭포수',  notes: [12, 9, 7, 4, 2, 0] },
    { lv: 4, kind: 'rnb', chord: null,   idx: 2, name: '블루노트 감성 꺾기',     notes: [7, 6, 7, 3, 2, 0] },
    { lv: 4, kind: 'rnb', chord: null,   idx: 6, name: '9th 아르페지오 폭포',    notes: [14, 12, 11, 9, 7, 4, 0] },
    { lv: 4, kind: 'rnb', chord: null,   idx: 1, name: '9th → ♭7 → 5 → ♭3 → 1 하행', notes: [14, 10, 7, 3, 0] },
    { lv: 4, kind: 'rnb', chord: null,   idx: 3, name: '가스펠 엔딩 8음 런',     notes: [0, 4, 7, 11, 14, 12, 7, 12] },
    { lv: 4, kind: 'rnb', chord: null,   idx: 5, name: '유니슨 점프 런',        notes: [0, 7, 4, 9, 5, 11, 12] },
    { lv: 4, kind: 'rnb', chord: null,   idx: 7, name: '꺾기 하행 런',           notes: [0, -1, 0, -2, -1, 0, 1, 0, -1, -2, -3, -4, -5] }
  ];
  var TIER = { 1: '쉬움', 2: '보통', 3: '조금 어려움', 4: '어려움' };

  /* ---------------- ② 속도 3단계 ---------------- */
  var SPD = {
    slow: { r: 0.7, name: '천천히', em: '🐢' },
    mid: { r: 1.0, name: '중간', em: '🚶' },
    fast: { r: 1.35, name: '빠르게', em: '🐇' }
  };
  var SPD_KEYS = ['slow', 'mid', 'fast'];
  function successCount() { try { return Math.max(0, parseInt(localStorage.getItem(K_SUCCESS) || '0', 10) || 0); } catch (e) { return 0; } }
  function addSuccess() { try { localStorage.setItem(K_SUCCESS, String(successCount() + 1)); } catch (e) { /* noop */ } }
  function fastOpen() { return successCount() >= NEED_FAST; }
  function savedSpd() {
    var v = '';
    try { v = localStorage.getItem('yhMel904spd') || ''; } catch (e) { v = ''; }
    if (!SPD[v]) v = 'mid';
    if (v === 'fast' && !fastOpen()) v = 'mid';
    return v;
  }
  function saveSpd(k) { try { localStorage.setItem('yhMel904spd', k); } catch (e) { /* noop */ } }

  /* ---------------- ③ 오늘의 패턴 (날짜 기준 순환) ---------------- */
  function dayKey() {
    try { if (typeof todayKey === 'function') return todayKey(); } catch (e) { /* noop */ }
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function dayNum(s) {
    var p = String(s).split('-');
    return Math.round(Date.UTC(+p[0], (+p[1]) - 1, +p[2]) / 86400000);
  }
  function firstDay() {
    var v = '';
    try { v = localStorage.getItem(K_FIRST) || ''; } catch (e) { v = ''; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) {
      v = dayKey();
      try { localStorage.setItem(K_FIRST, v); } catch (e) { /* noop */ }
    }
    return v;
  }
  function todayIndex() {
    var d = dayNum(dayKey()) - dayNum(firstDay());
    if (!isFinite(d) || d < 0) d = 0;
    return d % BANK.length;
  }

  /* ---------------- ④ 계이름 표기 ---------------- */
  var NAMES = ['도', '도♯', '레', '미♭', '미', '파', '파♯', '솔', '솔♯', '라', '시♭', '시'];
  function noteName(off) {
    var o = +off, up = 0, dn = 0;
    while (o >= 12) { o -= 12; up++; }
    while (o < 0) { o += 12; dn++; }
    return NAMES[o] + (up ? '↑'.repeat(up) : '') + (dn ? '↓'.repeat(dn) : '');
  }
  function lab(notes) {
    var n = notes || [];
    if (n.length <= 6) return n.map(noteName).join(' → ');
    return n.slice(0, 3).map(noteName).join(' → ') + ' → … → ' + n.slice(-3).map(noteName).join(' → ');
  }
  function contour(notes) {
    var up = 0, dn = 0;
    for (var i = 1; i < notes.length; i++) { if (notes[i] > notes[i - 1]) up++; else if (notes[i] < notes[i - 1]) dn++; }
    if (up && !dn) return '상행';
    if (dn && !up) return '하행';
    if (up && dn) return '오르내림';
    return '같은 음';
  }
  function same(a, b) { return a.length === b.length && a.every(function (v, i) { return v === b[i]; }); }

  /* 정답과 '비슷하지만 다른' 보기 3개 */
  function variants(notes) {
    var out = [], push = function (n) {
      if (!n || n.length < 2) return;
      for (var i = 1; i < n.length; i++) if (n[i] === n[i - 1]) return;   /* 붙은 같은 음은 멜로디가 아니다 */
      if (notes.indexOf && same(n, notes)) return;
      for (var j = 0; j < out.length; j++) if (same(out[j], n)) return;
      out.push(n);
    };
    push(notes.slice().reverse());
    push(notes.map(function (v, i) { return i === notes.length - 1 ? v + (v >= 7 ? -2 : 2) : v; }));
    push(notes.map(function (v, i) { return i === 0 ? v + (v >= 7 ? -2 : 2) : v; }));
    if (notes.length >= 3) push(notes.map(function (v, i) { return i === 1 ? v + 1 : v; }));
    if (notes.length >= 4) push(notes.map(function (v, i) { return i === 2 ? v - 1 : v; }));
    /* 그래도 모자라면 다른 패턴을 빌려 온다 (흐름이 확실히 다른 것) */
    for (var k = 0; k < BANK.length && out.length < 3; k++) push(BANK[k].notes.slice());
    return out.slice(0, 3);
  }

  /* ---------------- ⑤ 문제 만들기 ---------------- */
  function buildQ(idx) {
    var i = (idx == null) ? todayIndex() : Math.max(0, Math.min(BANK.length - 1, idx | 0));
    var p = BANK[i];
    var notes = p.notes.slice();
    var opts = [{ n: notes }].concat(variants(notes).map(function (n) { return { n: n }; }));
    /* 정답 위치를 날짜로 섞는다(매일 같은 자리면 외워 버린다) */
    var order = [], k = i;
    for (var j = 0; j < opts.length; j++) order.push(j);
    var seed = dayNum(dayKey()) * 31 + i * 7;
    for (var q = order.length - 1; q > 0; q--) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      var r = seed % (q + 1), t = order[q]; order[q] = order[r]; order[r] = t;
    }
    var ans = order.indexOf(0);
    var q2 = {
      axis: 'pitch', type: 'melisma', diff: 3,   /* diff=3 → 듣기 3회까지(100·95·90점) */
      listens: 0, tries: 0, score: 0,
      mel: { index: i, total: BANK.length, lv: p.lv, name: p.name, kind: p.kind, chord: p.chord, idx: p.idx, notes: notes },
      spd: savedSpd(),
      options: order.map(function (oi) {
        var nn = opts[oi].n;
        return { label: lab(nn), sub: nn.length + '음 · ' + contour(nn), notes: nn };
      }),
      ans: ans,
      prompt: '들린 <b>멜리즈마</b>를 그대로 고르세요',
      sub: '오늘의 패턴 #' + (i + 1) + '/' + BANK.length + ' · ' + TIER[p.lv] + ' · ' + notes.length + '음',
      explain: '정답은 <b>' + lab(notes) + '</b> — ' + p.name + '이에요. ' +
        '기준음(2옥 도)에서 ' + notes.length + '음이 ' + contour(notes) + '으로 흐르는 런이에요.'
    };
    q2.melIndex = i;
    return q2;
  }
  function buildQFromIndex(k) { return buildQ(k); }

  /* ---------------- ⑥ 소리: 고른 속도로 기준음 → 런 ---------------- */
  function R() { var k = SPD[savedSpd()] ? savedSpd() : 'mid'; return SPD[k].r; }
  function toneAt(midi, dur, when, vel) {
    try {
      if (typeof tone === 'function') { tone(midi, dur, when, vel == null ? 1 : vel); return true; }
      if (window.VP && VP.harmony && VP.harmony.preview) {
        /* tone() 이 없는 극단 상황 — 화음 프리뷰의 단음으로 대신 */
        if (typeof actx === 'function') actx();
        return false;
      }
    } catch (e) { /* noop */ }
    return false;
  }
  function playRun(notes, spdKey, withRef) {
    var r = SPD[spdKey] ? SPD[spdKey].r : R();
    var c = null;
    try { if (typeof actx === 'function') c = actx(); } catch (e) { c = null; }
    if (!c) return false;
    var t0 = c.currentTime + 0.08;           /* tone() 의 at 은 오디오 시계의 절대 시간 */
    var gap = 0.5 / r;                      /* 음 사이 간격 — 속도가 빠르면 촘촘히 */
    var at = t0;
    if (withRef) {
      toneAt(60, 0.6 / Math.max(0.85, r), t0, 0.72);
      at = t0 + 0.95 / Math.max(0.85, r);    /* 기준음 뒤 잠깐 쉬고 런 */
    }
    notes.forEach(function (o, i) {
      var last = i === notes.length - 1;
      toneAt(60 + o, (last ? 0.95 : 0.5) / r, at, last ? 0.95 : 0.85);
      at += gap;
    });
    return true;
  }

  /* ---------------- ⑦ 문제 화면 ---------------- */
  function spdChips(q) {
    return '<div class="mel904-spd" role="group" aria-label="멜리즈마 속도">' +
      SPD_KEYS.map(function (k) {
        var d = SPD[k], on = (q.spd || savedSpd()) === k, lock = (k === 'fast' && !fastOpen());
        return '<button type="button" class="mel904-chip' + (on ? ' on' : '') + (lock ? ' lock' : '') +
          '" data-melspd904="' + k + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<em>' + d.em + '</em><b>' + d.name + '</b>' +
          (lock ? '<i class="mel904-lock">🔒</i>' : '') + '</button>';
      }).join('') + '</div>';
  }
  function spdNote() {
    if (fastOpen()) return '원하는 속도를 골라요 — 빠르게도 열렸어요!';
    var n = successCount();
    return '조금 더 연습하면 <b>빠르게</b>가 열려요 · 성공 ' + Math.min(n, NEED_FAST) + '/' + NEED_FAST;
  }
  function melHtml(q) {
    var m = q.mel || { name: '', notes: [], index: 0, total: BANK.length, lv: 3 };
    var opts = (q.options || []).map(function (o, i) {
      return '<button class="qz-opt sub" type="button" data-opt="' + i + '"><b>' + o.label + '</b><em>' + o.sub + '</em></button>';
    }).join('');
    return '<div class="qz qz-name qz-mel904">' +
      '<div class="qz-kick"><span>🎶 멜리즈마 · 음정 5번</span><span>오늘의 패턴 #' + (m.index + 1) + '/' + m.total + '</span></div>' +
      '<h2 class="qz-q">' + q.prompt + '<small>' + q.sub + '</small></h2>' +
      '<div class="mel904-tier"><span>' + TIER[m.lv] + '</span><b>' + (m.name || '멜리즈마 런') + '</b></div>' +
      spdChips(q) +
      '<div class="mel904-spdn" id="mel904Spdn">' + spdNote() + '</div>' +
      '<div class="qz-listen"><button class="qz-play" id="qzPlay" type="button">🔊 듣기</button>' +
      '<button class="qz-rep" id="mel904Rep" type="button" aria-label="같은 소리 3번 듣기">🔁 3번</button>' +
      '<span class="qz-note" id="qzNote">기준음 → 멜리즈마 · 한 번 듣고 맞히면 100점</span></div>' +
      '<div class="qz-opts one">' + opts + '</div>' +
      '<div class="mel904-pv" hidden>' +
        '<span class="mel904-pvt">보기 다시 듣기</span>' +
        (q.options || []).map(function (o, i) {
          return '<button type="button" class="mel904-pvb" data-pv904="' + i + '">▶ ' + (i + 1) + '번</button>';
        }).join('') +
        '<button type="button" class="mel904-follow" id="mel904Follow">🎤 화음 5단계에서 따라 부르기</button>' +
      '</div>' +
      '</div>';
  }

  /* ---------------- ⑧ 배선 ---------------- */
  function paintChips(q, host) {
    var box = host.querySelector('.mel904-spd');
    if (!box) return;
    box.outerHTML = spdChips(q);
    wireChips(q, host);
    var n = host.querySelector('#mel904Spdn');
    if (n) n.innerHTML = spdNote();
  }
  function wireChips(q, host) {
    var box = host.querySelector('.mel904-spd');
    if (!box || box.__w) return;
    box.__w = 1;
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-melspd904]') : null;
      if (!b) return;
      var k = b.getAttribute('data-melspd904');
      if (k === 'fast' && !fastOpen()) {
        var n = successCount();
        try { if (typeof toast === 'function') toast('🔒 빠르게는 조금 더 연습하면 열려요 — 성공 ' + Math.min(n, NEED_FAST) + '/' + NEED_FAST); } catch (e2) { /* noop */ }
        return;
      }
      q.spd = k; saveSpd(k);
      paintChips(q, host);
      playRun((q.mel || {}).notes || [], k, true);
    });
  }
  function runLen(notes, spdKey) {
    var r = SPD[spdKey] ? SPD[spdKey].r : R();
    return 0.95 / Math.max(0.85, r) + notes.length * (0.5 / r) + 0.5;
  }
  function wireMel(q, host) {
    wireChips(q, host);
    var rep = host.querySelector('#mel904Rep');
    if (rep && !rep.__w) {
      rep.__w = 1;
      rep.addEventListener('click', function () {
        var notes = (q.mel || {}).notes || [];
        var gap = Math.round(runLen(notes, q.spd || savedSpd()) * 1000);
        for (var k = 0; k < 3; k++) {
          (function (d) { setTimeout(function () { if (typeof Q === 'undefined' || Q.cur === q) playRun(notes, q.spd || savedSpd(), true); }, d); })(k * gap);
        }
        var nt = host.querySelector('#qzNote');
        if (nt) nt.textContent = '같은 소리를 3번 들려줘요';
      });
    }
    var pv = host.querySelector('.mel904-pv');
    if (pv) {
      pv.addEventListener('click', function (e) {
        var t = e.target;
        var b = t.closest ? t.closest('[data-pv904]') : null;
        if (b) {
          var i = +b.getAttribute('data-pv904');
          var o = (q.options || [])[i];
          if (o && o.notes) playRun(o.notes, q.spd || savedSpd(), true);
          return;
        }
        if (t.closest && t.closest('#mel904Follow')) followPractice(q);
      });
    }
  }
  /* 답을 고르면: 보기 다시 듣기 줄을 열고, 빠르게 해금 카운트 */
  function afterPick(q, host) {
    var pv = host.querySelector('.mel904-pv');
    if (pv) pv.hidden = false;
    if (q.__mel904counted) return;
    q.__mel904counted = 1;
    if (q.__pick === q.ans) {
      var before = fastOpen();
      addSuccess();
      if (!before && fastOpen()) {
        try { if (typeof toast === 'function') toast('🔓 빠르게 단계가 열렸어요! 이제 3단계 모두 고를 수 있어요'); } catch (e) { /* noop */ }
      }
      paintChips(q, host);
    }
  }
  /* 따라 부르기 — 화음 및 기교 5단계의 같은 멜리즈마 런 + 같은 속도로 이동 */
  function followPractice(q) {
    var m = q.mel || {};
    var spd = SPD[q.spd || savedSpd()] ? (q.spd || savedSpd()) : 'mid';
    var rate = ({ slow: '0.5', mid: '1', fast: '1.5' })[spd] || '1';
    try {
      if (typeof openHarmony !== 'function') { if (typeof toast === 'function') toast('화음 화면을 열 수 없어요'); return; }
      openHarmony(5, function () {
        try {
          if (m.kind === 'std' && m.chord && window.VP && VP.harmony && VP.harmony.mel) VP.harmony.mel(m.chord);
        } catch (e) { /* noop */ }
        setTimeout(function () {
          try {
            var sel = m.kind === 'rnb'
              ? '#hxMelRnb [data-mel-i="' + m.idx + '"]'
              : '#hxMelList [data-mel-i="' + m.idx + '"]';
            var item = document.querySelector(sel);
            if (item) item.click();
            var sp = document.querySelector('#hxMelSpd [data-melspd="' + rate + '"]');
            if (sp) sp.click();
          } catch (e) { /* noop */ }
        }, 260);
      });
    } catch (e) { /* noop */ }
  }

  /* ---------------- ⑨ 기존 엔진에 끼우기 ---------------- */
  function ready() {
    return typeof qHtml === 'function' && typeof playQuestion === 'function' && typeof renderQuestion === 'function';
  }
  function install() {
    if (!ready()) { setTimeout(install, 120); return; }

    var _q = qHtml;
    qHtml = function (q) {
      if (q && q.type === 'melisma') { q.cols = 1; q.listen = true; return melHtml(q); }
      return _q(q);
    };

    var _p = playQuestion;
    playQuestion = function (q, free) {
      if (q && q.type === 'melisma') {
        if (!free) q.listens = (+q.listens || 0) + 1;
        return playRun((q.mel || {}).notes || [], q.spd || savedSpd(), true);
      }
      return _p(q, free);
    };

    var _r = renderQuestion;
    renderQuestion = function (q) {
      _r(q);
      try {
        if (q && q.type === 'melisma') {
          var host = document.querySelector('#dlV9Body .qz-mel904');
          if (host) {
            wireMel(q, host);
            /* 보기를 고르면 보기 다시 듣기 줄 열기 · 빠르게 해금 카운트 */
            var opts = host.querySelectorAll('.qz-opt');
            Array.prototype.forEach.call(opts, function (b) {
              b.addEventListener('click', function () { setTimeout(function () { afterPick(q, host); }, 30); });
            });
          }
        }
      } catch (e) { /* noop */ }
    };

    /* 오답 노트에 담긴 멜리즈마 문제는 '그 패턴 그대로' 다시 나오게 (spec 에 패턴 번호를 남긴다) */
    if (typeof specOf === 'function') {
      var _sp = specOf;
      specOf = function (q) {
        var sp = _sp(q);
        try { if (q && q.type === 'melisma' && q.mel) { sp.mel = q.mel.index; sp.lv = 3; } } catch (e) { /* noop */ }
        return sp;
      };
    }
    if (typeof revId === 'function') {
      var _ri = revId;
      revId = function (q) {
        try { if (q && q.type === 'melisma' && q.mel) return ['pitch', 'melisma', 3, q.mel.index].join('|'); } catch (e) { /* noop */ }
        return _ri(q);
      };
    }
    if (typeof rebuildQ === 'function') {
      var _rb = rebuildQ;
      rebuildQ = function (it) {
        try {
          if (it && it.spec && it.spec.type === 'melisma' && it.spec.mel != null) return buildQFromIndex(it.spec.mel);
        } catch (e) { /* noop */ }
        return _rb(it);
      };
    }

    /* 5번 자리 = 멜리즈마. 복습이 섞여도 마지막(5번)은 멜리즈마로 고정한다. */
    var _s = startAxis;
    startAxis = function (id) {
      var r = _s.apply(this, arguments);
      try {
        if (id === 'pitch' && Q && Q.queue && Q.queue.length >= 5) {
          var mq = buildQ();
          /* 이미 큐에 멜리즈마가 있으면 뺀다(재시작·추가 연습) */
          for (var i = Q.queue.length - 1; i >= 0; i--) if (Q.queue[i] && Q.queue[i].type === 'melisma') Q.queue.splice(i, 1);
          while (Q.queue.length < 5) Q.queue.push(mq);      /* 자리가 비면 채운다 */
          Q.queue[4] = mq;
        }
      } catch (e) { /* noop */ }
      return r;
    };

    /* 오늘의 멜리즈마 정보 창구 (검수·디버그용) */
    window.YHMEL904 = {
      bank: function () { return BANK.map(function (p, i) { return { i: i, lv: p.lv, name: p.name, notes: p.notes.slice() }; }); },
      today: function () { var q = buildQ(); return { index: q.mel.index, total: q.mel.total, name: q.mel.name, notes: q.mel.notes, ans: q.ans, options: q.options.map(function (o) { return o.label; }), spd: q.spd }; },
      fastOpen: fastOpen, success: successCount, need: NEED_FAST,
      resetSuccess: function () { try { localStorage.removeItem(K_SUCCESS); } catch (e) { /* noop */ } },
      play: function () { var q = buildQ(); return playRun(q.mel.notes, q.spd, true); },
      follow: followPractice
    };
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') install();
  else document.addEventListener('DOMContentLoaded', install);
  setTimeout(install, 900);   /* 늦게 정의되는 경우 대비 */
})();
