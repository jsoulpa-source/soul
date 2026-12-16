  /* ==================================================================
     v8.1 — 🎤 4 실전 · 난이도 4단계 × 파트 3종
       1음 버티기 → 2음 이어가기 → 3음 화음 → 4음 실전 코러스
       가이드 소리 ON/OFF · 반주에 맞춰 부르고 → 점수 + 목표/내 음 그래프
     ================================================================== */
  const SAMPLE = {
    part: null,
    offs: [4, -3, 7],
    names: ['위 3도 파트', '아래 3도 파트', '5도 파트'],
    subs: ['밝은 코러스', '포근한 화음', '단단한 기둥']
  };
  const LV = { cur: 1 };
  const GUIDE = { on: true };
  const RUN = { on: false, buf: [], evs: [], perf0: 0, tAudio0: 0, dur: 0 };

  function partCards() {
    return SAMPLE.names.map((n, i) =>
      '<div class="hx-smp' + (SAMPLE.part === i ? ' on' : '') + '" data-part="' + i + '">' +
      '<div class="hx-smp-h"><b>샘플 ' + (i + 1) + '</b><span>' + n + ' · ' + SAMPLE.subs[i] + '</span></div>' +
      '<div class="hx-smp-b">' +
      '<button type="button" data-smpplay="' + i + '">🔊 내 파트 먼저 듣기</button>' +
      '<button class="primary" type="button" data-smprun="' + i + '">🎤 원음 반주에 맞춰 부르기</button>' +
      '</div></div>').join('');
  }
  function paintSamples() {
    const el = $('#hxSamples');
    if (el) el.innerHTML = partCards();
    const box = $('#hxLevels');
    if (box) {
      Array.prototype.forEach.call(box.querySelectorAll('[data-hxlv]'), b => {
        const on = +b.getAttribute('data-hxlv') === LV.cur;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    const g = $('#hxGuide');
    if (g) {
      g.classList.toggle('on', GUIDE.on);
      g.setAttribute('aria-pressed', GUIDE.on ? 'true' : 'false');
      g.innerHTML = '🔈 가이드 소리 <b>' + (GUIDE.on ? 'ON' : 'OFF') + '</b>';
    }
  }

  /* 단계별 목표 음 — 1음 버티기 / 2음 이어가기 / 3음 화음 / 4음 실전 */
  function levelEvents(L, offs, reps, t0, bd, beat) {
    const evs = [];
    for (let rep = 0; rep < reps; rep++) {
      for (let bi = 0; bi < 4; bi++) {
        const bt = t0 + (rep * 4 + bi) * bd;
        const notes = L.mel.filter(p => p[0] >= bi * 4 && p[0] < bi * 4 + 4);
        if (!notes.length) continue;
        if (LV.cur <= 1) {
          evs.push({ t: bt, midi: notes[0][1] + offs, dur: beat * 3.9, guide: true });
        } else {
          const pick = notes.slice(0, Math.min(LV.cur === 2 ? 2 : LV.cur === 3 ? 3 : 99, notes.length));
          const per = (beat * 4) / pick.length;
          pick.forEach((p, k) => evs.push({ t: bt + k * per, midi: p[1] + offs, dur: per * 0.95, guide: false }));
        }
      }
    }
    return evs;
  }

  /* 내 파트(가이드 화음)만 먼저 듣기 — 4마디 × 2번 */
  function playPart(kind) {
    if (!ctxOn()) return;
    backStop();
    SAMPLE.part = kind;
    paintSamples();
    const c = AU.ctx, beat = 60 / H.bpm, bd = beat * 4, L = loopDef();
    const offs = SAMPLE.offs[kind] || 0;
    const t0 = c.currentTime + 0.15;
    const evs = levelEvents(L, offs, 2, t0, bd, beat);
    for (let rep = 0; rep < 2; rep++) {
      for (let bi = 0; bi < 4; bi++) scheduleBar(bi, t0 + (rep * 4 + bi) * bd, beat);
    }
    evs.forEach(ev => {
      ep(ev.midi, ev.t, Math.min(1.6, ev.dur), 0.9);
      ep(ev.midi, ev.t + Math.min(ev.dur, 1.2) * 0.55, Math.min(1.2, ev.dur * 0.5), 0.55);
    });
    setFb('#hxP4Fb', '🔊 <b>' + LV_NAME() + ' · 샘플 ' + (kind + 1) + ' ' + SAMPLE.names[kind] + '</b> — 이 선을 귀로 먼저 외워 보세요');
  }
  function LV_NAME() {
    return ['1음 버티기', '2음 이어가기', '3음 화음', '4음 실전 코러스'][LV.cur - 1] || '1음 버티기';
  }

  function hzToMidi(f) { return 69 + 12 * Math.log2(f / 440); }

  /* 원음 반주 + 4박 카운트인 → 내 파트를 부르며 실시간 채점 */
  async function runPart(kind) {
    if (!ctxOn()) return;
    SAMPLE.part = kind;
    paintSamples();
    if (!MIC.on) {
      const ok = await micStart();
      if (!ok) { setFb('#hxP4Fb', '🎤 마이크를 켜야 채점할 수 있어요 — 권한을 허용해 주세요', 'warn'); return; }
    }
    backStop();
    const c = AU.ctx, beat = 60 / H.bpm, bd = beat * 4, L = loopDef();
    const offs = SAMPLE.offs[kind] || 0;
    const reps = 2;
    const t0 = c.currentTime + beat * 4 + 0.25;
    for (let i = 0; i < 4; i++) ep(79, c.currentTime + beat * i + 0.05, 0.1, 0.5);
    const evs = levelEvents(L, offs, reps, t0, bd, beat);
    for (let rep = 0; rep < reps; rep++) {
      for (let bi = 0; bi < 4; bi++) scheduleBar(bi, t0 + (rep * 4 + bi) * bd, beat);
    }
    /* 가이드 소리 ON이면 내 파트를 작게 같이 들려준다 */
    if (GUIDE.on) evs.forEach(ev => ep(ev.midi, ev.t, Math.min(1.5, ev.dur), 0.42));
    RUN.on = true;
    RUN.buf = [];
    RUN.evs = evs;
    RUN.tAudio0 = t0;
    RUN.perf0 = performance.now() + (t0 - c.currentTime) * 1000;
    RUN.dur = reps * 4 * bd;
    const res = $('#hxRunResult');
    if (res) res.innerHTML = '<div class="hx-runwait">🎤 부르는 중… 8마디가 끝나면 점수와 그래프가 나와요</div>';
    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        if (!RUN.on) return;
        setFb('#hxP4Fb', '🥁 <b>' + (i + 1) + '</b> · ' + (i === 3 ? '이제 시작!' : '준비…'));
      }, Math.max(0, (t0 - c.currentTime - beat * (4 - i)) * 1000));
    }
    setTimeout(() => {
      if (!RUN.on) return;
      RUN.on = false;
      judgeRun(kind);
    }, Math.max(200, (t0 - c.currentTime + RUN.dur + 0.2) * 1000));
  }

  function judgeRun(kind) {
    const evs = RUN.evs || [];
    const buf = (RUN.buf || []).map(x => ({ t: x[0], m: hzToMidi(x[1]) }));
    const points = evs.map((ev, i) => {
      const startPerf = RUN.perf0 + (ev.t - RUN.tAudio0) * 1000;
      const endPerf = startPerf + ev.dur * 1000;
      const got = buf.filter(x => x.t >= startPerf && x.t <= endPerf).map(x => x.m);
      let med = null;
      if (got.length) { got.sort((a, b) => a - b); med = got[Math.floor(got.length / 2)]; }
      const diff = (med == null) ? 99 : Math.abs(med - ev.midi);
      const acc = (med == null) ? 0 : (diff <= 0.5 ? 1 : diff <= 1 ? 0.55 : diff <= 2 ? 0.2 : 0);
      return { i: i, at: ev.t - RUN.tAudio0, midi: ev.midi, got: med, diff: diff, acc: acc };
    });
    const score = points.length ? Math.round(100 * points.reduce((s, p) => s + p.acc, 0) / points.length) : 0;
    const good = points.filter(p => p.diff <= 0.5).length;
    const res = $('#hxRunResult');
    if (res) res.innerHTML = runReport(score, good, points.length, points, kind);
    setFb('#hxP4Fb', '🎧 ' + LV_NAME() + ' · 샘플 ' + (kind + 1) + ' <b>' + score + '점</b> — ' + good + '/' + points.length + '개 음이 딱 맞았어요');
  }

  function runReport(score, good, total, points, kind) {
    const rank = score >= 85 ? '🏆 환상적!' : score >= 65 ? '👏 좋아요!' : score >= 40 ? '💪 가까워요' : '🌱 천천히';
    const W = 330, Hh = 132, padL = 22, padR = 8, padT = 10, padB = 16;
    const tMax = Math.max(1, points.length ? points[points.length - 1].at + 0.45 : 1);
    const vals = [];
    points.forEach(p => { vals.push(p.midi); if (p.got != null) vals.push(p.got); });
    if (!vals.length) vals.push(60, 67);
    let lo = Math.min.apply(null, vals) - 2, hi = Math.max.apply(null, vals) + 2;
    if (hi - lo < 7) { const m = (hi + lo) / 2; lo = m - 3.5; hi = m + 3.5; }
    const X = t => padL + (Math.max(0, t) / tMax) * (W - padL - padR);
    const Y = m => padT + (1 - (m - lo) / (hi - lo)) * (Hh - padT - padB);
    let svg = '<svg class="hx-chart" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="목표 화음 음정과 내가 부른 음정 그래프">';
    for (let i = 0; i <= 4; i++) {
      const y = padT + (i / 4) * (Hh - padT - padB);
      svg += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#f1eafc" stroke-width="1"/>';
    }
    let tp = '';
    points.forEach((p, i) => {
      const x1 = X(p.at), x2 = X(i + 1 < points.length ? points[i + 1].at : tMax), y = Y(p.midi);
      tp += (i === 0 ? 'M' : 'L') + x1.toFixed(1) + ' ' + y.toFixed(1) + ' L' + x2.toFixed(1) + ' ' + y.toFixed(1) + ' ';
    });
    svg += '<path d="' + tp + '" fill="none" stroke="#7c3aed" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>';
    points.forEach(p => {
      if (p.got == null) return;
      const col = p.diff <= 0.5 ? '#10b981' : p.diff <= 1 ? '#f59e0b' : '#ef4444';
      svg += '<circle cx="' + X(p.at + 0.16).toFixed(1) + '" cy="' + Y(p.got).toFixed(1) + '" r="3.4" fill="' + col + '"/>';
    });
    svg += '<text x="' + padL + '" y="' + (Hh - 3) + '" font-size="8" fill="#a79dc2" font-weight="800">0</text>';
    svg += '<text x="' + (W - padR) + '" y="' + (Hh - 3) + '" font-size="8" fill="#a79dc2" font-weight="800" text-anchor="end">' + Math.round(tMax) + '박</text>';
    svg += '</svg>';
    return '<div class="hx-run">' +
      '<div class="hx-run-h"><b>🎧 ' + LV_NAME() + ' · ' + SAMPLE.names[kind] + '</b>' +
      '<span class="hx-score">' + score + '<small>점</small></span></div>' +
      '<div class="hx-run-sub">' + rank + ' · 목표 음 <b>' + good + '/' + total + '</b>개가 딱 맞았어요</div>' +
      svg +
      '<div class="hx-run-lg"><span><i style="background:#7c3aed"></i>목표 화음</span>' +
      '<span><i style="background:#10b981"></i>딱 맞음</span><span><i style="background:#f59e0b"></i>살짝</span>' +
      '<span><i style="background:#ef4444"></i>벗어남</span></div>' +
      '</div>';
  }

