import io, sys, os, re

P = 'work/soul/vocal-player/index.html'
src = io.open(P, encoding='utf-8').read()
orig_len = len(src)

def patch(name, old, new, count=1):
    global src
    n = src.count(old)
    if n != count:
        raise SystemExit('PATCH FAIL [%s]: found %d (expected %d)\n---\n%s' % (name, n, count, old[:300]))
    src = src.replace(old, new, count)
    print('ok', name)

def read(p):
    return io.open(p, encoding='utf-8').read()

# ---------- 1. head meta build ----------
patch('meta build',
      '<meta name="build" content="vocal-player-v6.3-2026-11-30-lab-v63-popup">\n'
      '<meta name="app-build" content="vocal-player-v6.3-2026-11-30-lab-v63-popup">',
      '<meta name="build" content="vocal-player-v7.2-2026-11-30-fav-loop">\n'
      '<meta name="app-build" content="vocal-player-v7.2-2026-11-30-fav-loop">')

# ---------- 2. buildTag ----------
patch('buildTag', '<span class="buildtag" id="buildTag">v7.1</span>',
      '<span class="buildtag" id="buildTag">v7.2</span>')

# ---------- 3. CSS ----------
patch('css',
      '@media (max-width:380px){ .rt-groove .rt-gvhint{display:none} }\n</style>',
      '@media (max-width:380px){ .rt-groove .rt-gvhint{display:none} }\n\n' + read('work/soul/vocal-player/_patch/fav.css') + '</style>')

# ---------- 4. switch under pager ----------
patch('switch',
      '    <button class="tabbtn" id="tabPractice" role="tab" aria-selected="false" data-page="1"><i>🎤</i> 연습</button>\n  </nav>\n',
      '    <button class="tabbtn" id="tabPractice" role="tab" aria-selected="false" data-page="1"><i>🎤</i> 연습</button>\n  </nav>\n' + read('work/soul/vocal-player/_patch/switch.html'))

# ---------- 5. favRoot screen ----------
patch('favroot',
      '  <!-- 두 페이지 어디서든 바로 쓸 수 있게 페이지 밖에 둔다 (inert 영향 없음) -->',
      read('work/soul/vocal-player/_patch/root.html') + '\n  <!-- 두 페이지 어디서든 바로 쓸 수 있게 페이지 밖에 둔다 (inert 영향 없음) -->')

# ---------- 6. YHFav core script ----------
patch('core.js',
      '<div class="app" id="app">\n',
      '<script>\n' + read('work/soul/vocal-player/_patch/core.js') + '</script>\n<div class="app" id="app">\n')

# ---------- 7. rhythm lesson header star ----------
patch('rt lesson star',
      '      <button class="rt-pill" id="rtLHome" type="button">🏠</button>',
      '      <button class="rt-pill" id="rtLHome" type="button">🏠</button>\n'
      '      <button class="fav-star rt-fav" id="rtFavBtn" type="button" data-fav="r:pop" data-ftitle="팝 · 발라드" data-fsub="8비트 기본 · 84 BPM" aria-label="이 리듬 즐겨찾기">☆</button>')

# ---------- 8a. rhythm preview engine ----------
patch('rhythm preview',
      '  /* ---------------- 시작 ---------------- */\n  function init() {\n    wire();\n    renderHub();',
      '''  /* ===================================================================
     v7.2 — ⭐ 즐겨찾기 반복용 미리듣기
     화면(그리드) 없이 장르 패턴 한 벌을 그대로 울린다. 끝나면 알려 준다.
     =================================================================== */
  let PVTIMER = 0;
  function pvStop() {
    if (PVTIMER) { clearInterval(PVTIMER); PVTIMER = 0; }
  }
  function preview(packId, o) {
    o = o || {};
    const pack = PACKS.filter(x => x.id === packId)[0];
    if (!pack) return null;
    const ctx = ensureCtx();
    if (!ctx) return null;
    pvStop();
    if (A.playing) stopAudio();
    const speed = Math.max(0.4, Math.min(1.6, o.speed || 1));
    const lv = LEVELS2[Math.max(0, Math.min(2, (o.level || 3) - 1))] || LEVELS2[2];
    const bpm = Math.max(35, Math.round(pack.bpm * speed * lv.mul));
    const stepDur = (60 / bpm) / (pack.steps === 12 ? 3 : 4);
    const cycles = Math.max(1, Math.min(4, o.cycles || 2));
    const t0 = ctx.currentTime + 0.12;
    for (let c = 0; c < cycles; c++) {
      for (let i = 0; i < pack.steps; i++) {
        const t = t0 + (c * pack.steps + i) * stepDur;
        lv.tracks.forEach(id => {
          if ((pack.pat[id] || []).indexOf(i) >= 0) hit(id, t, 1);
        });
      }
    }
    return { dur: cycles * pack.steps * stepDur + 0.3, stop: pvStop };
  }

  /* ---------------- 시작 ---------------- */
  function init() {
    wire();
    renderHub();''')

# ---------- 8b. rhythm preview export ----------
patch('rhythm export',
      "        play: () => startAudio(0), stop: stopAudio,",
      "        play: () => startAudio(0), stop: stopAudio,\n        preview: (packId, o) => preview(packId, o),")

# ---------- 8c. rhythm hub card star ----------
patch('rhythm hub star',
      "        '<span class=\"gcard-stars\">' + badgeText(pr) + '</span>';",
      "        '<span class=\"gcard-stars\">' + badgeText(pr) + '</span>' +\n"
      "        '<span class=\"fav-star\" role=\"button\" tabindex=\"0\" data-fav=\"r:' + p.id + '\"' +\n"
      "          ' data-ftitle=\"' + p.emoji + ' ' + p.name + '\" data-fsub=\"' + p.tag + ' · ' + p.bpm + ' BPM\"' +\n"
      "          ' aria-label=\"' + p.name + ' 즐겨찾기\">☆</span>';")

patch('rhythm hub refresh',
      "      card.appendChild(stepsEl);\n      host.appendChild(card);\n    });\n  }\n\n  function updateCardBadge() {",
      "      card.appendChild(stepsEl);\n      host.appendChild(card);\n    });\n    if (window.YHFav) YHFav.refresh();\n  }\n\n  function updateCardBadge() {")

# ---------- 8d. openLesson star sync ----------
patch('rhythm openLesson star',
      "    renderLessonSongs(p);\n    buildGrid();\n    renderStepUI();\n    setStep(S.step);\n  }",
      "    renderLessonSongs(p);\n    buildGrid();\n    renderStepUI();\n    setStep(S.step);\n"
      "    const rtFb = $('#rtFavBtn');\n"
      "    if (rtFb) {\n"
      "      rtFb.setAttribute('data-fav', 'r:' + p.id);\n"
      "      rtFb.setAttribute('data-ftitle', p.emoji + ' ' + p.name);\n"
      "      rtFb.setAttribute('data-fsub', p.tag + ' · ' + p.bpm + ' BPM');\n"
      "    }\n"
      "    if (window.YHFav) YHFav.refresh();\n  }")

# ---------- 9a. harmony melisma item star ----------
patch('mel item star',
      "      '<span class=\"mi-tx\"><b>' + esc(m.name) + '</b><span>' + esc(m.desc) + '</span></span>' +\n"
      "      '<span class=\"mi-go\">▶ 듣기</span></button>';",
      "      '<span class=\"mi-tx\"><b>' + esc(m.name) + '</b><span>' + esc(m.desc) + '</span></span>' +\n"
      "      '<span class=\"fav-star inline\" role=\"button\" tabindex=\"0\" data-fav=\"' +\n"
      "        (kind === 'rnb' ? 'mn:' + i : 'm:' + H.mel + ':' + i) + '\"' +\n"
      "        ' data-ftitle=\"' + esc(m.name) + '\"' +\n"
      "        ' data-fsub=\"' + esc(kind === 'rnb' ? '🔥 R&B 명인 런' : '✨ 멜리즈마 · ' + (CHORDS[H.mel] ? CHORDS[H.mel].label : 'Major')) + '\"' +\n"
      "        ' aria-label=\"즐겨찾기\">☆</span>' +\n"
      "      '<span class=\"mi-go\">▶ 듣기</span></button>';")

# ---------- 9b. harmony paintMelisma refresh ----------
patch('melisma refresh',
      "    paintMelJudge();\n    paintSongsShared();\n  }\n\n  function melRunList()",
      "    paintMelJudge();\n    paintSongsShared();\n    if (window.YHFav) YHFav.refresh();\n  }\n\n  function melRunList()")

# ---------- 9c. harmony preview engine ----------
harmony_preview = '''  /* ===================================================================
     v7.2 — ⭐ 즐겨찾기 반복용 미리듣기 (화음 · 3·5도 · 멜리즈마 런)
     화음 화면의 키 조절(반음, H.key)을 그대로 따라 소리 낸다.
     =================================================================== */
  const FVBUS = { bus: null };
  function fvSilence() {
    if (!FVBUS.bus) return;
    const b = FVBUS.bus;
    FVBUS.bus = null;
    try {
      const c = AU.ctx;
      if (c) {
        b.gain.cancelScheduledValues(c.currentTime);
        b.gain.setValueAtTime(b.gain.value, c.currentTime);
        b.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.08);
      }
    } catch (e) { /* noop */ }
    setTimeout(() => { try { b.disconnect(); } catch (e) { /* noop */ } }, 300);
  }
  function preview(spec, o) {
    spec = spec || {};
    o = o || {};
    const ctx = ctxOn();
    if (!ctx) return null;
    if (BACK.on) { try { backStop(); } catch (e) { /* noop */ } }
    if (HOLD.on) { try { holdStop(); } catch (e) { /* noop */ } }
    fvSilence();
    const speed = Math.max(0.5, Math.min(1.5, o.speed || 1));
    const base = 60 + (H.key || 0);
    const bus = ctx.createGain();
    bus.gain.value = 1;
    bus.connect(AU.master);
    FVBUS.bus = bus;
    const t0 = ctx.currentTime + 0.1;
    const kind = spec.type || 'chord';
    let dur = 2.4;
    if (kind === 'root') {
      const d = 1.5 / speed;
      ep(base, t0, d, 1, bus);
      pad([base], t0, d, 0.6, bus);
      dur = d + 0.4;
    } else if (kind === 'interval') {
      const iv = +spec.interval || 4;
      const hold = 0.95 / speed;
      const n1 = base, n2 = base + iv;
      ep(n1, t0, hold, 1, bus); pad([n1], t0, hold, 0.6, bus);
      ep(n2, t0 + hold, hold, 1, bus); pad([n2], t0 + hold, hold, 0.55, bus);
      const tt = t0 + hold * 2;
      ep(n1, tt, 1.5 / speed, 0.9, bus); ep(n2, tt, 1.5 / speed, 0.9, bus);
      pad([n1, n2], tt, 1.5 / speed, 0.8, bus);
      dur = hold * 2 + 1.5 / speed + 0.25;
    } else if (kind === 'melisma') {
      const rnb = (spec.rnb != null);
      const list = rnb ? MEL_RNB : (MEL[spec.chord] || MEL.maj);
      const idx = Math.max(0, Math.min((spec.idx | 0) || 0, list.length - 1));
      const m = list[idx];
      if (!m) { fvSilence(); return null; }
      const step = 0.72 / speed;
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
        ep(base + n[0], t0 + at, d, vel, bus);
        last = Math.max(last, at + d);
      });
      pad(chordMidis(base, spec.chord || H.mel, {}), t0 + last + 0.15, 1.2, 0.5, bus);
      dur = last + 1.1;
    } else {
      const ch = spec.chord || 'maj';
      const tones = chordMidis(base, ch, { 1: true, 3: true, 5: true, 7: true, 9: true });
      if (!tones.length) { fvSilence(); return null; }
      const order = (spec.dir === 'down') ? tones.slice().reverse() : tones;
      const N = 0.9 / speed;
      order.forEach((m, i) => { ep(m, t0 + i * N, N * 0.95, 0.95, bus); });
      const bt = t0 + order.length * N;
      order.forEach(m => { ep(m, bt, 1.5 / speed, 0.9, bus); });
      pad(order, bt, 1.5 / speed, 0.8, bus);
      dur = order.length * N + 1.5 / speed + 0.25;
    }
    return { dur: dur, stop: fvSilence };
  }

'''
patch('harmony preview',
      '  function init() {\n    paintKeys();',
      harmony_preview + '  function init() {\n    paintKeys();')

patch('harmony export',
      "      playRoot: p1Play, both: p2Both, arp: p3Arp, all: p3All,",
      "      playRoot: p1Play, both: p2Both, arp: p3Arp, all: p3All,\n      preview: (spec, o) => preview(spec, o),")

# ---------- 10. daily cards: star + refresh ----------
old_daily = """      return '<div class="dl-card' + (done ? ' done' : '') + '" data-n="' + L.n + '">' +
        '<button class="dl-main" type="button" data-open="' + L.n + '" aria-label="' + L.n + '강 ' + L.title + (L.read ? ' 읽기' : ' 시작') + '">' +
          '<span class="dl-num">' + (done ? '✓' : L.n) + '</span>' +
          '<span class="dl-tx"><b>' + L.n + '강 · ' + L.title + '</b><span>' + L.sub + '</span>' + tag + '</span>' +
          '<span class="dl-min">' + L.min + '분</span>' +
        '</button>' +
        '<button class="dl-check" type="button" data-check="' + L.n + '" aria-pressed="' + (done ? 'true' : 'false') +
          '" aria-label="' + L.n + '강 완료 표시">✓</button>' +
        '</div>';"""
new_daily = """      const favId = DL.track === 'rhythm' ? 'dr:' + L.n : (DL.track === 'harmony' ? 'dh:' + L.n : '');
      const favStar = favId
        ? '<button class="dl-fav" type="button" data-fav="' + favId + '"' +
            ' data-ftitle="' + (DL.track === 'rhythm' ? '리듬 ' : '화음 ') + L.n + '강 · ' + L.title + '"' +
            ' data-fsub="' + L.sub + '" aria-label="' + L.n + '강 즐겨찾기">☆</button>'
        : '';
      return '<div class="dl-card' + (done ? ' done' : '') + '" data-n="' + L.n + '">' +
        '<button class="dl-main" type="button" data-open="' + L.n + '" aria-label="' + L.n + '강 ' + L.title + (L.read ? ' 읽기' : ' 시작') + '">' +
          '<span class="dl-num">' + (done ? '✓' : L.n) + '</span>' +
          '<span class="dl-tx"><b>' + L.n + '강 · ' + L.title + '</b><span>' + L.sub + '</span>' + tag + '</span>' +
          '<span class="dl-min">' + L.min + '분</span>' +
        '</button>' +
        '<div class="dl-act">' + favStar +
          '<button class="dl-check" type="button" data-check="' + L.n + '" aria-pressed="' + (done ? 'true' : 'false') +
            '" aria-label="' + L.n + '강 완료 표시">✓</button>' +
        '</div>' +
        '</div>';"""
patch('daily star', old_daily, new_daily)

patch('daily refresh',
      "        '</div>';\n    }).join('');\n    paintProgress();\n  }",
      "        '</div>';\n    }).join('');\n    if (window.YHFav) YHFav.refresh();\n    paintProgress();\n  }")

# ---------- 11. player media refresh export ----------
patch('media refresh export',
      "    stopPlayer: stopPlayerNow,",
      "    stopPlayer: stopPlayerNow,\n    mediaRefresh: () => { try { setupMediaSession(); } catch (e) { /* noop */ } },")

# ---------- 12. favorites UI script ----------
patch('ui.js',
      '<!-- ===================== v6.1 · 🔐 VIP 비밀 발성 연구실',
      '<script>\n' + read('work/soul/vocal-player/_patch/ui.js') + '</script>\n\n<!-- ===================== v6.1 · 🔐 VIP 비밀 발성 연구실')

io.open(P, 'w', encoding='utf-8').write(src)
print('written', orig_len, '->', len(src))
