/* =====================================================================
   v7.4 · 🏆 루피 〈OTL〉 실전 미션  (랩 아카데미 LV.6 다음)
   ① 🔍 곡 해부 — 5구간 · 줄마다 붙은 6단계 기술 태그 · 0.6x~1.0x
   ② 🔥 실전 원테이크 — 음절마다 ms 판정 · 콤보 · 정확도(다이아몬드 반영)
   ⚠️ 음원은 앱에 담지 않는다. 가진 파일이 있으면 기기에서 직접 골라 쓴다.
   ===================================================================== */
(function () {
  'use strict';

  var D = window.__OTL74 || { sections: [], bpm: 132 };
  var BPM = D.bpm || 132;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ---------------- 저장 ---------------- */
  var KEY = 'yhOtlV74';
  var ST = { best: 0, runs: 0, sec: {}, at: 0 };
  try {
    var o = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (o && typeof o === 'object') {
      ST.best = Math.max(0, Math.min(100, +o.best || 0));
      ST.runs = Math.max(0, +o.runs || 0);
      ST.sec = (o.sec && typeof o.sec === 'object') ? o.sec : {};
    }
  } catch (e) { /* noop */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { /* noop */ } }

  var O = { part: 1, sec: 'hook', sec2: 'hook', rate: 0.85, el: null, url: '', name: '' };
  var RUN = {
    on: false, kind: '', t0: 0, from: 0, dur: 0, bus: null, timer: 0, raf: 0,
    targets: [], i: 0, stats: null, started: false, secs: [], sel: '', rate: 0.85
  };

  function secOf(id) {
    for (var i = 0; i < D.sections.length; i++) { if (D.sections[i].id === id) return D.sections[i]; }
    return D.sections[0];
  }
  function secsOf(id) { return id === 'all' ? D.sections.slice() : [secOf(id)]; }

  /* ---------------- 소리 ---------------- */
  function audio() {
    var V = window.VP && window.VP.rhythm;
    if (!V || typeof V.ctx !== 'function' || typeof V.hit !== 'function') return null;
    var c = V.ctx();
    if (!c) return null;
    var e = V.engine ? V.engine() : null;
    return { ctx: c, hit: V.hit, drum: e ? e.drum : null, master: e ? e.master : null };
  }
  function makeBus(a) {
    var bus = a.ctx.createGain();
    bus.gain.value = 0.95;
    bus.connect(a.drum && a.drum.connect ? a.drum : a.master);
    return bus;
  }
  function dropBus(bus) {
    if (!bus) return;
    var a = audio();
    if (a && a.ctx) {
      try {
        bus.gain.cancelScheduledValues(a.ctx.currentTime);
        bus.gain.setValueAtTime(bus.gain.value, a.ctx.currentTime);
        bus.gain.exponentialRampToValueAtTime(0.0001, a.ctx.currentTime + 0.08);
      } catch (e) { /* noop */ }
    }
    setTimeout(function () { try { bus.disconnect(); } catch (e) { /* noop */ } }, 260);
  }

  /* 132 BPM 붐뱁 · 트랩 맛 비트 — 음원 없이도 박을 잡을 수 있게 */
  function beat(a, bus, t0, dur, rate) {
    var bd = (60 / BPM) / rate, t = t0, i = 0, end = t0 + dur + 0.12;
    for (; t < end; t += bd) {
      var b = i % 4;
      a.hit('hat', t, 1.0, bus);
      a.hit('hat', t + bd / 2, 0.6, bus);
      if (b === 0 || b === 2) a.hit('kick', t, 1.05, bus);
      if (b === 1 || b === 3) a.hit('snare', t, 0.95, bus);
      i++;
    }
  }

  function stopAll() {
    RUN.on = false;
    if (RUN.timer) { clearInterval(RUN.timer); RUN.timer = 0; }
    if (RUN.raf) { cancelAnimationFrame(RUN.raf); RUN.raf = 0; }
    var b = RUN.bus; RUN.bus = null;
    dropBus(b);
    if (O.el) { try { O.el.pause(); } catch (e) { /* noop */ } }
    paintBtns();
  }

  /* ---------------- ① 곡 해부 · 한 줄 미리 듣기 ---------------- */
  function playLine(secId, li) {
    var a = audio();
    if (!a) { toast('소리는 ▶ 시작을 누르면 켜져요'); return; }
    var sec = secOf(secId), ln = sec.lines[li];
    if (!ln) return;
    stopAll();
    var rate = O.rate;
    var first = ln.n[0][0], last = ln.n[ln.n.length - 1][0];
    var lineDur = (last - first) / 1000 / rate + 0.5;
    var ci = (60 / BPM) / rate;                    /* 한 박 카운트 */
    var t0 = a.ctx.currentTime + 0.22;
    var start = t0 + ci;
    var bus = makeBus(a);

    if (O.el && O.url) {
      try {
        O.el.pause();
        O.el.currentTime = Math.max(0, first / 1000 - 0.08);
        O.el.playbackRate = rate;
        O.el.play();
      } catch (e) { /* noop */ }
    } else {
      beat(a, bus, t0, ci + lineDur, rate);
      ln.n.forEach(function (n) {
        a.hit('hat', start + (n[0] - first) / 1000 / rate, 0.85, bus);
      });
    }

    var row = $('.otl-ln[data-s="' + sec.id + '"][data-li="' + li + '"]');
    $$('.otl-ln').forEach(function (x) { x.classList.remove('on'); });
    if (row) row.classList.add('on');

    var t0perf = performance.now();
    void t0perf;
    function tick() {
      var rel = a.ctx.currentTime - start;          /* 줄 시작 이후 경과(초) */
      var ms = first + rel * 1000 * rate;
      var cur = -1;
      for (var i = 0; i < ln.n.length; i++) { if (ln.n[i][0] <= ms + 30) cur = i; }
      if (row) {
        $$('.otl-syl', row).forEach(function (sp, k) { sp.classList.toggle('cur', k === cur); });
      }
      if (rel < lineDur + 0.1) RUN.raf = requestAnimationFrame(tick);
      else if (row) {
        $$('.otl-syl', row).forEach(function (sp) { sp.classList.remove('cur'); });
        row.classList.remove('on');
        dropBus(bus);
      }
    }
    RUN.raf = requestAnimationFrame(tick);
    setTimeout(function () { dropBus(bus); }, (ci + lineDur + 0.4) * 1000);
  }

  /* ---------------- ② 실전 원테이크 ---------------- */
  function buildTargets(sel, rate) {
    var secs = secsOf(sel);
    var from = secs[0].from, to = secs[secs.length - 1].to;
    var tg = [];
    secs.forEach(function (s) {
      s.lines.forEach(function (ln, li) {
        ln.n.forEach(function (n, ni) {
          tg.push({ ms: n[0], w: n[1], sec: s.id, li: li, ni: ni, ln: ln, hit: false, t: 0, miss: false });
        });
      });
    });
    tg.forEach(function (g) { g.t = (g.ms - from) / 1000 / rate; });
    return { from: from, to: to, targets: tg, secs: secs };
  }

  function startChallenge() {
    var a = audio();
    if (!a) { toast('소리를 켤 수 없어요 — 잠시 뒤 다시'); return; }
    stopAll();
    var built = buildTargets(O.sec2, O.rate);
    var ci = 4 * (60 / BPM) / O.rate;                 /* 4박 카운트 */
    var t0 = a.ctx.currentTime + 0.3;
    var start = t0 + ci;
    built.targets.forEach(function (g) { g.t += start; });
    var dur = (built.to - built.from) / 1000 / O.rate;
    var bus = makeBus(a);
    if (!(O.el && O.url)) beat(a, bus, t0, ci + dur + 0.5, O.rate);

    RUN.on = true;
    RUN.kind = 'challenge';
    RUN.t0 = start;
    RUN.from = built.from;
    RUN.dur = dur;
    RUN.bus = bus;
    RUN.targets = built.targets;
    RUN.i = 0;
    RUN.started = false;
    RUN.secs = built.secs;
    RUN.sel = O.sec2;
    RUN.rate = O.rate;
    RUN.stats = { total: built.targets.length, n: 0, absSum: 0, perfect: 0, good: 0, early: 0, late: 0, miss: 0, extra: 0 };
    RUN.combo = 0; RUN.maxCombo = 0;
    paintBtns();
    paintStage(true);
    RUN.raf = requestAnimationFrame(frame);
  }

  function frame() {
    if (!RUN.on) return;
    var a = audio();
    if (!a) { stopAll(); return; }
    var t = a.ctx.currentTime;

    if (!RUN.started && t >= RUN.t0 - 0.06) {
      RUN.started = true;
      if (O.el && O.url) {
        try {
          O.el.currentTime = Math.max(0, RUN.from / 1000);
          O.el.playbackRate = RUN.rate;
          var p = O.el.play();
          if (p && p.catch) p.catch(function () { /* noop */ });
        } catch (e) { /* noop */ }
      }
    }

    /* 지나간 음절은 miss 처리하며 포인터를 민다 */
    while (RUN.i < RUN.targets.length) {
      var g = RUN.targets[RUN.i];
      if (g.hit) { RUN.i++; continue; }
      if (t > g.t + 0.34) {
        g.miss = true; RUN.stats.miss++; RUN.combo = 0;
        RUN.i++;
        continue;
      }
      break;
    }
    paintLive(t);
    if (t > RUN.t0 + RUN.dur + 0.45) { finishChallenge(); return; }
    RUN.raf = requestAnimationFrame(frame);
  }

  function tapPad() {
    if (!RUN.on || RUN.kind !== 'challenge') return;
    var a = audio();
    if (!a) return;
    var t = a.ctx.currentTime;
    var best = null, bd = 0;
    for (var k = RUN.i; k < Math.min(RUN.targets.length, RUN.i + 4); k++) {
      var g = RUN.targets[k];
      if (g.hit || g.miss) continue;
      var d = t - g.t;
      if (d < -0.32) continue;
      if (d > 0.34) continue;
      if (!best || Math.abs(d) < Math.abs(bd)) { best = g; bd = d; }
    }
    var pad = $('#rapThumbPad');
    if (!best) {
      RUN.stats.extra++;
      if (pad) flash(pad, '…');
      return;
    }
    best.hit = true;
    var ms = bd * 1000, st = RUN.stats;
    st.n++; st.absSum += Math.abs(ms);
    if (Math.abs(ms) <= 60) st.perfect++;
    else if (Math.abs(ms) <= 120) st.good++;
    else if (ms < 0) st.early++;
    else st.late++;
    RUN.combo++;
    if (RUN.combo > RUN.maxCombo) RUN.maxCombo = RUN.combo;
    if (pad) flash(pad, (ms > 0 ? '+' : '') + Math.round(ms) + 'ms');
    paintLive(t);
  }
  function flash(pad, txt) {
    pad.dataset.fb = txt;
    if (pad._fbt) clearTimeout(pad._fbt);
    pad._fbt = setTimeout(function () { delete pad.dataset.fb; }, 800);
  }

  function accuracy(st) {
    if (!st || !st.total) return 0;
    var rate = st.n / st.total;
    var avg = st.n ? st.absSum / st.n : 999;
    return Math.max(0, Math.min(100, Math.round(100 * (0.55 * rate + 0.45 * Math.max(0, 1 - avg / 160)))));
  }

  function paintLive(t) {
    var stage = $('#otlStage');
    if (!stage) return;
    var g = RUN.targets[RUN.i] || null;
    var nx = RUN.targets[RUN.i + 1] || null;
    var now = $('#otlNow'), nxb = $('#otlNx'), ctxEl = $('#otlCtx'), bar = $('#otlBarIn');
    var prog = $('#otlProg'), combo = $('#otlCombo');
    if (!RUN.started) {
      if (now) now.innerHTML = '👂 카운트 <small>1 · 2 · 3 · 4</small>';
    } else if (g) {
      if (now) now.innerHTML = esc(g.w) + ' <small>' + esc(g.ln.skn) + '</small>';
      if (nxb) nxb.innerHTML = '다음 → <b>' + esc(nx ? nx.w : '끝') + '</b>';
      if (ctxEl) {
        ctxEl.innerHTML = ctxLineHtml(g);
      }
    } else {
      if (now) now.textContent = '👏 끝!';
      if (nxb) nxb.textContent = '결과를 정리하고 있어요';
    }
    if (bar) {
      var p = RUN.started ? Math.min(1, (t - RUN.t0) / RUN.dur) : 0;
      bar.style.width = (p * 100).toFixed(1) + '%';
    }
    if (prog) prog.textContent = RUN.i + ' / ' + RUN.targets.length + ' 음절';
    if (combo) combo.textContent = '🔥 ' + RUN.combo + ' 연속' + (RUN.maxCombo ? ' · 최고 ' + RUN.maxCombo : '');
    var live = $('#otlLive');
    if (live && RUN.stats) {
      live.textContent = 'Perfect ' + RUN.stats.perfect + ' · Good ' + RUN.stats.good +
        ' · 빠름 ' + RUN.stats.early + ' · 늦음 ' + RUN.stats.late +
        ' · 평균 ±' + (RUN.stats.n ? Math.round(RUN.stats.absSum / RUN.stats.n) : 0) + 'ms';
    }
    var padC = $('#pdCombo');
    if (padC) {
      if (RUN.combo > 1) { padC.hidden = false; padC.textContent = '🔥 ' + RUN.combo; }
      else padC.hidden = true;
    }
  }

  function ctxLineHtml(g) {
    var out = '';
    g.ln.n.forEach(function (n, i) {
      if (i === 0 && g.ln.br) out += '<span class="otl-breath">💨</span>';
      var cls = i === g.ni ? 'on' : '';
      out += ((i && g.ln.g && g.ln.g[i]) ? ' ' : '') +
        '<span class="' + cls + '">' + esc(n[1]) + '</span>';
    });
    return out;
  }

  function finishChallenge() {
    var st = RUN.stats, sel = RUN.sel, rate = RUN.rate;
    var acc = accuracy(st);
    RUN.on = false;
    if (RUN.raf) { cancelAnimationFrame(RUN.raf); RUN.raf = 0; }
    var b = RUN.bus; RUN.bus = null; dropBus(b);
    if (O.el) { try { O.el.pause(); } catch (e) { /* noop */ } }
    ST.runs++;
    if (acc > ST.best) ST.best = acc;
    ST.sec[sel] = Math.max(ST.sec[sel] || 0, acc);
    ST.at = Date.now();
    save();
    paintBtns();
    var host = $('#otlRes');
    if (host) host.innerHTML = resultHtml(st, acc, sel, rate);
    if (window.YHProfile) { try { YHProfile.refresh(); } catch (e) { /* noop */ } }
    var stage = $('#otlStage');
    if (stage) {
      var now = $('#otlNow'); if (now) now.textContent = '🏁 ' + acc + '%';
      var nxb = $('#otlNx'); if (nxb) nxb.textContent = '다시 눌러 한 번 더!';
    }
    var padC = $('#pdCombo'); if (padC) padC.hidden = true;
  }

  function resultHtml(st, acc, sel, rate) {
    var avg = st.n ? Math.round(st.absSum / st.n) : 0;
    var msg = acc >= 90 ? '무대 위에서도 통하는 플로우예요! 🎤🔥'
      : acc >= 75 ? '좋아요 — 이제 실제 보컬과 겹쳐 봐요!' 
      : acc >= 55 ? '박은 잡혔어요. 0.6x로 한 번 더!'
      : '천천히 0.6x부터 — 음절 하나씩 붙여 봐요.';
    return '<div class="rs-h"><b>🔥 실전 원테이크 결과</b><span>' + (sel === 'all' ? '24마디 전체' : esc(secOf(sel).name)) + ' · ' + rate + 'x</span></div>' +
      '<div class="rs-big">' + acc + '<small>%</small></div>' +
      '<p>' + msg + '</p>' +
      '<div class="rs-chips">' +
      '<span><b>' + st.perfect + '</b>Perfect</span>' +
      '<span><b>' + st.good + '</b>Good</span>' +
      '<span><b>' + st.early + '</b>빠름</span>' +
      '<span><b>' + st.late + '</b>늦음</span>' +
      '<span><b>±' + avg + '</b>평균ms</span>' +
      '</div>' +
      '<p style="margin-top:7px">콤보 최고 <b>' + RUN.maxCombo + '</b> · 놓친 음절 <b>' + st.miss + '</b> · 최고 기록 <b>' + ST.best + '%</b></p>';
  }

  /* ---------------- 그리기 ---------------- */
  function sylHtml(ln) {
    var out = '';
    ln.n.forEach(function (n, i) {
      var s = n[1];
      var sep = (i && ln.g && ln.g[i]) ? ' ' : '';
      var cls = 'otl-syl' + (ln.acc.indexOf(i) >= 0 ? ' acc' : '') + (ln.rhy === i ? ' rhy' : '');
      out += sep + '<span class="' + cls + '">' + esc(s) + '</span>';
    });
    return out;
  }

  function tempoChips(which) {
    var cur = which === 2 ? O.rate : O.rate;
    return '<div class="otl-chips">' + [0.6, 0.7, 0.85, 1].map(function (r) {
      return '<button class="otl-chip tm' + (cur === r ? ' on' : '') + '" type="button" data-otl="tempo" data-r="' + r + '">' +
        (r === 1 ? '1.0x' : r + 'x') + '</button>';
    }).join('') + '</div>';
  }

  function fileRow() {
    return '<div class="otl-file"><button class="fb-btn" type="button" data-otl="file">📂 내 OTL 파일</button>' +
      '<span class="fb-tx">' + (O.url ? '✅ ' + esc(O.name) + ' — 기기에서만 쓰고, 앱에 저장하지 않아요' :
        '가진 음원(mp3)을 넣으면 비트 대신 <b>실제 보컬</b>로 연습해요') + '</span>' +
      (O.url ? '<button class="fb-btn" type="button" data-otl="fileclear">빼기</button>' : '') +
      '</div>';
  }

  function render() {
    var host = $('#rapOtl');
    if (!host) return;
    var p1 = O.part === 1;
    /* 파트 1은 구간 하나, 파트 2는 '전체'까지 */
    var sec1 = secOf(O.sec);
    var html = '';

    html += '<div class="otl-hd"><button class="rap-back" type="button" data-otl="back">← 랩 아카데미</button>' +
      '<div class="oh-tx"><b>🏆 OTL 실전 미션</b><span>' + esc(D.song || '루피 〈OTL〉') + ' · ' + BPM + ' BPM · 24마디</span></div>' +
      '<span class="rap-fav" style="visibility:hidden">·</span></div>';

    html += '<div class="otl-tabs"><button class="otl-tab' + (p1 ? ' on' : '') + '" type="button" data-otl="part" data-p="1">🔍 곡 해부</button>' +
      '<button class="otl-tab' + (!p1 ? ' on' : '') + '" type="button" data-otl="part" data-p="2">🔥 실전 원테이크</button></div>';

    if (p1) {
      html += '<div class="otl-chips wrap">' + D.sections.map(function (s) {
        return '<button class="otl-chip' + (s.id === O.sec ? ' on' : '') + '" type="button" data-otl="sec1" data-s="' + s.id + '">' + s.em + ' ' + esc(s.name) + '</button>';
      }).join('') + '</div>';
      html += '<div class="otl-sinfo"><div class="si-h"><b>' + sec1.em + ' ' + esc(sec1.name) + '</b>' +
        '<span>' + sec1.bars + '마디 · ' + sec1.lines.length + '줄</span></div>' +
        '<p>' + esc(sec1.tip) + '</p>' +
        '<div class="otl-tags">' + sec1.tags.map(function (t) { return '<i>' + esc(t) + '</i>'; }).join('') + '</div></div>';
      html += tempoChips(1);
      html += '<div class="otl-tip">🎧 줄을 누르면 <b>그 줄만</b> — 음원이 없으면 비트와 음절 또각 소리로 들려줘요</div>';
      html += '<div class="otl-lines">' + sec1.lines.map(function (ln, i) {
        return '<button class="otl-ln" type="button" data-otl="line" data-s="' + sec1.id + '" data-li="' + i + '">' +
          '<span class="ln-sk">' + esc(ln.sk) + '</span>' +
          '<span class="ln-bd"><span class="ln-tx">' + (ln.br ? '<span class="otl-breath">💨 숨</span>' : '') + sylHtml(ln) + '</span>' +
          '<span class="ln-note">' + esc(ln.skn) + ' · ' + esc(ln.sh) + '</span></span>' +
          '<span class="ln-go">▶</span></button>';
      }).join('') + '</div>';
      html += fileRow();
      html += '<p class="otl-note">루피 〈OTL〉 학습용 발췌(24마디)예요 · 가사 저작권은 원저작자에게 있고,<br>' +
        '이 앱은 음원을 담거나 배포하지 않아요. 개인 연습용으로만 써 주세요.</p>';
    } else {
      html += '<div class="otl-chips wrap">' + ['all'].concat(D.sections.map(function (s) { return s.id; })).map(function (id) {
        var s = id === 'all' ? { em: '🎧', name: '전체 24마디' } : secOf(id);
        return '<button class="otl-chip' + (id === O.sec2 ? ' on' : '') + '" type="button" data-otl="sec2" data-s="' + id + '">' + s.em + ' ' + esc(s.name) + '</button>';
      }).join('') + '</div>';
      html += tempoChips(2);
      html += '<div class="otl-stage" id="otlStage">' +
        '<div class="os-top"><b>🔥 원테이크</b><span id="otlProg">0 / 0 음절</span></div>' +
        '<div class="otl-now" id="otlNow">준비됐어요?</div>' +
        '<div class="otl-nx" id="otlNx">아래 큰 엄지 버튼을 눌러 시작해요</div>' +
        '<div class="otl-ctxline" id="otlCtx"></div>' +
        '<div class="otl-bar"><i id="otlBarIn"></i></div>' +
        '<div class="otl-combo" id="otlCombo">🔥 0 연속</div>' +
        '<div class="otl-live" id="otlLive">Perfect 0 · Good 0 · 빠름 0 · 늦음 0</div>' +
        '</div>' +
        '<div class="rap-row"><button class="rap-btn primary" type="button" data-otl="start">▶ 시작</button>' +
        '<button class="rap-btn" type="button" data-otl="stop">⏹ 멈춤</button></div>' +
        '<div class="otl-res" id="otlRes">' + (ST.best ? '<div class="rs-h"><b>내 최고 기록</b><span>' + ST.best + '%</span></div><p>0.6x부터 시작해 한 마디씩 늘려 봐요. 시작하면 4박 카운트 뒤에 바로 음절이 떨어져요.</p>' :
          '<div class="rs-h"><b>어떻게 해요?</b><span>처음이에요</span></div><p>4박 카운트 뒤 첫 음절이 떨어져요. 화면에 다음 음절이 크게 뜨고, 그 순간 아래 엄지 버튼을 톡! 누르면 ±ms로 채점해요.</p>') + '</div>';
      html += fileRow();
      html += '<p class="otl-note">음원 없이도 132 BPM 붐뱁 비트로 연습할 수 있어요.<br>음원을 넣으면 그 소리만 나오고, 앱은 파일을 저장하지 않아요.</p>';
    }

    host.innerHTML = html;
    syncDock();
    if (!p1) paintStage(false);
  }

  function paintStage(started) {
    var stage = $('#otlStage');
    if (!stage) return;
    var n = buildTargets(O.sec2, O.rate).targets.length;
    var prog = $('#otlProg');
    if (prog && !RUN.on) prog.textContent = '0 / ' + n + ' 음절';
    void started;
  }

  function paintBtns() {
    var st = $('[data-otl="start"]');
    var sp = $('[data-otl="stop"]');
    if (st) st.disabled = RUN.on;
    if (sp) sp.disabled = !RUN.on;
  }

  function syncDock() {
    var rap = window.VP && window.VP.rap;
    if (!rap || !rap.dockShow) return;
    if (O.part === 2) {
      rap.dockShow({
        label: '🔥 OTL 실전 원테이크',
        sub: O.sec2 === 'all' ? '전체 24마디 · ' + O.rate + 'x' : secOf(O.sec2).name + ' · ' + O.rate + 'x',
        pad: '톡톡', em: '다음 음절이 뜨면 엄지로!'
      });
    } else {
      rap.dockHide();
    }
  }

  /* ---------------- 파일 (기기에서만) ---------------- */
  function pickFile() {
    var inp = $('#otlFileInput');
    if (!inp) {
      inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'audio/*';
      inp.id = 'otlFileInput';
      inp.style.display = 'none';
      inp.addEventListener('change', function () {
        var f = inp.files && inp.files[0];
        if (!f) return;
        if (O.url) { try { URL.revokeObjectURL(O.url); } catch (e) { /* noop */ } }
        O.url = URL.createObjectURL(f);
        O.name = f.name;
        if (!O.el) O.el = new Audio();
        O.el.src = O.url;
        O.el.preload = 'auto';
        O.el.playsInline = true;
        render();
        toast('🎧 ' + f.name + ' 을(를) 넣었어요');
      });
      document.body.appendChild(inp);
    }
    inp.value = '';
    inp.click();
  }
  function clearFile() {
    stopAll();
    if (O.url) { try { URL.revokeObjectURL(O.url); } catch (e) { /* noop */ } }
    O.url = ''; O.name = '';
    if (O.el) { try { O.el.pause(); } catch (e) { /* noop */ } O.el.removeAttribute('src'); }
    render();
  }

  function toast(msg) {
    if (window.YHProfile && YHProfile.toast) YHProfile.toast(msg);
  }

  /* ---------------- 이벤트 ---------------- */
  function onOtl(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var el = t.closest('[data-otl]');
    if (!el) return;
    var act = el.getAttribute('data-otl');
    if (act === 'back') { stopAll(); if (window.VP && VP.rap) VP.rap.home(); return; }
    if (act === 'part') { O.part = +el.getAttribute('data-p') || 1; stopAll(); render(); return; }
    if (act === 'sec1') { O.sec = el.getAttribute('data-s'); stopAll(); render(); return; }
    if (act === 'sec2') { O.sec2 = el.getAttribute('data-s'); stopAll(); render(); return; }
    if (act === 'tempo') { O.rate = parseFloat(el.getAttribute('data-r')) || 0.85; stopAll(); render(); return; }
    if (act === 'line') { playLine(el.getAttribute('data-s'), +el.getAttribute('data-li')); return; }
    if (act === 'start') { startChallenge(); return; }
    if (act === 'stop') { stopAll(); paintStage(false); return; }
    if (act === 'file') { pickFile(); return; }
    if (act === 'fileclear') { clearFile(); return; }
  }

  function init() {
    var root = $('#rapOtl');
    if (root) root.addEventListener('click', onOtl);
    document.addEventListener('pointerdown', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (!t.closest('#rapThumbPad')) return;
      if (O.part !== 2) return;
      if (!RUN.on) return;
      e.preventDefault();
      tapPad();
    }, { passive: false });
  }

  window.YHOtl = {
    open: function () { O.part = 1; stopAll(); O.sec = 'hook'; render(); },
    part: function (p) { O.part = p; render(); },
    render: render,
    state: function () {
      return {
        part: O.part, sec: O.sec, sec2: O.sec2, rate: O.rate, running: RUN.on,
        i: RUN.i, total: RUN.targets.length, stats: RUN.stats,
        best: ST.best, runs: ST.runs, music: !!O.url,
        audioTime: O.el ? Math.round(O.el.currentTime * 100) / 100 : 0,
        audioPaused: O.el ? !!O.el.paused : null,
        audioRate: O.el ? O.el.playbackRate : 0
      };
    },
    start: startChallenge,
    stop: stopAll,
    tap: tapPad,
    sections: D.sections
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

