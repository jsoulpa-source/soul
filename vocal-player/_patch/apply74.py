#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v7.3 → v7.4 패치 적용기
   · 👤 내 프로필 · 4축 다이아몬드 · 🏆 OTL 실전 미션 · 👍 엄지 탭 바
   · 뒤로가기 한 칸씩 + 홈 종료 확인 · keepAlive 스트림 라우팅
   모든 치환은 정확히 한 번만 일치해야 한다(아니면 즉시 중단)."""
import io, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
VP = os.path.dirname(HERE)
SRC = os.path.join(VP, 'index.html')


def read(p):
    return io.open(p, encoding='utf-8').read()


s = read(SRC)
orig_len = len(s)
edits = []


def sub(old, new, tag):
    global s
    n = s.count(old)
    if n != 1:
        raise SystemExit('ANCHOR FAIL [%s] count=%d' % (tag, n))
    s = s.replace(old, new, 1)
    edits.append(tag)


# ---------------------------------------------------------------- 1. 메타
sub('<meta name="build" content="vocal-player-v7.3-2026-12-01-rap-academy">',
    '<meta name="build" content="vocal-player-v7.4-2026-12-01-profile-otl">', 'meta-build')
sub('<meta name="app-build" content="vocal-player-v7.3-2026-12-01-rap-academy">',
    '<meta name="app-build" content="vocal-player-v7.4-2026-12-01-profile-otl">', 'meta-appbuild')

# ---------------------------------------------------------------- 2. CSS
css = read(os.path.join(HERE, 'v74.css'))
sub('</style>', '\n' + css + '</style>', 'css')

# ---------------------------------------------------------------- 3. 헤더 프로필 버튼
sub('''      <button class="minitog" id="sfxBtn" aria-pressed="true" title="버튼 효과음 켜기/끄기">🔔 <b>ON</b></button>''',
    '''      <button class="minitog" id="sfxBtn" aria-pressed="true" title="버튼 효과음 켜기/끄기">🔔 <b>ON</b></button>
      <button class="minitog" id="profBtn" type="button" data-prof-open title="내 프로필 · 레슨 기록판">👤 <b>프로필</b></button>''',
    'header-prof')

# ---------------------------------------------------------------- 4. build tag
sub('<span class="buildtag" id="buildTag">v7.3</span>',
    '<span class="buildtag" id="buildTag">v7.4</span>', 'buildtag')

# ---------------------------------------------------------------- 5. 홈 프로필 칩
sub('''      <a class="hm-qlink" id="quickPlayer" href="?go=player">🎵 플레이어 바로 열기 <span aria-hidden="true">→</span></a>''',
    '''      <a class="hm-qlink" id="quickPlayer" href="?go=player">🎵 플레이어 바로 열기 <span aria-hidden="true">→</span></a>
      <button class="hm-prof" id="hmProf" type="button" data-prof-open aria-label="내 프로필 열기"></button>''',
    'home-prof')

# ---------------------------------------------------------------- 6. 홈 푸터
sub('<div class="hm-foot">v7.3 · 📚 데일리 18강 · 🎛️ 자유 연습실 · 🎤 랩 아카데미 · 🥁 필수 필인 · 🔒 잠금화면 컨트롤</div>',
    '<div class="hm-foot">v7.4 · 📚 데일리 18강 · 🎤 랩 아카데미 · 🏆 OTL 실전 미션 · 👤 내 프로필 · 🔒 잠금화면 컨트롤</div>',
    'home-foot')

# ---------------------------------------------------------------- 7. 랩 루트: OTL 뷰 + 엄지 탭 바
sub('''      <div class="rap-view" id="rapWorld" hidden></div>
    </div>
  </section>''',
    '''      <div class="rap-view" id="rapWorld" hidden></div>
      <div class="rap-view" id="rapOtl" hidden></div>
    </div>

    <!-- v7.4 · 👍 엄지 탭 바 — 화면 맨 아래 고정 -->
    <div class="rap-dock" id="rapDock" hidden>
      <div class="rd-top"><b id="rapDockLabel">👆 박자에 맞춰 톡톡</b><span id="rapDockSub">화면 아래 고정 · 엄지로 편하게</span></div>
      <button class="rap-pad thumb" id="rapThumbPad" type="button" aria-label="박자 탭">
        <span class="pd-combo" id="pdCombo" hidden>🔥 0</span>
        <span id="rapPadTx">톡톡</span>
        <em id="rapPadEm">시작을 누르면 카운트 뒤에 바로 이어져요</em>
      </button>
    </div>
  </section>''', 'rap-otl-view-dock')

# ------------------------------------------------------- 8. 랩 스크립트 — 저장에 sc 추가
sub("  var R = { lv: 0, unlocked: 1, done: {}, place: null, tempo: 0.85 };",
    "  var R = { lv: 0, unlocked: 1, done: {}, place: null, tempo: 0.85, sc: {} };", 'rap-sc-init')
sub("""        if (o.done && typeof o.done === 'object') R.done = o.done;""",
    """        if (o.done && typeof o.done === 'object') R.done = o.done;
        if (o.sc && typeof o.sc === 'object') R.sc = o.sc;""", 'rap-sc-load')

# ------------------------------------------------------- 9. 화면 전환 목록 + 배지
sub("""    ['home', 'test', 'stage', 'world'].forEach(function (k) {
      var el = $('#rap' + k.charAt(0).toUpperCase() + k.slice(1));
      if (el) el.hidden = k !== name;
    });
    var body = $('#rapBody');
    if (body) body.scrollTop = 0;
    paintSub();""",
    """    ['home', 'test', 'stage', 'world', 'otl'].forEach(function (k) {
      var el = $('#rap' + k.charAt(0).toUpperCase() + k.slice(1));
      if (el) el.hidden = k !== name;
    });
    var body = $('#rapBody');
    if (body) body.scrollTop = 0;
    paintSub();
    syncDock();""", 'rap-showview')

sub("""    if (V.view === 'test') s.textContent = '입장 레벨 테스트 · 1분 30초';""",
    """    if (V.view === 'test') s.textContent = '입장 레벨 테스트 · 1분 30초';
    else if (V.view === 'otl') s.textContent = '루피 〈OTL〉 · 24마디 실전 미션';""", 'rap-sub')

# ------------------------------------------------------- 10. 홈에 OTL 카드
sub("""    }).join('');
    if (window.YHFav) YHFav.refresh();
  }""",
    """    }).join('') + otlCard();
    if (window.YHFav) YHFav.refresh();
  }

  /* v7.4 · 🏆 OTL 실전 미션 입구 — LV.6 다음에 */
  function otlCard() {
    var six = doneCount(6) === 3;
    return '<button class="rap-otl" type="button" data-rap="otl">' +
      '<span class="em" aria-hidden="true">🏆</span>' +
      '<span><b>OTL 실전 미션 <span class="sbadge">NEW</span></b>' +
      '<span>' + (six ? 'LV.6 완주 — 이제 진짜 곡으로' : '루피 〈OTL〉 24마디 · 곡 해부 + 원테이크') + '</span></span>' +
      '<span class="go">' + (six ? '도전 →' : '들어가기 →') + '</span></button>';
  }

  /* v7.4 · 👍 엄지 탭 바 — 화면 아래 고정 */
  function dockShow(o) {
    o = o || {};
    var dock = $('#rapDock'), body = $('#rapBody');
    if (!dock) return;
    dock.hidden = false;
    if (body) body.classList.add('dock');
    var l = $('#rapDockLabel'), s2 = $('#rapDockSub'), t = $('#rapPadTx'), e = $('#rapPadEm');
    if (l) l.textContent = o.label || '👆 박자에 맞춰 톡톡';
    if (s2) s2.textContent = o.sub || '';
    if (t) t.textContent = o.pad || '톡톡';
    if (e) e.textContent = o.em || '';
  }
  function dockHide() {
    var dock = $('#rapDock'), body = $('#rapBody');
    if (dock) dock.hidden = true;
    if (body) body.classList.remove('dock');
    var c = $('#pdCombo');
    if (c) c.hidden = true;
  }
  function syncDock() {
    if (V.view === 'otl') return;                       /* OTL 이 직접 관리 */
    var on = false, label = '', sub2 = '', tx = '톡톡', em = '';
    if (V.view === 'test' && TST.step === 'rhythm') {
      on = true; label = '👆 리듬 테스트'; sub2 = '카운트 1·2·3·4 뒤에 두 마디';
      tx = '톡톡'; em = '지금 들리는 자리에';
    } else if (V.view === 'stage' && V.mode === 'tap') {
      on = true; label = '🖐️ 손 터치 · LV.' + (V.stage ? V.stage.n : 1);
      sub2 = R.tempo + 'x · 4마디';
      tx = '톡톡'; em = '강세마다 · 손으로 먼저';
    } else if (V.view === 'stage' && V.mode === 'ear') {
      on = true; label = '🎧 귀로만'; sub2 = '그리드는 끝나고 보여 줄게요';
      tx = '톡톡'; em = '들리는 대로';
    }
    if (on) dockShow({ label: label, sub: sub2, pad: tx, em: em });
    else dockHide();
  }""", 'rap-otl-card-dock')

# ------------------------------------------------------- 11. 손 터치 페인 — 인라인 패드 제거
sub("""      '<div class="rap-hint">👆 연한 동그라미가 <b>내가 칠 자리</b>예요 · 4마디면 끝나요</div>' +
      '<button class="rap-pad" type="button" data-rap="pad" id="rapPad">👆 박자에 맞춰 톡톡<em>시작을 누르면 카운트 뒤에 바로 이어져요</em></button>' +
      '<div class="rap-row">' +
      '<button class="rap-btn primary" type="button" data-rap="tapstart">▶ 시작</button>' +
      '<button class="rap-btn" type="button" data-rap="stop">⏹ 멈춤</button>' +
      '</div>' +
      '<div class="rap-score" id="rapTapScore">' + scoreHtml('<b>' + esc(s.tip) + '</b>') + '</div>' +""",
    """      '<div class="rap-hint">👆 연한 동그라미가 <b>내가 칠 자리</b>예요 · 큰 버튼은 <b>화면 맨 아래</b> 엄지 자리에!</div>' +
      '<div class="rap-row">' +
      '<button class="rap-btn primary" type="button" data-rap="tapstart">▶ 시작</button>' +
      '<button class="rap-btn" type="button" data-rap="stop">⏹ 멈춤</button>' +
      '</div>' +
      '<div class="rap-score grow" id="rapTapScore">' + scoreHtml('<b>' + esc(s.tip) + '</b>') + '</div>' +""",
    'pane-tap-pad')

# ------------------------------------------------------- 12. 귀로만 페인 — 인라인 패드 제거
sub("""      '<div class="rap-count" id="rapCount">🙈</div>' +
      '<div class="rap-gridbox" id="rapEarGrid"></div>' +
      '<button class="rap-pad ghost" type="button" data-rap="pad" id="rapEggPad">👆 들리는 대로 톡톡<em>그리드는 끝나고 보여 줄게요</em></button>' +
      '<div class="rap-row">' +
      '<button class="rap-btn primary" type="button" data-rap="earstart">▶ 시작</button>' +
      '<button class="rap-btn" type="button" data-rap="stop">⏹ 멈춤</button>' +
      '</div>' +
      '<div class="rap-score" id="rapEarScore">' + scoreHtml('먼저 <b>한 마디</b>를 귀로 담아 보세요.') + '</div>' +""",
    """      '<div class="rap-count" id="rapCount">🙈</div>' +
      '<div class="rap-gridbox" id="rapEarGrid"></div>' +
      '<div class="rap-row">' +
      '<button class="rap-btn primary" type="button" data-rap="earstart">▶ 시작</button>' +
      '<button class="rap-btn" type="button" data-rap="stop">⏹ 멈춤</button>' +
      '</div>' +
      '<div class="rap-score grow" id="rapEarScore">' + scoreHtml('먼저 <b>한 마디</b>를 귀로 담아 보세요.') + '</div>' +""",
    'pane-ear-pad')

# ------------------------------------------------------- 13. 테스트 — 인라인 패드 제거 + 카드 채우기
sub("""        '<div class="rap-tcard">' +
        '<div class="rap-tstep"><span class="n">1</span><div><b>리듬 정확도</b>""",
    """        '<div class="rap-tcard fill">' +
        '<div class="rap-tstep"><span class="n">1</span><div><b>리듬 정확도</b>""",
    'test-card-fill')

sub("""        gridHtml('rapTGrid', t.steps, t.drums, t.anchors) +
        '<button class="rap-pad" type="button" data-rap="pad">👆 들리는 자리에 톡톡<em>카운트 1 · 2 · 3 · 4 뒤에 두 마디</em></button>' +
        '<button class="rap-btn primary wide" type="button" data-rap="teststart">▶ 카운트 · 시작</button>' +""",
    """        gridHtml('rapTGrid', t.steps, t.drums, t.anchors) +
        '<div class="rap-hint">👆 톡톡 칠 곳은 <b>화면 맨 아래</b> 큰 버튼이에요 · 카운트 1·2·3·4 뒤 두 마디</div>' +
        '<button class="rap-btn primary wide" type="button" data-rap="teststart">▶ 카운트 · 시작</button>' +""",
    'test-pad')

# ------------------------------------------------------- 14. flashPad → 엄지 바
sub("""  function flashPad(txt) {
    var p = V.view === 'test' ? $('#rapTGrid') : null;
    var padEl = p ? $('#rapTest .rap-pad') : (V.mode === 'ear' ? $('#rapEggPad') : $('#rapPad'));
    if (!padEl) return;""",
    """  function flashPad(txt) {
    var padEl = $('#rapThumbPad');
    if (!padEl) return;""", 'flashpad')

# ------------------------------------------------------- 15. 점수 저장 (다이아몬드)
sub("""      var acc = scoreOf(st);
      markDone(s.n, 'tap');""",
    """      var acc = scoreOf(st);
      markDone(s.n, 'tap');
      if (!R.sc) R.sc = {};
      R.sc[s.n] = R.sc[s.n] || {};
      R.sc[s.n].tap = Math.max(R.sc[s.n].tap || 0, acc);
      save();""", 'score-tap')

sub("""      var acc = scoreOf(st);
      markDone(s.n, 'ear');""",
    """      var acc = scoreOf(st);
      markDone(s.n, 'ear');
      if (!R.sc) R.sc = {};
      R.sc[s.n] = R.sc[s.n] || {};
      R.sc[s.n].ear = Math.max(R.sc[s.n].ear || 0, acc);
      save();""", 'score-ear')

# ------------------------------------------------------- 16. 이벤트 · 뷰 라우터 · 내보내기
sub("""    if (act === 'open') { openStage(+el.dataset.st); return; }""",
    """    if (act === 'open') { openStage(+el.dataset.st); return; }
    if (act === 'otl') { openRapView('otl'); return; }""", 'onrap-otl')

sub("""  function openRap() {""",
    """  function openRapView(v) {
    stopRun();
    if (v === 'otl') { if (window.YHOtl) YHOtl.open(); showView('otl'); return; }
    if (v === 'test') { openTest(); return; }
    if (v === 'world') { renderWorld(); showView('world'); return; }
    if (v === 'home') { renderHome(); showView('home'); return; }
    showView(v);
  }

  function openRap() {""", 'openrapview')

sub("""    mode: function (m) { V.mode = m; paintTabs(); paintPanels(); },""",
    """    mode: function (m) { V.mode = m; paintTabs(); paintPanels(); },
    view: openRapView,
    dockShow: dockShow,
    dockHide: dockHide,
    syncDock: syncDock,""", 'rap-exports')

# ------------------------------------------------------- 17. paintPanels 뒤 dock 동기화
sub("""    // 한글 발음 가이드 토글 상태
    var g = $('#rapPaneLyric .rap-guide');""",
    """    syncDock();
    // 한글 발음 가이드 토글 상태
    var g = $('#rapPaneLyric .rap-guide');""", 'paintpanels-dock')

# ------------------------------------------------------- 18. renderTest 뒤 dock 동기화
sub("""  function testStartRhythm() {""",
    """  function testStartRhythm() {""", 'noop-test')

sub("""    if (TST.step === 'eng') {
      var e = EN_TESTS[TST.i];""",
    """    if (TST.step === 'eng') {
      var e = EN_TESTS[TST.i];""", 'noop-eng')

sub("""      if (TST.i >= EN_TESTS.length) { finishTest(); return; }
    }
    renderTest();""",
    """      if (TST.i >= EN_TESTS.length) { finishTest(); return; }
    }
    renderTest();
    syncDock();""", 'testnext-dock')

sub("""  function renderTest() {
    var host = $('#rapTest');
    if (!host) return;""",
    """  function renderTest() {
    var host = $('#rapTest');
    if (!host) return;
    setTimeout(syncDock, 0);""", 'rendertest-dock')

# ------------------------------------------------------- 19. keepAlive — 스트림 라우팅
sub("""      this.gain = this.ctx.createGain();
      this.gain.gain.value = 1;
      this.gain.connect(this.ctx.destination);""",
    """      this.gain = this.ctx.createGain();
      this.gain.gain.value = 1;
      /* v7.4 — 안드로이드·에어팟 하드웨어 버튼이 먹도록:
         WebAudio 출력을 MediaStreamDestination 으로 보내 <audio> 로 재생한다.
         (무음 <audio> 는 안드로이드가 '무음'으로 보고 블루투스 포커스를 안 준다) */
      this.msDest = null;
      try {
        const ka = document.getElementById('keepAlive');
        if (ka && this.ctx.createMediaStreamDestination) {
          this.msDest = this.ctx.createMediaStreamDestination();
          this.gain.connect(this.msDest);
          ka.srcObject = this.msDest.stream;
          ka.volume = 1;
          ka.muted = false;
          ka.loop = false;
          ka.setAttribute('data-route', 'stream');
        }
      } catch (e) { this.msDest = null; }
      if (!this.msDest) this.gain.connect(this.ctx.destination);""", 'keepalive-route')

sub("""  function ensureKeepAliveSrc() {
    if (keepAliveUrl || !keepAliveEl) return;""",
    """  function ensureKeepAliveSrc() {
    if (keepAliveUrl || !keepAliveEl) return;
    if (keepAliveEl.srcObject) return;              /* v7.4 — 스트림 라우팅이면 WAV 안 씀 */""",
    'keepalive-src-guard')

sub("""      for (let i = 0; i < n; i++) dv.setUint8(44 + i, 128);   // 8bit 무음""",
    """      /* v7.4 — 완전 무음(128)은 안드로이드가 '무음'으로 판단해 블루투스 포커스를 안 준다.
         들리지 않을 만큼만 흔들어(128±1) '소리 나는 스트림'으로 인식시킨다. */
      for (let i = 0; i < n; i++) dv.setUint8(44 + i, i % 2 ? 129 : 127);""",
    'keepalive-wav')

sub("""  function keepAlivePlay() {
    if (!keepAliveEl) return;
    ensureKeepAliveSrc();
    if (!keepAliveEl.paused) return;
    const p = keepAliveEl.play();
    if (p && p.catch) p.catch(() => {});
  }
  function keepAliveStop() {
    if (!keepAliveEl) return;
    try { keepAliveEl.pause(); } catch (e) { /* noop */ }
  }""",
    """  let kaInternal = 0;
  function keepAlivePlay() {
    if (!keepAliveEl) return;
    ensureKeepAliveSrc();
    if (keepAliveEl.srcObject) { keepAliveEl.volume = 1; keepAliveEl.muted = false; }
    else keepAliveEl.volume = 0.05;
    if (!keepAliveEl.paused) return;
    kaInternal = Date.now();
    const p = keepAliveEl.play();
    if (p && p.catch) p.catch(() => {});
  }
  function keepAliveStop() {
    if (!keepAliveEl) return;
    kaInternal = Date.now();
    try { keepAliveEl.pause(); } catch (e) { /* noop */ }
  }""", 'keepalive-playstop')

sub("""  if (keepAliveEl) {
    keepAliveEl.addEventListener('pause', () => {
      if (!engine.playing) return;                     // 이미 멈춰 있으면 우리가 멈춘 것
      playerPauseAll();
    });
    keepAliveEl.addEventListener('play', () => {
      if (engine.playing) return;                      // 이미 재생 중이면 우리가 시작한 것""",
    """  if (keepAliveEl) {
    keepAliveEl.addEventListener('pause', () => {
      if (Date.now() - kaInternal < 700) return;        // 우리가 멈춘 것
      if (!engine.playing) return;
      playerPauseAll();
    });
    keepAliveEl.addEventListener('play', () => {
      if (Date.now() - kaInternal < 700) return;        // 우리가 시작한 것
      if (engine.playing) return;""", 'keepalive-listeners')

# ------------------------------------------------------- 20. 프로필 오버레이 마크업
sub("""<div class="labhint" id="labHint" role="status" aria-live="polite"></div>""",
    """<div class="labhint" id="labHint" role="status" aria-live="polite"></div>

<!-- ===================== v7.4 · 👤 내 프로필 & 레슨 기록판 ===================== -->
<section id="profRoot" hidden aria-label="내 프로필">
  <div class="prof-top">
    <button class="rap-pill" id="profClose" type="button">🏠 홈</button>
    <div class="rap-ttl"><b>👤 내 프로필</b><span>레슨 기록판 · 4축 다이아몬드</span></div>
    <button class="rap-pill" id="profPlayer" type="button">🎵 플레이어</button>
  </div>
  <div class="prof-body" id="profBody"></div>
</section>""", 'profile-markup')

# ------------------------------------------------------- 21. 새 스크립트 삽입
otl_data = read(os.path.join(HERE, 'otl_data.js'))
s_profile = read(os.path.join(HERE, 'v74_profile.js'))
s_otl = read(os.path.join(HERE, 'v74_otl.js'))
s_nav = read(os.path.join(HERE, 'v74_nav.js'))

block = ('\n<!-- ===================== v7.4 · 프로필 · OTL 실전 미션 · 뒤로가기 ===================== -->\n'
         '<script>\n' + otl_data + '\n</script>\n'
         '<script>\n' + s_profile + '\n</script>\n'
         '<script>\n' + s_otl + '\n</script>\n'
         '<script>\n' + s_nav + '\n</script>\n')

sub('</body>', block + '</body>', 'scripts')

io.open(SRC, 'w', encoding='utf-8').write(s)
print('OK — %d edits, %d → %d bytes (+%d)' % (len(edits), orig_len, len(s), len(s) - orig_len))
print(' · '.join(edits))
