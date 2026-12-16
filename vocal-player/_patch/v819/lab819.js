/* =========================================================================
   v8.19 · 비밀 발성 연구실 — 화면 다듬기 (런타임 패치 · 암호문은 그대로)
     ① 실시간 3D 비교 팝업 — ▶ 시작 · ⏹ 끄기 위에 「🔊 가수 소리 듣기」
     ② 비교표 — 제목·분석 구간 줄 정리, 동굴 색 · 나/가수 칸 구분, 큰 글씨
     ③ 성악 정석 스튜디오 — 중복 문구 제거, 듣기 버튼 5쌍, 🎵 플레이어에 추가
   ========================================================================= */
(function () {
  if (window.__LAB819) return;
  window.__LAB819 = 1;

  var NOTE = ['도', '도♯', '레', '레♯', '미', '파', '파♯', '솔', '솔♯', '라', '라♯', '시'];
  var CAVE_RE = [/상악/, /전두/, /나비/, /휘슬/];
  var LBL_S = ['▶ 가수 전체 음원', '▶ 가수 상악만', '▶ 가수 전두만', '▶ 가수 나비굴만', '▶ 가수 휘슬만'];
  var LBL_M = ['▶ 내 음원', '▶ 내 상악만', '▶ 내 전두만', '▶ 내 나비굴만', '▶ 내 휘슬만'];

  /* ---------------------------------------------------------------- 도구 */
  function t(el) { return ((el && el.textContent) || '').replace(/\s+/g, ' ').trim(); }
  function A(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function noteOf(hz) {
    hz = +hz;
    if (!hz || hz < 20) return '';
    var m = Math.round(69 + 12 * Math.log2(hz / 440));
    var pc = ((m % 12) + 12) % 12;
    return (Math.floor(m / 12) - 3) + '옥 ' + NOTE[pc];
  }
  function visible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    var r = el.getBoundingClientRect();
    return r.width > 3 && r.height > 3;
  }
  function hideEl(el) { if (el && el.style.display !== 'none') el.style.display = 'none'; }
  function guard(el, want) {
    if (!el || !want) return;
    if (el.__v819want !== want) {
      el.__v819want = want;
      try { if (el.__v819mo) el.__v819mo.disconnect(); } catch (e) { /* noop */ }
      try {
        el.__v819mo = new MutationObserver(function () { if (t(el) !== want) el.textContent = want; });
        el.__v819mo.observe(el, { childList: true, characterData: true, subtree: true });
      } catch (e) { /* noop */ }
    }
    if (t(el) !== want) el.textContent = want;
  }

  /* -------------------------------------------------- ② 제목·안내 줄 정리 */
  function hideAnalysis(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, hits = [];
    while ((n = w.nextNode())) {
      if (n.nodeValue && n.nodeValue.indexOf('분석 구간') >= 0) hits.push(n);
    }
    hits.forEach(function (node) {
      var el = node.parentElement, i;
      for (i = 0; i < 5 && el && el !== root; i++) {
        var tag = el.tagName;
        if (tag === 'P' || tag === 'DIV' || tag === 'LI' || tag === 'TD' || tag === 'SECTION') break;
        el = el.parentElement;
      }
      if (!el || el === root || el === document.body) return;
      if (t(el).length > 140) return;      /* 큰 블록은 건드리지 않는다 */
      hideEl(el);
    });
  }

  /* 「📊 내 소리 vs …」 제목 — 지운다 (내 기본음은 남긴다) */
  function hideEqTitle(root) {
    A('.vs-eqhd', root).forEach(function (hd) {
      Array.prototype.slice.call(hd.children).forEach(function (ch) {
        var s = t(ch);
        if (/내 소리\s*vs/.test(s) && s.indexOf('내 기본음') < 0) hideEl(ch);
      });
    });
    A('[class*="eqhd"],[class*="eq-hd"],[class*="eqhead"]', root).forEach(function (hd) {
      if (hd === document.body) return;
      Array.prototype.slice.call(hd.children).forEach(function (ch) {
        var s = t(ch);
        if (/내 소리\s*vs/.test(s) && s.indexOf('내 기본음') < 0) hideEl(ch);
      });
    });
    /* 클래스가 달라도 — 제목 글자만 지우고 내 기본음은 남긴다 */
    A('div,p,span,li', root).forEach(function (el) {
      var txt = t(el);
      if (txt.indexOf('내 소리 vs') < 0 || txt.length > 90) return;
      var blanked = false, i, n;
      for (i = 0; i < el.childNodes.length; i++) {
        n = el.childNodes[i];
        if (n.nodeType === 3 && /내 소리\s*vs/.test(n.nodeValue)) { n.nodeValue = ''; blanked = true; }
      }
      if (blanked) return;
      if (el.childElementCount <= 1 && txt.indexOf('내 기본음') < 0) hideEl(el);
    });
  }

  /* 내 기본음 526 Hz → 내 기본음 3옥 도 */
  function fixF0(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, hits = [];
    while ((n = w.nextNode())) {
      if (n.nodeValue && n.nodeValue.indexOf('내 기본음') >= 0 && /내 기본음\s*[\d,]+\s*Hz/i.test(n.nodeValue)) hits.push(n);
    }
    hits.forEach(function (node) {
      var m = node.nodeValue.match(/내 기본음\s*([\d,]+)\s*Hz/i);
      if (!m) return;
      var note = noteOf(+m[1].replace(/,/g, ''));
      if (!note) return;
      node.nodeValue = node.nodeValue.replace(m[0], '내 기본음 ' + note);
    });
  }

  /* ------------------------------------ ② 동굴 표 — 동굴 색 · 나/가수 구분 */
  function markRow(r) {
    if (!r) return false;
    var ks = r.children;
    if (!ks || ks.length < 4) return false;
    var nm = t(ks[0]), idx = -1, i;
    for (i = 0; i < CAVE_RE.length; i++) { if (CAVE_RE[i].test(nm)) { idx = i; break; } }
    if (idx < 0) return false;
    ks[0].classList.add('v819-c' + idx);
    ks[1].classList.add('v819-me');
    ks[2].classList.add('v819-sg');
    r.classList.add('v819-rowx');
    return true;
  }
  function markHead(hd) {
    if (!hd || hd.getAttribute('data-v819') === '1') return false;
    var ks = hd.children;
    if (!ks || ks.length < 4) return false;
    hd.setAttribute('data-v819', '1');
    hd.classList.add('v819-headx');
    ks[1].classList.add('v819-hme');
    ks[2].classList.add('v819-hsg');
    return true;
  }
  function markTables(root) {
    var done = false;
    A('.eq-head', root).forEach(function (hd) {
      markHead(hd);
      var nx = hd.nextElementSibling, n = 0;
      while (nx && n < 6 && markRow(nx)) { nx = nx.nextElementSibling; n++; }
      if (!n) markTableOf(hd);
      done = true;
    });
    if (done) { markPopRes(root); return; }
    /* 클래스 이름이 달라도 — 「동굴 · 나 · 가수 · 차이」 머리줄을 찾아 표시 */
    A('div,tr', root).forEach(function (el) {
      var ks = el.children;
      if (!ks || ks.length !== 4) return;
      if (t(ks[0]) !== '동굴' || t(ks[1]) !== '나' || t(ks[2]) !== '가수' || t(ks[3]) !== '차이') return;
      markHead(el);
      var nx = el.nextElementSibling, n = 0;
      while (nx && n < 6 && markRow(nx)) { nx = nx.nextElementSibling; n++; }
      if (!n) markTableOf(el);
      done = true;
    });
    if (done) markPopRes(root);
  }
  /* 진짜 <table> 로 그려진 경우 — tbody 줄들을 표시한다 */
  function markTableOf(hd) {
    var tb = null;
    try { tb = hd.closest('table'); } catch (e) { tb = null; }
    if (!tb) return false;
    var rows = tb.querySelectorAll('tbody tr');
    if (!rows.length) rows = tb.querySelectorAll('tr');
    var n = 0;
    Array.prototype.forEach.call(rows, function (r) { if (r !== hd && markRow(r)) n++; });
    return n > 0;
  }
  /* 표를 감싼 칸에 표시 — 결과 버튼·안내 글씨를 키우는 데 쓴다 */
  function markPopRes(root) {
    var hd = root.querySelector('.v819-headx');
    if (!hd) return;
    var box = hd.parentElement;
    if (box && box !== document.body && !box.classList.contains('v819-popres')) box.classList.add('v819-popres');
  }

  /* ------------------------------- ① 팝업 — 시작/끄기 위 「가수 소리 듣기」 */
  function findStartStop() {
    var st = null, sp = null;
    A('button,[role="button"]').forEach(function (b) {
      var s = t(b);
      if (!st && /^▶\s*(다시\s*)?시작/.test(s)) st = b;
      if (!sp && /^⏹\s*끄기/.test(s)) sp = b;
    });
    if (!st || !sp) return null;
    var row = st.parentElement, guardN = 0;
    while (row && !row.contains(sp) && guardN++ < 10) row = row.parentElement;
    if (!row || row === document.body || row === document.documentElement) row = st.parentElement;
    return { st: st, sp: sp, row: row };
  }
  function popupRoot(f) {
    var el = f.row;
    var dlg = null;
    try { dlg = el.closest('[role="dialog"], [aria-modal="true"], [class*="modal"], [class*="Modal"]'); } catch (e) { /* noop * */ }
    return dlg || el.parentElement || document.body;
  }
  function flash(b, msg, on) {
    if (!b) return;
    if (!b.__v819txt) b.__v819txt = b.textContent;
    b.textContent = msg;
    if (on) b.classList.add('on'); else b.classList.remove('on');
    clearTimeout(b.__v819tm);
    b.__v819tm = setTimeout(function () {
      b.textContent = b.__v819txt;
      b.classList.remove('on');
    }, 1900);
  }
  function isMine(b) {
    if (!b) return false;
    if (b.classList && b.classList.contains('v819-listen')) return true;
    try { return !!b.closest('.v819-listen'); } catch (e) { return false; }
  }
  function singerPlay(root) {
    /* 1) 화면에 보이는 ‘가수 원곡 / 가수 음원’ 버튼 */
    var cands = A('[data-play]', root).filter(function (b) { return visible(b) && !isMine(b); });
    if (cands.length) { cands[0].click(); return true; }
    var vis = A('button,[role="button"]', root).filter(function (b) {
      var s = t(b);
      return visible(b) && !isMine(b) && /가수/.test(s) && /(원곡|음원|목소리|듣기|재생)/.test(s) && !/내\s*(원곡|음원|목소리|소리)/.test(s);
    });
    if (vis.length) { vis[0].click(); return true; }

    /* 2) 연구실 API — 지금 비교 중인 가수의 원곡 클립을 그대로 재생 */
    var L = window.__LAB;
    if (L) {
      try {
        var a = L.activeStage && L.activeStage();
        if (a && a.cid && L.play) { L.play(a.cid); return true; }
      } catch (e) { /* noop */ }
      try {
        var tg = L.target && L.target();
        if (tg && tg.singerId && L.play) {
          L.play(tg.stageKey ? (tg.singerId + '-' + tg.stageKey) : tg.singerId);
          return true;
        }
      } catch (e) { /* noop */ }
    }

    /* 3) 화면에 있는(숨은) 버튼이라도 가수 재생이면 */
    var hid = A('[data-play],button', root).filter(function (b) {
      var s = t(b);
      return !isMine(b) && /가수/.test(s) && /(원곡|음원|목소리|듣기|재생)/.test(s) && !/내\s*(원곡|음원|목소리|소리)/.test(s);
    });
    if (hid.length) { hid[0].click(); return true; }

    /* 4) 화면 어딘가의 가수 재생 버튼 */
    var any = A('[data-play]').filter(function (b) { return visible(b) && !isMine(b) && !root.contains(b); });
    if (any.length) { any[0].click(); return true; }
    return false;
  }
  function addListen(f) {
    if (!f || !f.row) return;
    var row = f.row;
    /* 다른 곳에 남은 버튼은 정리 (한 번만 뜨게) */
    A('.v819-listen').forEach(function (x) {
      if (!row.contains(x) && x.parentNode) x.parentNode.removeChild(x);
    });
    if (row.querySelector('.v819-listen')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'v819-listen';
    b.setAttribute('aria-label', '녹음 전에 가수 소리 먼저 듣기');
    b.textContent = '🔊 가수 소리 듣기';
    b.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      var root = popupRoot(f);
      var ok = false;
      try { ok = singerPlay(root); } catch (e) { ok = false; }
      if (ok) flash(b, '🔊 가수 소리 재생 중…', true);
      else flash(b, '가수 소리를 찾지 못했어요');
    }, true);
    /* 시작·끄기 버튼줄의 첫 칸으로 — 한 줄을 다 쓰고 그 아래에 두 버튼이 오게 */
    try {
      var cs = getComputedStyle(row);
      if (cs && cs.display.indexOf('flex') >= 0 && cs.flexWrap === 'nowrap') row.style.flexWrap = 'wrap';
    } catch (e) { /* noop */ }
    try {
      if (row.firstChild) row.insertBefore(b, row.firstChild);
      else row.appendChild(b);
    } catch (e) { /* noop */ }
  }

  /* ------------------------------------ ③ 스튜디오 — 가수 클립 머리 정리 */
  function stageOnly() {
    var stg = document.getElementById('vsStage');
    var s = stg ? t(stg) : '';
    if (!s) return '';
    var parts = s.split('·');
    return parts[parts.length - 1].trim();
  }
  function tidyHead(res) {
    var stg = document.getElementById('vsStage');
    if (stg) hideEl(stg);                        /* 제목 아래 중복 문구 제거 */
    var hd = res.querySelector('.vs-singhd');
    if (!hd) return;
    var b = hd.querySelector('b');
    var stg2 = stageOnly();
    if (b) { guard(b, stg2 || '원곡'); if (!stg2) hideEl(b); else b.style.display = ''; }
    var first = hd.firstChild;
    if (first && first.nodeType === 3 && first.nodeValue.indexOf('가수 실제 원곡 클립') < 0) {
      first.nodeValue = stg2 ? '🎧 가수 실제 원곡 클립 · ' : '🎧 가수 실제 원곡 클립 ';
    }
  }

  /* ------------------------------------- ③ 스튜디오 — 듣기 버튼 5쌍 배치 */
  function orderBy(list, attr) {
    var arr = list.slice();
    var ok = arr.length > 0 && arr.every(function (b) { return b.hasAttribute(attr) && !isNaN(+b.getAttribute(attr)); });
    if (ok) arr.sort(function (a, b) { return (+a.getAttribute(attr)) - (+b.getAttribute(attr)); });
    return arr;
  }
  function pairButtons(res) {
    var wrap = res.querySelector('.v819-pairs');
    var sing = res.querySelector('.vs-singplay');
    var mine = null;
    A('.vs-myplay', res).forEach(function (b) {
      if (!mine && !b.classList.contains('vs-singplay')) mine = b;
    });
    var sB = sing ? A('button', sing) : [];
    var mB = mine ? A('button', mine) : [];
    if (!sB.length && !mB.length) return;
    if (wrap && wrap.querySelectorAll('button').length >= Math.max(sB.length, mB.length)) return;
    if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);

    var S = orderBy(sB, 'data-singmode');
    var M = orderBy(mB, 'data-mymode');
    var n = Math.max(S.length, M.length);
    if (!n) return;

    var w = document.createElement('div');
    w.className = 'v819-pairs';
    for (var i = 0; i < n; i++) {
      var rowEl = document.createElement('div');
      rowEl.className = 'v819-pair' + ((S[i] && M[i]) ? '' : ' solo');
      if (S[i]) {
        S[i].textContent = LBL_S[i] || ('▶ 가수 ' + (i + 1));
        S[i].classList.add('v819-gbtn');
        rowEl.appendChild(S[i]);
      }
      if (M[i]) {
        M[i].textContent = LBL_M[i] || ('▶ 내 ' + (i + 1));
        M[i].classList.add('v819-mbtn');
        rowEl.appendChild(M[i]);
      }
      w.appendChild(rowEl);
    }

    var save = res.querySelector('.vs-save');
    var tip = res.querySelector('.vs-eqtip');
    if (save && save.parentElement === res) res.insertBefore(w, save);
    else if (tip && tip.parentElement === res) res.insertBefore(w, tip.nextSibling);
    else res.appendChild(w);

    /* 원래 자리는 접는다 (버튼은 이미 옮겨 왔다) */
    if (sing && sing.querySelectorAll('button').length === 0) hideEl(sing);
    if (mine && mine.querySelectorAll('button').length === 0) hideEl(mine);
  }

  /* ------------------------------ ③ 스튜디오 — 🎵 플레이어에 추가 + 바로 듣기 */
  function basePath() {
    var p = location.pathname || '/';
    var i = p.indexOf('yh-vocal-lab');
    if (i >= 0) return p.slice(0, i);
    return p.replace(/[^/]*$/, '');
  }
  function playerUrl() { return basePath() + 'vocal-player/?go=voices'; }
  function goPlayer() {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'yh-lab-close', goto: 'voices' }, '*');
        return;
      }
    } catch (e) { /* noop */ }
    location.href = playerUrl();
  }
  function saveBtn(res) {
    var b = res.querySelector('#vsSave');
    if (!b) return;
    var done = b.classList.contains('done');
    var want = done ? '✅ 플레이어에 추가됨' : '🎵 플레이어에 추가';
    if (t(b) !== want) b.textContent = want;
    var go = res.querySelector('.v819-go');
    if (done) {
      if (!go) {
        go = document.createElement('a');
        go.className = 'v819-go';
        go.href = playerUrl();
        go.textContent = '🎵 지금 플레이어에서 듣기';
        go.addEventListener('click', function (ev) { ev.preventDefault(); goPlayer(); });
        if (b.parentElement) b.parentElement.insertBefore(go, b.nextSibling);
        else res.appendChild(go);
      }
    } else if (go && go.parentNode) {
      go.parentNode.removeChild(go);
    }
  }

  /* ---------------------------------------------------------------- 실행 */
  function run() {
    var res = document.getElementById('vsResult');
    var f = null;
    try { f = findStartStop(); } catch (e) { /* noop */ }

    var roots = [];
    if (res) roots.push(res);
    if (f) {
      var pr = null;
      try { pr = popupRoot(f); } catch (e) { /* noop */ }
      if (pr && roots.indexOf(pr) < 0) roots.push(pr);
    }
    roots.forEach(function (r) {
      try { hideAnalysis(r); } catch (e) { /* noop */ }
      try { hideEqTitle(r); } catch (e) { /* noop */ }
      try { fixF0(r); } catch (e) { /* noop */ }
      try { markTables(r); } catch (e) { /* noop */ }
    });
    if (f) { try { addListen(f); } catch (e) { /* noop */ } }
    /* v8.18 골드 버튼 규칙이 ‘듣기’ 글자로 우리 버튼까지 칠하지 않게 */
    try { A('.v819-listen.v818-gold').forEach(function (b) { b.classList.remove('v818-gold'); }); } catch (e) { /* noop */ }
    if (res) {
      try { tidyHead(res); } catch (e) { /* noop */ }
      try { pairButtons(res); } catch (e) { /* noop */ }
      try { saveBtn(res); } catch (e) { /* noop */ }
    }
  }

  var tRun = 0;
  function later() {
    clearTimeout(tRun);
    tRun = setTimeout(run, 220);
  }
  function boot() {
    run();
    try {
      var mo = new MutationObserver(later);
      mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) { /* noop */ }
    var n = 0, iv = setInterval(function () { run(); if (++n > 25) clearInterval(iv); }, 800);
    try {
      document.addEventListener('click', function () { setTimeout(run, 260); }, true);
    } catch (e) { /* noop */ }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* 검증용 (화면에는 영향 없음) */
  window.__LAB819API = { run: run, noteOf: noteOf, marks: function () { return document.querySelectorAll('.v819-rowx').length; } };
})();
