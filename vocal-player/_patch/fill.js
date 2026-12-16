  /* ===================================================================
     v7.3 — 🥁 필수 필인 (리듬 책 5페이지)
     ① 메인 리듬 1마디 → ② 마지막 박에서 필인 → ③ 다음 마디 1박(Crash) 착지.
     같은 칸에 떨어지는 모든 소리(킥·스네어·하이햇·탐·심벌)는
     언제나 같은 AudioContext 시각(t)으로 한 번에 예약한다 — 완전 동시.
     =================================================================== */
  function flEsc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* 필인 6종 — 실제 곡에서 자주 나오는 것만 */
  const FILLS = [
    {
      id: 'snare4', n: 1, em: '🥢', name: '스네어 4연타', sub: '따-다-다-다 → 1박 착지',
      bpm: 88, from: 12,
      main: { kick: [0, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
      fill: [
        { s: 12, k: 'snare', v: 0.85 }, { s: 13, k: 'snare', v: 0.95 },
        { s: 14, k: 'snare', v: 1.05 }, { s: 15, k: 'snare', v: 1.15 }
      ],
      land: [{ k: 'crash', v: 1.1 }, { k: 'kick' }],
      tip: '4박에서 시작해요. 손목은 채찍처럼 가볍게 — 마지막 타격이 끝나자마자 다음 1박에 챙! 착지.'
    },
    {
      id: 'roll16', n: 2, em: '🌊', name: '16비트 스네어 롤', sub: '4박부터 16분음표로 굴리기',
      bpm: 84, from: 8,
      main: { kick: [0, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
      fill: [
        { s: 8, k: 'snare', v: 0.5 }, { s: 9, k: 'snare', v: 0.56 }, { s: 10, k: 'snare', v: 0.62 },
        { s: 11, k: 'snare', v: 0.7 }, { s: 12, k: 'snare', v: 0.8 }, { s: 13, k: 'snare', v: 0.9 },
        { s: 14, k: 'snare', v: 1.0 }, { s: 15, k: 'snare', v: 1.15 }
      ],
      land: [{ k: 'crash', v: 1.1 }, { k: 'kick' }],
      tip: '롤은 3박부터 조금씩 크게 — 16칸을 빠짐없이 굴리고, 마지막 타격 뒤 1박에 챙!'
    },
    {
      id: 'tomdown', n: 3, em: '🪘', name: '탐탐 하행 캐스케이드', sub: '하이탐 → 미들탐 → 로우탐 → 1박',
      bpm: 90, from: 12,
      main: { kick: [0, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
      fill: [
        { s: 12, k: 'tom3', v: 1.0 }, { s: 13, k: 'tom2', v: 1.05 },
        { s: 14, k: 'tom1', v: 1.1 }, { s: 15, k: 'tom1', v: 1.15 }
      ],
      land: [{ k: 'crash', v: 1.1 }, { k: 'kick', v: 1.05 }],
      tip: '높은 탐에서 낮은 탐으로 — 몸이 아래로 내려가는 느낌. 마지막 탐이 끝나면 바로 1박 착지.'
    },
    {
      id: 'rnbbreak', n: 4, em: '💫', name: 'R&B 브레이크 + 심벌', sub: '한 박 쉬고 → 스네어 크레센도',
      bpm: 76, from: 8,
      main: { kick: [0, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
      fill: [
        { s: 12, k: 'snare', v: 0.8 }, { s: 13, k: 'snare', v: 0.55 },
        { s: 14, k: 'snare', v: 1.0 }, { s: 15, k: 'snare', v: 1.15 }
      ],
      land: [{ k: 'crash', v: 0.95 }, { k: 'kick', v: 0.95 }],
      tip: '3박은 비워 두는 게 포인트! 조용해진 공간에서 스네어가 다시 올라오고, 1박에 심벌로 풀어 줘요.'
    },
    {
      id: 'hiphop', n: 5, em: '🎧', name: '힙합 엇박 스네어 + 킥', sub: '엇박으로 튕기고 1박에 착지',
      bpm: 88, from: 10,
      main: { kick: [0, 8, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
      fill: [
        { s: 11, k: 'snare', v: 0.9 }, { s: 12, k: 'kick', v: 1.05 }, { s: 13, k: 'snare', v: 1.0 },
        { s: 14, k: 'kick', v: 0.9 }, { s: 15, k: 'snare', v: 0.7 }
      ],
      land: [{ k: 'crash', v: 1.05 }, { k: 'kick' }],
      tip: '스네어는 & 자리, 킥은 그 사이 — 두 발이 엇갈리며 앞으로 나가는 느낌. 마지막 스네어는 살짝 여려야 착지가 살아나요.'
    },
    {
      id: 'trap808', n: 6, em: '🔥', name: '트랩 하이햇 롤 + 808 드롭', sub: '롤 → 808로 떨어지며 착지',
      bpm: 124, from: 8,
      main: {
        kick: [0, 10], snare: [8],
        hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
      },
      fill: [
        { s: 8, k: 'hat', v: 0.7 }, { s: 9, k: 'hat', v: 0.75 }, { s: 10, k: 'hat', v: 0.8 },
        { s: 11, k: 'hat', v: 0.86 }, { s: 12, k: 'hat', v: 0.92 }, { s: 13, k: 'hat', v: 0.98 },
        { s: 14, k: 'hat', v: 1.05 }, { s: 15, k: 'hat', v: 1.12 },
        { s: 15, k: '808', v: 0.9 }
      ],
      land: [{ k: 'crash', v: 1.0 }, { k: '808', v: 1.15 }],
      tip: '하이햇 롤로 긴장을 쌓고, 4박 끝에서 808이 떨어지며 다음 마디 1박에 착지 — 트랩의 기본 낙하예요.'
    }
  ];

  const FL = {
    cur: null, on: false, loop: false, spd: 0.85, t0: 0, sd: 0.12, dur: 0, i: 0,
    timer: 0, raf: 0, events: [], bus: null, last: -99
  };

  function flCode(k) {
    return k === 'kick' ? 'k' : k === 'snare' ? 's' : k === 'hat' ? 'h' :
      (k === 'tom1' || k === 'tom2' || k === 'tom3') ? 't' : k === 'crash' ? 'c' : k === '808' ? 'b' : 'h';
  }
  function flMap(list) {
    const m = {};
    (list || []).forEach(h => { if (m[h.s]) m[h.s].push(h.k); else m[h.s] = [h.k]; });
    return m;
  }
  function flMainMap(main) {
    const m = {};
    (main.kick || []).forEach(s => { (m[s] = m[s] || []).push('kick'); });
    (main.snare || []).forEach(s => { (m[s] = m[s] || []).push('snare'); });
    (main.hat || []).forEach(s => { (m[s] = m[s] || []).push('hat'); });
    return m;
  }
  function flBarMap(f, bar) {
    const main = f.main || {};
    if (bar === 0) return flMainMap(main);
    const m = {};
    const add = (s, k) => { (m[s] = m[s] || []).push(k); };
    (main.kick || []).forEach(s => { if (s < f.from) add(s, 'kick'); });
    (main.snare || []).forEach(s => { if (s < f.from) add(s, 'snare'); });
    (main.hat || []).forEach(s => { if (s < f.from) add(s, 'hat'); });
    if (bar === 1) {
      (f.fill || []).forEach(h => add(h.s, h.k));
    } else {
      (f.land || [{ k: 'crash' }, { k: 'kick' }]).forEach(h => add(0, h.k));
      (main.hat || []).forEach(s => { if (s > 0 && s < f.from) add(s, 'hat'); });
    }
    return m;
  }
  function flCells(bar, map, f) {
    let out = '';
    for (let s = 0; s < 16; s++) {
      const arr = map[s] || [];
      const zone = bar === 1 && s >= f.from;
      let dots = arr.slice(0, 2).map(k => '<u class="' + flCode(k) + '"></u>').join('');
      if (arr.length > 2) dots += '<u class="' + flCode(arr[2]) + '"></u>';
      out += '<i class="fl-c' + (zone ? ' zone' : '') + '" data-bar="' + bar + '" data-step="' + s + '">' + dots + '</i>';
    }
    return out;
  }

  function flPaintRows() {
    const host = $('#flRows');
    if (!host || !FL.cur) return;
    const f = FL.cur;
    host.innerHTML =
      '<div class="fl-row"><span class="fl-lb">1마디<em>메인</em></span>' +
      '<div class="fl-grid">' + flCells(0, flBarMap(f, 0), f) + '</div></div>' +
      '<div class="fl-row"><span class="fl-lb">2마디<em>필인</em></span>' +
      '<div class="fl-grid">' + flCells(1, flBarMap(f, 1), f) + '</div></div>' +
      '<div class="fl-row"><span class="fl-lb">3마디<em>착지</em></span>' +
      '<div class="fl-grid">' + flCells(2, flBarMap(f, 2), f) + '</div></div>';
  }

  function flPaint() {
    const list = $('#flList');
    if (list) {
      list.innerHTML = FILLS.map(f =>
        '<button class="fl-item' + (FL.cur && FL.cur.id === f.id ? ' on' : '') + '" type="button" data-fill="' + f.id + '">' +
        '<span class="em" aria-hidden="true">' + f.em + '</span>' +
        '<span class="tx"><b>' + f.n + '. ' + flEsc(f.name) + '</b><span>' + flEsc(f.sub) + '</span></span>' +
        '<span class="go">▶</span></button>').join('');
    }
    const st = $('#flStage');
    if (st) st.hidden = !FL.cur;
    if (!FL.cur) return;
    const em = $('#flEm'), ti = $('#flTitle'), sb = $('#flSub'), tp = $('#flTip'), fav = $('#flFav');
    if (em) em.textContent = FL.cur.em;
    if (ti) ti.textContent = FL.cur.name;
    if (sb) sb.textContent = FL.cur.sub;
    if (tp) tp.textContent = FL.cur.tip || '';
    if (fav) {
      fav.setAttribute('data-fav', 'fill:' + FL.cur.id);
      fav.setAttribute('data-ftitle', FL.cur.name);
      fav.setAttribute('data-fsub', FL.cur.sub + ' · 필인');
      fav.setAttribute('aria-label', FL.cur.name + ' 즐겨찾기');
    }
    flPaintRows();
    flPaintBtn();
    if (window.YHFav) YHFav.refresh();
  }

  function flPaintBtn() {
    const play = $('#flPlay'), stop = $('#flStop');
    if (play) play.textContent = FL.on ? '▶ 다시 듣기' : '▶ 3마디 듣기';
    if (stop) stop.disabled = !FL.on;
  }

  function flBuild(f, spd) {
    if (!A.ctx) return null;
    const bpm = Math.max(40, Math.round(f.bpm * (spd || 1)));
    const sd = (60 / bpm) / 4;
    const t0 = A.ctx.currentTime + 0.22;
    const ev = [];
    const put = (bar, s, k, v) => ev.push({ t: t0 + (bar * 16 + s) * sd, bar: bar, s: s, k: k, v: v == null ? 1 : v });
    const main = f.main || {};
    (main.kick || []).forEach(s => put(0, s, 'kick'));
    (main.snare || []).forEach(s => put(0, s, 'snare'));
    (main.hat || []).forEach(s => put(0, s, 'hat'));
    (main.kick || []).forEach(s => { if (s < f.from) put(1, s, 'kick'); });
    (main.snare || []).forEach(s => { if (s < f.from) put(1, s, 'snare'); });
    (main.hat || []).forEach(s => { if (s < f.from) put(1, s, 'hat'); });
    (f.fill || []).forEach(h => put(1, h.s, h.k, h.v));
    (f.land || [{ k: 'crash' }, { k: 'kick' }]).forEach(h => put(2, 0, h.k, h.v));
    (main.hat || []).forEach(s => { if (s > 0 && s < f.from) put(2, s, 'hat', 0.7); });
    ev.sort((a, b) => a.t - b.t);
    return { events: ev, sd: sd, dur: 48 * sd, t0: t0, bpm: bpm };
  }

  function flTick() {
    if (!FL.on || !A.ctx) return;
    const c = A.ctx;
    while (FL.i < FL.events.length && FL.events[FL.i].t < c.currentTime + 0.3) {
      const e = FL.events[FL.i++];
      hit(e.k, e.t, e.v, FL.bus);
    }
    if (FL.i >= FL.events.length && FL.loop) {
      FL.events.forEach(e => { e.t += FL.dur; });
      FL.i = 0;
    }
  }

  function flFrame() {
    if (!FL.on || !A.ctx) return;
    const rel = A.ctx.currentTime - FL.t0;
    const idx = Math.floor(rel / FL.sd);
    if (idx !== FL.last) {
      FL.last = idx;
      const k = ((idx % 48) + 48) % 48;
      const bar = Math.floor(k / 16), step = k % 16;
      $$('#flRows .fl-c').forEach(c => {
        c.classList.toggle('cur', +c.dataset.bar === bar && +c.dataset.step === step);
      });
    }
    if (!FL.loop && rel > FL.dur + 0.25) { flStop(); return; }
    FL.raf = requestAnimationFrame(flFrame);
  }

  function flStop() {
    FL.on = false;
    if (FL.timer) { clearInterval(FL.timer); FL.timer = 0; }
    if (FL.raf) { cancelAnimationFrame(FL.raf); FL.raf = 0; }
    const b = FL.bus; FL.bus = null;
    FL.last = -99;
    $$('#flRows .fl-c.cur').forEach(c => c.classList.remove('cur'));
    if (b && A.ctx) {
      try {
        b.gain.cancelScheduledValues(A.ctx.currentTime);
        b.gain.setValueAtTime(b.gain.value, A.ctx.currentTime);
        b.gain.exponentialRampToValueAtTime(0.0001, A.ctx.currentTime + 0.06);
      } catch (e) { /* noop */ }
      setTimeout(() => { try { b.disconnect(); } catch (e) { /* noop */ } }, 220);
    }
    flPaintBtn();
  }

  function flStartNow() {
    if (!FL.cur) return;
    flStop();
    const b = flBuild(FL.cur, FL.spd);
    if (!b) return;
    FL.events = b.events; FL.sd = b.sd; FL.dur = b.dur; FL.t0 = b.t0; FL.i = 0; FL.last = -99;
    FL.bus = A.ctx.createGain();
    FL.bus.gain.value = 0.95;
    FL.bus.connect(A.drum || A.master);
    FL.on = true;
    FL.timer = setInterval(flTick, 25);
    flTick();
    FL.raf = requestAnimationFrame(flFrame);
    flPaintBtn();
  }
  function flStart() {
    if (!FL.cur) return;
    ctxReady(flStartNow);
  }

  /* ⭐ 즐겨찾기 반복용 — 3마디를 한 번에 예약하고, 멈출 땐 버스를 끊는다 */
  function flPreview(spec) {
    const id = spec && spec.fill;
    const f = FILLS.filter(x => x.id === id)[0] || FL.cur || FILLS[0];
    if (!f) return null;
    const ctx = ensureCtx();
    if (!ctx) return null;
    flStop();
    const b = flBuild(f, 1);
    if (!b) return null;
    const bus = ctx.createGain();
    bus.gain.value = 0.95;
    bus.connect(A.drum || A.master);
    b.events.forEach(e => hit(e.k, e.t, e.v, bus));
    return {
      dur: b.dur + 0.15,
      stop: () => { try { bus.disconnect(); } catch (e) { /* noop */ } }
    };
  }

  function flOpen(id) {
    const f = FILLS.filter(x => x.id === id)[0];
    if (!f) return;
    bookGo(5, { force: true });
    FL.cur = f;
    flPaint();
  }

  function flWire() {
    const host = $('#rtP5');
    if (!host) return;
    host.addEventListener('click', e => {
      const item = e.target.closest('[data-fill]');
      if (item) {
        const f = FILLS.filter(x => x.id === item.dataset.fill)[0];
        if (f) { FL.cur = f; flPaint(); flStart(); }
        return;
      }
      if (e.target.closest('#flPlay')) { flStart(); return; }
      if (e.target.closest('#flStop')) { flStop(); return; }
      const lp = e.target.closest('#flLoop');
      if (lp) {
        FL.loop = !FL.loop;
        lp.classList.toggle('on', FL.loop);
        lp.setAttribute('aria-pressed', FL.loop ? 'true' : 'false');
        lp.textContent = FL.loop ? '🔁 반복 중' : '🔁 반복';
        return;
      }
      const sp = e.target.closest('[data-flspd]');
      if (sp) {
        FL.spd = parseFloat(sp.dataset.flspd) || 1;
        $$('#flSpd [data-flspd]').forEach(x => x.classList.toggle('on', x === sp));
        if (FL.on) flStart();
      }
    });
    const back = $('#rtP5Prev');
    if (back) back.addEventListener('click', () => bookGo(4, { back: true }));
  }

  function flInit() {
    flPaint();
    flWire();
    /* 다른 모듈(⭐ 즐겨찾기 반복)이 같은 필인을 울릴 수 있게 열어 둔다 */
    if (window.VP) {
      VP.fill = {
        open: flOpen,
        preview: flPreview,
        play: flStart,
        stop: flStop,
        list: () => FILLS.map(f => ({ id: f.id, name: f.name, from: f.from, bpm: f.bpm })),
        state: () => ({ on: FL.on, cur: FL.cur ? FL.cur.id : null, loop: FL.loop, spd: FL.spd, page: BOOK.page })
      };
    }
  }
