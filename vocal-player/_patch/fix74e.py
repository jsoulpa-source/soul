#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v7.4 patch E — 🎯 싱크 맞추기 (6번 똑똑 · 보정값 저장 · ±10ms · 초기화)"""
import io, os

HERE = os.path.dirname(os.path.abspath(__file__))
VP = os.path.dirname(HERE)
SRC = os.path.join(VP, 'index.html')
s = io.open(SRC, encoding='utf-8').read()
n0 = len(s)


def sub(old, new, tag, count=1):
    global s
    c = s.count(old)
    if c != count:
        raise SystemExit('ANCHOR FAIL [%s] count=%d' % (tag, c))
    s = s.replace(old, new, count)
    print(' ·', tag)


# ---------------------------------------------------------------- CSS
css = """
/* ---------- 🎯 싱크 맞추기 ---------- */
.rap-sync{display:flex; align-items:center; gap:10px; width:100%; text-align:left; margin:0 0 10px;
  padding:11px 13px; border-radius:18px; background:linear-gradient(150deg,#fff,#f7f2ff 70%,#f2e9ff);
  border:1px solid #e3d3fb; box-shadow:0 14px 26px -24px rgba(124,58,237,.9)}
.rap-sync .em{flex:none; width:38px; height:38px; border-radius:13px; display:grid; place-items:center;
  font-size:19px; background:#f5eeff; border:1px solid #e7d8fb}
.rap-sync b{display:block; font-size:12.5px; font-weight:900; letter-spacing:-.03em; color:#2c2444}
.rap-sync b .sbadge{display:inline-block; margin-left:5px; font-size:8px; vertical-align:1px}
.rap-sync span.db{display:block; font-size:9.5px; font-weight:700; color:#9a8fb5; margin-top:2px}
.rap-sync .go{margin-left:auto; flex:none; font-size:10.5px; font-weight:900; color:#7c3aed}

.rap-syncm{position:absolute; inset:0; z-index:60; display:flex; align-items:flex-end; justify-content:center;
  padding:12px 12px calc(12px + env(safe-area-inset-bottom));
  background:rgba(32,22,58,.5); backdrop-filter:blur(2px)}
.rap-syncm[hidden]{display:none !important}
.sm-card{position:relative; width:100%; max-width:420px; padding:16px 15px 14px; border-radius:24px;
  background:#fff; border:1px solid #ece2fb; box-shadow:0 -20px 50px -20px rgba(30,16,60,.6);
  display:flex; flex-direction:column; gap:8px}
.sm-card > b{font-size:15px; font-weight:900; letter-spacing:-.03em; color:#2c2444}
.sm-card > p{margin:0; font-size:10.5px; font-weight:700; color:#8b81a8; line-height:1.6; word-break:keep-all}
.sm-card > p b{color:#7c3aed}
.sm-x{position:absolute; top:10px; right:12px; font-size:13px; color:#a79dc2; padding:4px 6px}
.sm-big{display:grid; place-items:center; min-height:66px; border-radius:16px; font-size:14px; font-weight:900;
  color:#fff; background:linear-gradient(150deg,#a855f7,#6d28d9); letter-spacing:-.02em; text-align:center; padding:8px}
.sm-dots{display:flex; gap:5px; justify-content:center; min-height:10px}
.sm-dots i{width:10px; height:10px; border-radius:50%; background:#ece3fb; display:block}
.sm-dots i.on{background:linear-gradient(140deg,#a855f7,#7c3aed)}
.sm-off{text-align:center; font-size:11px; font-weight:800; color:#8b81a8}
.sm-off b{color:#7c3aed; font-weight:900}
.sm-row{display:flex; gap:6px}
.sm-btn{flex:1; padding:10px 0; border-radius:12px; font-size:11px; font-weight:900; color:#6d28d9;
  background:#fbf7ff; border:1px solid #e6d9f9}
.sm-go{width:100%; padding:13px 0; border-radius:15px; font-size:12px; font-weight:900; color:#fff;
  background:linear-gradient(140deg,#a855f7,#7c3aed); border:1px solid #8b4ff0;
  box-shadow:0 14px 26px -18px rgba(124,58,237,1)}
"""
sub('</style>', css + '</style>', 'css-sync')

# ---------------------------------------------------------------- 패널 마크업
sub("""    <!-- v7.4 · ⏳ 시범 → 카운트 1·2·3·4 → 내 차례 -->""",
    """    <!-- v7.4 · 🎯 싱크 맞추기 -->
    <div class="rap-syncm" id="rapSyncM" hidden>
      <div class="sm-card">
        <button class="sm-x" type="button" data-rap="syncclose" aria-label="닫기">✕</button>
        <b>🎯 싱크 맞추기</b>
        <p>6번 <b>똑똑</b> 소리가 나요. 소리에 맞춰 <b>화면 맨 아래 큰 버튼</b>을 눌러요.<br>1·2번은 워밍업이라 빼고 계산해요.</p>
        <div class="sm-big" id="smBig">아래 버튼으로 시작해요</div>
        <div class="sm-dots" id="smDots"></div>
        <div class="sm-off" id="smOff">지금 보정 <b>+0ms</b></div>
        <div class="sm-row">
          <button class="sm-btn" type="button" data-rap="syncm10">−10ms</button>
          <button class="sm-btn" type="button" data-rap="syncp10">+10ms</button>
          <button class="sm-btn" type="button" data-rap="syncreset">초기화</button>
        </div>
        <button class="sm-go" type="button" data-rap="syncgo">▶ 6번 똑똑 시작</button>
      </div>
    </div>

    <!-- v7.4 · ⏳ 시범 → 카운트 1·2·3·4 → 내 차례 -->""", 'sync-markup')

# ---------------------------------------------------------------- 홈 카드
sub("""    host.innerHTML = STAGES.map(function (s) {""",
    """    host.innerHTML = syncCard() + STAGES.map(function (s) {""", 'sync-card-insert')

sub("""  /* v7.4 · 🏆 OTL 실전 미션 입구 — LV.6 다음에 */""",
    """  /* v7.4 · 🎯 싱크 맞추기 카드 */
  function syncMs() {
    try {
      var v = localStorage.getItem('yhRapSyncMs');
      if (v == null) return null;
      var n = parseFloat(v);
      if (!isFinite(n)) return null;
      return Math.max(-250, Math.min(300, Math.round(n)));
    } catch (e) { return null; }
  }
  function syncCard() {
    var ms = syncMs();
    return '<button class="rap-sync" type="button" data-rap="sync">' +
      '<span class="em" aria-hidden="true">🎯</span>' +
      '<span><b>싱크 맞추기 <span class="sbadge">NEW</span></b>' +
      '<span class="db">' + (ms == null ? '내 폰·에어팟 박자 보정 · 6번 똑똑' :
        '내 기기 보정 ' + (ms > 0 ? '+' : '') + ms + 'ms · 다시 재기') + '</span></span>' +
      '<span class="go">열기 →</span></button>';
  }

  /* ---------------- 🎯 싱크 맞추기 ---------------- */
  var SY = { open: false, on: false, t0: 0, clicks: [], taps: [], bus: null, timer: 0, lastTap: 0 };

  function paintSync(msg) {
    var big = $('#smBig'), dots = $('#smDots'), off = $('#smOff');
    if (big && msg) big.textContent = msg;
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
  function openSync() {
    var m = $('#rapSyncM');
    if (!m) return;
    stopRun();
    SY.open = true; SY.on = false; SY.taps = [];
    m.hidden = false;
    dockShow({ label: '🎯 싱크 맞추기', sub: '똑똑 소리에 맞춰 눌러요', pad: '탭', em: '1·2번은 워밍업' });
    paintSync('아래 버튼으로 시작해요');
  }
  function closeSync() {
    var m = $('#rapSyncM');
    if (m) m.hidden = true;
    SY.open = false; SY.on = false;
    if (SY.timer) { clearTimeout(SY.timer); SY.timer = 0; }
    if (SY.bus) { try { SY.bus.disconnect(); } catch (e) { /* noop */ } SY.bus = null; }
    renderHome();
    syncDock();
  }
  function startSync() {
    var A = audio();
    if (!A) return;
    stopRun();
    if (SY.bus) { try { SY.bus.disconnect(); } catch (e) { /* noop */ } }
    var bus = A.ctx.createGain();
    bus.gain.value = 0.95;
    bus.connect(A.drum && A.drum.connect ? A.drum : A.master);
    var t0 = A.ctx.currentTime + 0.9, bd = 0.6;              /* 100 BPM */
    SY.on = true; SY.t0 = t0; SY.clicks = []; SY.taps = []; SY.bus = bus; SY.lastTap = 0;
    for (var i = 0; i < 6; i++) {
      var t = t0 + i * bd;
      SY.clicks.push(t);
      A.hit('hat', t, i === 0 ? 2.3 : 2.0, bus);
      if (i === 0) A.hit('kick', t, 1.05, bus);
    }
    paintSync('듣고, 소리에 맞춰 눌러요');
    if (SY.timer) clearTimeout(SY.timer);
    SY.timer = setTimeout(endSync, (0.9 + 6 * bd + 0.45) * 1000);
  }
  function tapSync() {
    if (!SY.on) return;
    var A = audio();
    if (!A) return;
    var t = A.ctx.currentTime - latOf(A.ctx);                 /* 보정 전 원래 시각 */
    if (SY.lastTap && Math.abs(t - SY.lastTap) < 0.09) return;  /* 한 번 누른 게 두 번 들어오는 것 방지 */
    SY.lastTap = t;
    var bi = -1, bd = 9;
    for (var i = 0; i < SY.clicks.length; i++) {
      var d = t - SY.clicks[i];
      if (Math.abs(d) < Math.abs(bd)) { bd = d; bi = i; }
    }
    if (bi < 0 || Math.abs(bd) > 0.5) return;
    SY.taps.push({ i: bi, ms: bd * 1000 });
    paintSync((bd * 1000 > 0 ? '+' : '') + Math.round(bd * 1000) + 'ms' +
      (SY.taps.length <= 2 ? ' (워밍업)' : ''));
  }
  function endSync() {
    if (!SY.on) return;
    SY.on = false;
    if (SY.bus) { try { SY.bus.disconnect(); } catch (e) { /* noop */ } SY.bus = null; }
    var arr = SY.taps.slice(2).map(function (x) { return x.ms; });
    if (!arr.length) arr = SY.taps.map(function (x) { return x.ms; });
    if (!arr.length) { paintSync('한 번도 못 셌어요 — 다시 해 볼까요?'); return; }
    var sum = arr.reduce(function (a, b) { return a + b; }, 0);
    var val = Math.max(-250, Math.min(300, Math.round(sum / arr.length)));
    try { localStorage.setItem('yhRapSyncMs', String(val)); } catch (e) { /* noop */ }
    paintSync('보정 ' + (val > 0 ? '+' : '') + val + 'ms · 이제 0ms에 맞춰요!');
    paintSync(null);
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
    paintSync('보정을 지웠어요 (0ms)');
  }

  /* v7.4 · 🏆 OTL 실전 미션 입구 — LV.6 다음에 */""", 'sync-js')

# ---------------------------------------------------------------- 이벤트
sub("""    if (act === 'otl') { openRapView('otl'); return; }""",
    """    if (act === 'otl') { openRapView('otl'); return; }
    if (act === 'sync') { openSync(); return; }
    if (act === 'syncgo') { startSync(); return; }
    if (act === 'syncclose') { closeSync(); return; }
    if (act === 'syncm10') { syncAdjust(-10); return; }
    if (act === 'syncp10') { syncAdjust(10); return; }
    if (act === 'syncreset') { syncReset(); return; }""", 'sync-events')

# ---------------------------------------------------------------- tapNow → 싱크 모드
sub("""  function tapNow() {
    if (!RUN.on || !RUN.run) return;""",
    """  function tapNow() {
    if (SY.on) { tapSync(); return; }
    if (!RUN.on || !RUN.run) return;""", 'tapnow-sync')

# syncDock 이 싱크 패널을 방해하지 않게
sub("""  function syncDock() {
    if (V.view === 'otl') return;                       /* OTL 이 직접 관리 */""",
    """  function syncDock() {
    if (V.view === 'otl') return;                       /* OTL 이 직접 관리 */
    if (SY.open) { dockShow({ label: '🎯 싱크 맞추기', sub: '똑똑 소리에 맞춰 눌러요', pad: '탭', em: '1·2번은 워밍업' }); return; }""", 'syncdock-guard')

io.open(SRC, 'w', encoding='utf-8').write(s)
print('OK %d → %d' % (n0, len(s)))
