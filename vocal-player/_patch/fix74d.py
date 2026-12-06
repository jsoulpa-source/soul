#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v7.4 patch D — 시범→카운트→내차례 순서 · 판정 보정(latency cap) · ±45/±95ms"""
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


# ---------------------------------------------------------------- 1. makeRun: 시범 → 카운트 → 채점
sub("""    var ci = o.countIn ? 1 : 0, demo = o.demo ? 1 : 0, bars = o.bars || 4;
    var feel = (o.feel || 0) / 1000;
    var t0 = A.ctx.currentTime + 0.5;
    var ev = [], tg = [];
    var total = ci + demo + bars;
    for (var b = 0; b < total; b++) {
      var base = t0 + b * steps * sd;
      if (b < ci) {""",
    """    var ci = o.countIn ? 1 : 0, demo = o.demo ? 1 : 0, bars = o.bars || 4;
    var df = !!o.demoFirst;                    /* 시범 1마디 → 카운트 1·2·3·4 → 내 차례 */
    var feel = (o.feel || 0) / 1000;
    var t0 = A.ctx.currentTime + 0.5;
    var ev = [], tg = [];
    var total = ci + demo + bars;
    function kindOf(b) {
      if (df) {
        if (b < demo) return 'demo';
        if (b < demo + ci) return 'count';
        return 'play';
      }
      if (b < ci) return 'count';
      if (b < ci + demo) return 'demo';
      return 'play';
    }
    for (var b = 0; b < total; b++) {
      var base = t0 + b * steps * sd;
      var kind = kindOf(b);
      if (kind === 'count') {""", 'makeRun-kind')

sub("""      var bi = Math.max(0, b - ci - demo);
      var arr = (o.anchors""",
    """      var bi = df ? Math.max(0, b - demo - ci) : Math.max(0, b - ci - demo);
      if (kind === 'demo') bi = df ? b : bi;
      var arr = (o.anchors""", 'makeRun-bi')

sub("""      if (b >= ci + demo && o.targets !== false) {
        for (var j = 0; j < arr.length; j++) tg.push({ t: base + arr[j] * sd + feel, step: arr[j], bar: bi, hit: false });
      }""",
    """      if (kind === 'play' && o.targets !== false) {
        for (var j = 0; j < arr.length; j++) tg.push({ t: base + arr[j] * sd + feel, step: arr[j], bar: bi, hit: false });
      }""", 'makeRun-targets')

sub("""      t0: t0, sd: sd, steps: steps, ci: ci, demo: demo, bars: bars, total: total,""",
    """      t0: t0, sd: sd, steps: steps, ci: ci, demo: demo, demoFirst: df, bars: bars, total: total,""", 'makeRun-ret')

# ---------------------------------------------------------------- 2. paintCount / paintGo 순서
sub("""    var bar = Math.floor(idx / steps), step = idx % steps;
    var ci = RUN.run ? RUN.run.ci : 0, demo = RUN.run ? RUN.run.demo : 0;
    if (bar < ci) {
      var beat = Math.floor(step / (steps / 4));
      el.textContent = '👂 ' + (beat + 1) + ' · 2 · 3 · 4';
      el.className = 'rap-count count';
      return;
    }
    if (bar < ci + demo) {
      el.textContent = '👂 먼저 들어요';
      el.className = 'rap-count demo';
      return;
    }""",
    """    var bar = Math.floor(idx / steps), step = idx % steps;
    var ci = RUN.run ? RUN.run.ci : 0, demo = RUN.run ? RUN.run.demo : 0;
    var df = RUN.run ? RUN.run.demoFirst : false;
    if (df ? bar < demo : (bar >= ci && bar < ci + demo)) {
      el.textContent = '👂 먼저 들어요';
      el.className = 'rap-count demo';
      return;
    }
    if (df ? (bar >= demo && bar < demo + ci) : bar < ci) {
      var beat = Math.floor(step / (steps / 4));
      el.textContent = '👂 ' + (beat + 1) + ' · 2 · 3 · 4';
      el.className = 'rap-count count';
      return;
    }""", 'paintCount-order')

sub("""    var ci = run.ci || 0, demo = run.demo || 0;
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
    var ub = bar - ci - demo;""",
    """    var ci = run.ci || 0, demo = run.demo || 0, df = !!run.demoFirst;
    if (idx < 0) { go.hidden = true; go.className = 'rap-count-big'; return; }
    var bar = Math.floor(idx / steps), step = idx % steps;
    var beat = Math.floor(step / (steps / 4));
    var isDemo = df ? bar < demo : (bar >= ci && bar < ci + demo);
    var isCount = df ? (bar >= demo && bar < demo + ci) : bar < ci;
    if (isDemo) {
      go.hidden = false;
      go.className = 'rap-count-big demo on';
      go.innerHTML = '<b>👂 시범</b><span>먼저 보고 들으세요</span>';
      return;
    }
    if (isCount) {
      go.hidden = false;
      go.className = 'rap-count-big on';
      go.innerHTML = '<b>' + (beat + 1) + '</b><span>' + (beat === 3 ? '곧 시작!' : '카운트') + '</span>';
      return;
    }
    var ub = df ? bar - demo - ci : bar - ci - demo;""", 'paintGo-order')

# ---------------------------------------------------------------- 3. demoFirst 전달
s = s.replace("bars: 4, countIn: true, demo: true, tempo: R.tempo, feel: V.feel",
              "bars: 4, countIn: true, demo: true, demoFirst: true, tempo: R.tempo, feel: V.feel")
s = s.replace("bars: 2, countIn: true, demo: true, tempo: 1",
              "bars: 2, countIn: true, demo: true, demoFirst: true, tempo: 1")
print(' · demoFirst-calls')

# ---------------------------------------------------------------- 4. latOf 상한 35ms + 사용자 싱크
LAT_OLD = """  function latOf(ctx) {
    if (!ctx) return 0;
    var l = ctx.outputLatency;
    if (typeof l !== 'number' || !isFinite(l) || l <= 0) l = ctx.baseLatency || 0;
    if (!isFinite(l) || l < 0) l = 0;
    return Math.min(0.30, l);
  }"""
LAT_NEW = """  function latOf(ctx) {
    if (!ctx) return 0;
    var l = ctx.outputLatency;
    if (typeof l !== 'number' || !isFinite(l) || l <= 0) l = ctx.baseLatency || 0;
    if (!isFinite(l) || l < 0) l = 0;
    /* 안드로이드 크롬은 outputLatency 를 실제보다 크게(100~200ms) 보고하기도 한다.
       그대로 빼면 정확한 탭이 '빠름'으로 밀리므로 35ms 로 상한을 둔다. */
    return Math.min(0.035, l);
  }

  /* 🎯 싱크 맞추기로 잰 기기 보정값(ms) — 있으면 그것을 우선 쓴다 */
  function syncSec() {
    try {
      var v = localStorage.getItem('yhRapSyncMs');
      if (v == null) return null;
      var n = parseFloat(v);
      if (!isFinite(n)) return null;
      n = Math.max(-250, Math.min(300, n));
      return n / 1000;
    } catch (e) { return null; }
  }
  function judgeOffset(ctx) {
    var sv = syncSec();
    if (sv != null) return sv;
    return latOf(ctx);
  }"""
sub(LAT_OLD, LAT_NEW, 'latOf-cap', 2)

sub("""    var t = A.ctx.currentTime - latOf(A.ctx);
    var tg = RUN.run.targets, best = null, bd = 0;""",
    """    var t = A.ctx.currentTime - judgeOffset(A.ctx);
    var tg = RUN.run.targets, best = null, bd = 0;""", 'rap-judge-tap')

sub("""    var rel = A.ctx.currentTime - latOf(A.ctx) - RUN.run.t0;""",
    """    var rel = A.ctx.currentTime - judgeOffset(A.ctx) - RUN.run.t0;""", 'rap-judge-frame')

sub("""    var t = a.ctx.currentTime - latOf(a.ctx);
    var best = null, bd = 0;""",
    """    var t = a.ctx.currentTime - judgeOffset(a.ctx);
    var best = null, bd = 0;""", 'otl-judge-tap')

sub("""    var nowT = a.ctx.currentTime;
    var t = nowT - latOf(a.ctx);""",
    """    var nowT = a.ctx.currentTime;
    var t = nowT - judgeOffset(a.ctx);""", 'otl-judge-frame')

# ---------------------------------------------------------------- 5. 판정 ±45 / ±95
sub("""    if (Math.abs(ms) <= 60) st.perfect++;
    else if (Math.abs(ms) <= 120) st.good++;
    else if (ms < 0) st.early++;
    else st.late++;
    flashPad(""",
    """    if (Math.abs(ms) <= 45) st.perfect++;
    else if (Math.abs(ms) <= 95) st.good++;
    else if (ms < 0) st.early++;
    else st.late++;
    flashPad(""", 'rap-threshold')

sub("""    if (Math.abs(ms) <= 60) st.perfect++;
    else if (Math.abs(ms) <= 120) st.good++;
    else if (ms < 0) st.early++;
    else st.late++;
    RUN.combo++;""",
    """    if (Math.abs(ms) <= 45) st.perfect++;
    else if (Math.abs(ms) <= 95) st.good++;
    else if (ms < 0) st.early++;
    else st.late++;
    RUN.combo++;""", 'otl-threshold')

io.open(SRC, 'w', encoding='utf-8').write(s)
print('OK %d → %d' % (n0, len(s)))
