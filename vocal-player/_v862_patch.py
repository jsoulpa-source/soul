#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.62 — index.html 안쪽 패치 (한 번만 실행 · 이미 되어 있으면 건너뛴다)

 ① #buildTag · meta build 문자열 → v8.62
 ② 🎢 비브라토 API 확장 : rec(녹음 시작) · micOn(마이크) · mine(내 녹음 버퍼)
 ③ 🎶 화음 집중 모드의 내 녹음 버퍼 노출 (focusRec)
 ④ 🎤 데일리 발성 퀴즈 — 지금 문제를 YHVOICE 가 읽을 수 있게 (__YHQ862)
 ⑤ 🎙️ singerVoice — 휘슬 대역 저음 보컬 프라이 (yh-vocal-lab v8.47 fryWhistleChain)
 ⑥ 🎼 작곡 모듈 bridge — window.YHCOMP
 ⑦ css/js v862 포함
"""
import re, sys, io

P = 'index.html'
s = io.open(P, encoding='utf-8').read()
orig = s
done = []


def rep(old, new, name, count=1):
    global s
    if old not in s:
        if new in s:
            print('SKIP (이미 적용):', name)
            return
        raise SystemExit('FAIL: %s — 찾지 못했습니다' % name)
    s = s.replace(old, new, count)
    done.append(name)


# ---------------------------------------------------------------- ① 빌드 표기
rep('<meta name="build" content="v8.60-2026-12-09-natural-loops">',
    '<meta name="build" content="v8.62-2026-12-10-vibrato-voice-song">', 'meta-build')
rep('<meta name="app-build" content="v8.60-2026-12-09-natural-loops">',
    '<meta name="app-build" content="v8.62-2026-12-10-vibrato-voice-song">', 'meta-appbuild')
rep('<span class="buildtag" id="buildTag">v8.60</span>',
    '<span class="buildtag" id="buildTag">v8.62</span>', 'buildtag')
rep('<div class="hm-foot">v8.61 · 새 캐릭터 「이비」 · 스페셜 걸·보이그룹(캐릭터) · 🎶 오늘의 가사 · 작곡 체험 풀화면 · 5가지 컬러 모드</div>',
    '<div class="hm-foot">v8.62 · 🎢 비브라토 시범 음원(직선음·속도·하나 둘 셋 넷) · 🎙️ 목소리 저장 · 🎼 작곡 3·4단계(가이드 보컬·화음·믹스·WAV/MP3) · 🎵 내 곡 무대 배경음</div>',
    'hm-foot')

# ------------------------------------------- ② 비브라토 API — 녹음·마이크·내 녹음
rep("""        /* v8.43 — 집중 팝업에서 '정지'와 채점을 하려고 연Recording 을 그대로 넘긴다 */
        stop: () => { try { vbRecStop(); } catch (e) { /* noop */ } return true },""",
    """        /* v8.43 — 집중 팝업에서 '정지'와 채점을 하려고 연Recording 을 그대로 넘긴다 */
        stop: () => { try { vbRecStop(); } catch (e) { /* noop */ } return true },
        /* v8.62 — 시범 → 하나·둘·셋·넷 → 내 차례 (v862-vibrato.js 가 부른다) */
        rec: (dur, pulses) => { try { vbRecStart(+dur || 3, pulses || []); } catch (e) { /* noop */ } return true; },
        micOn: () => new Promise(function (res) {
          if (MIC.on) { res(true); return; }
          try { micStart().then(function (ok) { res(!!ok); }); } catch (e) { res(false); }
        }),
        mine: () => VBM.buf,""", 'vibrato-api')

# ----------------------------------------------- ③ 화음 집중 모드 녹음 버퍼
rep("""      key: keyTap,
      meter: () => ({""",
    """      key: keyTap,
      /* v8.62 — 목소리 저장(YHVOICE)이 화음 집중 모드의 내 녹음을 읽어 간다 */
      focusRec: () => (typeof FREC !== 'undefined' ? FREC.buf : null),
      meter: () => ({""", 'harmony-focusRec')

# --------------------------------------------- ④ 데일리 발성 퀴즈 — 지금 문제
rep("""  function renderQuestion(q) {""",
    """  function renderQuestion(q) {
    /* v8.62 — 목소리 저장이 '지금 들려준 소리'를 담을 수 있게 문제를 창구에 올린다 */
    try {
      var __rm = (q && q.rid && typeof realById === 'function') ? realById(q.rid) : null;
      window.__YHQ862 = q ? { type: q.type, clipId: q.clipId || '', singer: q.singer || null,
        stage: q.stage || null, midi: q.midi, bpm: q.bpm, reps: q.reps,
        realFile: __rm ? __rm.file : null, realName: __rm ? __rm.name : null } : null;
    } catch (e) { /* noop */ }""", 'q-expose')

# ------------------------------- ⑤ singerVoice — 휘슬 저음역대 보컬 프라이 (v8.47)
FRY = r"""
  /* ==================================================================
     v8.62 — 🎙️ 휘슬 저음역대 보컬 프라이 (yh-vocal-lab v8.47 · fryWhistleChain)
       정현호 님: "휘슬도 저음역대에서는 바리톤 보컬 프라이가 자연스럽게 녹아야 하고,
       그게 없어지면 저음역대가 휘슬이 아니라 나비처럼 들린다. 고음에서는 꺼져야 한다."
       · 원료는 45Hz 글로탈 펄스 + 불규칙 크랙 (연구실과 같은 버퍼)
       · 118Hz 아래 최대 → 342Hz 에서 0 으로 자연히 사라진다
       · 휘슬(4번째 공명) 비중에 비례해서만 섞는다
     ================================================================== */
  var FRY2_LO = 118, FRY2_HI = 342, FRY2_BASE = 45;
  var FRY2_BUF = null;
  function fry2Amount(f) {
    var t = Math.max(0, Math.min(1, (FRY2_HI - f) / (FRY2_HI - FRY2_LO)));
    return Math.pow(t, 1.25);
  }
  function fry2Rate(f) { return Math.max(0.42, Math.min(2.40, (f / 2) / FRY2_BASE)); }
  function fry2Buffer(c) {
    if (FRY2_BUF) return FRY2_BUF;
    var sr = c.sampleRate, n = Math.round(sr * 2.0);
    var buf = c.createBuffer(1, n, sr), d = buf.getChannelData(0);
    var period = sr / FRY2_BASE, t = 0, guard = 0;
    while (t < n - sr * 0.03 && guard++ < 400) {
      var s0 = Math.min(n - 1, Math.round(t + Math.random() * 0.004 * sr));
      var amp = 0.55 + Math.random() * 0.45;
      var len = Math.round(sr * (0.004 + Math.random() * 0.005));
      for (var k = 0; k < len && s0 + k < n; k++) {
        var x = k / len;
        d[s0 + k] += amp * (Math.exp(-x * 3.2) * (1 - x) * 0.9 + Math.exp(-x * 7.5) * (Math.random() * 2 - 1) * 0.45);
      }
      if (Math.random() < 0.42) {
        var c0 = Math.min(n - 1, Math.round(t + period * (0.15 + Math.random() * 0.7)));
        var cl = Math.round(sr * (0.0012 + Math.random() * 0.0018));
        for (var k2 = 0; k2 < cl && c0 + k2 < n; k2++) {
          d[c0 + k2] += (Math.random() * 2 - 1) * (0.5 + Math.random() * 0.35) * (1 - k2 / cl);
        }
      }
      t += period * (0.82 + Math.random() * 0.36);
    }
    var pk = 0;
    for (var i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i]));
    if (pk > 0) for (var j = 0; j < n; j++) d[j] = d[j] / pk * 0.92;
    FRY2_BUF = buf;
    return buf;
  }
  function fry2Chain(c, f, bus) {
    var src = c.createBufferSource();
    src.buffer = fry2Buffer(c); src.loop = true;
    src.playbackRate.value = fry2Rate(f);
    var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 75; hp.Q.value = 0.7;
    var lp = c.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.value = Math.max(1100, Math.min(3600, f * 10)); lp.Q.value = 0.75;
    var scrape = c.createBiquadFilter(); scrape.type = 'bandpass';
    scrape.frequency.value = 2500; scrape.Q.value = 0.85;
    var scrapeG = c.createGain(); scrapeG.gain.value = 0.5;
    var g = c.createGain(); g.gain.value = 0.0001;
    src.connect(hp); hp.connect(lp); lp.connect(g);
    src.connect(scrape); scrape.connect(scrapeG); scrapeG.connect(g);
    g.connect(bus);
    try { src.start(c.currentTime); } catch (e) { /* noop */ }
    return { src: src, g: g };
  }
  function fry2Free(fr, sec) {
    if (!fr) return;
    var at = (actx() ? actx().currentTime : 0) + (sec || 0.05) + 0.02;
    try { fr.src.stop(at); } catch (e) { try { fr.src.stop(); } catch (e2) { /* noop */ } }
    setTimeout(function () {
      try { fr.src.disconnect(); } catch (e) { /* noop */ }
      try { fr.g.disconnect(); } catch (e) { /* noop */ }
    }, 320);
  }
"""
rep("""  function singerVoice(midi, vowel, mix, when, dur, vel) {
    var c = actx(); if (!c) return;""",
    FRY + """  function singerVoice(midi, vowel, mix, when, dur, vel) {
    var c = actx(); if (!c) return;""", 'fry-defs')

rep("""    var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 150;
    out.connect(hp); hp.connect(c.destination);
    [src, src2, vib].forEach(function (o) { try { o.start(t); o.stop(t + d + 0.22); } catch (e) { /* noop */ } });""",
    """    var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 150;
    out.connect(hp); hp.connect(c.destination);
    /* v8.62 — 휘슬 비중이 있는 소리는 저음역대에만 보컬 프라이를 얹는다 (고음에서 0) */
    var ws = (mix && mix.length > 3) ? (mix[3] / 100) : 0;
    var frAmt = fry2Amount(f) * ws;
    if (frAmt > 0.008) {
      var fr = fry2Chain(c, f, out);
      var tg = Math.max(0.0001, frAmt * 0.55);
      try { fr.g.gain.setTargetAtTime(tg, t, 0.03); } catch (e) { fr.g.gain.value = tg; }
      setTimeout(function () { fry2Free(fr, 0.06); }, Math.round((t + d + 0.3) * 1000 - (Date.now() % 1)) + 10);
    }
    [src, src2, vib].forEach(function (o) { try { o.start(t); o.stop(t + d + 0.22); } catch (e) { /* noop */ } });""",
    'fry-in-singer')

# ------------------------------------------------- ⑥ 작곡 모듈 bridge
BRIDGE = r"""
  /* ==================================================================
     v8.62 — 작곡 체험 bridge : 3·4단계 새 기능(v862-compose.js)이 읽어 간다
     ================================================================== */
  window.YHCOMP = {
    PD: PD,
    melodyPresets: melodyPresets,
    ctones: ctones,
    cname: cname,
    nm: nm,
    koOf: koOf,
    freqOf: freqOf,
    lyricSyllables: lyricSyllables,
    vowelOfSyllable: vowelOfSyllable,
    beatOf: beatOf,
    seqFrom: seqFrom,
    getRecBuf: () => RECP.buf,
    hasRec: () => !!RECP.buf,
    playMelody: i => playMelody(i),
    performMix: o => performMix(o),
    stop: () => stopStudioAudio(),
    setStep: n => setStep(n),
    songs: () => (($('#pdMelList') || {}).innerText || '')
  };
"""
rep("""  function init() {
    paintRefs();""", BRIDGE + """
  function init() {
    paintRefs();""", 'yhcomp-bridge')

# ------------------------------------------------------- ⑦ css · js 포함
rep("""<!-- v8.61 — 캐릭터(이비·그룹)·무대 움직임·데일리·작곡 체험 개편 -->
<link rel="stylesheet" href="css/v861.css?v=861b">
<script src="js/v861.js?v=861a"></script>
<script src="js/v861-lyrics.js?v=861a"></script>""",
    """<!-- v8.61 — 캐릭터(이비·그룹)·무대 움직임·데일리·작곡 체험 개편 -->
<link rel="stylesheet" href="css/v861.css?v=861b">
<script src="js/v861.js?v=861a"></script>
<script src="js/v861-lyrics.js?v=861a"></script>
<!-- v8.62 — 🎢 비브라토 시범 음원 · 🎙️ 목소리 저장 · 🎼 작곡 3·4단계 · 🎵 내 곡 배경음 -->
<link rel="stylesheet" href="css/v862.css?v=862a">
<script src="js/lame.min.js?v=862a"></script>
<script src="js/v862-compose.js?v=862a"></script>
<script src="js/v862-vibrato.js?v=862a"></script>
<script src="js/v862-voice.js?v=862a"></script>
<script src="js/v862-home.js?v=862a"></script>""", 'includes')

io.open(P, 'w', encoding='utf-8').write(s)
print('patched:', ', '.join(done))
print('size', len(orig), '->', len(s))
