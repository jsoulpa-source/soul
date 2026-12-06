#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v7.4.1 → v7.5 패치 적용기
   · 🎯 싱크: 부호/이중 보정 버그 수정 + 풀스크린 + 1·2·3·4 카운트 + 완료 버튼
   · 📱 풀스크린 집중 모드(입장 테스트·손 터치·가사·귀로만·OTL) + 글씨 크기 + 겹침 수정 + 패드 무음
   · 🥁 리듬 콤비네이션(우드블록 모티프) + 🟢/🔴 2줄 타임라인 + 가사 통통 하이라이트
   · 🛍️ 무대·조명·아이템 샵 + 🎵 음표 코인
   모든 치환은 정확히 한 번만 일치해야 한다(아니면 즉시 중단)."""
import io, os

HERE = os.path.dirname(os.path.abspath(__file__))
VP = os.path.dirname(HERE)
SRC = os.path.join(VP, 'index.html')

s = io.open(SRC, encoding='utf-8').read()
orig_len = len(s)
tags = []


def sub(old, new, tag):
    global s
    n = s.count(old)
    if n != 1:
        raise SystemExit('ANCHOR FAIL [%s] count=%d' % (tag, n))
    s = s.replace(old, new, 1)
    tags.append(tag)


def block(start, end, new, tag):
    """start 마커부터 end 마커 직전까지 통째로 교체"""
    global s
    if s.count(start) != 1:
        raise SystemExit('BLOCK START FAIL [%s] count=%d' % (tag, s.count(start)))
    if s.count(end) != 1:
        raise SystemExit('BLOCK END FAIL [%s] count=%d' % (tag, s.count(end)))
    i = s.index(start)
    j = s.index(end, i)
    s = s[:i] + new + s[j:]
    tags.append(tag)


# ============================================================ 1. 메타 · build
sub('<meta name="build" content="vocal-player-v7.4.1-2026-12-01-3d-pets">',
    '<meta name="build" content="vocal-player-v7.5-2026-12-01-focus-shop">', 'meta-build')
sub('<meta name="app-build" content="vocal-player-v7.4.1-2026-12-01-3d-pets">',
    '<meta name="app-build" content="vocal-player-v7.5-2026-12-01-focus-shop">', 'meta-appbuild')
sub('<span class="buildtag" id="buildTag">v7.4.1</span>',
    '<span class="buildtag" id="buildTag">v7.5</span>', 'buildtag')
sub('<div class="hm-foot">v7.4.1 · 📚 데일리 18강 · 🎤 랩 아카데미 · 🏆 OTL 실전 미션 · 👤 내 프로필 · 🔒 잠금화면 컨트롤</div>',
    '<div class="hm-foot">v7.5 · 📱 풀스크린 집중 모드 · 🎯 싱크 · 🟢/🔴 타임라인 · 🛍️ 샵 · 🔒 잠금화면 컨트롤</div>',
    'home-foot')

# ============================================================ 2. CSS
css = io.open(os.path.join(HERE, 'v75.css'), encoding='utf-8').read()
sub('</style>', '\n' + css + '</style>', 'css')

# ============================================================ 3. 탭 패드 무음 (UI 뿅뿅 끄기)
sub("'#pasteSheet, #pasteOpen, #pasteOpenSm';",
    "'#pasteSheet, #pasteOpen, #pasteOpenSm, ' +\n"
    "    /* v7.5 — 리듬·싱크·OTL 탭 패드에서는 '뾱' 없이 박자 소리만 (박이 묻히지 않게) */\n"
    "    '.rap-pad, .rap-dock, .sm-pad, #rapThumbPad, .tl2';",
    'nopop-pad')

# ============================================================ 4. 싱크 패널 (풀스크린 · 카운트 · 완료)
block('    <!-- v7.4 · 🎯 싱크 맞추기 -->\n    <div class="rap-syncm" id="rapSyncM" hidden>',
      '    <!-- v7.4 · ⏳ 시범 → 카운트 1·2·3·4 → 내 차례 -->',
      '''    <!-- v7.5 · 🎯 싱크 맞추기 — 흐림 없는 풀스크린 + 안쪽 큰 탭 패드 -->
    <div class="rap-syncm" id="rapSyncM" hidden>
      <div class="sm-card">
        <div class="sm-hd">
          <div class="sm-hd-tx"><b>🎯 싱크 맞추기</b>
            <span>이어폰·블루투스는 <b>소리가 늦게 들려요</b>. 얼마나 늦는지 재서, 판정할 때 미리 당겨 줄게요.</span></div>
          <button class="sm-x" type="button" data-rap="syncclose" aria-label="닫기">✕</button>
        </div>
        <div class="sm-big idle" id="smBig">준비! <b>1 · 2 · 3 · 4</b> 카운트 뒤 6번 똑똑<small>아래 큰 버튼을 누르면 시작해요</small></div>
        <div class="sm-dots" id="smDots"></div>
        <div class="sm-off" id="smOff">지금 보정 <b>+0ms</b></div>
        <button class="sm-skip" id="smSkip" type="button" data-rap="syncskip" hidden>이미 맞췄어요 · 건너뛰기 →</button>
        <div class="sm-row">
          <button class="sm-btn" type="button" data-rap="syncm10">−10ms</button>
          <button class="sm-btn" type="button" data-rap="syncp10">+10ms</button>
          <button class="sm-btn" type="button" data-rap="syncreset">초기화</button>
        </div>
        <button class="sm-go" type="button" data-rap="syncgo" id="smGo">▶ 카운트 · 6번 똑똑 시작</button>
        <button class="sm-pad" type="button" id="smPad" aria-label="싱크 탭">
          <span id="smPadTx">탭</span>
          <em id="smPadEm">카운트 뒤, 들리는 순간 눌러요</em>
        </button>
      </div>
    </div>

''',
      'sync-panel')

# ============================================================ 5. 집중 모드 오버레이 마크업
sub('''    <!-- v7.4 · ⏳ 시범 → 카운트 1·2·3·4 → 내 차례 -->
    <div class="rap-count-big" id="rapGo" hidden aria-live="polite"><b>1</b><span>카운트</span></div>''',
    '''    <!-- v7.4 · ⏳ 시범 → 카운트 1·2·3·4 → 내 차례 -->
    <div class="rap-count-big" id="rapGo" hidden aria-live="polite"><b>1</b><span>카운트</span></div>

    <!-- v7.5 · 📱 풀스크린 집중 모드 — 지금 필요한 것만 (나가기 · 큰 무대 · 🟢/🔴 타임라인) -->
    <div class="rap-focus" id="rapFocus" hidden>
      <div class="rf-top">
        <span class="rf-mode" id="rfMode">🎤 집중 모드</span>
        <button class="rf-x" type="button" data-focus="exit" id="rfExit">✕ 나가기</button>
      </div>
      <div class="rf-main" id="rfMain"></div>
      <div class="rf-tl" id="rfTl"></div>
    </div>''',
    'focus-markup')

# ============================================================ 6. 6단계 리듬 모티프 (콤비네이션)
sub('''      anchors: [[0, 4, 8, 12]],
      tip: '강세는 1 · 2 · 3 · 4 네 번. 그 사이는 힘을 빼고 흘려요.',''',
    '''      anchors: [[0, 4, 8, 12]],
      motifs: [[0, 4, 8, 12], [0, 3, 8, 11], [0, 4, 6, 8, 12], [0, 4, 8, 10, 12]],
      tip: '강세는 1 · 2 · 3 · 4 네 번. 그 사이는 힘을 빼고 흘려요.',''',
    'motif1')

sub('''      drums: { kick: [0, 10], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] },
      anchors: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]],
      tip: '16칸을 한 칸도 빼먹지 말고 — 속도보다 간격이 먼저예요.',''',
    '''      drums: { kick: [0, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
      anchors: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]],
      /* v7.5 · 메트로놈 대신 '음악적인 리듬 모티프' — 쉼표·16분 묶음·점8분+16분·당김음이 마디마다 돌아가요 */
      motifs: [
        [0, 2, 3, 6, 8, 10, 11, 14],
        [0, 1, 4, 6, 7, 12, 13, 15],
        [0, 3, 5, 8, 9, 12, 14],
        [0, 2, 4, 7, 8, 11, 13, 15]
      ],
      motifNames: ['쉼표 뒤 2개', '16분 두 개 묶음', '점8분 + 16분', '당김음 8분'],
      tip: '한 칸씩 다 치지 않아요 — 쉬는 자리를 세면서 **리듬**을 타요.',''',
    'motif2')

sub('''      anchors: [[0, 3, 4, 6, 10, 12]],
      tip: '정박은 미끼예요.''',
    '''      anchors: [[0, 3, 4, 6, 10, 12]],
      motifs: [[0, 3, 6, 8, 11, 14], [2, 3, 6, 10, 13, 14], [0, 3, 4, 7, 10, 11, 14], [1, 2, 6, 9, 10, 13]],
      motifNames: ['엇박 3개', '&로 들어와 1박에 착지', '숨었다 나오기', '앞당겨 치기'],
      tip: '정박은 미끼예요.''',
    'motif3')

sub('''      anchors: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]],
      tip: '트리플렛은''',
    '''      anchors: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]],
      motifs: [[0, 2, 3, 6, 7, 9], [0, 1, 3, 4, 6, 8, 10], [0, 2, 4, 5, 8, 9, 11], [0, 1, 4, 6, 7, 10]],
      motifNames: ['3연음 + 쉼', '둘씩 묶어서', '한 칸 쉬고 3연음', '굴리다 멈추기'],
      tip: '트리플렛은''',
    'motif4')

sub('''      anchors: [[0, 4, 8, 10, 12]],
      tip: '레이백은''',
    '''      anchors: [[0, 4, 8, 10, 12]],
      motifs: [[0, 4, 8, 10, 12], [0, 3, 8, 12, 14], [0, 4, 7, 8, 12], [0, 2, 8, 10, 14]],
      motifNames: ['뒤에 앉기', '살짝 끌기', '쉬고 다시', '앞뒤로 흔들기'],
      tip: '레이백은''',
    'motif5')

sub('''      anchors: [[0, 4, 8, 12], [0, 2, 4, 6, 8, 10, 12, 14]],
      tip: '첫 마디는 정박''',
    '''      anchors: [[0, 4, 8, 12], [0, 2, 4, 6, 8, 10, 12, 14]],
      motifs: [[0, 2, 4, 6, 8, 10, 12, 14], [0, 1, 2, 4, 6, 8, 9, 12, 14], [0, 2, 3, 4, 8, 10, 11, 12, 14]],
      motifNames: ['8분 달리기', '16분 섞어서', '배로 달리기'],
      tip: '첫 마디는 정박''',
    'motif6')

# ============================================================ 7. makeRun — 모티프 + 우드블록
sub('''      var bi = df ? Math.max(0, b - demo - ci) : Math.max(0, b - ci - demo);
      if (kind === 'demo') bi = df ? b : bi;
      var arr = (o.anchors && o.anchors.length ? o.anchors : [[]])[bi % (o.anchors && o.anchors.length ? o.anchors.length : 1)];
      var D = o.drums || {};''',
    '''      var bi = df ? Math.max(0, b - demo - ci) : Math.max(0, b - ci - demo);
      if (kind === 'demo') bi = df ? b : bi;
      /* v7.5 — 앵커 대신 '리듬 모티프'를 마디마다 돌려 쓴다 (기초 리듬 → 복잡한 리듬) */
      var arr = (o.motifs && o.motifs.length)
        ? o.motifs[bi % o.motifs.length]
        : (o.anchors && o.anchors.length ? o.anchors : [[]])[bi % (o.anchors && o.anchors.length ? o.anchors.length : 1)];
      var D = o.drums || {};''',
    'makeRun-motif')

sub('''      if (kind === 'play' && o.targets !== false) {
        for (var j = 0; j < arr.length; j++) tg.push({ t: base + arr[j] * sd + feel, step: arr[j], bar: bi, hit: false });
      }''',
    '''      /* v7.5 — 모티프를 우드블록(나무 소리)으로 들려준다: 시범도, 내 차례도 같은 리듬 */
      if (o.leadWood) {
        for (var w = 0; w < arr.length; w++) ev.push({ t: base + arr[w] * sd + feel, k: 'wood', v: w === 0 ? 1.15 : 0.95 });
      }
      if (kind === 'play' && o.targets !== false) {
        for (var j = 0; j < arr.length; j++) tg.push({ t: base + arr[j] * sd + feel, step: arr[j], bar: bi, hit: false, missed: false, ms: 0 });
      }''',
    'makeRun-wood')

# 우드블록 소리
sub('''  function pump() {
    if (!RUN.on) return;
    var A = audio();
    if (!A) { stopRun(); return; }
    while (RUN.i < RUN.run.events.length && RUN.run.events[RUN.i].t < A.ctx.currentTime + 0.3) {
      var e = RUN.run.events[RUN.i++];
      A.hit(e.k, e.t, e.v, RUN.bus);
    }''',
    '''  /* v7.5 · 우드블록 — 하이햇·스네어와 확실히 구별되는 '똑' 소리 (리듬 모티프용) */
  var WNB = null;
  function woodHit(t, v, bus) {
    var A = audio();
    if (!A || !A.ctx) return;
    var c = A.ctx, out = bus || A.master, vol = 0.30 * (v || 1);
    try {
      var o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(1180, t);
      o.frequency.exponentialRampToValueAtTime(860, t + 0.035);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.10);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.12);
      if (!WNB) {
        WNB = c.createBuffer(1, Math.max(64, Math.floor(c.sampleRate * 0.012)), c.sampleRate);
        var d = WNB.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      }
      var s = c.createBufferSource(); s.buffer = WNB;
      var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 1.2;
      var ng = c.createGain();
      ng.gain.setValueAtTime(0.17 * (v || 1), t);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.02);
      s.connect(bp); bp.connect(ng); ng.connect(out);
      s.start(t); s.stop(t + 0.03);
    } catch (e) { /* noop */ }
  }

  function pump() {
    if (!RUN.on) return;
    var A = audio();
    if (!A) { stopRun(); return; }
    while (RUN.i < RUN.run.events.length && RUN.run.events[RUN.i].t < A.ctx.currentTime + 0.3) {
      var e = RUN.run.events[RUN.i++];
      if (e.k === 'wood') woodHit(e.t, e.v, RUN.bus);
      else A.hit(e.k, e.t, e.v, RUN.bus);
    }''',
    'wood-hit')

# ============================================================ 8. frame — 놓친 음절 표시 (타임라인용)
sub('''    var rel = A.ctx.currentTime - judgeOffset(A.ctx) - RUN.run.t0;
    var idx = Math.floor(rel / RUN.run.sd);
    if (idx !== RUN.last) {
      RUN.last = idx;
      paintStep(idx);
    }''',
    '''    var rel = A.ctx.currentTime - judgeOffset(A.ctx) - RUN.run.t0;
    var idx = Math.floor(rel / RUN.run.sd);
    /* v7.5 — 지나간 음절은 '놓침'으로 표시 (타임라인에 회색 ○) */
    var tg = RUN.run.targets;
    for (var mi = 0; mi < tg.length; mi++) {
      var mg = tg[mi];
      if (!mg.hit && !mg.missed && rel > (mg.t - RUN.run.t0) + 0.34) { mg.missed = true; if (RUN.stats) RUN.stats.miss++; }
    }
    if (idx !== RUN.last) {
      RUN.last = idx;
      paintStep(idx);
    }''',
    'frame-miss')

# ============================================================ 9. tapNow — 정확한 탭 위치 저장
sub('''    best.hit = true;
    var ms = bd * 1000;
    var st = RUN.stats;''',
    '''    best.hit = true;
    best.missed = false;
    var ms = bd * 1000;
    best.ms = ms;                       /* v7.5 — 타임라인에 '실제로 친 자리'로 찍는다 */
    var st = RUN.stats;''',
    'tapNow-ms')

# ============================================================ 10. paintStep — 타임라인 + 가사 통통
sub('''    paintCount(idx, steps);
    paintGo(idx, steps);
  }''',
    '''    paintCount(idx, steps);
    paintGo(idx, steps);
    paintTimeline2(idx);
    paintKaraoke(idx, steps);
    paintFocusRap(idx);
  }''',
    'paintStep-hook')

# ============================================================ 11. 싱크 로직 전체 교체
block('  /* ---------------- 🎯 싱크 맞추기 ---------------- */',
      '  /* v7.4 · 🏆 OTL 실전 미션 입구 — LV.6 다음에 */',
      '''  /* ---------------- 🎯 싱크 맞추기 (v7.5 · 풀스크린 · 카운트 · 완료 버튼) ---------------- */
  var SY = { open: false, on: false, cnt: false, done: false, t0: 0, c0: 0, clicks: [], taps: [],
             bus: null, timer: 0, to: 0, lastTap: 0, from: 'home' };

  function paintSync(msg) {
    var big = $('#smBig'), dots = $('#smDots'), off = $('#smOff');
    if (big && msg) { big.className = 'sm-big'; big.innerHTML = msg; }
    if (dots) {
      var h = '';
      for (var i = 0; i < 6; i++) h += '<i class="' + (SY.taps.length > i ? 'on' : '') + '"></i>';
      dots.innerHTML = h;
    }
    if (off) {
      var ms = syncMs();
      off.innerHTML = '지금 보정 <b>' + (ms == null ? '+0' : (ms > 0 ? '+' : '') + ms) + 'ms</b>';
    }
  }

  function openSync(o) {
    o = o || {};
    var m = $('#rapSyncM');
    if (!m) return;
    stopRun(); dockHide();
    SY.open = true; SY.on = false; SY.cnt = false; SY.done = false; SY.taps = [];
    SY.from = o.from === 'test' ? 'test' : 'home';
    m.hidden = false;
    var go = $('#smGo'), pad = $('#smPad'), tx = $('#smPadTx'), em = $('#smPadEm'), sk = $('#smSkip');
    if (go) { go.hidden = false; go.className = 'sm-go'; go.textContent = '▶ 카운트 · 6번 똑똑 시작'; }
    if (pad) pad.classList.remove('on');
    if (tx) tx.textContent = '탭';
    if (em) em.textContent = '카운트 뒤, 들리는 순간 눌러요';
    if (sk) sk.hidden = !(SY.from === 'test' && syncMs() != null);
    var big = $('#smBig');
    if (big) { big.className = 'sm-big idle'; big.innerHTML = '준비! <b>1 · 2 · 3 · 4</b> 카운트 뒤 6번 똑똑<small>아래 큰 버튼을 누르면 시작해요</small>'; }
    paintSync(null);
  }

  function closeSync() {
    SY.on = false; SY.cnt = false;
    if (SY.timer) { clearInterval(SY.timer); SY.timer = 0; }
    if (SY.to) { clearTimeout(SY.to); SY.to = 0; }
    if (SY.bus) { try { SY.bus.disconnect(); } catch (e) { /* noop */ } SY.bus = null; }
    var m = $('#rapSyncM');
    if (m) m.hidden = true;
    var pad = $('#smPad'); if (pad) pad.classList.remove('on');
    var from = SY.from;
    SY.open = false; SY.from = 'home'; SY.done = false; SY.taps = [];
    if (from === 'test') { TST.step = 'rhythm'; TST.i = 0; TST.r = []; TST.e = []; renderTest(); syncDock(); return; }
    renderHome(); syncDock();
  }

  function startSync() {
    var A = audio();
    if (!A) return;
    stopRun();
    if (SY.bus) { try { SY.bus.disconnect(); } catch (e) { /* noop */ } }
    var bus = A.ctx.createGain();
    bus.gain.value = 0.95;
    bus.connect(A.drum && A.drum.connect ? A.drum : A.master);
    var t0 = A.ctx.currentTime + 0.35;            /* 카운트 4박 시작 */
    var cb = 0.5;                                 /* 120 BPM 카운트 */
    var bd = 0.6;                                 /* 100 BPM 똑똑 */
    var c0 = t0 + 4 * cb + 0.55;                  /* 카운트 뒤 첫 똑똑 */
    SY.on = true; SY.cnt = true; SY.done = false; SY.t0 = t0; SY.c0 = c0;
    SY.clicks = []; SY.taps = []; SY.bus = bus; SY.lastTap = 0;
    for (var q = 0; q < 4; q++) {
      A.hit('hat', t0 + q * cb, q === 0 ? 2.3 : 1.85, bus);
      A.hit('kick', t0 + q * cb, q === 0 ? 1.15 : 0.8, bus);
    }
    for (var i = 0; i < 6; i++) {
      var t = c0 + i * bd;
      SY.clicks.push(t);
      A.hit('tom3', t, i === 0 ? 1.0 : 0.88, bus);   /* 똑똑 — 또렷한 나무 소리 */
      A.hit('hat', t, 1.5, bus);
    }
    var go = $('#smGo');
    if (go) { go.hidden = false; go.className = 'sm-go'; go.textContent = '⏹ 그만두기'; }
    var tx0 = $('#smPadTx'); if (tx0) tx0.textContent = '탭';
    if (SY.timer) clearInterval(SY.timer);
    SY.timer = setInterval(function () {
      if (!SY.on) return;
      var c = A.ctx.currentTime;
      if (c < SY.t0) return;
      if (c < SY.t0 + 4 * cb) {
        var n = Math.min(4, Math.floor((c - SY.t0) / cb) + 1);
        var big = $('#smBig');
        if (big && SY.cnt) {
          big.className = 'sm-big';
          big.innerHTML = '준비! <b>' + n + '</b><small>1 · 2 · 3 · 4 — 곧 소리가 나요</small>';
        }
      } else if (SY.cnt) {
        SY.cnt = false;
        var big2 = $('#smBig');
        if (big2) {
          big2.className = 'sm-big';
          big2.innerHTML = '이제 소리에 맞춰 눌러요!<small>똑 · 똑 · 똑 — 들리는 순간</small>';
        }
        var pad = $('#smPad'); if (pad) pad.classList.add('on');
        var tx = $('#smPadTx'); if (tx) tx.textContent = '탭!';
        var em = $('#smPadEm'); if (em) em.textContent = '지금 — 소리에 맞춰';
      }
    }, 60);
    if (SY.to) clearTimeout(SY.to);
    SY.to = setTimeout(endSync, Math.round((4 * cb + 0.55 + 6 * bd + 0.7) * 1000));
  }

  function tapSync() {
    if (!SY.on) return;
    if (SY.cnt) return;                                         /* 카운트 4박은 안 세요 */
    var A = audio();
    if (!A) return;
    /* v7.5 — 여기서 latOf 를 빼면 보정이 두 번 들어가 '무조건 빠름'이 된다.
       탭한 순간의 AudioContext 시각을 그대로 클릭과 비교한다. */
    var t = A.ctx.currentTime;
    if (SY.lastTap && Math.abs(t - SY.lastTap) < 0.09) return;
    SY.lastTap = t;
    var bi = -1, bd = 9;
    for (var i = 0; i < SY.clicks.length; i++) {
      var d = t - SY.clicks[i];
      if (Math.abs(d) < Math.abs(bd)) { bd = d; bi = i; }
    }
    if (bi < 0 || Math.abs(bd) > 0.5) return;
    SY.taps.push({ i: bi, ms: bd * 1000 });
    paintSync((bd * 1000 > 0 ? '+' : '') + Math.round(bd * 1000) + 'ms' +
      (SY.taps.length <= 2 ? ' <small>워밍업</small>' : ''));
  }

  function endSync() {
    if (!SY.on) return;
    SY.on = false; SY.cnt = false;
    if (SY.timer) { clearInterval(SY.timer); SY.timer = 0; }
    if (SY.to) { clearTimeout(SY.to); SY.to = 0; }
    if (SY.bus) { try { SY.bus.disconnect(); } catch (e) { /* noop */ } SY.bus = null; }
    var pad = $('#smPad'); if (pad) pad.classList.remove('on');
    var tx = $('#smPadTx'); if (tx) tx.textContent = '탭';
    var go = $('#smGo');
    if (go) {
      go.hidden = false; go.className = 'sm-go done';
      go.textContent = SY.from === 'test' ? '✅ 보정 완료 · 테스트 시작 →' : '✅ 보정 완료 · 돌아가기';
    }
    var arr = SY.taps.slice(2).map(function (x) { return x.ms; });
    if (!arr.length) arr = SY.taps.map(function (x) { return x.ms; });
    if (!arr.length) {
      SY.done = false;
      var big0 = $('#smBig');
      if (big0) { big0.className = 'sm-big idle'; big0.innerHTML = '한 번도 못 셌어요<small>▶ 를 다시 눌러 한 번 더 해 볼까요?</small>'; }
      if (go) { go.className = 'sm-go'; go.textContent = '▶ 다시 해 보기'; }
      return;
    }
    var sum = arr.reduce(function (a, b) { return a + b; }, 0);
    var val = Math.max(-250, Math.min(300, Math.round(sum / arr.length)));
    try { localStorage.setItem('yhRapSyncMs', String(val)); } catch (e) { /* noop */ }
    SY.done = true;
    var big = $('#smBig');
    if (big) {
      big.className = 'sm-big';
      big.innerHTML = '보정 <b>' + (val > 0 ? '+' : '') + val + 'ms</b>' +
        '<small>' + (val > 0 ? '소리가 늦게 들려서 그만큼 미리 당겨요'
          : val < 0 ? '조금 일러 들려서 살짝 늦춰요' : '딱 맞았어요') + ' · 이제 0ms에 맞춰요!</small>';
    }
    paintSync(null);
  }

  function syncGo() {
    if (SY.on) { endSync(); return; }            /* 진행 중이면 '그만두기' */
    if (SY.done) { closeSync(); return; }        /* 완료 뒤엔 돌아가기 */
    startSync();
  }

  function syncAdjust(d) {
    var cur = syncMs();
    if (cur == null) cur = 0;
    var val = Math.max(-250, Math.min(300, cur + d));
    try { localStorage.setItem('yhRapSyncMs', String(val)); } catch (e) { /* noop */ }
    paintSync('보정 ' + (val > 0 ? '+' : '') + val + 'ms');
  }
  function syncReset() {
    try { localStorage.removeItem('yhRapSyncMs'); } catch (e) { /* noop */ }
    SY.done = false;
    paintSync('보정을 지웠어요 (0ms)');
  }

''',
      'sync-logic')

# ============================================================ 12. 집중 모드 · 타임라인 · 가사 하이라이트 엔진
sub('  /* ---------------- 단계 훈련 ---------------- */',
    '''  /* ---------------- 📱 v7.5 풀스크린 집중 모드 ---------------- */
  var FOC = { on: false, kind: '', label: '', key: '', line: -1, tick: 0 };

  function focusOpen(kind, label) {
    var f = $('#rapFocus');
    if (!f) return;
    FOC.on = true; FOC.kind = kind; FOC.label = label || ''; FOC.key = ''; FOC.line = -1;
    var r = $('#rapRoot');
    if (r) r.classList.add('focus');
    f.hidden = false;
    var m = $('#rfMode');
    if (m) m.textContent = label || '🎤 집중 모드';
    var main = $('#rfMain');
    if (main) main.innerHTML = '<span class="rf-kicker">준비</span><div class="rf-big sm">▶ 를 눌러요</div>';
    var tl = $('#rfTl');
    if (tl) tl.innerHTML = (kind === 'lyric' || kind === 'otl') ? '' : tl2Html();
    syncDock();
  }

  function focusClose() {
    if (!FOC.on) return;
    FOC.on = false; FOC.kind = ''; FOC.key = ''; FOC.line = -1;
    RUN.loop = false; stopRun();
    var r = $('#rapRoot');
    if (r) r.classList.remove('focus');
    var f = $('#rapFocus');
    if (f) f.hidden = true;
    if (window.YHOtl && YHOtl.stop) { try { YHOtl.stop(); } catch (e) { /* noop */ } }
    syncDock();
  }

  function tl2Html() {
    return '<div class="tl2">' +
      '<div class="tl2-h"><b>🎯 실시간 타임라인</b><span id="tl2Sec">한 마디</span></div>' +
      '<div class="tl2-row"><span class="tl2-lb">👂 정답</span>' +
      '<div class="tl2-lane" id="tlAns"><span class="tl2-empty">○ = 칠 자리</span></div></div>' +
      '<div class="tl2-row"><span class="tl2-lb">👆 내 탭</span><div class="tl2-lane" id="tlMe"></div></div>' +
      '<div class="tl2-lg"><span><i class="ok"></i>정확</span><span><i class="bad"></i>빠름·늦음</span>' +
      '<span><i class="ans"></i>아직 안 친 자리</span></div>' +
      '</div>';
  }

  /* 🟢/🔴 두 줄 타임라인 — 정답 자리 vs 실제로 친 자리(빠름/늦음 위치까지) */
  function paintTimeline2(idx) {
    if (!FOC.on || FOC.kind === 'lyric' || FOC.kind === 'otl') return;
    var run = RUN.run;
    if (!run || idx < 0) return;
    if (FOC.tick++ % 2) return;
    var ans = $('#tlAns'), me = $('#tlMe'), sec = $('#tl2Sec');
    if (!ans || !me) return;
    var steps = run.steps, sd = run.sd;
    var bar = Math.floor(idx / steps);
    var pb = Math.max(0, bar - (run.ci + run.demo));
    if (sec) sec.textContent = (pb + 1) + '마디 · ' + steps + '칸';
    var list = run.targets.filter(function (g) { return g.bar === pb; });
    var a = '', m = '';
    for (var i = 0; i < list.length; i++) {
      var g = list[i];
      var x = (g.step + 0.5) / steps * 100;
      if (!g.hit) {
        a += '<i class="tl2-d ans' + (g.missed ? ' miss' : '') + '" style="left:' + x.toFixed(2) + '%"></i>';
      } else {
        a += '<i class="tl2-d ans ok" style="left:' + x.toFixed(2) + '%"></i>';
        var off = (g.ms || 0) / (sd * 1000);
        var x2 = (g.step + 0.5 + off) / steps * 100;
        m += '<i class="tl2-d ' + (Math.abs(g.ms || 0) <= 95 ? 'ok' : 'bad') + '" style="left:' + x2.toFixed(2) + '%"></i>';
      }
    }
    var pos = ((idx % steps) / steps * 100).toFixed(2);
    a += '<i class="tl2-head" style="left:' + pos + '%"></i>';
    ans.innerHTML = a;
    me.innerHTML = m + '<i class="tl2-head" style="left:' + pos + '%"></i>';
  }

  /* 집중 모드 큰 안내 — 시범 / 카운트 / 내 차례 */
  function paintFocusRap(idx) {
    if (!FOC.on || (FOC.kind !== 'tap' && FOC.kind !== 'ear')) return;
    var run = RUN.run, main = $('#rfMain');
    if (!run || !main || idx < 0) return;
    var steps = run.steps;
    var ci = run.ci || 0, demo = run.demo || 0, df = !!run.demoFirst;
    var bar = Math.floor(idx / steps), step = idx % steps;
    var beat = Math.floor(step / (steps / 4)) + 1;
    var isDemo = df ? bar < demo : (bar >= ci && bar < ci + demo);
    var isCount = df ? (bar >= demo && bar < demo + ci) : bar < ci;
    var key, html;
    if (isDemo) {
      key = 'demo';
      html = '<span class="rf-kicker demo">👂 시범</span><div class="rf-big sm">먼저 듣고</div>' +
        '<div class="rf-sub">이 리듬을 그대로 따라 쳐요</div>';
    } else if (isCount) {
      key = 'c' + beat;
      html = '<span class="rf-kicker">카운트</span><div class="rf-big">' + beat + '</div>' +
        '<div class="rf-sub">1 · 2 · 3 · 4</div>';
    } else {
      var ub = df ? bar - demo - ci : bar - ci - demo;
      key = 'p' + ub + '-' + beat;
      html = '<span class="rf-kicker go">👆 내 차례</span>' +
        '<div class="rf-big sm">' + (ub + 1) + '마디 <em>' + beat + '</em></div>' +
        '<div class="rf-sub">모티프를 그대로 — <b>톡톡</b></div>';
    }
    if (FOC.key !== key) { FOC.key = key; main.innerHTML = html; }
  }

  /* 🗣️ 가사 통통 하이라이트 — 한 음절씩 튀면서 색이 바뀐다 */
  function paintKaraoke(idx, steps) {
    var run = RUN.run;
    if (!run || idx < 0) return;
    var bar = Math.floor(idx / steps), step = idx % steps;
    var lb = (bar - (run.ci + run.demo)) % 2;
    if (lb < 0) lb = 0;
    var k = step / steps;
    if (V.mode === 'lyric' || (V.view === 'stage' && RUN.kind === 'lyric')) {
      $$('#rapPaneLyric .rap-ln').forEach(function (el) {
        var on = +el.dataset.bar === lb;
        el.classList.toggle('on', on);
        var toks = $$('.rap-tok', el);
        var n = toks.length;
        var cur = on && n ? Math.min(n - 1, Math.floor(k * n)) : -1;
        toks.forEach(function (t, i) { t.classList.toggle('cur', i === cur); });
      });
    }
    if (FOC.on && FOC.kind === 'lyric') paintFocusLyric(lb, k);
  }

  function paintFocusLyric(lb, k) {
    var s = V.stage;
    if (!s) return;
    var main = $('#rfMain');
    if (!main) return;
    var en = s.en[lb % s.en.length], nx = s.en[(lb + 1) % s.en.length];
    if (FOC.line !== lb) {
      FOC.line = lb;
      main.innerHTML = '<span class="rf-kicker">🇺🇸 English Rap</span>' +
        '<div class="rf-line" id="rfLine">' + lyrHtml(en) + '</div>' +
        '<div class="rf-kr">🇰🇷 ' + esc(en.guide) + '</div>' +
        '<div class="rf-nx">다음 → <b>' + esc(plainText(nx)) + '</b></div>';
    }
    var line = $('#rfLine');
    if (!line) return;
    var toks = $$('.rap-tok', line);
    var n = toks.length;
    var cur = n ? Math.min(n - 1, Math.floor(k * n)) : -1;
    toks.forEach(function (t, i) { t.classList.toggle('cur', i === cur); });
  }

  /* ---------------- 단계 훈련 ---------------- */''',
    'focus-engine')

# ============================================================ 13. 그리드 — 모티프 첫 마디 표시
sub("      gridHtml('rapGrid', s.steps, s.drums, s.anchors) +",
    "      gridHtml('rapGrid', s.steps, s.drums, s.motifs ? [s.motifs[0]] : s.anchors) +",
    'grid-motif')
sub('''      '<div class="rap-hint">👂 <b>시범 1마디</b> → <b>1·2·3·4</b> → 이제 <b>내 차례</b>! 아래 큰 버튼을 쳐요</div>' +''',
    '''      '<div class="rap-hint">👂 <b>시범 1마디</b> → <b>1·2·3·4</b> → 이제 <b>내 차례</b>!<br>' +
      '🎼 마디마다 리듬이 바뀌어요' + (s.motifNames ? ' — ' + s.motifNames.map(function (m, i) { return (i + 1) + ') ' + esc(m); }).join(' · ') : '') + '</div>' +''',
    'pane-hint')

# ============================================================ 14. 가사 카드 — 단어 사이 띄어쓰기 유지
sub('''      return '<span class="rap-tok' + (t.kind ? ' ' + t.kind : '') + '">' + esc(t.w) + '</span>';
    }).join('');''',
    '''      return '<span class="rap-tok' + (t.kind ? ' ' + t.kind : '') + '">' + esc(t.w) + '</span>';
    }).join(' ');''',
    'lyr-spaces')

# ============================================================ 15. 시범 → 카운트 → 내 차례: 모티프 + 우드블록 사용
sub('''    var run = makeRun({
      bpm: s.bpm, steps: s.steps, drums: s.drums, anchors: s.anchors,
      bars: 4, countIn: true, demo: true, demoFirst: true, tempo: R.tempo, feel: V.feel
    });
    if (!run) return;
    playRun(run, 'tap', function (st) {''',
    '''    var run = makeRun({
      bpm: s.bpm, steps: s.steps, drums: s.drums, anchors: s.anchors,
      motifs: s.motifs, leadWood: true,
      bars: 4, countIn: true, demo: true, demoFirst: true, tempo: R.tempo, feel: V.feel
    });
    if (!run) return;
    focusOpen('tap', '🖐️ LV.' + s.n + ' · ' + s.name + ' · 손 터치');
    playRun(run, 'tap', function (st) {''',
    'startTap-focus')

sub('''    var run = makeRun({
      bpm: s.bpm, steps: s.steps, drums: s.drums, anchors: s.anchors,
      bars: 4, countIn: true, demo: true, demoFirst: true, tempo: R.tempo, feel: V.feel
    });
    if (!run) return;
    var host = $('#rapEarGrid');''',
    '''    var run = makeRun({
      bpm: s.bpm, steps: s.steps, drums: s.drums, anchors: s.anchors,
      motifs: s.motifs, leadWood: true,
      bars: 4, countIn: true, demo: true, demoFirst: true, tempo: R.tempo, feel: V.feel
    });
    if (!run) return;
    focusOpen('ear', '🎧 LV.' + s.n + ' · ' + s.name + ' · 귀로만');
    var host = $('#rapEarGrid');''',
    'startEar-focus')

# 결과 카드 — 집중 모드에서는 화면 안에 결과
sub('''      var el = $('#rapEarScore');
      if (el) el.innerHTML = '<div class="rap-sc-in">' + scChips(st) +''',
    '''      focusResult(st, acc, '🎧 귀로만');
      var el = $('#rapEarScore');
      if (el) el.innerHTML = '<div class="rap-sc-in">' + scChips(st) +''',
    'ear-result')
sub('''      var el = $('#rapTapScore');
      if (el) el.innerHTML = '<div class="rap-sc-in">' + scChips(st) +''',
    '''      focusResult(st, acc, '🖐️ 손 터치');
      var el = $('#rapTapScore');
      if (el) el.innerHTML = '<div class="rap-sc-in">' + scChips(st) +''',
    'tap-result')

# 결과를 집중 모드 큰 화면에 + 다시/나가기
sub('''  function refreshNext() {''',
    '''  function focusResult(st, acc, label) {
    if (!FOC.on) return;
    var main = $('#rfMain');
    if (!main) return;
    var coin = 0;
    try { if (window.YHShop) coin = YHShop.sync(); } catch (e) { /* noop */ }
    if (coin > 0 && window.YHProfile && YHProfile.toast) YHProfile.toast('🎵 음표 코인 +' + coin);
    main.innerHTML = '<span class="rf-kicker go">🏁 결과</span>' +
      '<div class="rf-big">' + acc + '<em>%</em></div>' +
      '<div class="rf-sub">' + label + ' · Perfect ' + st.perfect + ' · Good ' + st.good +
      (coin > 0 ? ' · 🎵 +' + coin : '') + '</div>' +
      '<div class="rf-sub">' + (acc >= 80 ? '완벽해요! 🎉' : acc >= 55 ? '좋아요 — 한 번 더!' : '천천히 다시!') + '</div>' +
      '<div class="rf-acts"><button class="rap-btn primary" type="button" data-focus="again">▶ 한 번 더</button>' +
      '<button class="rap-btn" type="button" data-focus="exit">나가기</button></div>';
  }

  function refreshNext() {''',
    'focus-result-fn')

sub('''    if (!run) return;
    playRun(run, 'lyric', null);
    paintBtns();
  }''',
    '''    if (!run) return;
    focusOpen('lyric', '🗣️ LV.' + s.n + ' · ' + s.name + ' · 가사 입으로');
    playRun(run, 'lyric', null);
    paintBtns();
  }''',
    'lyrplay-focus')

sub('''    var run = makeRun({
      bpm: s.bpm, steps: s.steps, drums: s.drums, anchors: s.anchors,
      bars: 2, tempo: R.tempo, feel: V.feel, targets: false
    });''',
    '''    var run = makeRun({
      bpm: s.bpm, steps: s.steps, drums: s.drums, anchors: s.anchors,
      bars: 2, countIn: true, tempo: R.tempo, feel: V.feel, targets: false
    });''',
    'lyrplay-countin')

# ============================================================ 16. 녹음 카운트 (1·2·3·4)
sub('''      mr.start();
      recBeat(true);
      recUi(true);
      if (fb) fb.innerHTML = '● 녹음 중 — 비트가 계속 흘러요. 끝나면 ⏹ 정지!';''',
    '''      mr.start();
      recUi(true);
      if (fb) fb.innerHTML = '● 1 · 2 · 3 · 4 카운트 뒤에 비트가 시작돼요 — 그때부터 랩!';
      recCountIn(function () {
        recBeat(true);
        if (fb) fb.innerHTML = '● 녹음 중 — 비트가 계속 흘러요. 끝나면 ⏹ 정지!';
      });''',
    'rec-countin')

sub('''  function recBeat(on) {''',
    '''  /* v7.5 — 녹음 전 1 · 2 · 3 · 4 카운트 */
  function recCountIn(then) {
    var A = audio();
    if (!A) { then(); return; }
    var bus = A.ctx.createGain();
    bus.gain.value = 0.9;
    bus.connect(A.drum && A.drum.connect ? A.drum : A.master);
    var t0 = A.ctx.currentTime + 0.12, bd = 0.5;
    for (var q = 0; q < 4; q++) {
      A.hit('hat', t0 + q * bd, q === 0 ? 2.3 : 1.85, bus);
      A.hit('kick', t0 + q * bd, q === 0 ? 1.1 : 0.85, bus);
    }
    var main = $('#rfMain');
    if (main && FOC.on) {
      main.innerHTML = '<span class="rf-kicker">🎙️ 녹음 준비</span><div class="rf-big">1 · 2 · 3 · 4</div>' +
        '<div class="rf-sub">카운트가 끝나면 <b>비트</b>가 시작돼요</div>';
    }
    setTimeout(function () {
      try { bus.disconnect(); } catch (e) { /* noop */ }
      then();
    }, Math.round((0.12 + 4 * bd) * 1000));
  }

  function recBeat(on) {''',
    'rec-countfn')

# 녹음도 집중 모드로
sub('''    if (fb) fb.innerHTML = '● 녹음 중 — 비트가 계속 흘러요. 끝나면 ⏹ 정지!';
      });''',
    '''    if (fb) fb.innerHTML = '● 녹음 중 — 비트가 계속 흘러요. 끝나면 ⏹ 정지!';
      });''',
    'noop-rec')

sub('''      mr.start();
      recUi(true);''',
    '''      mr.start();
      recUi(true);
      if (FOC.on) focusOpen('lyric', '🎙️ LV.' + (V.stage ? V.stage.n : 1) + ' · 내 랩 즉석 녹음');''',
    'rec-focus')

# ============================================================ 17. 입장 테스트 — 0단계 싱크 → 리듬 → 영어
sub('''      host.innerHTML =
        '<div class="rap-thd"><b>🎯 입장 레벨 테스트</b><span>1분 30초 · 세 가지만 확인해요</span></div>' +
        '<div class="rap-tcard fill">' +
        '<div class="rap-tstep"><span class="n">1</span><div><b>리듬 정확도</b><span>8비트 정박 → 16비트 엇박 → 셋잇단음표, 직접 톡톡 (ms 판정)</span></div></div>' +''',
    '''      host.innerHTML =
        '<div class="rap-thd"><b>🎯 입장 레벨 테스트</b><span>0단계부터 · 1분 30초</span></div>' +
        '<div class="rap-tcard fill">' +
        '<div class="rap-tstep"><span class="n">0</span><div><b>🎯 싱크 맞추기</b><span>이어폰·블루투스 지연을 먼저 재요 — 안 맞으면 다 늦게(빠르게) 나와요</span></div></div>' +
        '<div class="rap-tstep"><span class="n">1</span><div><b>리듬 정확도</b><span>8비트 정박 → 16비트 엇박 → 셋잇단음표, 직접 톡톡 (ms 판정)</span></div></div>' +''',
    'test-intro-sync')
sub('''        '<button class="rap-btn primary wide" type="button" data-rap="testgo">✊ 시작</button>' +''',
    '''        '<button class="rap-btn primary wide" type="button" data-rap="testgo">🎯 0단계 · 싱크부터 시작</button>' +''',
    'test-go-btn')

# 영어 발음 단계 — 띄어쓰기 · 가운데 · ①듣기 ②마이크 안내
sub('''      host.innerHTML =
        '<div class="rap-thd"><b>② 영어 발음 & 연음</b><span>' + (TST.i + 1) + ' / ' + EN_TESTS.length + '</span></div>' +
        testProg('eng', TST.i) +
        '<div class="rap-tcard">' +
        '<div class="rap-enline">' + lyrHtml({ text: e.text }) + '</div>' +
        '<div class="rap-guide"><span>' + esc(e.guide) + '</span><em>🔗 ' + e.link + '</em></div>' +
        '<div class="rap-row">' +
        '<button class="rap-btn primary" type="button" data-rap="engmic">🎤 마이크로 말하기</button>' +
        '<button class="rap-btn" type="button" data-rap="tts-en">🔈 듣기</button>' +
        '</div>' +''',
    '''      host.innerHTML =
        '<div class="rap-thd"><b>② 영어 발음 & 연음</b><span>' + (TST.i + 1) + ' / ' + EN_TESTS.length + '</span></div>' +
        testProg('eng', TST.i) +
        '<div class="rap-tcard">' +
        '<div class="rap-tname">한 문장만 — <span>① 🔊 듣기 → ② 🎤 마이크로 말하기</span></div>' +
        '<div class="rap-enline">' + lyrHtml({ text: e.text }) + '</div>' +
        '<div class="rap-enguide"><span>' + esc(e.guide) + '</span><em>🔗 ' + e.link + '</em></div>' +
        '<div class="rap-step2row">' +
        '<button class="rap-btn" type="button" data-rap="tts-en">🔈 ① 듣기</button>' +
        '<button class="rap-btn primary" type="button" data-rap="engmic">🎤 ② 마이크로 말하기</button>' +
        '</div>' +''',
    'test-eng')

# 테스트 리듬도 집중 모드
sub('''    if (!run) return;
    playRun(run, 'testr', function (st) {''',
    '''    if (!run) return;
    focusOpen('tap', '🎯 입장 테스트 · ' + (TST.i + 1) + ' / ' + TESTS.length + ' · ' + t.name);
    playRun(run, 'testr', function (st) {''',
    'test-focus')

# ============================================================ 18. 이벤트 — 싱크/집중/테스트
sub('''    if (act === 'testgo') { TST.step = 'rhythm'; TST.i = 0; renderTest(); return; }''',
    '''    if (act === 'testgo') { TST.r = []; TST.e = []; openSync({ from: 'test' }); return; }''',
    'testgo-sync')
sub('''    if (act === 'sync') { openSync(); return; }
    if (act === 'syncgo') { startSync(); return; }
    if (act === 'syncclose') { closeSync(); return; }''',
    '''    if (act === 'sync') { openSync(); return; }
    if (act === 'syncgo') { syncGo(); return; }
    if (act === 'syncclose') { closeSync(); return; }
    if (act === 'syncskip') { closeSync(); return; }''',
    'sync-events')

# 집중 모드 버튼 (다시 / 나가기)
sub('''  function onRap(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var pad = t.closest('.rap-pad');''',
    '''  function onRap(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var fb2 = t.closest('[data-focus]');
    if (fb2) {
      var fa = fb2.getAttribute('data-focus');
      if (fa === 'exit') { focusClose(); return; }
      if (fa === 'again') {
        if (V.view === 'otl') { if (window.YHOtl) YHOtl.start(); }
        else if (V.view === 'test') { testStartRhythm(); }
        else if (V.mode === 'ear') startEar();
        else if (V.mode === 'lyric') lyrPlay();
        else startTap();
        return;
      }
    }
    var pad = t.closest('.rap-pad');''',
    'focus-events')

# 싱크 패널 안의 큰 패드 탭
sub('''    root.addEventListener('click', onRap);''',
    '''    root.addEventListener('click', onRap);
    root.addEventListener('pointerdown', function (e) {
      var sp = e.target && e.target.closest ? e.target.closest('#smPad') : null;
      if (!sp) return;
      e.preventDefault();
      if (SY.cnt || !SY.on) return;      /* 카운트 중엔 안 세요 */
      tapSync();
    }, { passive: false });''',
    'sm-pad-tap')

# syncDock — 싱크 중엔 독 숨김
sub('''    if (SY.open) { dockShow({ label: '🎯 싱크 맞추기', sub: '똑똑 소리에 맞춰 눌러요', pad: '탭', em: '1·2번은 워밍업' }); return; }''',
    '''    if (SY.open) { dockHide(); return; }''',
    'syncdock')

# 화면 전환 시 집중 모드 정리
sub('''  function showView(name) {
    V.view = name;''',
    '''  function showView(name) {
    if (FOC.on) focusClose();
    V.view = name;''',
    'showview-focus')

# paintGo — 집중 모드에서는 큰 카운트를 오버레이가 대신
sub('''  function paintGo(idx, steps) {
    var go = $('#rapGo');
    if (!go) return;''',
    '''  function paintGo(idx, steps) {
    var go = $('#rapGo');
    if (!go) return;
    if (FOC.on) { go.hidden = true; go.className = 'rap-count-big'; return; }''',
    'paintgo-focus')

# VP.rap 공개 API — 집중 모드 · 타임라인 · 코인
sub('''    dockShow: dockShow,
    dockHide: dockHide,
    syncDock: syncDock,''',
    '''    dockShow: dockShow,
    dockHide: dockHide,
    syncDock: syncDock,
    focusOpen: focusOpen,
    focusClose: focusClose,
    focusOn: function () { return FOC.on; },
    focusMain: function (html) { var m = $('#rfMain'); if (m) m.innerHTML = html; },
    tl2Html: tl2Html,
    sync: function () { openSync(); },''',
    'vp-rap-api')

# 테스트 리듬 결과 → 집중 모드 결과 카드
sub('''      var el = $('#rapTScore');
      if (el) el.innerHTML = '<div class="rap-sc-in">' + scChips(st) +''',
    '''      focusResult(st, acc, '🎯 테스트 ' + (TST.i + 1));
      var el = $('#rapTScore');
      if (el) el.innerHTML = '<div class="rap-sc-in">' + scChips(st) +''',
    'test-result')

# ============================================================ 19. 프로필 히어로 → 무대 + 샵 자리
sub('''    /* 히어로 + 진화 */
    html += '<div class="pf-hero"><div class="pf-av pf-av' + st.n + '">' + avSvg(p.av, st.n) + '</div>' +
      '<div class="hf-tx"><b>' + esc(p.name) + '</b>' +
      '<span>' + esc(avName(p.av)) + ' · ' + st.em + ' ' + st.name + ' 단계</span>' +
      '<span class="pf-evo"><i style="width:' + prog.toFixed(0) + '%"></i></span>' +
      '<span class="pf-evotx">' + (st.n === 3 ? '👑 마스터 완성! · 총 ' + tot + '점' : '다음 진화까지 <span class="ev-n">' + toNext + '점</span> · 총 ' + tot + '점') + '</span>' +
      '</div></div>';''',
    '''    /* 히어로 — 내 무대(무대 · 조명 · 아이템) + 진화 */
    html += '<div class="pf-hero2">' +
      '<div class="pf-stage st-room" id="pfStage">' +
      '<div class="pf-lights l-basic" id="pfLights"></div>' +
      '<div class="pf-petwrap"><div class="pf-av pf-av' + st.n + '" id="pfAv">' + avSvg(p.av, st.n) + '</div>' +
      '<div class="pf-items" id="pfItems"></div></div>' +
      '<span class="pf-coin" id="pfCoin">🎵 0</span>' +
      '</div>' +
      '<div class="pf-hf2"><b>' + esc(p.name) + '</b>' +
      '<span>' + esc(avName(p.av)) + ' · ' + st.em + ' ' + st.name + ' 단계</span>' +
      '<span class="pf-evo"><i style="width:' + prog.toFixed(0) + '%"></i></span>' +
      '<span class="pf-evotx">' + (st.n === 3 ? '👑 마스터 완성! · 총 ' + tot + '점' : '다음 진화까지 <span class="ev-n">' + toNext + '점</span> · 총 ' + tot + '점') + '</span>' +
      '</div></div>';''',
    'prof-hero-stage')

sub('''    /* 버튼 */
    html += '<div class="pf-acts">' +''',
    '''    /* 🛍️ 무대 · 조명 · 아이템 샵 */
    html += '<div id="pfShop">' + (window.YHShop ? YHShop.html() : '') + '</div>';

    /* 버튼 */
    html += '<div class="pf-acts">' +''',
    'prof-shop-slot')

sub('''    host.innerHTML = html;
    animatePoly(cur);
    syncHome();''',
    '''    host.innerHTML = html;
    if (window.YHShop) { try { YHShop.decorate(); } catch (e) { /* noop */ } }
    animatePoly(cur);
    syncHome();''',
    'prof-decorate-hook')

# ============================================================ 20. OTL — 유튜브 · 집중 모드 · 타임라인
sub('''  function fileRow() {
    return '<div class="otl-file"><button class="fb-btn" type="button" data-otl="file">📂 내 OTL 파일</button>' +''',
    '''  function fileRow() {
    return '<div class="otl-file"><button class="fb-btn" type="button" data-otl="file">📂 내 OTL 파일</button>' +
      '<button class="fb-btn" type="button" data-otl="yt">▶ OTL 공식 영상</button>' +''',
    'otl-yt')

sub('''    if (act === 'file') { pickFile(); return; }''',
    '''    if (act === 'file') { pickFile(); return; }
    if (act === 'yt') {
      window.open('https://www.youtube.com/results?search_query=' + encodeURIComponent('루피 OTL'), '_blank', 'noopener');
      return;
    }''',
    'otl-yt-event')

sub('''  function stopAll() {
    RUN.on = false;''',
    '''  function stopAll() {
    FOCUS.on = false;
    RUN.on = false;''',
    'otl-stop-focus')

sub('''    if (!run) return;
    focusOpen('tap', '🎯 입장 테스트 · ' + (TST.i + 1) + ' / ' + TESTS.length + ' · ' + t.name);''',
    '''    if (!run) return;
    focusOpen('tap', '🎯 입장 테스트 · ' + (TST.i + 1) + ' / ' + TESTS.length + ' · ' + t.name);''',
    'noop2')

sub('''    if (pad) flash(pad, (ms > 0 ? '+' : '') + Math.round(ms) + 'ms');
    paintLive(t);''',
    '''    best.msOff = ms;                              /* v7.5 — 타임라인에 실제로 친 자리 */
    if (pad) flash(pad, (ms > 0 ? '+' : '') + Math.round(ms) + 'ms');
    paintLive(t);''',
    'otl-tap-ms')

sub('''    paintLive(t);
    if (nowT > RUN.t0 + RUN.dur + 0.45 + latOf(a.ctx)) { finishChallenge(); return; }''',
    '''    paintLive(t);
    paintFocus(t, nowT);
    if (nowT > RUN.t0 + RUN.dur + 0.45 + latOf(a.ctx)) { finishChallenge(); return; }''',
    'otl-frame-focus')

sub('''  function frame() {
    if (!RUN.on) return;
    var a = audio();
    if (!a) { stopAll(); return; }
    var nowT = a.ctx.currentTime;''',
    '''  function frame() {
    if (!RUN.on) return;
    var a = audio();
    if (!a) { stopAll(); return; }
    var nowT = a.ctx.currentTime;''',
    'noop3')

sub('''    RUN.raf = requestAnimationFrame(frame);
  }

  function frame() {''',
    '''    RUN.raf = requestAnimationFrame(frame);
  }

  function frame() {''',
    'noop4')

# OTL 집중 모드 함수들 (stopAll 앞에 삽입)
sub('''  function stopAll() {
    FOCUS.on = false;
    RUN.on = false;''',
    '''  /* ---------------- v7.5 · 풀스크린 카라오케 집중 모드 ---------------- */
  var FOCUS = { on: false, key: '', tick: 0 };
  var FWIN = 4.5;                                  /* 타임라인에 보이는 초 */

  function focusOn() {
    FOCUS.on = true; FOCUS.key = ''; FOCUS.tick = 0;
    try {
      if (window.VP && VP.rap && VP.rap.focusOpen) {
        VP.rap.focusOpen('otl', '🏆 OTL · ' + (O.sec2 === 'all' ? '24마디 전체' : secOf(O.sec2).name) + ' · ' + O.rate + 'x');
      }
    } catch (e) { /* noop */ }
    var tl = document.getElementById('rfTl');
    if (tl) tl.innerHTML = otlTlHtml();
  }

  function otlTlHtml() {
    return '<div class="tl2">' +
      '<div class="tl2-h"><b>🎯 실시간 타임라인</b><span>앞 ' + FWIN + '초</span></div>' +
      '<div class="tl2-row"><span class="tl2-lb">👂 정답</span>' +
      '<div class="tl2-lane" id="otlAns"><span class="tl2-empty">○ = 음절 자리</span></div></div>' +
      '<div class="tl2-row"><span class="tl2-lb">👆 내 탭</span><div class="tl2-lane" id="otlMe"></div></div>' +
      '<div class="tl2-lg"><span><i class="ok"></i>정확</span><span><i class="bad"></i>빠름·늦음</span>' +
      '<span><i class="ans"></i>아직 안 친 자리</span></div>' +
      '</div>';
  }

  function nextLineText(g) {
    var sec = secOf(g.sec);
    var ln = sec.lines[g.li + 1];
    if (!ln) {
      var si = D.sections.indexOf(sec);
      var ns = D.sections[si + 1];
      ln = ns ? ns.lines[0] : null;
    }
    return ln ? ln.x : '끝';
  }

  function paintFocus(t, nowT) {
    if (!FOCUS.on) return;
    var main = document.getElementById('rfMain');
    var g = RUN.targets[RUN.i] || null;
    var bd1 = (60 / BPM) / RUN.rate;
    var key;
    if (!RUN.started) {
      var left = Math.max(0, RUN.t0 - t);
      var bn = Math.max(1, Math.min(4, Math.ceil(left / bd1)));
      key = 'c' + bn;
    } else key = g ? (g.sec + ':' + g.li) : 'end';
    if (main && FOCUS.key !== key) {
      FOCUS.key = key;
      if (!RUN.started) {
        main.innerHTML = '<span class="rf-kicker">카운트</span><div class="rf-big">' + key.slice(1) + '</div>' +
          '<div class="rf-sub">1 · 2 · 3 · 4 — <b>첫 음절</b>을 준비!</div>';
      } else if (g) {
        main.innerHTML = '<span class="rf-kicker go">' + esc(g.ln.skn) + '</span>' +
          '<div class="rf-line" id="rfLine">' + sylHtml(g.ln) + '</div>' +
          '<div class="rf-nx">다음 줄 → <b>' + esc(nextLineText(g)) + '</b></div>';
      } else {
        main.innerHTML = '<span class="rf-kicker go">👏 끝</span><div class="rf-big sm">수고했어요!</div>';
      }
    }
    var line = document.getElementById('rfLine');
    if (line && g) {
      $$('.otl-syl', line).forEach(function (sp, k) { sp.classList.toggle('cur', k === g.ni); });
    }
    if (FOCUS.tick++ % 2) return;
    var ans = document.getElementById('otlAns'), me = document.getElementById('otlMe');
    if (!ans || !me) return;
    var now = t - RUN.t0;
    var t0w = Math.max(-0.6, Math.min(Math.max(0, RUN.dur - FWIN), now - 1.0));
    function px(x) { return ((x - t0w) / FWIN) * 100; }
    var a = '', m = '';
    for (var k = 0; k < RUN.targets.length; k++) {
      var q = RUN.targets[k];
      var qt = q.t - RUN.t0;
      if (qt < t0w - 0.25 || qt > t0w + FWIN + 0.25) continue;
      var x = px(qt);
      if (x < -2 || x > 102) continue;
      if (!q.hit) {
        a += '<i class="tl2-d ans' + (q.miss ? ' miss' : '') + '" style="left:' + x.toFixed(2) + '%"></i>';
      } else {
        a += '<i class="tl2-d ans ok" style="left:' + x.toFixed(2) + '%"></i>';
        var xm = px(qt + (q.msOff || 0) / 1000);
        m += '<i class="tl2-d ' + (Math.abs(q.msOff || 0) <= 95 ? 'ok' : 'bad') + '" style="left:' + xm.toFixed(2) + '%"></i>';
      }
    }
    var head = Math.max(0, Math.min(100, px(now))).toFixed(2);
    ans.innerHTML = a + '<i class="tl2-head" style="left:' + head + '%"></i>';
    me.innerHTML = m + '<i class="tl2-head" style="left:' + head + '%"></i>';
  }

  function stopAll() {
    FOCUS.on = false;
    RUN.on = false;''',
    'otl-focus-fn')

# OTL 시작 → 집중 모드
sub('''    paintBtns();
    paintStage(true);
    RUN.raf = requestAnimationFrame(frame);''',
    '''    paintBtns();
    paintStage(true);
    focusOn();
    RUN.raf = requestAnimationFrame(frame);''',
    'otl-start-focus')

# OTL 결과 → 집중 모드 결과 카드 + 코인
sub('''    var stage = $('#otlStage');
    if (stage) {
      var now = $('#otlNow'); if (now) now.textContent = '🏁 ' + acc + '%';''',
    '''    if (FOCUS.on) {
      var fmain = document.getElementById('rfMain');
      var fcoin = 0;
      try { if (window.YHShop) fcoin = YHShop.sync(); } catch (e) { /* noop */ }
      if (fcoin > 0 && window.YHProfile && YHProfile.toast) YHProfile.toast('🎵 음표 코인 +' + fcoin);
      if (fmain) fmain.innerHTML = '<span class="rf-kicker go">🏁 결과</span>' +
        '<div class="rf-big">' + acc + '<em>%</em></div>' +
        '<div class="rf-sub">Perfect ' + st.perfect + ' · Good ' + st.good + ' · 콤보 최고 ' + RUN.maxCombo +
        (fcoin > 0 ? ' · 🎵 +' + fcoin : '') + '</div>' +
        '<div class="rf-acts"><button class="rap-btn primary" type="button" data-focus="again">▶ 한 번 더</button>' +
        '<button class="rap-btn" type="button" data-focus="exit">나가기</button></div>';
    }
    var stage = $('#otlStage');
    if (stage) {
      var now = $('#otlNow'); if (now) now.textContent = '🏁 ' + acc + '%';''',
    'otl-result-focus')

# ============================================================ 21. 샵 스크립트 삽입 (프로필 스크립트 뒤)
shop = io.open(os.path.join(HERE, 'v75_shop.js'), encoding='utf-8').read()
sub('''</script>
<script>
/* =====================================================================
   v7.4 · 🏆 루피 〈OTL〉 실전 미션  (랩 아카데미 LV.6 다음)''',
    '''</script>
''' + shop + '''
<script>
/* =====================================================================
   v7.4 · 🏆 루피 〈OTL〉 실전 미션  (랩 아카데미 LV.6 다음)''',
    'shop-script')

# ============================================================ 저장
io.open(SRC, 'w', encoding='utf-8').write(s)
print('OK  %d bytes → %d bytes' % (orig_len, len(s)))
print('edits:', len(tags))
for t in tags:
    print('  -', t)
