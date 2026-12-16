#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v7.4 patch C —
   ① 5축 오각형 + 발성 축 + 동물 11종 × 3단계 진화 (profile_v2.js 로 교체)
   ② 📖 더 깊이 알기 (데일리 세계관 · 랩 세계관)
   ③ 리듬 테스트 3단계: 시범 1마디 → 카운트 1·2·3·4 → 내 차례
   ④ OTL 4박 카운트 (소리 + 큰 숫자)
"""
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


# ============================================================ ① 프로필 모듈 교체
newp = io.open(os.path.join(HERE, 'profile_v2.js'), encoding='utf-8').read()
marker = '/* =====================================================================\n   v7.4 · 👤 내 프로필 & 레슨 기록판'
i = s.find(marker)
assert i > 0
j = s.find('</script>', i)
s = s[:i] + newp + '\n' + s[j:]
print(' · profile-swap', len(newp))

# ============================================================ ② CSS
css = """
/* ---------- v7.4c · 진화 · 오각형 · 더 깊이 알기 · 카운트 ---------- */
.pf-evo{display:block; height:6px; border-radius:999px; background:#f0e8fb; overflow:hidden; margin-top:6px; width:100%; max-width:190px}
.pf-evo i{display:block; height:100%; border-radius:999px; background:linear-gradient(90deg,#c084fc,#7c3aed); transition:width .55s ease}
.pf-evotx{display:block; font-size:9.5px; font-weight:800; color:#8b81a8; margin-top:4px}
.pf-evotx b{color:#7c3aed}
.pf-av.pf-av3{box-shadow:0 0 0 2px #f6d277, 0 12px 24px -16px rgba(201,164,92,.95)}
.pf-av.pf-av2{box-shadow:0 0 0 2px #e9d5ff, 0 12px 24px -16px rgba(124,58,237,.7)}
.pf-stats .pf-stat:last-child{grid-column:1 / -1}
.pf-voice{margin:9px 0 0; font-size:9.5px; font-weight:800; color:#8b81a8; line-height:1.55; word-break:keep-all;
  background:#fbf7ff; border:1px dashed #e3d5fb; border-radius:12px; padding:8px 10px}
.pf-voice b{color:#7c3aed}
.pf-avs{grid-template-columns:repeat(3,minmax(0,1fr))}

/* 📖 더 깊이 알기 */
.deep{margin-top:9px}
.deep-btn{display:flex; align-items:center; gap:6px; width:100%; padding:10px 12px; border-radius:14px;
  font-size:11px; font-weight:900; color:#6d28d9; background:#fbf7ff; border:1px dashed #d9c2f7}
.deep-btn i{font-style:normal; margin-left:auto; transition:transform .2s; font-size:10px}
.deep-btn.on{border-style:solid; background:#f5eeff}
.deep-btn.on i{transform:rotate(180deg)}
.deep-body{margin-top:7px; display:flex; flex-direction:column; gap:7px}
.deep-body[hidden]{display:none}
.deep-sec{padding:10px 12px; border-radius:14px; background:#fff; border:1px solid #f0e8fb}
.deep-sec b{display:block; font-size:11px; font-weight:900; color:#3b2a63; margin-bottom:3px}
.deep-sec p{margin:0; font-size:10.5px; font-weight:700; color:#8b81a8; line-height:1.6; word-break:keep-all}
.deep-sec p b{display:inline; font-size:inherit; color:#6d28d9; margin:0}

/* 리듬 3단계 — 시범 → 카운트 → 내 차례 */
.rap-count-big{position:absolute; left:50%; top:46%; transform:translate(-50%,-50%); z-index:38;
  min-width:168px; padding:16px 22px; border-radius:26px; text-align:center; pointer-events:none;
  background:rgba(44,32,72,.92); box-shadow:0 24px 46px -22px rgba(20,10,50,.95);
  opacity:0; transition:opacity .12s ease, transform .12s ease}
.rap-count-big.on{opacity:1; transform:translate(-50%,-50%) scale(1)}
.rap-count-big b{display:block; font-size:52px; font-weight:900; line-height:1; color:#fff; letter-spacing:-.04em}
.rap-count-big span{display:block; margin-top:6px; font-size:11px; font-weight:900; color:#c4b3ee; letter-spacing:-.01em}
.rap-count-big.demo b{font-size:34px}
.rap-count-big.demo span{color:#fbcfe8}
.rap-count-big.go b{color:#f0abfc}
"""
sub('</style>', css + '</style>', 'css-c')

# ============================================================ ③ 카운트 오버레이 마크업
sub("""    <!-- v7.4 · 👍 엄지 탭 바 — 화면 맨 아래 고정 -->""",
    """    <!-- v7.4 · ⏳ 시범 → 카운트 1·2·3·4 → 내 차례 -->
    <div class="rap-count-big" id="rapGo" hidden aria-live="polite"><b>1</b><span>카운트</span></div>

    <!-- v7.4 · 👍 엄지 탭 바 — 화면 맨 아래 고정 -->""", 'go-markup')

# ============================================================ ④ makeRun 카운트 소리 진하게
sub("""      if (b < ci) {
        for (var q = 0; q < 4; q++) ev.push({ t: base + q * (steps / 4) * sd, k: 'hat', v: q === 0 ? 1.5 : 0.95 });
        continue;
      }""",
    """      if (b < ci) {
        /* v7.4 — 카운트 인: 또렷한 메트로놈 4박 (첫 박은 킥까지) */
        for (var q = 0; q < 4; q++) {
          ev.push({ t: base + q * (steps / 4) * sd, k: 'hat', v: q === 0 ? 2.1 : 1.75 });
          if (q === 0) ev.push({ t: base, k: 'kick', v: 1.15 });
        }
        continue;
      }""", 'countin-sound')

# ============================================================ ⑤ 시범 1마디 추가 (손 터치 · 입장 테스트)
sub("""    var run = makeRun({
      bpm: s.bpm, steps: s.steps, drums: s.drums, anchors: s.anchors,
      bars: 4, countIn: true, tempo: R.tempo, feel: V.feel
    });
    if (!run) return;
    playRun(run, 'tap', function (st) {""",
    """    var run = makeRun({
      bpm: s.bpm, steps: s.steps, drums: s.drums, anchors: s.anchors,
      bars: 4, countIn: true, demo: true, tempo: R.tempo, feel: V.feel
    });
    if (!run) return;
    playRun(run, 'tap', function (st) {""", 'tap-demo')

sub("""    var run = makeRun({
      bpm: t.bpm, steps: t.steps, drums: t.drums, anchors: t.anchors,
      bars: 2, countIn: true, tempo: 1
    });""",
    """    var run = makeRun({
      bpm: t.bpm, steps: t.steps, drums: t.drums, anchors: t.anchors,
      bars: 2, countIn: true, demo: true, tempo: 1
    });""", 'test-demo')

# ============================================================ ⑥ paintStep → 카운트 표시
sub("""    paintCount(idx, steps);
  }""",
    """    paintCount(idx, steps);
    paintGo(idx, steps);
  }

  /* v7.4 — 시범 / 카운트 / 내 차례를 화면 가운데 크게 */
  function paintGo(idx, steps) {
    var go = $('#rapGo');
    if (!go) return;
    var run = RUN.run;
    if (!run || !RUN.on) { go.hidden = true; go.className = 'rap-count-big'; return; }
    var ci = run.ci || 0, demo = run.demo || 0;
    if (idx < 0) { go.hidden = true; go.className = 'rap-count-big'; return; }
    var bar = Math.floor(idx / steps), step = idx % steps;
    var beat = Math.floor(step / (steps / 4));
    if (bar < ci) {
      go.hidden = false;
      go.className = 'rap-count-big on';
      go.innerHTML = '<b>' + (beat + 1) + '</b><span>' + (beat === 3 ? '곧 시작!' : '카운트') + '</span>';
      return;
    }
    if (bar < ci + demo) {
      go.hidden = false;
      go.className = 'rap-count-big demo on';
      go.innerHTML = '<b>👂 시범</b><span>먼저 보고 들으세요</span>';
      return;
    }
    var ub = bar - ci - demo;
    if (ub === 0 && step < (steps / 4)) {
      go.hidden = false;
      go.className = 'rap-count-big go on';
      go.innerHTML = '<b>시작!</b><span>지금부터 채점해요</span>';
      return;
    }
    go.hidden = true;
    go.className = 'rap-count-big';
  }""", 'paintGo')

sub("""    paintStep(-1);
    paintBtns();
  }""",
    """    paintStep(-1);
    var goEl = $('#rapGo'); if (goEl) { goEl.hidden = true; goEl.className = 'rap-count-big'; }
    paintBtns();
  }""", 'stopGo')

# ============================================================ ⑦ 안내 문구
sub("""      '<div class="rap-hint">👆 연한 동그라미가 <b>내가 칠 자리</b>예요 · 큰 버튼은 <b>화면 맨 아래</b> 엄지 자리에!</div>' +""",
    """      '<div class="rap-hint">👂 <b>시범 1마디</b> → <b>1·2·3·4</b> → 이제 <b>내 차례</b>! 아래 큰 버튼을 쳐요</div>' +""",
    'tap-hint')

sub("""        '<div class="rap-hint">👆 톡톡 칠 곳은 <b>화면 맨 아래</b> 큰 버튼이에요 · 카운트 1·2·3·4 뒤 두 마디</div>' +""",
    """        '<div class="rap-hint">👂 <b>시범</b> → <b>1·2·3·4</b> → <b>내 차례</b>! 아래 큰 버튼으로 두 마디</div>' +""",
    'test-hint')

# dock 부제 — 탭 모드에서 3단계 안내
sub("""    } else if (V.view === 'stage' && V.mode === 'tap') {
      on = true; label = '🖐️ 손 터치 · LV.' + (V.stage ? V.stage.n : 1);
      sub2 = R.tempo + 'x · 4마디';""",
    """    } else if (V.view === 'stage' && V.mode === 'tap') {
      on = true; label = '👆 내 차례 · LV.' + (V.stage ? V.stage.n : 1);
      sub2 = '시범 → 1·2·3·4 → 똑같이!';""", 'dock-sub-tap')

sub("""    if (V.view === 'test' && TST.step === 'rhythm') {
      on = true; label = '👆 리듬 테스트'; sub2 = '카운트 1·2·3·4 뒤에 두 마디';""",
    """    if (V.view === 'test' && TST.step === 'rhythm') {
      on = true; label = '👆 내 차례'; sub2 = '시범 → 1·2·3·4 → 똑같이!';""", 'dock-sub-test')

# ============================================================ ⑧ OTL 카운트 인 — 소리 + 큰 숫자
sub("""    var bus = makeBus(a);
    if (!(O.el && O.url)) beat(a, bus, t0, ci + dur + 0.5, O.rate);""",
    """    var bus = makeBus(a);
    if (!(O.el && O.url)) {
      /* 카운트 인: 또렷한 4박 → 그 다음부터 비트 */
      var bd0 = (60 / BPM) / O.rate;
      for (var q = 0; q < 4; q++) {
        a.hit('hat', t0 + q * bd0, q === 0 ? 2.1 : 1.75, bus);
        if (q === 0) a.hit('kick', t0, 1.1, bus);
      }
      beat(a, bus, t0 + ci, dur + 0.6, O.rate);
    }""", 'otl-countin-sound')

sub("""    if (!RUN.started) {
      if (now) now.innerHTML = '👂 카운트 <small>1 · 2 · 3 · 4</small>';
    } else if (g) {""",
    """    if (!RUN.started) {
      var bd1 = (60 / BPM) / RUN.rate;
      var left = Math.max(0, RUN.t0 - t);
      var beatN = Math.min(4, Math.max(1, Math.ceil(left / bd1)));
      if (now) now.innerHTML = '<small>카운트</small> ' + beatN;
      if (nxb) nxb.innerHTML = '1 · 2 · 3 · 4 → <b>첫 음절!</b>';
    } else if (g) {""", 'otl-countin-visual')

# ============================================================ ⑨ 더 깊이 알기 — 데일리 세계관
sub("""    html += (L.body || []).map((b, i) => '<div class="dlr-sec"><h3><i>' + String(i + 1).padStart(2, '0') + '</i>' + b[0] + '</h3><p>' + b[1] + '</p></div>').join('');""",
    """    html += (L.body || []).map((b, i) => '<div class="dlr-sec"><h3><i>' + String(i + 1).padStart(2, '0') + '</i>' + b[0] + '</h3><p>' + b[1] + '</p></div>').join('');
    const deep = L.deep || (window.__WORLD_DEEP && window.__WORLD_DEEP[L.n]);
    if (deep && deep.length) {
      html += '<div class="deep"><button class="deep-btn" type="button" data-deep-toggle aria-expanded="false">📖 더 깊이 알기 <i>▾</i></button>' +
        '<div class="deep-body" hidden>' + deep.map(d => '<div class="deep-sec"><b>' + d[0] + '</b><p>' + d[1] + '</p></div>').join('') + '</div></div>';
    }""", 'daily-deep')

# ============================================================ ⑩ 더 깊이 알기 — 랩 세계관 타임라인
sub("""      '<div class="rap-tl">' + TIMELINE.map(function (x) {
        return '<div class="rap-tlrow"><span class="era">' + esc(x.era) + '</span>' +
          '<span class="rail"><i class="dot"></i></span>' +
          '<div class="rap-tlbody"><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span></div></div>';
      }).join('') + '</div>' +""",
    """      '<div class="rap-tl">' + TIMELINE.map(function (x, ix) {
        var deep = window.__RAP_DEEP && window.__RAP_DEEP[ix];
        return '<div class="rap-tlrow"><span class="era">' + esc(x.era) + '</span>' +
          '<span class="rail"><i class="dot"></i></span>' +
          '<div class="rap-tlbody"><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span>' +
          (deep && deep.length ? '<div class="deep"><button class="deep-btn" type="button" data-deep-toggle aria-expanded="false">📖 더 깊이 알기 <i>▾</i></button>' +
            '<div class="deep-body" hidden>' + deep.map(function (d) { return '<div class="deep-sec"><b>' + d[0] + '</b><p>' + d[1] + '</p></div>'; }).join('') + '</div></div>' : '') +
          '</div></div>';
      }).join('') + '</div>' +""", 'rap-deep')

io.open(SRC, 'w', encoding='utf-8').write(s)
print('OK %d → %d' % (n0, len(s)))
