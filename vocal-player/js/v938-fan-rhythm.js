/* =========================================================================
   연호 스튜디오 v9.38 — 🥁 노래방식 2줄 예고 악보 + 부채꼴 가이드 → 중앙 원 착지 탭
   + 🎧 듣고 맞히는 리듬 장르 퀴즈 강조(리듬 탭 배너 · 6장르 퀴즈 시트)
   -------------------------------------------------------------------------
   · 정현호 님 손그림(vid_31168 f_05·f_06): 오선지 음표 → 부채꼴 직선 궤도 →
     아래 큰 원 정중앙 착지(그 순간이 targetTime). 2줄 예고(지금/다음 마디).
   · 기존 엔진은 건드리지 않는다 —
     - g90(LP) 화면: YH890.fan() 스냅샷만 읽어서 시각 오버레이로 덮는다
     - 인라인 랩 훈련소(#rflPlay/#rflLane): VP.rap.fan() 스냅샷 + VP.rap.tapAt()
   · 새 CSS/JS 만 추가하고 index.html·v890.js·sw.js 는 최소만 수정.
   ========================================================================= */
(function () {
  'use strict';
  if (window.YH938) return;

  var NS = 'http://www.w3.org/2000/svg';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function mk(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }
  function sv(n, a) {
    var e = document.createElementNS(NS, n);
    if (a) for (var k in a) if (a[k] != null) e.setAttribute(k, a[k]);
    return e;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  var GR_KO = { perfect: 'PERFECT', good: 'GOOD', fast: '빠름', slow: '늦음', miss: '놓침', extra: '여분 타격' };

  /* ======================================================================
     0. 공통 — 오선지 한 줄 SVG (음표 머리 + 기둥)
     ====================================================================== */
  var VB_W = 360;
  function buildLine(notes, slim) {
    var H = slim ? 64 : 92;
    var top = slim ? 14 : 22, gap = slim ? 6 : 8, cy = slim ? 26 : 38;
    var X0 = slim ? 28 : 40, X1 = slim ? 338 : 348;
    var svg = sv('svg', { viewBox: '0 0 ' + VB_W + ' ' + H, 'aria-hidden': 'true' });
    var i, b;
    for (i = 0; i < 5; i++) svg.appendChild(sv('line', { x1: slim ? 14 : 22, y1: top + i * gap, x2: slim ? 346 : 352, y2: top + i * gap, class: 'vp-stf' }));
    for (b = 1; b < 4; b++) {
      var bx = X0 + (b / 4) * (X1 - X0);
      svg.appendChild(sv('line', { x1: bx, y1: top, x2: bx, y2: top + 4 * gap, class: 'vp-tick' }));
    }
    var anchors = [];
    for (i = 0; i < notes.length; i++) {
      (function (n, idx) {
        var x = X0 + (n.p / 4) * (X1 - X0);
        var rx = slim ? 4.1 : 5.2, ry = slim ? 3.0 : 3.8;
        var acc = (n.acc || 0) >= 0.85;
        var ny = cy - (n.lane || 0) * (slim ? 2 : 3);       // 같은 자리 음표는 살짝 위로 비켜 그림
        var g = sv('g', { class: 'nt', 'data-i': idx });
        var head = sv('ellipse', {
          cx: x, cy: ny, rx: rx, ry: ry, transform: 'rotate(-18 ' + x + ' ' + ny + ')',
          class: 'vp-nt' + (acc ? ' acc' : '')
        });
        var stem = sv('line', { x1: x + rx * 0.74, y1: ny - 1, x2: x + rx * 0.74, y2: ny - (slim ? 13 : 21), class: 'vp-stem' + (acc ? ' acc' : '') });
        g.appendChild(head); g.appendChild(stem);
        svg.appendChild(g);
        anchors.push({ p: n.p, o: n.o || 0, acc: n.acc, vx: x, vy: ny, g: g, head: head, stem: stem, ring: null, grade: '' });
      })(notes[i], i);
    }
    return { svg: svg, anchors: anchors, H: H, W: VB_W, X0: X0, X1: X1 };
  }
  function anchorToHost(svgRect, hostRect, vb, a) {
    var sc = svgRect.width / vb.W;
    return { x: svgRect.left + a.vx * sc - hostRect.left, y: svgRect.top + a.vy * sc - hostRect.top };
  }

  /* ======================================================================
     1. 🎧 듣고 맞히는 리듬 장르 퀴즈 (리듬 탭 배너 + 6장르 시트)
     ====================================================================== */
  var GQ = { open: false, step: 'intro', n: 6, qi: 0, order: [], picks: [], opts: [], correct: 0, answered: false, playing: false, t: 0 };
  function packs() {
    try { return (window.YH938Rhy && YH938Rhy.packs) || []; } catch (e) { return []; }
  }
  function packById(id) { var p = packs(); for (var i = 0; i < p.length; i++) if (p[i].id === id) return p[i]; return null; }
  function ensureQuizDom() {
    if (document.getElementById('v938Gq')) return;
    var d = document.createElement('div');
    d.id = 'v938Gq'; d.className = 'v938-gq'; d.hidden = true;
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-label', '듣고 맞히는 리듬 장르 퀴즈');
    d.innerHTML = '<div class="v938-gq-card">' +
      '<div class="v938-gq-top"><button class="x" type="button" data-gq="close" aria-label="닫기">✕</button>' +
      '<b>🎧 듣고 맞히는 리듬 장르 퀴즈</b><span class="pg" id="v938GqProg"></span></div>' +
      '<div class="v938-gq-body" id="v938GqBody"></div></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      var t = e.target; if (!t || !t.closest) return;
      var act = t.closest('[data-gq]'); if (!act) return;
      var a = act.getAttribute('data-gq');
      if (a === 'close') { closeQuiz(); return; }
      if (a === 'start6') { startQuiz(6); return; }
      if (a === 'start12') { startQuiz(12); return; }
      if (a === 'play') { playCurrent(); return; }
      if (a === 'pick') { pickOption(+act.getAttribute('data-i')); return; }
      if (a === 'next') { nextQuiz(); return; }
      if (a === 'retry') { startQuiz(GQ.n); return; }
    });
  }
  function openQuiz() {
    ensureQuizDom();
    GQ = { open: true, step: 'intro', n: 6, qi: 0, order: [], picks: [], opts: [], correct: 0, answered: false, playing: false, t: 0 };
    document.getElementById('v938Gq').hidden = false;
    renderQuiz();
  }
  function closeQuiz() {
    stopGenreAudio();
    GQ.open = false; GQ.playing = false;
    clearTimeout(GQ.t);
    var d = document.getElementById('v938Gq'); if (d) d.hidden = true;
  }
  function stopGenreAudio() { try { if (window.YH938Rhy && YH938Rhy.stop) YH938Rhy.stop(); } catch (e) { /* noop */ } }
  function startQuiz(n) {
    var ps = packs(); if (!ps.length) return;
    GQ.n = n; GQ.qi = 0; GQ.correct = 0; GQ.picks = []; GQ.answered = false; GQ.playing = false;
    var round = shuffle(ps.map(function (p) { return p.id; }));
    if (n > round.length) round = round.concat(shuffle(ps.map(function (p) { return p.id; }))).slice(0, n);
    GQ.order = round.slice(0, n);
    GQ.step = 'q'; GQ.opts = [];
    prepareOpts();
    renderQuiz();
  }
  function prepareOpts() {
    var ps = packs(), id = GQ.order[GQ.qi] || '', rest = ps.filter(function (p) { return p.id !== id; }).map(function (p) { return p.id; });
    GQ.opts = shuffle([id].concat(shuffle(rest).slice(0, 3)));
    GQ.answered = false; GQ.playing = false;
  }
  function playCurrent() {
    var id = GQ.order[GQ.qi]; if (!id) return;
    stopGenreAudio();
    try {
      if (window.YH938Rhy && YH938Rhy.play) YH938Rhy.play(id, 2);
    } catch (e) { /* noop */ }
    GQ.playing = true; paintPlayBtn(true);
    var p = packById(id) || { bpm: 90 };
    var step = 60 / (p.bpm || 90) / 4;
    var dur = (4 + 32) * step * 1000 + 500;
    clearTimeout(GQ.t);
    GQ.t = setTimeout(function () { GQ.playing = false; paintPlayBtn(false); }, dur);
  }
  function paintPlayBtn(on) {
    var b = document.querySelector('#v938Gq [data-gq="play"]'); if (!b) return;
    b.classList.toggle('on', !!on);
    b.innerHTML = on ? '🔊 듣는 중…' : '🔊 2마디 듣기';
    var w = document.getElementById('v938GqWave'); if (w) w.classList.toggle('on', !!on);
  }
  function pickOption(i) {
    if (GQ.answered) return;
    var id = GQ.order[GQ.qi], pick = GQ.opts[i];
    if (!pick) return;
    GQ.answered = true; GQ.playing = false; clearTimeout(GQ.t);
    var ok = pick === id;
    if (ok) GQ.correct++;
    GQ.picks.push({ id: id, pick: pick, ok: ok });
    renderQuiz();
  }
  function nextQuiz() {
    stopGenreAudio();
    GQ.qi++;
    if (GQ.qi >= GQ.order.length) { GQ.step = 'result'; renderQuiz(); return; }
    GQ.step = 'q'; prepareOpts(); renderQuiz();
  }
  function renderQuiz() {
    if (!GQ.open) return;
    var body = document.getElementById('v938GqBody'), prog = document.getElementById('v938GqProg');
    if (!body) return;
    if (prog) prog.textContent = (GQ.step === 'intro') ? (packs().length + '장르')
      : (GQ.step === 'result') ? '결과' : (GQ.qi + 1) + ' / ' + GQ.n;
    var ps = packs();
    if (GQ.step === 'intro') {
      body.innerHTML = '<div class="v938-gq-intro">' +
        '<span class="k">LISTEN &amp; NAME THE GROOVE</span>' +
        '<h2>소리만 듣고<br>장르를 맞혀 보세요</h2>' +
        '<p>드럼의 <b>음색과 그루브</b>가 장르마다 달라요. 2마디를 듣고 네 보기 중 하나를 고르면, <b>귀에 들리는 결</b>을 한 줄로 짚어 줘요.</p>' +
        '<div class="v938-gq-genres">' + ps.map(function (p) { return '<span>' + esc(p.name) + '</span>'; }).join('') + '</div>' +
        '<div class="v938-gq-acts">' +
        '<button class="big" type="button" data-gq="start6">🎧 6장르 도장깨기 — 6문제</button>' +
        '<button class="sub" type="button" data-gq="start12">🔥 두 바퀴 — 12문제</button>' +
        '</div></div>';
      return;
    }
    if (GQ.step === 'result') {
      var sc = GQ.correct, n = GQ.order.length;
      var msg = sc === n ? '완벽해요 — 귀가 장르를 구분해요!' : sc >= Math.ceil(n * 0.8) ? '아주 좋아요 — 거의 다 들려요!' : sc >= Math.ceil(n * 0.5) ? '절반 넘게 — 귀가 열리고 있어요' : '괜찮아요 — 한 번 더 들으면 잡혀요';
      body.innerHTML = '<div class="v938-gq-score"><div class="ring">' + sc + '<small>/' + n + '</small></div>' +
        '<h3>' + esc(msg) + '</h3><p>틀린 장르는 해설의 «귀에 들리는 결»을 다시 읽고 한 번 더 들어 보세요.</p></div>' +
        '<div class="v938-gq-list">' + GQ.picks.map(function (r) {
          var p = packById(r.id) || {};
          return '<div class="' + (r.ok ? 'em-ok' : 'em-no') + '"><i>' + (r.ok ? '✓' : '✕') + '</i><b>' + esc(p.name || r.id) + '</b>' +
            '<span>' + esc(p.d || '') + '</span><em>' + (r.ok ? '정답' : '오답') + '</em></div>';
        }).join('') + '</div>' +
        '<div class="v938-gq-acts"><button class="big" type="button" data-gq="retry">↺ 다시 듣고 맞히기</button>' +
        '<button class="sub" type="button" data-gq="close">닫기</button></div>';
      return;
    }
    /* question */
    var id = GQ.order[GQ.qi], p = packById(id) || { name: id, bpm: 90, d: '' };
    var html = '<div class="v938-gq-q"><span class="kick">🎧 LISTEN ONLY · ' + (p.bpm || 90) + ' BPM</span>' +
      '<h2>이 리듬은 어떤 장르일까요?</h2><small>킥 · 스네어 · 하이햇 <b>풀비트 2마디</b> — 소리만 듣고 고르세요</small></div>' +
      '<div class="v938-gq-listen"><button class="v938-gq-play" type="button" data-gq="play">' + (GQ.playing ? '🔊 듣는 중…' : '🔊 2마디 듣기') + '</button>' +
      '<span class="v938-gq-wave' + (GQ.playing ? ' on' : '') + '" id="v938GqWave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></div>' +
      '<div class="v938-gq-opts">' + GQ.opts.map(function (oid, i) {
        var op = packById(oid) || { name: oid };
        var cls = 'v938-gq-opt', dis = GQ.answered ? ' disabled' : '';
        if (GQ.answered) {
          if (oid === id) cls += ' ok';
          else if (i === GQ.opts.indexOf(GQ.picks[GQ.picks.length - 1].pick)) cls += ' no';
        }
        return '<button class="' + cls + '" type="button" data-gq="pick" data-i="' + i + '"' + dis + '><span class="no">' + (i + 1) + '</span>' + esc(op.name) + '</button>';
      }).join('') + '</div>';
    if (GQ.answered) {
      var okR = GQ.picks[GQ.picks.length - 1].ok;
      html += '<div class="v938-gq-fb"><span class="' + (okR ? 'ok' : 'no') + '">' + (okR ? '✓ 정답!' : '✕ 아쉬워요 — 정답은 ' + esc(p.name)) + '</span><br>' +
        (p.tip ? '<b>' + esc(p.tip) + '</b><br>' : '') +
        (p.d ? '<small>귀에 들리는 결 — ' + esc(p.d) + '</small>' : '') + '</div>' +
        '<button class="v938-gq-next" type="button" data-gq="next">' + (GQ.qi + 1 >= GQ.order.length ? '결과 보기 →' : '다음 문제 →') + '</button>';
    }
    body.innerHTML = html;
  }
  function wireHero() {
    var h = document.getElementById('v938GqHero');
    if (h && !h.__w) { h.__w = 1; h.addEventListener('click', openQuiz); }
  }

  /* ======================================================================
     2. 🥁 g90 그래피티 LP 화면 — 부채꼴 가이드 · 빛 구슬 · 예고 악보 · 판정
     ====================================================================== */
  var G = {
    built: false, layer: null, svg: null, beadsG: null, anchorsG: null, targetEl: null, pulseEl: null,
    nextPaper: null, nextSvg: null, nextAnchors: [], nextKey: '', nowChip: null,
    nowKey: '', curAnchors: [], guides: [], beads: [], judgeEl: null,
    bar: -1, phase: '', missed: {}, judgeObs: null, gradeSeen: ''
  };
  function ensureG90() {
    var host = document.getElementById('g90Play');
    if (!host) return false;
    if (G.built && G.layer && document.body.contains(G.layer)) return true;
    host.classList.add('v938-on');
    var paper = host.querySelector('#g90Paper');
    if (paper && !document.getElementById('v938NowChip')) {
      var chip = mk('span', 'v938-nowchip'); chip.id = 'v938NowChip'; chip.textContent = '▶ 지금 마디';
      paper.appendChild(chip); G.nowChip = chip;
    }
    if (paper && !document.getElementById('v938NextPaper')) {
      var np = mk('div', 'v938-nextpaper'); np.id = 'v938NextPaper';
      np.innerHTML = '<div class="v938-np-hd"><b>👀 예고 마디</b><span class="lb" id="v938NextLb"></span><em id="v938NextBadge"></em></div>' +
        '<div class="v938-next-staff" id="v938NextStaff"></div>';
      paper.parentNode.insertBefore(np, paper.nextSibling);
      G.nextPaper = np;
    }
    var layer = mk('div', 'v938-fan-layer'); layer.id = 'v938G90Fan'; layer.setAttribute('aria-hidden', 'true');
    var svg = sv('svg', {}); layer.appendChild(svg);
    var beadsG = sv('g'); svg.appendChild(beadsG);
    var anchorsG = sv('g'); svg.appendChild(anchorsG);
    var target = sv('circle', { class: 'v938-target', r: 26 }); svg.appendChild(target);
    var pulse = sv('circle', { class: 'v938-pulse', r: 26 }); svg.appendChild(pulse);
    var jd = mk('div', 'v938-judge'); jd.id = 'v938G90Judge';
    layer.appendChild(jd);
    host.appendChild(layer);
    /* v9.39 — GO! 배너를 부채꼴 레이어보다 위(호스트 직속)로 올려 가이드 선·LP 에 가리지 않게 */
    var goEl = document.getElementById('g90Go');
    if (goEl && goEl.parentNode !== host) host.appendChild(goEl);
    G.goEl = goEl || null;
    G.layer = layer; G.svg = svg; G.beadsG = beadsG; G.anchorsG = anchorsG;
    G.targetEl = target; G.pulseEl = pulse; G.judgeEl = jd; G.built = true;
    /* 기존 판정 배지(#g90Judge)가 show 될 때 → 가운데 큰 판정 + 원 파동 */
    var src = host.querySelector('#g90Judge');
    if (src) {
      G.judgeObs = new MutationObserver(function () { mirrorJudge(src, 'g90'); });
      G.judgeObs.observe(src, { attributes: true, attributeFilter: ['class'] });
    }
    return true;
  }
  function mirrorJudge(src, which) {
    var cls = src.className || '';
    if (!/\bshow\b/.test(cls)) return;
    var m = /g-(perfect|good|fast|slow|extra|miss)/.exec(cls);
    var gr = m ? m[1] : '';
    var el = which === 'g90' ? G.judgeEl : R.judgeEl;
    if (!el) return;
    var html = src.innerHTML || src.textContent || '';
    el.innerHTML = html;
    el.className = 'v938-judge' + (which === 'rfl' ? ' v938-rfl-judge' : '') + (gr ? ' g-' + gr : '') + ' show';
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.className = 'v938-judge' + (which === 'rfl' ? ' v938-rfl-judge' : '') + (gr ? ' g-' + gr : ''); }, 640);
    var pulse = which === 'g90' ? G.pulseEl : R.pulseEl;
    if (pulse) {
      pulse.setAttribute('class', 'v938-pulse' + (gr ? ' g-' + gr : ''));
      void pulse.getBBox;
      pulse.classList.remove('go'); void pulse.getBoundingClientRect(); pulse.classList.add('go');
    }
  }
  function setNextPaper(st) {
    var np = G.nextPaper; if (!np) return;
    var lb = document.getElementById('v938NextLb'), badge = document.getElementById('v938NextBadge'), staffBox = document.getElementById('v938NextStaff');
    var next = st.next;
    var notes = null, label = '', badgeTx = '다음', last = false, same = false;
    if (next && next.notes && next.notes.length) {
      notes = next.notes; label = next.label || '';
      same = !!next.same;
      /* v9.39 — 진짜 «다음»(다음 마디 · 다음 리듬 · 같은 마디 반복)이면 「마지막 마디」 배지를 달지 않는다.
         실제로 그 다음에 울릴 마디의 음표(위치·개수 그대로)를 그린다. */
      badgeTx = same ? '같은 마디 반복' : '다음';
      last = false;
    } else if (st.slots && st.slots[st.dispBar]) {
      /* v9.39 — 다음 마디·다음 리듬이 정해져 있지 않은 마지막 마디: 가짜 음표 대신 지금 마디의
         실제 음표를 그대로 보여 준다. 한 마디짜리 리듬은 다시 하면 «같은 마디»가 한 번 더 나온다. */
      notes = st.slots[st.dispBar].notes;
      var oneBar = (st.bars || 1) <= 1;
      same = oneBar;
      label = oneBar ? '같은 마디 반복' : '마지막 마디';
      badgeTx = same ? '같은 마디 반복' : '마지막 마디';
      last = true;
    }
    np.classList.toggle('dim', last);
    var key = (notes ? notes.map(function (n) { return n.p + ':' + (n.acc || 0); }).join(',') : '') + '|' + label + '|' + badgeTx + '|' + last;
    if (key !== G.nextKey) {
      G.nextKey = key;
      if (lb) lb.textContent = label;
      if (badge) { badge.textContent = badgeTx; badge.className = badgeTx === '마지막 마디' ? 'last' : (same ? 'same' : ''); }
      if (staffBox) {
        staffBox.innerHTML = '';
        if (notes && notes.length) {
          var vb = buildLine(notes, true);
          vb.svg.style.opacity = last ? '.55' : '1';
          staffBox.appendChild(vb.svg);
          G.nextSvg = vb.svg; G.nextVb = vb;
        } else { G.nextSvg = null; G.nextVb = null; }
      }
    }
  }
  function resetGuides(anchors) {
    if (G.guides && G.guides.length === anchors.length) return;
    G.anchorsG.innerHTML = '';
    G.guides = anchors.map(function () {
      var g = sv('g');
      var line = sv('line', { class: 'v938-guide' });
      var dot = sv('circle', { class: 'v938-anchor', r: 4 });
      var txt = sv('text', { class: 'v938-grade' });
      g.appendChild(line); g.appendChild(dot); g.appendChild(txt);
      G.anchorsG.appendChild(g);
      return { line: line, dot: dot, txt: txt };
    });
  }
  function resetBeads(n) {
    if (G.beads && G.beads.length === n) return;
    G.beadsG.innerHTML = '';
    G.beads = [];
    for (var i = 0; i < n; i++) {
      var g = sv('g', { class: 'v938-bead' });
      g.appendChild(sv('circle', { class: 'halo', r: 14 }));
      g.appendChild(sv('circle', { class: 'core', r: 6.6 }));
      G.beadsG.appendChild(g);
      G.beads.push(g);
    }
  }
  function gradeText(g) {
    return g === 'perfect' ? '✓' : g === 'good' ? '✓' : g === 'fast' ? '빠름' : g === 'slow' ? '늦음' : g === 'miss' ? '✕' : '';
  }
  function renderG90() {
    var host = document.getElementById('g90Play');
    if (!host || host.hidden) { return; }
    if (!ensureG90()) return;
    var st = window.YH890 && YH890.fan ? YH890.fan() : null;
    if (!st || !st.open || st.phase === 'result' || st.phase === 'idle') {
      G.layer.style.display = 'none'; return;
    }
    G.layer.style.display = '';
    var hostR = host.getBoundingClientRect();
    var svg = $('#g90Score'); var lp = $('#g90LP');
    if (!svg || !lp) return;
    var lpR = lp.getBoundingClientRect();
    var cx = lpR.left + lpR.width / 2 - hostR.left, cy = lpR.top + lpR.height / 2 - hostR.top;
    var lpRad = lpR.width / 2;
    var tr = Math.max(18, lpRad * 0.215);
    G.targetEl.setAttribute('cx', cx.toFixed(1)); G.targetEl.setAttribute('cy', cy.toFixed(1)); G.targetEl.setAttribute('r', tr.toFixed(1));
    G.pulseEl.setAttribute('cx', cx.toFixed(1)); G.pulseEl.setAttribute('cy', cy.toFixed(1)); G.pulseEl.setAttribute('r', (lpRad * 0.86).toFixed(1));
    /* 판정 글씨 위치: 원 중심 위쪽 */
    G.judgeEl.style.left = cx + 'px'; G.judgeEl.style.top = (cy - tr - 30) + 'px';
    /* v9.39 — GO! 배너 자리: 예고 마디 카드 바로 아래 (부채꼴 선·중앙 원 착지와 겹치지 않게) */
    if (G.goEl) {
      var npEl = G.nextPaper || document.getElementById('v938NextPaper');
      if (npEl) {
        var npR = npEl.getBoundingClientRect();
        if (npR.height) G.goEl.style.top = Math.round(npR.bottom - hostR.top + 6) + 'px';
      }
    }

    var phase = st.phase, spb = st.spb, now = st.now;
    var bars = st.bars, bar = clamp(st.dispBar | 0, 0, Math.max(0, bars - 1));
    if (phase === 'count') bar = 0;
    /* v9.38 — 마디 전환 플래시 (예고 마디 → 지금 마디 자동 승격) */
    if (G.bar >= 0 && G.bar !== bar && (phase === 'listen' || phase === 'tap')) {
      var fp = document.getElementById('g90Paper'), fn = document.getElementById('v938NextPaper');
      [fp, fn].forEach(function (el) {
        if (!el) return;
        el.classList.remove('v938-flash'); void el.offsetWidth; el.classList.add('v938-flash');
        setTimeout(function () { el.classList.remove('v938-flash'); }, 560);
      });
    }
    G.bar = bar;
    var slots = st.slots || [];
    var slot = slots[bar]; if (!slot) return;

    /* 예고 악보 (다음 마디) */
    setNextPaper(st);

    /* 활성 악보 anchor */
    var svgR = svg.getBoundingClientRect();
    var key = bar + '|' + slot.notes.map(function (n) { return n.p; }).join(',');
    if (key !== G.nowKey) {
      G.nowKey = key;
      var vbLike = { W: 360 };
      var anchors = slot.notes.map(function (n) {
        var sc = svgR.width / 360;
        return { p: n.p, o: n.o || 0, acc: n.acc, x: 28 + n.p * 77.5, y: 74, sx: svgR.left + (28 + n.p * 77.5) * sc - hostR.left, sy: svgR.top + 74 * sc - hostR.top };
      });
      G.curAnchors = anchors;
      G.missed = {};
      resetGuides(anchors);
      resetBeads(anchors.length + (G.nextVb ? G.nextVb.anchors.length : 0));
    }
    /* 미리보기 anchor (화면 좌표) */
    var nextA = [];
    if (G.nextVb && G.nextSvg) {
      var nsR = G.nextSvg.getBoundingClientRect();
      nextA = G.nextVb.anchors.map(function (a) { return anchorToHost(nsR, hostR, G.nextVb, a); });
    }
    /* 시각 보정 — 악보가 움직였을 수 있으니 매 프레임 화면 좌표 갱신 */
    var sc2 = svgR.width / 360;
    var anchorsNow = slot.notes.map(function (n) { return { x: svgR.left + (28 + n.p * 77.5) * sc2 - hostR.left, y: svgR.top + 74 * sc2 - hostR.top }; });

    var pStart = phase === 'listen' ? st.listenStart : (phase === 'tap' ? st.tapStart : 0);
    var lead = 2 * spb;
    var nowS = now;

    /* onset(채점) 매칭 */
    function onsetOf(p, o) {
      var L = st.onsets || [];
      for (var i = 0; i < L.length; i++) {
        if (L[i].bar === bar && Math.abs(L[i].p - p) < 1e-3 && Math.abs((L[i].o || 0) - (o || 0)) < 1) return L[i];
      }
      return null;
    }

    var bIdx = 0;
    var anyHot = false;
    for (var i = 0; i < anchorsNow.length; i++) {
      var a = anchorsNow[i], note = slot.notes[i], gd = G.guides[i];
      var tArr = pStart ? pStart + (bar * 4 + note.p) * spb + (note.o || 0) / 1000 : 0;
      var oc = phase === 'tap' ? onsetOf(note.p, note.o) : null;
      var grade = oc && oc.grade ? oc.grade : '';
      var missedKey = bar + ':' + note.p;
      if (phase === 'tap' && !grade && nowS > tArr + 0.17) {
        if (!G.missed[missedKey]) { G.missed[missedKey] = 1; showLocalMiss('g90'); }
        grade = 'miss';
      }
      var prog = pStart ? (nowS - (tArr - lead)) / lead : -1;
      var inFlight = pStart && prog >= 0 && prog <= 1 && !grade;
      if (inFlight) anyHot = true;
      /* 가이드 선 */
      gd.line.setAttribute('x1', a.x.toFixed(1)); gd.line.setAttribute('y1', a.y.toFixed(1));
      gd.line.setAttribute('x2', cx.toFixed(1)); gd.line.setAttribute('y2', cy.toFixed(1));
      gd.line.setAttribute('class', 'v938-guide' + (grade ? ' g-' + grade : (inFlight ? ' hot' : (phase === 'count' ? ' dim' : ''))));
      gd.dot.setAttribute('cx', a.x.toFixed(1)); gd.dot.setAttribute('cy', a.y.toFixed(1));
      gd.txt.setAttribute('x', a.x.toFixed(1));
      gd.txt.setAttribute('y', (a.y - 13).toFixed(1));
      gd.txt.textContent = gradeText(grade);
      /* 빛 구슬 (활성 마디) */
      var bead = G.beads[bIdx++];
      if (bead) {
        if (inFlight) {
          var bx = a.x + (cx - a.x) * prog, by = a.y + (cy - a.y) * prog;
          bead.setAttribute('transform', 'translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ')');
          bead.setAttribute('class', 'v938-bead' + (note.acc >= 0.9 ? ' acc' : ''));
          bead.style.display = '';
        } else { bead.style.display = 'none'; }
      }
    }
    /* 예고 마디 구슬 (다음 마디가 같은 시도 안에 있을 때만) */
    if (G.nextVb && st.next && st.next.inShow && phase !== 'count') {
      for (var j = 0; j < G.nextVb.anchors.length; j++) {
        var n2 = G.nextVb.anchors[j], a2 = nextA[j];
        var bead2 = G.beads[bIdx++]; if (!bead2) break;
        var tArr2 = pStart + ((bar + 1) * 4 + n2.p) * spb + (n2.o || 0) / 1000;
        var prog2 = (nowS - (tArr2 - lead)) / lead;
        if (prog2 >= 0 && prog2 <= 1 && a2) {
          var bx2 = a2.x + (cx - a2.x) * prog2, by2 = a2.y + (cy - a2.y) * prog2;
          bead2.setAttribute('transform', 'translate(' + bx2.toFixed(1) + ' ' + by2.toFixed(1) + ')');
          bead2.setAttribute('class', 'v938-bead preview');
          bead2.style.display = '';
        } else { bead2.style.display = 'none'; }
      }
    }
    for (; bIdx < G.beads.length; bIdx++) G.beads[bIdx].style.display = 'none';
    G.targetEl.setAttribute('class', 'v938-target' + (anyHot || phase === 'tap' ? ' hot' : ''));
    if (G.nowChip) {
      var ctext = phase === 'count' ? '🎧 준비 — 이 리듬을 먼저 들어요' : (phase === 'listen' ? '👂 듣기 — 지금 마디' : '👆 지금 마디 — 박에 맞춰 탭!');
      if (G.nowChip.textContent !== ctext) G.nowChip.textContent = ctext;
    }
  }
  function showLocalMiss(which) {
    var el = which === 'g90' ? G.judgeEl : R.judgeEl;
    if (!el) return;
    /* 방금 친 판정(PERFECT·GOOD 등)이 떠 있으면 놓침으로 덮지 않는다 */
    if (el.classList.contains('show') && !el.classList.contains('g-miss')) return;
    el.innerHTML = '<b>놓침</b>';
    el.className = 'v938-judge' + (which === 'rfl' ? ' v938-rfl-judge' : '') + ' g-miss show';
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.className = 'v938-judge' + (which === 'rfl' ? ' v938-rfl-judge' : '') + ' g-miss'; }, 480);
  }

  /* ======================================================================
     3. 🎼 인라인 랩 박자 훈련소 (#rflLane) — 2줄 예고 악보 + 부채꼴 + 중앙 원
     ====================================================================== */
  var R = {
    built: false, root: null, wrap: null, cards: null, lineNow: null, lineNext: null,
    svgNow: null, svgNext: null, vbNow: null, vbNext: null,
    fan: null, svg: null, beadsG: null, anchorsG: null, targetEl: null, pulseEl: null, beads: [], guides: [],
    core: null, coreCd: null, coreHint: null, judgeEl: null,
    keyNow: '', keyNext: '', missed: {}, judgeObs: null, cx: 0, cy: 0, coreR: 66, coreSet: false
  };
  function ensureRfl() {
    var host = document.getElementById('rflPlay');
    var lane = document.getElementById('rflLane');
    if (!host || !lane) return false;
    if (R.built && R.wrap && document.body.contains(R.wrap)) return true;
    host.classList.add('v938-on');
    var wrap = mk('div', 'v938-rfl'); wrap.id = 'v938Rfl';
    wrap.innerHTML = '<div class="v938-rfl-cards">' +
        '<div class="v938-rfl-line now" id="v938RflNowLine">' +
          '<div class="v938-rfl-hd"><b>▶ 지금 마디</b><span class="nm" id="v938RflNowNm"></span><em id="v938RflNowBadge"></em></div>' +
          '<div class="v938-rfl-staff" id="v938RflNowStaff"></div></div>' +
        '<div class="v938-rfl-line next" id="v938RflNextLine">' +
          '<div class="v938-rfl-hd"><b>👀 예고 마디</b><span class="nm" id="v938RflNextNm"></span><em id="v938RflNextBadge"></em></div>' +
          '<div class="v938-rfl-staff" id="v938RflNextStaff"></div></div>' +
      '</div>' +
      '<div class="v938-rfl-fan" id="v938RflFan">' +
        '<svg id="v938RflSvg"></svg>' +
        '<div class="v938-core" id="v938RflCore" role="button" aria-label="중앙 원 탭"><i></i><b>탭</b><em id="v938RflHint">박에 맞춰</em>' +
          '<span class="cd"><b id="v938RflCd">4</b><small>곧 시작!</small></span></div>' +
        '<div class="v938-judge v938-rfl-judge" id="v938RflJudge"></div>' +
      '</div>';
    lane.appendChild(wrap);
    R.wrap = wrap; R.built = true;
    R.lineNow = wrap.querySelector('#v938RflNowLine'); R.lineNext = wrap.querySelector('#v938RflNextLine');
    R.fan = wrap.querySelector('#v938RflFan');
    R.svg = wrap.querySelector('#v938RflSvg');
    R.beadsG = sv('g'); R.svg.appendChild(R.beadsG);
    R.anchorsG = sv('g'); R.svg.appendChild(R.anchorsG);
    R.targetEl = sv('circle', { class: 'v938-target', r: 20 }); R.svg.appendChild(R.targetEl);
    R.pulseEl = sv('circle', { class: 'v938-pulse', r: 60 }); R.svg.appendChild(R.pulseEl);
    R.core = wrap.querySelector('#v938RflCore');
    R.coreCd = wrap.querySelector('#v938RflCd');
    R.coreHint = wrap.querySelector('#v938RflHint');
    R.judgeEl = wrap.querySelector('#v938RflJudge');
    R.core.addEventListener('pointerdown', function () {
      R.core.classList.add('hit');
      setTimeout(function () { R.core.classList.remove('hit'); }, 120);
    });
    if (!window.__v938Space) {
      window.__v938Space = 1;
      document.addEventListener('keydown', function (e) {
        if (e.code !== 'Space' && e.key !== ' ' && e.key !== 'Enter') return;
        var host = document.getElementById('rflPlay'); if (!host || host.hidden) return;
        var lane = document.getElementById('rflLane'); if (!lane) return;
        var r = lane.getBoundingClientRect(); if (!r.width) return;
        e.preventDefault();
        if (window.VP && VP.rap && VP.rap.tapAt) VP.rap.tapAt(r.left + R.cx, r.top + R.cy, e);
      });
    }
    var src = document.getElementById('rflJudge');
    if (src) {
      R.judgeObs = new MutationObserver(function () { mirrorJudge(src, 'rfl'); });
      R.judgeObs.observe(src, { attributes: true, attributeFilter: ['class'] });
    }
    return true;
  }
  function layoutCore() {
    var lane = document.getElementById('rflLane'); if (!lane || !R.core) return;
    var laneR = lane.getBoundingClientRect();
    var cards = R.wrap ? R.wrap.querySelector('.v938-rfl-cards') : null;
    var cardsH = cards ? cards.getBoundingClientRect().height : 0;
    var h = laneR.height;
    var r = clamp(Math.round(Math.min(laneR.width * 0.34, 132) / 2), 50, 70);
    R.coreR = r;
    R.core.style.width = (r * 2) + 'px'; R.core.style.height = (r * 2) + 'px'; R.core.style.marginLeft = (-r) + 'px';
    R.core.style.fontSize = Math.round(r * 0.3) + 'px';
    var cy = Math.round(cardsH + 10 + r + Math.max(30, (h - cardsH - 10 - 2 * r) * 0.55));
    cy = clamp(cy, cardsH + r + 12, h - r - 6);
    R.core.style.top = (cy - r) + 'px';
    R.cx = laneR.width / 2; R.cy = cy;
    R.targetEl.setAttribute('cx', R.cx.toFixed(1)); R.targetEl.setAttribute('cy', cy.toFixed(1));
    R.targetEl.setAttribute('r', (r * 0.36).toFixed(1));
    R.pulseEl.setAttribute('cx', R.cx.toFixed(1)); R.pulseEl.setAttribute('cy', cy.toFixed(1));
    R.pulseEl.setAttribute('r', r);
    R.judgeEl.style.left = R.cx + 'px'; R.judgeEl.style.top = (cy - r - 28) + 'px';
  }
  function renderRfl() {
    var host = document.getElementById('rflPlay');
    if (!host || host.hidden) return;
    if (!ensureRfl()) return;
    var st = window.VP && VP.rap && VP.rap.fan ? VP.rap.fan() : null;
    if (!st || !st.playing || !st.slots || !st.slots.length) { R.wrap.style.display = 'none'; return; }
    R.wrap.style.display = '';
    if (!R.coreSet) { R.coreSet = true; }
    layoutCore();
    var hostR = $('#rflLane').getBoundingClientRect();
    var n = st.n, now = st.now, bs = st.barSec || 2.6;
    var cyc = (st.callStart != null && st.respStart) ? { callStart: st.callStart, respStart: st.respStart, endBar: st.endBar } : null;
    var phase = 'count';
    if (cyc) phase = now < cyc.callStart ? 'count' : (now < cyc.respStart ? 'call' : 'resp');
    var slot = 0, barAbs = 0, k = 0;
    if (phase === 'call') { k = Math.floor(now - st.callStart); slot = ((k % n) + n) % n; barAbs = st.callStart + k; }
    else if (phase === 'resp') { k = Math.floor(now - st.respStart); slot = ((k % n) + n) % n; barAbs = st.respStart + k; }
    else { slot = 0; barAbs = 0; }
    var slotDef = st.slots[slot] || st.slots[0];
    if (!slotDef) return;
    var isLastSlot = (slot === n - 1);
    var badgeEl = document.getElementById('v938RflNowBadge');
    if (badgeEl) {
      var btxt0 = phase === 'count' ? '준비' : phase === 'call' ? '듣기' : (isLastSlot ? '마지막 마디' : '따라 치기');
      if (badgeEl.textContent !== btxt0) badgeEl.textContent = btxt0;
      badgeEl.className = (isLastSlot && phase === 'resp') ? 'last' : '';
    }

    /* ---- 활성 줄 빌드 ---- */
    var keyNow = slot + '|' + slotDef.id + '|' + slotDef.idx + '|' + slotDef.notes.map(function (x) { return x.p; }).join(',');
    if (keyNow !== R.keyNow) {
      R.keyNow = keyNow;
      var box = document.getElementById('v938RflNowStaff');
      box.innerHTML = '';
      var vb = buildLine(slotDef.notes, false);
      box.appendChild(vb.svg);
      R.svgNow = vb.svg; R.vbNow = vb;
      R.missed = {};
      var nm = document.getElementById('v938RflNowNm');
      if (nm) nm.textContent = (slot + 1) + '/' + n + ' · ' + (slotDef.ko || '');
      var bd = document.getElementById('v938RflNowBadge');
      if (bd) {
        var isLast = (slot === n - 1);
        bd.textContent = phase === 'count' ? '준비' : phase === 'call' ? '듣기' : (isLast ? '마지막 마디' : '따라 치기');
        bd.className = isLast && phase === 'resp' ? 'last' : '';
      }
      R.lineNow.classList.remove('flash'); void R.lineNow.offsetWidth; R.lineNow.classList.add('flash');
    }
    /* ---- 예고 줄 (다음 마디) ---- */
    var ns = (slot + 1) % n;
    var nsDef = st.slots[ns] || slotDef;
    var lastBar = (n === 1) || (slot === n - 1);
    var keyNext = ns + '|' + nsDef.id + '|' + nsDef.idx + '|' + nsDef.notes.map(function (x) { return x.p; }).join(',') + '|' + (lastBar ? 'L' : '');
    if (keyNext !== R.keyNext) {
      R.keyNext = keyNext;
      var nbox = document.getElementById('v938RflNextStaff');
      nbox.innerHTML = '';
      var nvb = buildLine(nsDef.notes, true);
      if (lastBar) nvb.svg.style.opacity = '.5';
      nbox.appendChild(nvb.svg);
      R.svgNext = nvb.svg; R.vbNext = nvb;
      var nnm = document.getElementById('v938RflNextNm');
      var nbd = document.getElementById('v938RflNextBadge');
      if (n === 1) {
        /* v9.39 — 한 마디짜리 반복: 다음에 울릴 것은 «같은 마디» */
        if (nnm) nnm.textContent = '같은 마디 반복 · ' + (nsDef.ko || '');
        if (nbd) { nbd.textContent = '같은 마디 반복'; nbd.className = 'same'; }
      } else if (lastBar) {
        if (nnm) nnm.textContent = '처음 마디로 · ' + (nsDef.ko || '');
        if (nbd) { nbd.textContent = '처음으로'; nbd.className = 'last'; }
      } else {
        if (nnm) nnm.textContent = (ns + 1) + '/' + n + ' · ' + (nsDef.ko || '');
        if (nbd) { nbd.textContent = '다음'; nbd.className = ''; }
      }
    }

    /* ---- 기준 시각 (bar 단위) ---- */
    var leadBars = 0.5;   /* 2박 리드 */
    var nowB = now;
    var anchorsNow = R.vbNow.anchors.map(function (a) { return anchorToHost(R.svgNow.getBoundingClientRect(), hostR, R.vbNow, a); });
    var anchorsNext = R.vbNext.anchors.map(function (a) { return anchorToHost(R.svgNext.getBoundingClientRect(), hostR, R.vbNext, a); });

    /* 가이드/구슬 DOM 풀 */
    var totalBeads = anchorsNow.length + (phase !== 'count' ? anchorsNext.length : 0);
    if (R.guides.length !== anchorsNow.length) {
      R.anchorsG.innerHTML = '';
      R.guides = anchorsNow.map(function () {
        var g = sv('g');
        var line = sv('line', { class: 'v938-guide' });
        var dot = sv('circle', { class: 'v938-anchor', r: 3.4 });
        var txt = sv('text', { class: 'v938-grade' });
        g.appendChild(line); g.appendChild(dot); g.appendChild(txt);
        R.anchorsG.appendChild(g);
        return { line: line, dot: dot, txt: txt };
      });
    }
    if (R.beads.length !== totalBeads) {
      R.beadsG.innerHTML = ''; R.beads = [];
      for (var b = 0; b < totalBeads; b++) {
        var bg = sv('g', { class: 'v938-bead' });
        bg.appendChild(sv('circle', { class: 'halo', r: 14 }));
        bg.appendChild(sv('circle', { class: 'core', r: 6.8 }));
        R.beadsG.appendChild(bg); R.beads.push(bg);
      }
    }
    /* 타겟(채점) 매칭: resp 인 경우에만 */
    function targetOf(p, o) {
      if (phase !== 'resp') return null;
      var L = st.targets || [];
      for (var i = 0; i < L.length; i++) if (L[i].slot === slot && Math.abs(L[i].pInBar - p) < 1e-3) return L[i];
      return null;
    }
    function gradeClass(g) { return g ? ' vp-' + g : ''; }

    var bIdx = 0, anyHot = false;
    for (var i = 0; i < anchorsNow.length; i++) {
      var note = slotDef.notes[i], a = anchorsNow[i], gd = R.guides[i], o = R.vbNow.anchors[i];
      var tb = 0, grade = '', d = 0;
      if (phase === 'call') tb = barAbs + note.p / 4 + (note.o || 0) / 1000 / bs;
      else if (phase === 'resp') {
        var tg = targetOf(note.p, note.o);
        tb = tg && tg.tb != null ? tg.tb : (barAbs + note.p / 4 + (note.o || 0) / 1000 / bs);
        if (tg && tg.grade) { grade = tg.grade; d = tg.d || 0; }
        else if (nowB > tb + 0.18) {
          if (!R.missed[slot + ':' + note.p]) { R.missed[slot + ':' + note.p] = 1; showLocalMiss('rfl'); }
          grade = 'miss';
        }
      }
      var prog = phase === 'count' ? -1 : (nowB - (tb - leadBars)) / leadBars;
      var inFlight = phase !== 'count' && prog >= 0 && prog <= 1 && !grade;
      if (inFlight) anyHot = true;
      gd.line.setAttribute('x1', a.x.toFixed(1)); gd.line.setAttribute('y1', a.y.toFixed(1));
      gd.line.setAttribute('x2', R.cx.toFixed(1)); gd.line.setAttribute('y2', R.cy.toFixed(1));
      gd.line.setAttribute('class', 'v938-guide' + (grade ? ' g-' + grade : (inFlight ? ' hot' : (phase === 'count' ? ' dim' : ''))));
      gd.dot.setAttribute('cx', a.x.toFixed(1)); gd.dot.setAttribute('cy', a.y.toFixed(1));
      gd.txt.setAttribute('x', a.x.toFixed(1)); gd.txt.setAttribute('y', (a.y - 12).toFixed(1));
      gd.txt.textContent = grade === 'perfect' || grade === 'good' ? '✓' : grade === 'fast' ? '빠름' : grade === 'slow' ? '늦음' : grade === 'miss' ? '✕' : '';
      /* 음표 색 */
      if (o && o.g !== grade) {
        o.grade = grade;
        o.head.setAttribute('class', 'vp-nt' + ((note.acc || 0) >= 0.85 ? ' acc' : '') + (grade ? ' g-' + grade : ''));
        o.stem.setAttribute('class', 'vp-stem' + ((note.acc || 0) >= 0.85 ? ' acc' : '') + (grade ? ' g-' + grade : ''));
        if (o.ring) { o.ring.parentNode && o.ring.parentNode.removeChild(o.ring); o.ring = null; }
        if (grade) {
          var ring = sv('circle', { class: 'vp-hitring g-' + grade, cx: o.vx, cy: o.vy, r: 8.5 });
          o.g.appendChild(ring); o.ring = ring;
        }
      }
      /* 빛 구슬 */
      var bead = R.beads[bIdx++];
      if (bead) {
        if (inFlight) {
          var bx = a.x + (R.cx - a.x) * prog, by = a.y + (R.cy - a.y) * prog;
          bead.setAttribute('transform', 'translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ')');
          bead.setAttribute('class', 'v938-bead' + ((note.acc || 0) >= 0.9 ? ' acc' : ''));
          bead.style.display = '';
        } else { bead.style.display = 'none'; }
      }
    }
    /* 예고 줄 구슬 — 다음 마디가 지금 시도(사이클) 안에 이어질 때만: resp 의 마지막 마디가 아니면 */
    var nextStartsInCycle = phase === 'call' ? (Math.floor(now - st.callStart) + 1 < n) : (phase === 'resp' ? (Math.floor(now - st.respStart) + 1 < n) : false);
    if (phase !== 'count' && nextStartsInCycle) {
      for (var j = 0; j < anchorsNext.length; j++) {
        var n2 = nsDef.notes[j], a2 = anchorsNext[j], o2 = R.vbNext.anchors[j];
        var bead2 = R.beads[bIdx++]; if (!bead2) break;
        var tb2 = barAbs + 1 + n2.p / 4 + (n2.o || 0) / 1000 / bs;
        if (phase === 'call') tb2 = barAbs + 1 + n2.p / 4 + (n2.o || 0) / 1000 / bs;
        var prog2 = (nowB - (tb2 - leadBars)) / leadBars;
        if (prog2 >= 0 && prog2 <= 1) {
          var bx2 = a2.x + (R.cx - a2.x) * prog2, by2 = a2.y + (R.cy - a2.y) * prog2;
          bead2.setAttribute('transform', 'translate(' + bx2.toFixed(1) + ' ' + by2.toFixed(1) + ')');
          bead2.setAttribute('class', 'v938-bead preview');
          bead2.style.display = '';
          /* 예고 줄 음표도 다가오면 강조 */
          var nn = o2; if (nn && nn.g !== 'hot') { nn.g = 'hot'; }
        } else { bead2.style.display = 'none'; }
      }
    } else {
      for (var j2 = 0; j2 < anchorsNext.length; j2++) { var bj = R.beads[bIdx++]; if (bj) bj.style.display = 'none'; }
    }
    for (; bIdx < R.beads.length; bIdx++) R.beads[bIdx].style.display = 'none';
    R.targetEl.setAttribute('class', 'v938-target' + (anyHot || phase === 'resp' ? ' hot' : ''));

    /* 중앙 원 상태 */
    R.core.classList.toggle('call', phase === 'call');
    var counting = phase === 'count' && cyc;
    R.core.classList.toggle('counting', !!counting);
    if (counting) {
      var left = Math.ceil((cyc.callStart - now) * 4 - 1e-6);
      left = clamp(left, 1, 4);
      if (R.coreCd && R.coreCd.textContent !== String(left)) R.coreCd.textContent = String(left);
    }
    var hint = phase === 'count' ? '곧 시작!' : phase === 'call' ? '귀 기울여 들어요' : '박에 맞춰 탭!';
    if (R.coreHint && R.coreHint.textContent !== hint) R.coreHint.textContent = hint;
    var btxt = phase === 'count' ? '준비' : phase === 'call' ? '듣기' : '탭!';
    var coreB = R.core.querySelector('b');
    if (coreB && coreB.textContent !== btxt) coreB.textContent = btxt;
  }

  /* ======================================================================
     4. 판정 미러 · 루프 · 초기화
     ====================================================================== */
  function loop() {
    try { wireHero(); } catch (e) { /* noop */ }
    try { renderG90(); } catch (e) { if (window.YH938_DEBUG) console.error('v938 g90', e); }
    try { renderRfl(); } catch (e) { if (window.YH938_DEBUG) console.error('v938 rfl', e); }
    requestAnimationFrame(loop);
  }

  /* 검수용 API */
  window.YH938 = {
    state: function () {
      var g90on = false, rflon = false;
      try { g90on = !!(document.getElementById('g90Play') && !document.getElementById('g90Play').hidden); } catch (e) { /* noop */ }
      try { rflon = !!(document.getElementById('rflPlay') && !document.getElementById('rflPlay').hidden); } catch (e) { /* noop */ }
      return {
        g90: g90on, rfl: rflon, builtG: G.built, builtR: R.built,
        quiz: { open: GQ.open, step: GQ.step, qi: GQ.qi, n: GQ.n, correct: GQ.correct, answered: GQ.answered, opts: GQ.opts.slice(), id: GQ.order[GQ.qi] || '' },
        beads: G.beads.filter(function (b) { return b.style.display !== 'none'; }).length,
        rbeads: R.beads.filter(function (b) { return b.style.display !== 'none'; }).length,
        core: { x: Math.round(R.cx), y: Math.round(R.cy), r: R.coreR }
      };
    },
    quiz: { open: openQuiz, close: closeQuiz, start: startQuiz, state: function () { return GQ; } },
    packs: packs
  };

  function boot() {
    wireHero();
    /* 리듬 탭이 열려 있을 때 배너를 늘 최신 상태로 (혹시 늦게 그려져도) */
    setInterval(function () { wireHero(); }, 1500);
    requestAnimationFrame(loop);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
