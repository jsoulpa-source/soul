import io, re, sys

P = 'work/soul/vocal-player/index.html'
src = io.open(P, encoding='utf-8').read()
orig_len = len(src)

def patch(name, old, new, count=1):
    global src
    n = src.count(old)
    if n != count:
        raise SystemExit('PATCH FAIL [%s]: found %d (expected %d)\n---\n%s' % (name, n, count, old[:400]))
    src = src.replace(old, new, count)
    print('ok', name)

def read(p):
    return io.open(p, encoding='utf-8').read()

# ---------- 1. head meta build ----------
patch('meta build',
      '<meta name="build" content="vocal-player-v7.2-2026-11-30-fav-loop">\n'
      '<meta name="app-build" content="vocal-player-v7.2-2026-11-30-fav-loop">',
      '<meta name="build" content="vocal-player-v7.3-2026-12-01-rap-academy">\n'
      '<meta name="app-build" content="vocal-player-v7.3-2026-12-01-rap-academy">')

# ---------- 2. buildTag ----------
patch('buildTag', '<span class="buildtag" id="buildTag">v7.2</span>',
      '<span class="buildtag" id="buildTag">v7.3</span>')

# ---------- 3. CSS ----------
patch('css',
      '</style>',
      '\n' + read('work/soul/vocal-player/_patch/fill.css') + '\n'
      + read('work/soul/vocal-player/_patch/rap.css') + '\n</style>')

# ---------- 4. 자유 연습실 — 🎤 랩 아카데미 카드 ----------
patch('studio rap card',
      '    <button class="stu-row" id="modeVocal" type="button">',
      read('work/soul/vocal-player/_patch/entry.html') + '\n    <button class="stu-row" id="modeVocal" type="button">')

# ---------- 5. 4페이지 → 5페이지 (필수 필인) ----------
patch('rtP4 next + rtP5',
      '      <div class="rt-nextrow"><button class="rt-btn ghost" id="rtP4Prev" type="button">← ③ 킥 장르</button></div>\n'
      '    </div>\n'
      '  </div>\n',
      '      <div class="rt-nextrow"><button class="rt-btn ghost" id="rtP4Prev" type="button">← ③ 킥 장르</button>'
      '<button class="rt-btn wide primary" id="rtP4Next" type="button">⑤ 필수 필인 →</button></div>\n'
      '    </div>\n'
      + read('work/soul/vocal-player/_patch/fill.html') +
      '  </div>\n')

patch('rt dots 5',
      '    <button class="rt-dot" type="button" role="tab" aria-selected="false" data-pg="4"><i></i>④ 곡</button>\n',
      '    <button class="rt-dot" type="button" role="tab" aria-selected="false" data-pg="4"><i></i>④ 곡</button>\n'
      '    <button class="rt-dot" type="button" role="tab" aria-selected="false" data-pg="5"><i></i>⑤ 필인</button>\n')

patch('BOOK max', 'const BOOK = { page: 1, max: 4 };', 'const BOOK = { page: 1, max: 5 };')
patch('goto range', 'if (n >= 1 && n <= 4) bookGo(n);', 'if (n >= 1 && n <= 5) bookGo(n);')
patch('rtP4Next wire',
      "    on('#rtP4Prev', 'click', () => bookGo(3, { back: true }));",
      "    on('#rtP4Prev', 'click', () => bookGo(3, { back: true }));\n"
      "    on('#rtP4Next', 'click', () => bookGo(5));")

patch('bookGo stops fill',
      '    nbStop();\n    stopAudio();\n    return n;',
      '    nbStop();\n    stopAudio();\n    try { flStop(); } catch (e) { /* noop */ }\n    return n;')

# ---------- 6. 동시 타격 — 하이햇이 스네어에 묻히지 않게 ----------
patch('hitHat balance',
      "  function hitHat(t, vel) {\n    if (!A.ctx) return;\n    const c = A.ctx, v = 0.40 * (vel || 1), dur = 0.05;",
      "  function hitHat(t, vel, bus) {\n    if (!A.ctx) return;\n    /* v7.3 — 동시 타격(착·쾅)에서 7.6kHz+ 쨍한 소리가 스네어에 묻히지 않게 살짝 올리고 조금 길게 */\n    const c = A.ctx, v = 0.46 * (vel || 1), dur = 0.062;")

patch('hitHat out', "    const c = A.ctx, v = 0.46 * (vel || 1), dur = 0.062;\n    const out = A.drum || A.master;",
      "    const c = A.ctx, v = 0.46 * (vel || 1), dur = 0.062;\n    const out = bus || A.drum || A.master;")

patch('hitKick bus',
      "  function hitKick(t, vel) {\n    if (!A.ctx) return;\n    const c = A.ctx, v = 1.15 * (vel || 1);\n    const out = A.drum || A.master;",
      "  function hitKick(t, vel, bus) {\n    if (!A.ctx) return;\n    const c = A.ctx, v = 1.15 * (vel || 1);\n    const out = bus || A.drum || A.master;")

patch('hitSnare bus',
      "  function hitSnare(t, vel) {\n    if (!A.ctx) return;\n    const c = A.ctx, v = 0.82 * (vel || 1);\n    const out = A.drum || A.master;",
      "  function hitSnare(t, vel, bus) {\n    if (!A.ctx) return;\n    const c = A.ctx, v = 0.78 * (vel || 1);\n    const out = bus || A.drum || A.master;")

# ---------- 7. hit() — 탐 · 심벌 · 808 + 같은 시각 예약 ----------
old_hit = """  function hit(track, when, vel) {
    if (!A.ctx) return;
    const t = when || (A.ctx ? A.ctx.currentTime : 0);
    if (track === 'kick') hitKick(t, vel);
    else if (track === 'snare') hitSnare(t, vel);
    else hitHat(t, vel);
  }"""
new_hit = """  /* v7.3 — 탐 · 심벌 · 808 (필수 필인용). 같은 칸의 소리는 언제나 같은 t 로 예약한다. */
  function hitTom(t, vel, bus, f0) {
    if (!A.ctx) return;
    const c = A.ctx, out = bus || A.drum || A.master, v = 0.85 * (vel || 1), f = f0 || 180;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f * 1.55, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.07);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.30);
    o.connect(g); g.connect(out);
    o.start(t); o.stop(t + 0.32);
    const s = c.createBufferSource(); s.buffer = A.noise;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 3.4; bp.Q.value = 1.1;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.11 * (vel || 1), t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    s.connect(bp); bp.connect(ng); ng.connect(out);
    s.start(t); s.stop(t + 0.07);
  }
  function hitCrash(t, vel, bus) {
    if (!A.ctx) return;
    const c = A.ctx, out = bus || A.drum || A.master, v = 0.5 * (vel || 1);
    const s = c.createBufferSource(); s.buffer = A.noise;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 4800;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);
    s.connect(hp); hp.connect(g); g.connect(out);
    s.start(t); s.stop(t + 1.1);
    [2637, 3520, 5274].forEach(function (f, i) {
      const o = c.createOscillator(), og = c.createGain();
      o.type = 'square'; o.frequency.value = f;
      og.gain.setValueAtTime(0.0001, t);
      og.gain.exponentialRampToValueAtTime(0.055 * (vel || 1) / (i + 1), t + 0.004);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      o.connect(og); og.connect(out);
      o.start(t); o.stop(t + 0.6);
    });
  }
  function hit808(t, vel, bus) {
    if (!A.ctx) return;
    const c = A.ctx, out = bus || A.drum || A.master, v = 0.95 * (vel || 1);
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(96, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
    o.connect(g); g.connect(out);
    o.start(t); o.stop(t + 0.66);
  }
  function hit(track, when, vel, bus) {
    if (!A.ctx) return;
    const t = when || (A.ctx ? A.ctx.currentTime : 0);
    if (track === 'kick') hitKick(t, vel, bus);
    else if (track === 'snare') hitSnare(t, vel, bus);
    else if (track === 'tom1') hitTom(t, vel, bus, 150);
    else if (track === 'tom2') hitTom(t, vel, bus, 196);
    else if (track === 'tom3') hitTom(t, vel, bus, 252);
    else if (track === 'crash') hitCrash(t, vel, bus);
    else if (track === '808') hit808(t, vel, bus);
    else hitHat(t, vel, bus);
  }"""
patch('hit dispatch', old_hit, new_hit)

# 동시 타격 — 하이햇 존재감 (SIM_COMBO · PAD · 구음)
patch('SIM_COMBO hat',
      "    kickhat: [['kick', 1.15], ['hat', 1.1]],\n    snarehat: [['snare', 1.1], ['hat', 1.1]],",
      "    kickhat: [['kick', 1.15], ['hat', 1.45]],\n    snarehat: [['snare', 1.0], ['hat', 1.55]],")

patch('PAD_SND hat',
      "        tapCombo(ids.map(id => [id, id === 'hat' ? 0.95 : 1.2]));",
      "        tapCombo(ids.map(id => [id, id === 'hat' ? 1.55 : 1.2]));")

patch('guSound hat',
      "    else tapCombo(ids.map(id => [id, id === 'hat' ? 0.95 : 1.15]));",
      "    else tapCombo(ids.map(id => [id, id === 'hat' ? 1.5 : 1.15]));")

patch('emitStep hat',
      "      if (pat[id] && pat[id][i]) hit(id, t + (id === 'hat' ? 0 : lb), 1);",
      "      if (pat[id] && pat[id][i]) hit(id, t + (id === 'hat' ? 0 : lb), id === 'hat' ? 1.25 : 1);")

# ---------- 8. 필수 필인 모듈 + init ----------
patch('fill module',
      "  /* ---------------- 시작 ---------------- */\n  function init() {\n    wire();\n    renderHub();",
      read('work/soul/vocal-player/_patch/fill.js') + "\n\n  /* ---------------- 시작 ---------------- */\n  function init() {\n    wire();\n    renderHub();\n    flInit();")

# ---------- 9. VP.rhythm — hit · ctx 공개(랩 아카데미가 같은 엔진을 쓴다) ----------
patch('VP.rhythm exports',
      "        tapHit, tapCombo,",
      "        tapHit, tapCombo,\n        hit: (k, t, v, bus) => hit(k, t, v, bus),\n        ctx: () => ensureCtx(),")

# ---------- 10. 멜리즈마 속도 3.0x ----------
patch('mel state', "mel: 'maj', melIdx: 0, melRnb: null, melSlow: false, melMode: 1",
      "mel: 'maj', melIdx: 0, melRnb: null, melSlow: false, melSpd: 1, melMode: 1")

patch('melStep', "  function melStep() { return 0.72 / (H.melSlow ? 0.5 : 1); }",
      "  function melStep() { return 0.72 / (H.melSpd || 1); }")

old_timing = """      if (mode === 1) {
        t = k * 0.5 * step;
        dur = Math.max(0.4, 0.55 * step);
        vel = 0.9;
      } else if (kind === 'rnb') {
        t = n[1] * step;
        const gap = next ? Math.max(0.2, next[1] - n[1]) : 1.1;
        dur = Math.max(0.32, Math.min(1.7, gap * 0.95) * step);
        vel = Math.max(0.35, Math.min(1.25, n[2] == null ? 0.9 : n[2]));
      } else {
        t = n[1] * step;
        dur = Math.max(0.45, step * 1.3);
        vel = 0.92;
      }"""
new_timing = """      /* v7.3 — 3.0x 까지: 속도가 오르면 음 길이도 같이 줄여 겹치지 않게 */
      const lid = Math.max(0.12, step * (mode === 1 ? 0.9 : 1.1));
      if (mode === 1) {
        t = k * 0.5 * step;
        dur = Math.min(Math.max(0.4, 0.55 * step), lid);
        vel = 0.9;
      } else if (kind === 'rnb') {
        t = n[1] * step;
        const gap = next ? Math.max(0.2, next[1] - n[1]) : 1.1;
        dur = Math.min(Math.max(0.32, Math.min(1.7, gap * 0.95) * step), lid);
        vel = Math.max(0.35, Math.min(1.25, n[2] == null ? 0.9 : n[2]));
      } else {
        t = n[1] * step;
        dur = Math.min(Math.max(0.45, step * 1.3), lid);
        vel = 0.92;
      }"""
patch('mel timings', old_timing, new_timing)

patch('ep minDur',
      "  function ep(midi, when, dur, vel, bus) {\n    const c = AU.ctx; if (!c) return;\n    const f = freqOf(midi), t = when, v = (vel == null ? 1 : vel), d = Math.max(0.18, dur);",
      "  function ep(midi, when, dur, vel, bus, minDur) {\n    const c = AU.ctx; if (!c) return;\n    const f = freqOf(midi), t = when, v = (vel == null ? 1 : vel), d = Math.max(minDur == null ? 0.18 : minDur, dur);")

patch('mel ep call',
      "    tm.forEach(n => ep(n.midi, t0 + n.t, n.dur, n.vel, bus));",
      "    tm.forEach(n => ep(n.midi, t0 + n.t, n.dur, n.vel, bus, 0.09));")

patch('preview speed clamp',
      "    const speed = Math.max(0.5, Math.min(1.5, o.speed || 1));",
      "    const speed = Math.max(0.5, Math.min(3, o.speed || 1));   /* v7.3 — 멜리즈마 3.0x */")

old_pv_mel = """      const step = 0.72 / speed;
      let last = 0;
      m.notes.forEach((n, k) => {
        const nx = m.notes[k + 1];
        const at = n[1] * step;
        let d;
        if (rnb) {
          const gap = nx ? Math.max(0.2, nx[1] - n[1]) : 1.1;
          d = Math.max(0.32, Math.min(1.7, gap * 0.95) * step);
        } else {
          d = Math.max(0.45, step * 1.3);
        }
        const vel = rnb ? Math.max(0.35, Math.min(1.25, n[2] == null ? 0.9 : n[2])) : 0.92;
        ep(base + n[0], t0 + at, d, vel, bus);"""
new_pv_mel = """      const step = 0.72 / speed;
      const lid = Math.max(0.12, step * 1.1);
      let last = 0;
      m.notes.forEach((n, k) => {
        const nx = m.notes[k + 1];
        const at = n[1] * step;
        let d;
        if (rnb) {
          const gap = nx ? Math.max(0.2, nx[1] - n[1]) : 1.1;
          d = Math.min(Math.max(0.32, Math.min(1.7, gap * 0.95) * step), lid);
        } else {
          d = Math.min(Math.max(0.45, step * 1.3), lid);
        }
        const vel = rnb ? Math.max(0.35, Math.min(1.25, n[2] == null ? 0.9 : n[2])) : 0.92;
        ep(base + n[0], t0 + at, d, vel, bus, 0.09);"""
patch('preview mel timings', old_pv_mel, new_pv_mel)

patch('mel speed UI',
      '      <div class="hx-row r2" id="hxMelSpd">\n'
      '        <button class="hx-btn on" type="button" data-melspd="1" aria-pressed="true">⚡ 1.0x 원속도</button>\n'
      '        <button class="hx-btn" type="button" data-melspd="0.5" aria-pressed="false">🐢 0.5x 천천히</button>\n'
      '      </div>',
      '      <div class="hx-melspd" id="hxMelSpd" role="group" aria-label="멜리즈마 속도 — 최대 3.0배">\n'
      '        <button class="hx-btn" type="button" data-melspd="0.5" aria-pressed="false">🐢 0.5x</button>\n'
      '        <button class="hx-btn" type="button" data-melspd="0.7" aria-pressed="false">0.7x</button>\n'
      '        <button class="hx-btn on" type="button" data-melspd="1" aria-pressed="true">⚡ 1.0x</button>\n'
      '        <button class="hx-btn" type="button" data-melspd="1.5" aria-pressed="false">1.5x</button>\n'
      '        <button class="hx-btn" type="button" data-melspd="2" aria-pressed="false">2.0x</button>\n'
      '        <button class="hx-btn" type="button" data-melspd="2.5" aria-pressed="false">2.5x</button>\n'
      '        <button class="hx-btn hot" type="button" data-melspd="3" aria-pressed="false">🔥 3.0x</button>\n'
      '      </div>')

patch('paintMelSpd',
      "    $$('#hxMelSpd [data-melspd]').forEach(b => {\n      const on = String(b.dataset.melspd) === (H.melSlow ? '0.5' : '1');",
      "    $$('#hxMelSpd [data-melspd]').forEach(b => {\n      const on = Math.abs(parseFloat(b.dataset.melspd) - (H.melSpd || 1)) < 0.001;")

patch('mel spd click',
      "    $$('#hxMelSpd [data-melspd]').forEach(b => b.addEventListener('click', () => {\n      H.melSlow = String(b.dataset.melspd) === '0.5';",
      "    $$('#hxMelSpd [data-melspd]').forEach(b => b.addEventListener('click', () => {\n      H.melSpd = parseFloat(b.dataset.melspd) || 1;\n      H.melSlow = H.melSpd === 0.5;")

patch('mel fb text',
      "    setFb('#hxP5Fb', '<b>' + esc(m.name) + '</b>' + (H.melSlow ? ' · 🐢 0.5x' : ' · ⚡ 1.0x') +",
      "    setFb('#hxP5Fb', '<b>' + esc(m.name) + '</b>' + ' · ' + ({ 0.5: '🐢 0.5x', 0.7: '0.7x', 1: '⚡ 1.0x', 1.5: '1.5x', 2: '2.0x', 2.5: '2.5x', 3: '🔥 3.0x' }[H.melSpd] || ((H.melSpd || 1) + 'x')) +")

patch('mel state export',
      "      melisma: () => ({ chord: H.mel, idx: melRunIdx(), rnb: H.melRnb, slow: !!H.melSlow,",
      "      melisma: () => ({ chord: H.mel, idx: melRunIdx(), rnb: H.melRnb, slow: !!H.melSlow, spd: H.melSpd || 1,")

patch('mel speed setter',
      "      melPlay: i => melPlay(i),",
      "      melPlay: i => melPlay(i),\n      melSpeed: v => {\n        H.melSpd = Math.max(0.5, Math.min(3, parseFloat(v) || 1));\n        H.melSlow = H.melSpd === 0.5;\n        paintMelSpd();\n        melPlay(melRunIdx(), H.melRnb != null ? 'rnb' : 'std');\n        return H.melSpd;\n      },")

# ---------- 11. 즐겨찾기 — 랩 · 필인 ----------
patch('BADGE',
      "  var BADGE = { rhythm: '🥁 리듬', harmony: '🎹 화음', melisma: '🎶 멜리즈마' };",
      "  var BADGE = { rhythm: '🥁 리듬', harmony: '🎹 화음', melisma: '🎶 멜리즈마', rap: '🎤 랩', fill: '🥁 필인' };")

patch('specOf rap/fill',
      "  function specOf(id) {\n    if (!id) return null;",
      "  function specOf(id) {\n    if (!id) return null;\n    if (id.indexOf('rap:') === 0) return { kind: 'rap', spec: { stage: parseInt(id.slice(4), 10) || 1 } };\n    if (id.indexOf('fill:') === 0) return { kind: 'fill', spec: { fill: id.slice(5) } };")

patch('runItem rap/fill',
      "      if (it.kind === 'rhythm') {",
      "      if (it.kind === 'rap') {\n        if (window.VP && VP.rap && VP.rap.preview) h = VP.rap.preview(it.spec);\n      } else if (it.kind === 'fill') {\n        if (window.VP && VP.fill && VP.fill.preview) h = VP.fill.preview(it.spec);\n      } else if (it.kind === 'rhythm') {")

# ---------- 12. 랩 아카데미 화면 + 스크립트 ----------
LAB = '<!-- ===================== v6.1 · 🔐 VIP 비밀 발성 연구실'
patch('rap root', LAB, read('work/soul/vocal-player/_patch/rap.html') + '\n  ' + LAB)
patch('rap js', LAB, '<script>\n' + read('work/soul/vocal-player/_patch/rap.js') + '</script>\n\n' + LAB)

OLD_SFX = r'''  function playGuitarPluck() {
    if (!state.sfxOn) return;
    playPop.calls = (playPop.calls || 0) + 1;   // 테스트용 계수기
    const ctx = sfxAudio();
    if (!ctx) return;
    try {
      const f = PLUCK_ARP[pluckIdx % PLUCK_ARP.length];
      pluckIdx += 1;
      const t = ctx.currentTime + 0.002;
      const src = ctx.createBufferSource();
      src.buffer = ksPluckBuffer(ctx, f);
      src.playbackRate.value = 1;
      const hp = ctx.createBiquadFilter();     // 저역 먼지 제거
      hp.type = 'highpass'; hp.frequency.value = 110;
      const body = ctx.createBiquadFilter();   // 통나무 통 울림
      body.type = 'peaking'; body.frequency.value = 210; body.Q.value = 1.1; body.gain.value = 2.5;
      const air = ctx.createBiquadFilter();    // 청량한 고역
      air.type = 'highshelf'; air.frequency.value = 3200; air.gain.value = 2.2;
      /* 피크 노이즈(Pluck transient) */
      const np = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.02), ctx.sampleRate);
      const nd = np.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * (1 - i / nd.length) * 0.5;
      const ns = ctx.createBufferSource(); ns.buffer = np;
      const nf = ctx.createBiquadFilter(); nf.type = 'highpass'; nf.frequency.value = 2400;
      const ng = ctx.createGain(); ng.gain.value = 0.10;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.115, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);

      src.connect(hp); hp.connect(body); body.connect(air); air.connect(g);
      ns.connect(nf); nf.connect(ng); ng.connect(g);
      g.connect(ctx.destination);
      src.start(t); src.stop(t + 1.35);
      ns.start(t); ns.stop(t + 0.03);
    } catch (e) { /* noop */ }
  }'''
NEW_SFX = r'''  /* v7.3 — 버튼 소리: 가벼운 뿅뿅 대신 따뜻한 스튜디오 나무 마림바/로즈 톤.
     짧고 깨끗한 감쇠(90ms) · 부드러운 저역 통과(1.8kHz) · 펜타토닉 5음 · 피크 0.28 */
  const SFX_TAP = [72, 74, 76, 79, 81];   // C 메이저 펜타토닉 (C5 D5 E5 G5 A5)
  let sfxTapIdx = 0;
  function playGuitarPluck() {
    if (!state.sfxOn) return;
    playPop.calls = (playPop.calls || 0) + 1;   // 테스트용 계수기
    const ctx = sfxAudio();
    if (!ctx) return;
    try {
      const midi = SFX_TAP[sfxTapIdx % SFX_TAP.length];
      sfxTapIdx += 1;
      const f = 440 * Math.pow(2, (midi - 69) / 12);
      const t = ctx.currentTime + 0.002;
      const out = ctx.createGain();
      out.gain.setValueAtTime(0.0001, t);
      out.gain.exponentialRampToValueAtTime(0.28, t + 0.006);
      out.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 1800; lp.Q.value = 0.6;
      /* 나무 몸통 — 기본음 + 살짝 2배음 + 아주 약한 4배음 */
      [[1, 1], [2, 0.26], [4, 0.09]].forEach(function (pair) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f * pair[0];
        g.gain.value = pair[1];
        o.connect(g); g.connect(lp);
        o.start(t); o.stop(t + 0.15);
      });
      /* 말렛이 나무를 닿는 아주 짧은 어택 */
      const np = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.012), ctx.sampleRate);
      const nd = np.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * (1 - i / nd.length) * 0.35;
      const ns = ctx.createBufferSource(); ns.buffer = np;
      const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 1400; nf.Q.value = 0.9;
      const ng = ctx.createGain(); ng.gain.value = 0.22;
      ns.connect(nf); nf.connect(ng); ng.connect(lp);
      lp.connect(out); out.connect(ctx.destination);
      ns.start(t); ns.stop(t + 0.02);
    } catch (e) { /* noop */ }
  }'''

patch('sfx warm tap', OLD_SFX, NEW_SFX)

# ---------- 13. 홈 하단 버전 문구 ----------
patch('hm-foot',
      '<div class="hm-foot">v6.3 · 📚 데일리 18강 · 🎛️ 자유 연습실 · 🥁 그루브 · 🎶 키 조절 · 🔒 잠금화면 컨트롤</div>',
      '<div class="hm-foot">v7.3 · 📚 데일리 18강 · 🎛️ 자유 연습실 · 🎤 랩 아카데미 · 🥁 필수 필인 · 🔒 잠금화면 컨트롤</div>')

io.open(P, 'w', encoding='utf-8').write(src)
print('written', orig_len, '->', len(src))
