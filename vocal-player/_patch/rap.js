/* =====================================================================
   v7.3 · 🎤 랩 아카데미 (Rap & Flow Academy)
   입장 레벨 테스트(리듬 3 + 영어 발음 2) → 6단계 래퍼 실전 리듬
   → 단계마다 ① 손 터치 ② 가사 입으로(한·영) ③ 귀로만 3단 훈련
   ===================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function clamp(n, a, b) { n = Math.round(Number(n) || a); return n < a ? a : (n > b ? b : n); }
  function pct(n) { return Math.round(n * 100) / 100; }

  /* ---------------- 저장 (yhRapV73) ---------------- */
  var KEY = 'yhRapV73';
  var R = { lv: 0, unlocked: 1, done: {}, place: null, tempo: 0.85 };
  (function load() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (o && typeof o === 'object') {
        if (o.lv) R.lv = clamp(o.lv, 1, 6);
        if (o.unlocked) R.unlocked = clamp(o.unlocked, 1, 6);
        if (o.done && typeof o.done === 'object') R.done = o.done;
        if (o.place) R.place = o.place;
        if (o.tempo) R.tempo = o.tempo;
      }
    } catch (e) { /* noop */ }
  })();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(R)); } catch (e) { /* noop */ } }
  function doneOf(n) { var d = R.done[n] || {}; return { tap: !!d.tap, lyric: !!d.lyric, ear: !!d.ear }; }
  function doneCount(n) { var d = doneOf(n); return (d.tap ? 1 : 0) + (d.lyric ? 1 : 0) + (d.ear ? 1 : 0); }
  function markDone(n, m) {
    R.done[n] = R.done[n] || {};
    R.done[n][m] = 1;
    if (doneCount(n) === 3) R.unlocked = Math.max(R.unlocked, Math.min(6, n + 1));
    save();
  }

  /* ---------------- 소리 (연호 스튜디오 리듬 엔진 그대로) ---------------- */
  function audio() {
    var V = window.VP && window.VP.rhythm;
    if (!V || typeof V.ctx !== 'function' || typeof V.hit !== 'function') return null;
    var c = V.ctx();
    if (!c) return null;
    var eng = V.engine ? V.engine() : null;
    return { ctx: c, hit: V.hit, drum: eng ? eng.drum : null, master: eng ? eng.master : null };
  }

  /* ---------------- 6단계 커리큘럼 ---------------- */
  var STAGES = [
    {
      n: 1, em: '🥁', name: '정박 그루브 & 바운스', tag: '붐뱁 · 1·2·3·4 강세',
      reps: '다이나믹 듀오 · Nas', repsSub: '클래식 붐뱁',
      goal: '네 박에 몸을 싣고, 강세마다 어깨가 떨어지는 감각.',
      bpm: 88, steps: 16,
      drums: { kick: [0, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
      anchors: [[0, 4, 8, 12]],
      tip: '강세는 1 · 2 · 3 · 4 네 번. 그 사이는 힘을 빼고 흘려요.',
      ko: [
        { bar: 0, text: '하나 · 둘 · 셋 · 넷 · *어깨로 #둥둥 · ~' },
        { bar: 1, text: '*발끝은 *가볍게 · 숨은 *크게 · #쿵쿵 · ~' }
      ],
      en: [
        { bar: 0, text: 'One · two · three · four · *bounce on the #floor · ~',
          guide: '원 · 투 · 쓰리 · 포 · 바운스 온 더 플로어', link: 'bounce on → <b>바운손</b>', words: ['one', 'two', 'three', 'four', 'bounce', 'floor'] },
        { bar: 1, text: '*Kick the snare · and bring it *back for #more · ~',
          guide: '킥 더 스네어 · 앤 브링 잇 백 포 모어', link: 'bring it → <b>브링잇</b>', words: ['kick', 'snare', 'bring', 'back', 'more'] }
      ]
    },
    {
      n: 2, em: '🥢', name: '8비트 · 16비트 쪼개기', tag: '1 e & a · 일정한 어택',
      reps: '비와이 (BewhY) · Eminem', repsSub: '칼박 16비트 어택',
      goal: '한 박을 네 칸으로 쪼개도, 어택의 간격이 흔들리지 않게.',
      bpm: 92, steps: 16,
      drums: { kick: [0, 10], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] },
      anchors: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]],
      tip: '16칸을 한 칸도 빼먹지 말고 — 속도보다 간격이 먼저예요.',
      ko: [
        { bar: 0, text: '*따라라라 · 한 칸도 *안 #빼고 · ~' },
        { bar: 1, text: '천천히 *해도 · *박자는 #맞고 · ~' }
      ],
      en: [
        { bar: 0, text: '*Tip-tap-tip-tap · *every syllable *in the #gap · ~',
          guide: '팁 탭 팁 탭 · 에브리 실러블 인 더 갭', link: 'in the → <b>인더</b>', words: ['tip', 'tap', 'every', 'syllable', 'gap'] },
        { bar: 1, text: '*Slow is fine · just *keep it on the #map · ~',
          guide: '슬로우 이즈 파인 · 저스트 킵 잇 온 더 맵', link: 'keep it → <b>킵핏</b>', words: ['slow', 'fine', 'keep', 'map'] }
      ]
    },
    {
      n: 3, em: '↩️', name: '싱코페이션 · 엇박 치고 들어가기', tag: '& 박 스타트',
      reps: '지코 (ZICO) · Kendrick Lamar', repsSub: '엇박 치고 들어가기',
      goal: '정박이 아니라 그 사이에서 시작해도, 다음 1박에 정확히 돌아오기.',
      bpm: 86, steps: 16,
      drums: { kick: [0, 3, 6, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
      anchors: [[0, 3, 4, 6, 10, 12]],
      tip: '정박은 미끼예요. 살짝 비켜서 들어가고, 1박에는 꼭 돌아와요.',
      ko: [
        { bar: 0, text: '*치고 *들어가 · *박 *사이로 #비켜서 · ~' },
        { bar: 1, text: '*정박은 *미끼 · *쉼표 *뒤에 #숨어서 · ~' }
      ],
      en: [
        { bar: 0, text: '*Skip the beat · *sneak in from the #side · ~',
          guide: '스킵 더 비트 · 스닉 인 프롬 더 사이드', link: 'from the → <b>프롬더</b>', words: ['skip', 'beat', 'sneak', 'side'] },
        { bar: 1, text: 'The rest is the *rhythm · the pause is the #ride · ~',
          guide: '더 레스트 이즈 더 리듬 · 더 포즈 이즈 더 라이드', link: 'is the → <b>이즈더</b>', words: ['rest', 'rhythm', 'pause', 'ride'] }
      ]
    },
    {
      n: 4, em: '🔺', name: '트랩 트리플렛', tag: '3연음 플로우',
      reps: '창모 · Migos', repsSub: '3연음 트랩 플로우',
      goal: '한 박을 셋으로 굴리는 트랩의 기본 플로우.',
      bpm: 132, steps: 12,
      drums: { kick: [0, 6], snare: [6], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
      anchors: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]],
      tip: '트리플렛은 "빠-라-빠" 세 글자. 혀는 가볍게, 숨은 짧게 끊어요.',
      ko: [
        { bar: 0, text: '*빠라빠 · 빠라빠 · *셋으로 #굴려 · ~' },
        { bar: 1, text: '숨은 *짧게 · 혀는 *가볍게 · *끝을 #올려 · ~' }
      ],
      en: [
        { bar: 0, text: '*Trip-pa-let · trip-pa-let · *three in a #row · ~',
          guide: '트립 파 렛 · 트립 파 렛 · 쓰리 인 어 로우', link: 'in a → <b>이너</b>', words: ['trip', 'pa', 'let', 'three', 'row'] },
        { bar: 1, text: '*Tongue light · breath tight · let the *hi-hat #go · ~',
          guide: '텅 라이트 · 브레스 타이트 · 렛 더 하이햇 고우', link: 'let the → <b>렛더</b>', words: ['tongue', 'light', 'breath', 'tight', 'go'] }
      ]
    },
    {
      n: 5, em: '⏱️', name: '레이백 & 푸시 그루브', tag: '+25ms 뒤로 · 앞으로',
      reps: '루피 (Loopy) · Snoop Dogg', repsSub: '뒤로 끄는 레이백 그루브',
      goal: '칼박에서 25ms만 미는 감각 — 늦게가 아니라 "뒤에 앉는" 느낌.',
      bpm: 90, steps: 16, feel: 25,
      drums: { kick: [0, 8, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
      anchors: [[0, 4, 8, 10, 12]],
      tip: '레이백은 게으름이 아니라 여유예요. 하이햇은 정박, 킥·스네어만 살짝 뒤로.',
      ko: [
        { bar: 0, text: '*살짝 *뒤로 · *느긋하게 #끌어 · ~' },
        { bar: 1, text: '앞으로 *밀면 · *급하게 #밀어 · ~' }
      ],
      en: [
        { bar: 0, text: '*Lean back · twenty-five *late · that is the #pocket · ~',
          guide: '린 백 · 트웬티 파이브 레이트 · 댓 이즈 더 파킷', link: 'that is → <b>댓이즈</b>', words: ['lean', 'back', 'twenty', 'five', 'late', 'pocket'] },
        { bar: 1, text: '*Push ahead · when you want the #rocket · ~',
          guide: '푸시 어헤드 · 웬 유 원트 더 라킷', link: 'want the → <b>원트더</b>', words: ['push', 'ahead', 'want', 'rocket'] }
      ]
    },
    {
      n: 6, em: '🚀', name: '더블타임 변속 + 한·영 믹스', tag: '두 배로 · 언어 전환',
      reps: '트래비스 스콧 · 지코 (ZICO)', repsSub: '1배↔2배속 전환 플로우',
      goal: '한 마디 안에서 두 배로 달렸다가, 언어를 바꿔도 박은 그대로.',
      bpm: 96, steps: 16,
      drums: { kick: [0, 8, 10], snare: [4, 12], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] },
      anchors: [[0, 4, 8, 12], [0, 2, 4, 6, 8, 10, 12, 14]],
      tip: '첫 마디는 정박, 둘째 마디는 두 배. 언어가 바뀌어도 1박은 같은 자리예요.',
      ko: [
        { bar: 0, text: '*한 *마디 *안에 · *여덟 *박을 #넣어 · ~' },
        { bar: 1, text: '한국어 *다음에 *영어로 · *경계 *없이 #이어 · ~' }
      ],
      en: [
        { bar: 0, text: '*Double it up · switch the *tongue, do not #stop · ~',
          guide: '더블 잇 업 · 스위치 더 텅, 돈 스탑', link: 'switch the → <b>스위치더</b>', words: ['double', 'switch', 'tongue', 'stop'] },
        { bar: 1, text: '*Korean to English · one breath, one #drop · ~',
          guide: '코리안 투 잉글리시 · 원 브레스, 원 드랍', link: 'one breath → <b>원브레스</b>', words: ['korean', 'english', 'breath', 'drop'] }
      ]
    }
  ];
  function stageOf(n) { return STAGES.filter(function (s) { return s.n === (n | 0); })[0] || null; }

  /* ---------------- 입장 레벨 테스트 ---------------- */
  var TESTS = [
    {
      id: 'p1', name: '8비트 정박', sub: '1 · 2 · 3 · 4 — 네 번만', bpm: 88, steps: 16,
      drums: { kick: [0, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
      anchors: [[0, 4, 8, 12]]
    },
    {
      id: 'p2', name: '16비트 엇박', sub: 'e · a — 반 박씩 비켜서', bpm: 92, steps: 16,
      drums: { kick: [0, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
      anchors: [[1, 3, 5, 7, 9, 11, 13, 15]]
    },
    {
      id: 'p3', name: '셋잇단음표', sub: '3연음 — 한 박에 셋', bpm: 120, steps: 12,
      drums: { kick: [0, 6], snare: [6], hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
      anchors: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]]
    }
  ];
  var EN_TESTS = [
    {
      text: 'I am on the mic, do not need a light',
      guide: '아임 온 더 마이크 · 돈 니드 어 라이트',
      link: 'on the → <b>온더</b> · don\'t need → <b>돈니드</b>',
      words: ['mic', 'need', 'light', 'on']
    },
    {
      text: 'Spit it quick, keep the pocket tight',
      guide: '스핏 잇 퀵 · 킵 더 파킷 타이트',
      link: 'spit it → <b>스피릿</b> · keep the → <b>킵더</b>',
      words: ['quick', 'pocket', 'tight', 'spit']
    }
  ];

  /* ---------------- 재생 엔진 ---------------- */
  var RUN = { on: false, run: null, i: 0, timer: 0, raf: 0, bus: null, last: -9, stats: null, kind: '', onEnd: null, loop: false };
  var TST = { step: 'intro', i: 0, r: [], e: [], cur: 0 };

  function newStats(total) {
    return { perfect: 0, good: 0, early: 0, late: 0, miss: 0, n: 0, absSum: 0, total: total || 0 };
  }

  function makeRun(o) {
    var A = audio();
    if (!A) return null;
    var steps = o.steps || 16;
    var bpm = Math.max(40, Math.round((o.bpm || 90) * (o.tempo || 1)));
    var sd = (60 / bpm) / (steps === 12 ? 3 : 4);
    var ci = o.countIn ? 1 : 0, demo = o.demo ? 1 : 0, bars = o.bars || 4;
    var feel = (o.feel || 0) / 1000;
    var t0 = A.ctx.currentTime + 0.5;
    var ev = [], tg = [];
    var total = ci + demo + bars;
    for (var b = 0; b < total; b++) {
      var base = t0 + b * steps * sd;
      if (b < ci) {
        for (var q = 0; q < 4; q++) ev.push({ t: base + q * (steps / 4) * sd, k: 'hat', v: q === 0 ? 1.5 : 0.95 });
        continue;
      }
      var bi = Math.max(0, b - ci - demo);
      var arr = (o.anchors && o.anchors.length ? o.anchors : [[]])[bi % (o.anchors && o.anchors.length ? o.anchors.length : 1)];
      var D = o.drums || {};
      for (var i = 0; i < steps; i++) {
        var t = base + i * sd;
        if (D.kick && D.kick.indexOf(i) >= 0) ev.push({ t: t + feel, k: 'kick', v: 1 });
        if (D.snare && D.snare.indexOf(i) >= 0) ev.push({ t: t + feel, k: 'snare', v: 1 });
        if (D.hat && D.hat.indexOf(i) >= 0) ev.push({ t: t, k: 'hat', v: 1.25 });
      }
      if (b >= ci + demo && o.targets !== false) {
        for (var j = 0; j < arr.length; j++) tg.push({ t: base + arr[j] * sd + feel, step: arr[j], bar: bi, hit: false });
      }
    }
    ev.sort(function (a, b2) { return a.t - b2.t; });
    return {
      t0: t0, sd: sd, steps: steps, ci: ci, demo: demo, bars: bars, total: total,
      events: ev, targets: tg, endT: t0 + total * steps * sd, dur: total * steps * sd
    };
  }

  function pump() {
    if (!RUN.on) return;
    var A = audio();
    if (!A) { stopRun(); return; }
    while (RUN.i < RUN.run.events.length && RUN.run.events[RUN.i].t < A.ctx.currentTime + 0.3) {
      var e = RUN.run.events[RUN.i++];
      A.hit(e.k, e.t, e.v, RUN.bus);
    }
    if (RUN.i >= RUN.run.events.length && RUN.loop) {
      RUN.run.events.forEach(function (x) { x.t += RUN.run.dur; });
      RUN.run.endT += RUN.run.dur;
      RUN.run.t0 += RUN.run.dur;
      RUN.i = 0;
    }
  }

  function frame() {
    if (!RUN.on) return;
    var A = audio();
    if (!A) { stopRun(); return; }
    var rel = A.ctx.currentTime - RUN.run.t0;
    var idx = Math.floor(rel / RUN.run.sd);
    if (idx !== RUN.last) {
      RUN.last = idx;
      paintStep(idx);
    }
    if (!RUN.loop && A.ctx.currentTime > RUN.run.endT + 0.15) { finishRun(); return; }
    RUN.raf = requestAnimationFrame(frame);
  }

  function playRun(run, kind, onEnd) {
    var A = audio();
    if (!A || !run) return false;
    stopRun();
    RUN.loop = (kind === 'rec');
    RUN.bus = A.ctx.createGain();
    RUN.bus.gain.value = 0.95;
    RUN.bus.connect(A.drum && A.drum.connect ? A.drum : A.master);
    RUN.run = run; RUN.i = 0; RUN.on = true; RUN.kind = kind; RUN.onEnd = onEnd;
    RUN.stats = newStats(run.targets.length);
    RUN.last = -9;
    RUN.timer = setInterval(pump, 25);
    pump();
    RUN.raf = requestAnimationFrame(frame);
    return true;
  }

  function stopRun() {
    RUN.on = false;
    if (RUN.timer) { clearInterval(RUN.timer); RUN.timer = 0; }
    if (RUN.raf) { cancelAnimationFrame(RUN.raf); RUN.raf = 0; }
    var b = RUN.bus; RUN.bus = null;
    if (b) {
      var A = audio();
      if (A && A.ctx) {
        try {
          b.gain.cancelScheduledValues(A.ctx.currentTime);
          b.gain.setValueAtTime(b.gain.value, A.ctx.currentTime);
          b.gain.exponentialRampToValueAtTime(0.0001, A.ctx.currentTime + 0.06);
        } catch (e) { /* noop */ }
      }
      setTimeout(function () { try { b.disconnect(); } catch (e) { /* noop */ } }, 220);
    }
    paintStep(-1);
    paintBtns();
  }

  function finishRun() {
    var stats = RUN.stats, run = RUN.run, kind = RUN.kind, cb = RUN.onEnd;
    RUN.stats = null; RUN.onEnd = null; RUN.loop = false;
    stopRun();
    if (typeof cb === 'function') cb(stats, run, kind);
  }

  /* 탭 판정 — 모든 타격은 같은 AudioContext 시각으로 비교한다 */
  function tapNow() {
    if (!RUN.on || !RUN.run) return;
    var A = audio();
    if (!A) return;
    var t = A.ctx.currentTime;
    var tg = RUN.run.targets, best = null, bd = 0;
    for (var i = 0; i < tg.length; i++) {
      var g = tg[i];
      if (g.hit) continue;
      var d = t - g.t;
      if (d < -0.30) continue;
      if (d > 0.34) continue;
      if (!best || Math.abs(d) < Math.abs(bd)) { best = g; bd = d; }
    }
    if (!best) { flashPad('…'); return; }
    best.hit = true;
    var ms = bd * 1000;
    var st = RUN.stats;
    st.n++; st.absSum += Math.abs(ms);
    if (Math.abs(ms) <= 60) st.perfect++;
    else if (Math.abs(ms) <= 120) st.good++;
    else if (ms < 0) st.early++;
    else st.late++;
    flashPad((ms > 0 ? '+' : '') + Math.round(ms) + 'ms');
    paintLiveScore();
  }

  function scoreOf(st) {
    if (!st || !st.total) return 0;
    var hit = st.n;
    var rate = hit / st.total;
    var avg = hit ? st.absSum / hit : 999;
    return Math.max(0, Math.min(100, Math.round(100 * (0.55 * rate + 0.45 * Math.max(0, 1 - avg / 160)))));
  }

  /* ---------------- 가사 도우미 (강세 · 라임 · 숨) ---------------- */
  function tokens(text) {
    var out = [];
    String(text).split('·').forEach(function (chunk) {
      chunk.split(/\s+/).forEach(function (raw) {
        var t = raw.trim();
        if (!t) return;
        if (t === '~' || t === '[~]') { out.push({ breath: true }); return; }
        var kind = '';
        if (t.charAt(0) === '*') { kind = 'acc'; t = t.slice(1); }
        else if (t.charAt(0) === '#') { kind = 'rhy'; t = t.slice(1); }
        if (t) out.push({ w: t, kind: kind });
      });
    });
    return out;
  }
  function lyrHtml(line) {
    return tokens(line.text).map(function (t) {
      if (t.breath) return '<span class="rap-breath">💨 숨</span>';
      return '<span class="rap-tok' + (t.kind ? ' ' + t.kind : '') + '">' + esc(t.w) + '</span>';
    }).join('');
  }
  function plainText(line) {
    return tokens(line.text).filter(function (t) { return !t.breath; }).map(function (t) { return t.w; }).join(' ');
  }

  /* ---------------- 화면 전환 ---------------- */
  var V = { view: 'home', stage: null, mode: 'tap', feel: 25, guide: true };

  function showView(name) {
    V.view = name;
    ['home', 'test', 'stage', 'world'].forEach(function (k) {
      var el = $('#rap' + k.charAt(0).toUpperCase() + k.slice(1));
      if (el) el.hidden = k !== name;
    });
    var body = $('#rapBody');
    if (body) body.scrollTop = 0;
    paintSub();
  }
  function paintSub() {
    var s = $('#rapSub');
    if (!s) return;
    if (V.view === 'test') s.textContent = '입장 레벨 테스트 · 1분 30초';
    else if (V.view === 'world') s.textContent = '힙합 세계관 · 아티스트 관계도';
    else if (V.view === 'stage' && V.stage) s.textContent = 'LV.' + V.stage.n + ' · ' + V.stage.name;
    else s.textContent = '입장 테스트 · 6단계 래퍼 실전 리듬';
  }

  function openRap() {
    var r = $('#rapRoot');
    if (!r) return;
    try { if (window.VP && VP.rhythm && VP.rhythm.stop) VP.rhythm.stop(); } catch (e) { /* noop */ }
    ['#rhythmRoot', '#harmonyRoot', '#produceRoot', '#dailyRoot'].forEach(function (s) {
      var el = $(s); if (el) el.hidden = true;
    });
    var h = $('#homeScreen'); if (h) h.hidden = true;
    r.hidden = false;
    renderHome();
    showView('home');
  }
  function closeRap() {
    stopRun(); recStop(true);
    var r = $('#rapRoot');
    if (r) r.hidden = true;
    var b = $('#modeStudio');
    if (b) b.click();
  }

  /* ---------------- 🌍 힙합 세계관 & 관계도 ---------------- */
  var TIMELINE = [
    { era: '1970s', t: '브롱크스의 브레이크비트', d: 'DJ 쿨 허크가 드럼 브레이크만 길게 이어 붙이고, MC가 그 위에 말을 얹었어요. 랩의 1박이 여기서 태어났어요.' },
    { era: '1980s', t: '녹음과 라임의 시대', d: '런-DMC · 그랜드마스터 플래시 — 스튜디오에 들어가고, 라임이 기술이 됐어요.' },
    { era: '90s 동부', t: '골든에라 · 붐뱁', d: 'NAS · 제이지 · 노토리어스 B.I.G. — 샘플을 잘게 썰고, 라임을 촘촘히 쌓았어요. LV.1의 뿌리.' },
    { era: '90s 서부', t: 'G-펑크', d: '2Pac · 닥터 드레 · 스눕 독 — 신스와 느긋한 그루브, 훅이 큰 노래. LV.5 레이백의 원류.' },
    { era: '2000s', t: '믹스테이프 · 싱잉랩', d: '50 Cent · 릴 웨인 — 랩이 멜로디를 타고, 인터넷으로 퍼졌어요.' },
    { era: '2010s', t: '트랩 · 3연음', d: 'Migos · 퓨처 · 트래비스 스콧 — 808, 하이햇 롤, 셋으로 쪼개는 플로우. LV.4 그 자체.' },
    { era: '한국', t: '한국 힙합 계보', d: '서태지와 아이들 → 드렁큰타이거 → 다이나믹 듀오 · 에픽하이 → 비와이 · 지코 · 창모 · 루피.' }
  ];

  var LINES = [
    {
      em: '🧬', t: '프로듀서 직계', sub: '서부 · 디트로이트에서 이어지는 라인',
      chain: ['Dr. Dre', 'Snoop Dogg', 'Eminem', 'Kendrick Lamar'],
      note: '닥터 드레가 스눕을 데뷔시키고, 스눕과 에미넴이 한 레이블에서 — 켄드릭은 그 라인의 다음 세대예요.'
    },
    {
      em: '⚔️', t: '90s 동부 vs 서부', sub: '같은 시대, 다른 세계관',
      vs: true,
      left: { k: '동부 · 라임 밀도', v: 'NAS · 제이지 · 노토리어스 B.I.G.' },
      right: { k: '서부 · 그루브', v: '2Pac · 닥터 드레' },
      note: '동부는 라임과 샘플의 밀도, 서부는 신스와 느긋한 그루브. 지금도 이 두 결이 플로우를 나눠요.'
    },
    {
      em: '🔺', t: '트랩 · 3연음 세대', sub: '2010s 애틀랜타에서',
      chain: ['Migos', 'Future', 'Travis Scott'],
      note: 'Migos의 3연음 플로우가 기준이 되고, 퓨처의 808 위에 트래비스가 공간을 얹었어요.'
    },
    {
      em: '🇰🇷', t: '한국 힙합 계보', sub: '플로우 계승', kr: true,
      chain: ['드렁큰타이거', '다이나믹 듀오', '비와이 · 지코 · 루피 · 창모'],
      note: '드렁큰타이거가 한국어 랩의 박자를 열고, 다이나믹 듀오가 대중화 — 그 위에서 비와이 · 지코 · 루피 · 창모가 각자의 플로우를 만들었어요.'
    }
  ];

  function renderWorld() {
    var host = $('#rapWorld');
    if (!host) return;
    host.innerHTML =
      '<div class="rap-thd"><b>🌍 힙합 세계관</b><span>1970s → 지금</span></div>' +
      '<div class="rap-tl">' + TIMELINE.map(function (x) {
        return '<div class="rap-tlrow"><span class="era">' + esc(x.era) + '</span>' +
          '<span class="rail"><i class="dot"></i></span>' +
          '<div class="rap-tlbody"><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span></div></div>';
      }).join('') + '</div>' +
      '<div class="rap-wsec"><b>🕸️ <em>관계도</em> 래퍼 계보</b>' +
      '<div class="rap-lines">' + LINES.map(function (L) {
        var body;
        if (L.vs) {
          body = '<div class="rap-vs"><span class="col"><b>' + esc(L.left.k) + '</b><span>' + esc(L.left.v) + '</span></span>' +
            '<span class="mid">↔</span>' +
            '<span class="col"><b>' + esc(L.right.k) + '</b><span>' + esc(L.right.v) + '</span></span></div>';
        } else {
          body = '<div class="rap-chain">' + L.chain.map(function (n, i) {
            return (i ? '<span class="rap-ar">→</span>' : '') + '<span class="rap-nd' + (L.kr ? ' kr' : '') + '">' + esc(n) + '</span>';
          }).join('') + '</div>';
        }
        return '<div class="rap-line"><b><em>' + L.em + '</em>' + esc(L.t) + '</b>' +
          '<span>' + esc(L.sub) + '</span>' + body +
          '<p>' + esc(L.note) + '</p></div>';
      }).join('') + '</div></div>' +
      '<div class="rap-note">이름만 소개해요 — 실제 곡 가사는 담지 않았어요.<br>각 단계의 한·영 랩 가사는 이 앱을 위해 새로 쓴 것이에요.</div>' +
      '<div class="rap-nextrow"><button class="rap-btn wide" type="button" data-rap="back">← 랩 아카데미로</button></div>';
  }

  /* ---------------- 홈 ---------------- */
  function renderHome() {
    var lv = R.place ? R.place.lv : 0;
    var card = $('#rapLvCard');
    if (card) {
      if (R.place) {
        card.innerHTML =
          '<span class="lvm">LV.' + R.place.lv + '</span>' +
          '<span class="lvt"><b>내 시작 레벨 LV.' + R.place.lv + '</b>' +
          '<span>리듬 평균 ±' + R.place.ms + 'ms · 영어 ' + R.place.eng + '% · ' + R.place.hit + '% 착지</span></span>' +
          '<button class="lvb" type="button" data-rap="test">다시 테스트</button>';
      } else {
        card.innerHTML =
          '<span class="lvm">?</span>' +
          '<span class="lvt"><b>아직 레벨 테스트를 안 했어요</b>' +
          '<span>1분 30초 · 리듬 3개 + 영어 2문장이면 끝나요</span></span>' +
          '<button class="lvb go" type="button" data-rap="test">테스트</button>';
      }
    }
    var host = $('#rapStages');
    if (!host) return;
    var total = 0;
    STAGES.forEach(function (s) { total += doneCount(s.n); });
    var prog = $('#rapProg');
    if (prog) prog.textContent = total + ' / 18 훈련 완료';

    host.innerHTML = STAGES.map(function (s) {
      var d = doneOf(s.n), dc = doneCount(s.n);
      var state = dc === 3 ? 'done' : (s.n <= R.unlocked ? 'now' : 'next');
      var label = dc === 3 ? '✓ 완료' : (s.n < R.unlocked ? '건너뜀' : (s.n === R.unlocked ? '지금 단계' : '도전'));
      var dots = ['tap', 'lyric', 'ear'].map(function (m) {
        return '<i class="' + (d[m] ? 'on' : '') + '"></i>';
      }).join('');
      return '<div class="rap-st ' + state + '" data-st="' + s.n + '">' +
        '<span class="sn">' + (dc === 3 ? '✓' : 'LV.' + s.n) + '</span>' +
        '<button class="stx" type="button" data-rap="open" data-st="' + s.n + '">' +
        '<b>LV.' + s.n + ' · ' + esc(s.name) + '</b>' +
        '<span>' + esc(s.tag) + ' · ' + s.bpm + ' BPM</span>' +
        '<span class="rap-dots">' + dots + '</span>' +
        '</button>' +
        '<span class="rap-state">' + label + '</span>' +
        '<button class="fav-star rap-fav" type="button" data-fav="rap:lv' + s.n + '"' +
        ' data-ftitle="LV.' + s.n + ' · ' + esc(s.name) + '"' +
        ' data-fsub="' + esc(s.tag) + ' · ' + s.bpm + ' BPM"' +
        ' aria-label="LV.' + s.n + ' 즐겨찾기">☆</button>' +
        '</div>';
    }).join('');
    if (window.YHFav) YHFav.refresh();
  }

  /* ---------------- 단계 훈련 ---------------- */
  function openStage(n) {
    var s = stageOf(n);
    if (!s) return;
    V.stage = s;
    V.mode = 'tap';
    V.feel = s.feel == null ? 0 : s.feel;
    renderStage();
    showView('stage');
  }

  function gridHtml(id, steps, drums, anchors, opts) {
    var o = opts || {};
    var rows = [['kick', '🔴'], ['snare', '🟣'], ['hat', '🟡']];
    var arr = (anchors && anchors[0]) || [];
    var html = '<div class="rap-grid" id="' + id + '" style="--cols:' + steps + '">';
    rows.forEach(function (r) {
      html += '<div class="gr-row"><span class="gr-lb">' + r[1] + '</span>';
      for (var i = 0; i < steps; i++) {
        var on = (drums[r[0]] || []).indexOf(i) >= 0;
        html += '<i class="gr-c' + (on ? ' on' : '') + (i % 4 === 0 ? ' b4' : '') + '" data-row="' + r[0] + '" data-step="' + i + '"></i>';
      }
      html += '</div>';
    });
    if (!o.noTapRow) {
      html += '<div class="gr-row taprow"><span class="gr-lb">👆</span>';
      for (var j = 0; j < steps; j++) {
        html += '<i class="gr-c tap' + (arr.indexOf(j) >= 0 ? ' on' : '') + (j % 4 === 0 ? ' b4' : '') + '" data-row="tap" data-step="' + j + '"></i>';
      }
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  function feelings(s) {
    if (s.n !== 5) return '';
    return '<div class="rap-row rap-feel" role="group" aria-label="그루브 느낌">' +
      '<button class="rap-chip' + (V.feel === 0 ? ' on' : '') + '" type="button" data-rap="feel" data-v="0">🎯 칼박 0ms</button>' +
      '<button class="rap-chip' + (V.feel === 25 ? ' on' : '') + '" type="button" data-rap="feel" data-v="25">🛋️ 레이백 +25ms</button>' +
      '<button class="rap-chip' + (V.feel === -25 ? ' on' : '') + '" type="button" data-rap="feel" data-v="-25">🚀 푸시 −25ms</button>' +
      '</div>';
  }

  var TEMPOS = [[0.6, '0.6x'], [0.7, '0.7x'], [0.85, '0.85x'], [1, '1.0x']];
  function tempoRow() {
    return '<div class="rap-row rap-tempo" role="group" aria-label="속도 — 손 · 가사 · 귀 모두에 적용">' +
      '<span class="rap-lbl">🐢 속도</span>' +
      TEMPOS.map(function (t) {
        return '<button class="rap-chip s' + (R.tempo === t[0] ? ' on' : '') + '" type="button" data-rap="tempo" data-v="' + t[0] + '">' + t[1] + '</button>';
      }).join('') +
      '</div>';
  }

  function renderStage() {
    var s = V.stage;
    if (!s) return;
    var d = doneOf(s.n);
    var host = $('#rapStage');
    if (!host) return;
    var stars = '<button class="fav-star rap-fav" type="button" data-fav="rap:lv' + s.n + '"' +
      ' data-ftitle="LV.' + s.n + ' · ' + esc(s.name) + '" data-fsub="' + esc(s.tag) + ' · ' + s.bpm + ' BPM"' +
      ' aria-label="LV.' + s.n + ' 즐겨찾기">☆</button>';
    host.innerHTML =
      '<div class="rap-shd">' +
      '<button class="rap-back" type="button" data-rap="back">← 단계</button>' +
      '<div class="rap-shtx"><b>LV.' + s.n + ' · ' + esc(s.name) + '</b><span>' + esc(s.tag) + ' · ' + s.bpm + ' BPM</span></div>' +
      stars + '</div>' +
      '<div class="rap-goal"><span class="em">' + s.em + '</span><span>' + esc(s.goal) + '</span></div>' +
      '<div class="rap-rep"><span class="rp-em">🎧</span><div><b>' + esc(s.reps) + '</b><span>이 기술을 쓰는 대표 래퍼 · ' + esc(s.repsSub) + '</span></div></div>' +
      '<div class="rap-tabs" role="tablist">' +
      '<button class="rap-tab' + (V.mode === 'tap' ? ' on' : '') + '" type="button" data-rap="mode" data-m="tap">🖐️ 손 터치</button>' +
      '<button class="rap-tab' + (V.mode === 'lyric' ? ' on' : '') + '" type="button" data-rap="mode" data-m="lyric">🗣️ 가사 입으로</button>' +
      '<button class="rap-tab' + (V.mode === 'ear' ? ' on' : '') + '" type="button" data-rap="mode" data-m="ear">🎧 귀로만</button>' +
      '</div>' +
      tempoRow() + feelings(s) +
      paneTap(s, d) + paneLyric(s, d) + paneEar(s, d) +
      '<div class="rap-nextrow" id="rapNextRow">' + nextRow(s) + '</div>';
    paintPanels();
    if (window.YHFav) YHFav.refresh();
  }

  function nextRow(s) {
    var d = doneOf(s.n), dc = doneCount(s.n);
    if (s.n >= 6) return dc === 3 ? '<span class="rap-done">🏆 6단계 완주 — 한·영 랩 플로우 완성!</span>' : '<span class="rap-done">' + dc + ' / 3 훈련 완료</span>';
    return '<button class="rap-btn wide" type="button" data-rap="nextstage">LV.' + (s.n + 1) + '로 →</button>';
  }

  function paneTap(s, d) {
    return '<div class="rap-pane" id="rapPaneTap">' +
      gridHtml('rapGrid', s.steps, s.drums, s.anchors) +
      '<div class="rap-hint">👆 연한 동그라미가 <b>내가 칠 자리</b>예요 · 4마디면 끝나요</div>' +
      '<button class="rap-pad" type="button" data-rap="pad" id="rapPad">👆 박자에 맞춰 톡톡<em>시작을 누르면 카운트 뒤에 바로 이어져요</em></button>' +
      '<div class="rap-row">' +
      '<button class="rap-btn primary" type="button" data-rap="tapstart">▶ 시작</button>' +
      '<button class="rap-btn" type="button" data-rap="stop">⏹ 멈춤</button>' +
      '</div>' +
      '<div class="rap-score" id="rapTapScore">' + scoreHtml('<b>' + esc(s.tip) + '</b>') + '</div>' +
      '</div>';
  }

  function scoreHtml(html) { return '<div class="rap-sc-in">' + html + '</div>'; }

  function paneLyric(s, d) {
    return '<div class="rap-pane" id="rapPaneLyric" hidden>' +
      '<div class="rap-lyh"><span class="k">🇰🇷 한국어 랩</span>' +
      '<button class="rap-mini" type="button" data-rap="tts" data-lang="ko">🔈 읽어 주기</button></div>' +
      '<div class="rap-lyblock" id="rapKo">' + s.ko.map(function (l) {
        return '<div class="rap-ln" data-bar="' + l.bar + '">' + lyrHtml(l) + '</div>';
      }).join('') + '</div>' +
      '<div class="rap-lyh"><span class="k">🇺🇸 English Rap</span>' +
      '<button class="rap-mini on" type="button" data-rap="guide">한글 발음 가이드</button>' +
      '<button class="rap-mini" type="button" data-rap="tts" data-lang="en">🔈 읽어 주기</button></div>' +
      '<div class="rap-lyblock" id="rapEn">' + s.en.map(function (l) {
        return '<div class="rap-ln" data-bar="' + l.bar + '">' + lyrHtml(l) +
          '<div class="rap-guide"><span>' + esc(l.guide) + '</span>' +
          (l.link ? '<em>🔗 ' + l.link + '</em>' : '') + '</div></div>';
      }).join('') + '</div>' +
      '<div class="rap-legend">🎨 <b class="lg-acc">보라 = 강세</b> (2·4박 스네어 자리) · <b class="lg-rhy">핑크 = 라임</b> · 💨 숨 쉬는 자리</div>' +
      '<div class="rap-row">' +
      '<button class="rap-btn primary" type="button" data-rap="lyrplay">▶ 드럼에 맞춰 들어 보기</button>' +
      '<button class="rap-btn" type="button" data-rap="lyrmic">🎤 영어 한 줄</button>' +
      '</div>' +
      '<div class="rap-micfb" id="rapLyrFb"></div>' +
      '<div class="rap-recbox">' +
      '<div class="rap-lyh"><span class="k">🎙️ 내 랩 즉석 녹음</span><span class="rap-rechint" id="rapRecHint">비트 위에서 바로 녹음해요</span></div>' +
      '<div class="rap-row">' +
      '<button class="rap-btn rec" type="button" data-rap="rec">🎙️ 녹음 시작</button>' +
      '<button class="rap-btn" type="button" data-rap="recstop" disabled>⏹ 정지</button>' +
      '</div>' +
      '<div class="rap-recbar" id="rapRecBar" hidden><i></i><span>● REC 0:00</span></div>' +
      '<div class="rap-row">' +
      '<button class="rap-btn" type="button" data-rap="playrec" disabled>▶ 내 목소리</button>' +
      '<button class="rap-btn" type="button" data-rap="playrecbeat" disabled>🎧 비트와 함께</button>' +
      '</div>' +
      '<div class="rap-micfb" id="rapRecFb"></div>' +
      '</div>' +
      '</div>';
  }

  function paneEar(s, d) {
    return '<div class="rap-pane" id="rapPaneEar" hidden>' +
      '<div class="rap-earcard"><span class="em">🎧</span><div><b>화면은 가리고, 귀만 믿어요</b>' +
      '<span>한 마디 먼저 들려주고 → <b>1 · 2 · 3 · 4</b> 카운트 → 4마디를 그대로 따라 쳐요.</span></div></div>' +
      '<div class="rap-count" id="rapCount">🙈</div>' +
      '<div class="rap-gridbox" id="rapEarGrid"></div>' +
      '<button class="rap-pad ghost" type="button" data-rap="pad" id="rapEggPad">👆 들리는 대로 톡톡<em>그리드는 끝나고 보여 줄게요</em></button>' +
      '<div class="rap-row">' +
      '<button class="rap-btn primary" type="button" data-rap="earstart">▶ 시작</button>' +
      '<button class="rap-btn" type="button" data-rap="stop">⏹ 멈춤</button>' +
      '</div>' +
      '<div class="rap-score" id="rapEarScore">' + scoreHtml('먼저 <b>한 마디</b>를 귀로 담아 보세요.') + '</div>' +
      '</div>';
  }

  function paintPanels() {
    var map = { tap: '#rapPaneTap', lyric: '#rapPaneLyric', ear: '#rapPaneEar' };
    Object.keys(map).forEach(function (k) {
      var el = $(map[k]);
      if (el) el.hidden = k !== V.mode;
    });
    var s = V.stage;
    if (s && V.mode === 'ear') {
      var host = $('#rapEarGrid');
      if (host && !host.dataset.built) {
        host.innerHTML = '<div class="rap-hidden">🙈 시각 가이드 숨김 — 시작하면 귀로만</div>';
        host.dataset.built = '1';
      }
    }
    // 한글 발음 가이드 토글 상태
    var g = $('#rapPaneLyric .rap-guide');
    var gb = $('#rapPaneLyric [data-rap="guide"]');
    $$('#rapPaneLyric .rap-guide').forEach(function (el) { el.hidden = !V.guide; });
    if (gb) gb.classList.toggle('on', V.guide);
  }

  /* ---------------- 그리드 · 점수 페인트 ---------------- */
  function paintStep(idx) {
    var run = RUN.run;
    var steps = run ? run.steps : (V.stage ? V.stage.steps : 16);
    var step = -1, bar = -1;
    if (idx >= 0) {
      step = ((idx % steps) + steps) % steps;
      bar = Math.floor(idx / steps);
    }
    ['#rapGrid', '#rapTGrid'].forEach(function (sel) {
      var host = $(sel);
      if (!host) return;
      $$('.gr-c', host).forEach(function (c) {
        var on = step >= 0 && +c.dataset.step === step;
        c.classList.toggle('cur', on);
      });
    });
    if (bar >= 0) {
      var ci = run ? run.ci : 0, demo = run ? run.demo : 0;
      var lb = (bar - (ci + demo)) % 2;
      if (lb < 0) lb = 0;
      $$('#rapPaneLyric .rap-ln').forEach(function (el) {
        el.classList.toggle('on', +el.dataset.bar === lb);
      });
    }
    paintCount(idx, steps);
  }

  function paintCount(idx, steps) {
    var el = $('#rapCount');
    if (!el) return;
    var s = V.stage;
    if (!s) return;
    steps = steps || s.steps;
    if (idx < 0) { el.textContent = '🙈'; el.className = 'rap-count'; return; }
    var bar = Math.floor(idx / steps), step = idx % steps;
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
    }
    var ub = bar - ci - demo;
    var beat2 = Math.floor(step / (steps / 4)) + 1;
    el.textContent = '🖐️ ' + (ub + 1) + '마디 · ' + beat2;
    el.className = 'rap-count go';
  }

  function flashPad(txt) {
    var p = V.view === 'test' ? $('#rapTGrid') : null;
    var padEl = p ? $('#rapTest .rap-pad') : (V.mode === 'ear' ? $('#rapEggPad') : $('#rapPad'));
    if (!padEl) return;
    padEl.dataset.fb = txt;
    if (padEl._fbt) clearTimeout(padEl._fbt);
    padEl._fbt = setTimeout(function () { delete padEl.dataset.fb; }, 900);
  }

  function paintLiveScore() {
    var st = RUN.stats;
    if (!st) return;
    var el = V.view === 'test' ? $('#rapTScore') : (V.mode === 'ear' ? $('#rapEarScore') : $('#rapTapScore'));
    if (!el) return;
    el.innerHTML = '<div class="rap-sc-in">' + scChips(st) + '</div>';
  }
  function scChips(st) {
    var avg = st.n ? Math.round(st.absSum / st.n) : 0;
    return '<div class="rap-sc">' +
      '<span class="p"><b>' + st.perfect + '</b>Perfect</span>' +
      '<span class="g"><b>' + st.good + '</b>Good</span>' +
      '<span class="e"><b>' + st.early + '</b>빠름</span>' +
      '<span class="l"><b>' + st.late + '</b>늦음</span>' +
      '<span class="a"><b>±' + avg + 'ms</b>평균</span>' +
      '</div>';
  }

  /* ---------------- 시작 · 결과 ---------------- */
  function startTap() {
    var s = V.stage;
    if (!s) return;
    var run = makeRun({
      bpm: s.bpm, steps: s.steps, drums: s.drums, anchors: s.anchors,
      bars: 4, countIn: true, tempo: R.tempo, feel: V.feel
    });
    if (!run) return;
    playRun(run, 'tap', function (st) {
      var acc = scoreOf(st);
      markDone(s.n, 'tap');
      var el = $('#rapTapScore');
      if (el) el.innerHTML = '<div class="rap-sc-in">' + scChips(st) +
        '<div class="rap-acc">정확도 <b>' + acc + '%</b> · ' + (acc >= 80 ? '완벽해요! 🎉' : acc >= 55 ? '좋아요 — 한 번 더!' : '천천히 0.70x로 다시!') + '</div>' +
        '<span class="rap-mark">✓ 손 터치 완료</span></div>';
      refreshNext();
    });
    paintBtns();
  }

  function startEar() {
    var s = V.stage;
    if (!s) return;
    var run = makeRun({
      bpm: s.bpm, steps: s.steps, drums: s.drums, anchors: s.anchors,
      bars: 4, countIn: true, demo: true, tempo: R.tempo, feel: V.feel
    });
    if (!run) return;
    var host = $('#rapEarGrid');
    if (host) { host.innerHTML = '<div class="rap-hidden">🙈 시각 가이드 숨김 — 지금은 귀로만</div>'; host.dataset.built = '1'; }
    playRun(run, 'ear', function (st) {
      var acc = scoreOf(st);
      markDone(s.n, 'ear');
      var el = $('#rapEarScore');
      if (el) el.innerHTML = '<div class="rap-sc-in">' + scChips(st) +
        '<div class="rap-acc">귀만으로 정확도 <b>' + acc + '%</b> · ' + (acc >= 80 ? '귀가 열렸어요! 🎧' : acc >= 55 ? '좋아요 — 한 번 더!' : '조금 더 천천히 가 볼까요?') + '</div>' +
        '<span class="rap-mark">✓ 귀로만 완료</span></div>';
      if (host) {
        host.innerHTML = '<div class="rap-reveal"><b>👀 이제 보여 줄게요</b>' +
          gridHtml('rapEarGrid2', s.steps, s.drums, s.anchors, { noTapRow: true }) + '</div>';
      }
      refreshNext();
    });
    paintBtns();
  }

  function refreshNext() {
    var row = $('#rapNextRow');
    if (row && V.stage) row.innerHTML = nextRow(V.stage);
    if (V.stage) {
      var done = doneCount(V.stage.n);
      var tab = $$('.rap-tab');
      tab.forEach(function (b, i) {
        var m = ['tap', 'lyric', 'ear'][i];
        var d = doneOf(V.stage.n);
        b.classList.toggle('done', !!d[m]);
      });
      if (done === 3) save();
    }
  }

  function paintBtns() {
    $$('[data-rap="tapstart"], [data-rap="earstart"], [data-rap="lyrplay"]').forEach(function (b) {
      b.disabled = !!RUN.on;
    });
    $$('[data-rap="stop"]').forEach(function (b) { b.disabled = !RUN.on; });
  }

  /* ---------------- 가사 재생 · TTS · 마이크 ---------------- */
  function lyrPlay() {
    var s = V.stage;
    if (!s) return;
    var run = makeRun({
      bpm: s.bpm, steps: s.steps, drums: s.drums, anchors: s.anchors,
      bars: 2, tempo: R.tempo, feel: V.feel, targets: false
    });
    if (!run) return;
    playRun(run, 'lyric', null);
    paintBtns();
  }

  function tts(lang) {
    var s = V.stage;
    if (!s || !window.speechSynthesis) return;
    var lines = lang === 'en' ? s.en : s.ko;
    var txt = lines.map(plainText).join('. ');
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(txt);
      u.lang = lang === 'en' ? 'en-US' : 'ko-KR';
      u.rate = lang === 'en' ? 0.92 : 1;
      window.speechSynthesis.speak(u);
    } catch (e) { /* noop */ }
  }

  function norm(t) {
    return String(t || '').toLowerCase().replace(/[^a-z0-9'\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function matchScore(said, words) {
    var s = norm(said).split(' ');
    var hit = 0;
    (words || []).forEach(function (w) {
      var key = String(w).toLowerCase();
      for (var i = 0; i < s.length; i++) {
        if (s[i] === key || (key.length > 3 && s[i].indexOf(key.slice(0, key.length - 1)) === 0)) { hit++; break; }
      }
    });
    return Math.round(100 * hit / Math.max(1, (words || []).length));
  }

  var SR = { busy: false };
  function hasSR() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
  function listen(o) {
    if (!hasSR()) { o.onFail('nosupport'); return; }
    if (SR.busy) { o.onFail('busy'); return; }
    var C = window.SpeechRecognition || window.webkitSpeechRecognition;
    var r;
    try { r = new C(); } catch (e) { o.onFail('noready'); return; }
    var done = false, timer = 0;
    SR.busy = true;
    r.lang = 'en-US'; r.interimResults = false; r.continuous = false; r.maxAlternatives = 3;
    function fin(fn, a, b) {
      if (done) return;
      done = true; SR.busy = false;
      clearTimeout(timer);
      try { r.stop(); } catch (e) { /* noop */ }
      fn(a, b);
    }
    timer = setTimeout(function () { fin(o.onFail, 'timeout'); }, 9000);
    r.onresult = function (e) {
      var t = '';
      try { t = e.results[0][0].transcript || ''; } catch (err) { /* noop */ }
      fin(o.onDone, matchScore(t, o.words), t);
    };
    r.onerror = function (e) { fin(o.onFail, (e && e.error) || 'error'); };
    r.onend = function () { fin(o.onFail, 'noresult'); };
    try { r.start(); } catch (e) { fin(o.onFail, 'noready'); }
  }

  function lyrMic() {
    var s = V.stage;
    if (!s) return;
    var fb = $('#rapLyrFb');
    var line = s.en[0];
    if (fb) fb.innerHTML = '🎤 <b>“' + esc(line.text.replace(/[*~·]/g, ' ').replace(/\s+/g, ' ').trim()) + '”</b> — 3초 뒤 듣기 시작해요…';
    setTimeout(function () {
      listen({
        words: line.words,
        onDone: function (score, said) {
          if (fb) fb.innerHTML = '🎤 들었어요: “' + esc(said) + '” → <b>' + score + '%</b> ' +
            (score >= 70 ? '좋아요! 연음을 살려 봐요 🎉' : '괜찮아요 — 발음 가이드 보고 한 번 더!');
        },
        onFail: function (why) {
          if (fb) fb.innerHTML = '🎤 마이크를 못 켰어요 (' + esc(why) + ') — 괜찮아요, <b>가사와 발음 가이드</b>로 연습하면 돼요.';
        }
      });
    }, 600);
  }

  /* ---------------- 🎙️ 즉석 녹음 (MediaRecorder) ---------------- */
  var REC = { mr: null, stream: null, chunks: [], url: '', blob: null, timer: 0, t0: 0, el: null };

  function recStart() {
    var s = V.stage;
    var fb = $('#rapRecFb');
    if (!s) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      if (fb) fb.innerHTML = '🎙️ 이 브라우저는 녹음을 지원하지 않아요 — <b>마이크 없이</b> 가사로 연습해요.';
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      REC.stream = stream;
      REC.chunks = [];
      var opt = {};
      try { if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm')) opt.mimeType = 'audio/webm'; } catch (e) { /* noop */ }
      var mr = new MediaRecorder(stream, opt);
      REC.mr = mr;
      mr.ondataavailable = function (e) { if (e.data && e.data.size) REC.chunks.push(e.data); };
      mr.onstop = function () {
        try {
          REC.blob = new Blob(REC.chunks, { type: (mr.mimeType || 'audio/webm') });
          if (REC.url) URL.revokeObjectURL(REC.url);
          REC.url = URL.createObjectURL(REC.blob);
          $$('[data-rap="playrec"], [data-rap="playrecbeat"]').forEach(function (b) { b.disabled = !REC.url; });
          if (fb) fb.innerHTML = '✅ 녹음 저장됨 — <b>' + recSize() + '</b> · ▶ 내 목소리로 들어 보세요';
        } catch (e) { /* noop */ }
        recStopBeat();
      };
      mr.start();
      recBeat(true);
      recUi(true);
      if (fb) fb.innerHTML = '● 녹음 중 — 비트가 계속 흘러요. 끝나면 ⏹ 정지!';
    }).catch(function () {
      if (fb) fb.innerHTML = '🎙️ 마이크 권한이 없어서 녹음은 못 해요 — 대신 <b>가사 · 발음 가이드</b>로 체크해요.';
      recUi(false);
    });
  }
  function recSize() {
    if (!REC.blob) return '0KB';
    var kb = Math.round(REC.blob.size / 1024);
    return kb > 1024 ? (Math.round(kb / 102.4) / 10) + 'MB' : Math.max(1, kb) + 'KB';
  }
  function recUi(on) {
    var bar = $('#rapRecBar'), start = $('[data-rap="rec"]'), stop = $('[data-rap="recstop"]');
    if (bar) bar.hidden = !on;
    if (start) start.disabled = !!on;
    if (stop) stop.disabled = !on;
    if (on) {
      REC.t0 = Date.now();
      if (REC.timer) clearInterval(REC.timer);
      REC.timer = setInterval(function () {
        var s = Math.floor((Date.now() - REC.t0) / 1000);
        var el = $('#rapRecBar span');
        if (el) el.textContent = '● REC ' + Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
      }, 250);
    } else if (REC.timer) { clearInterval(REC.timer); REC.timer = 0; }
  }
  function recStop(silent) {
    if (REC.mr && REC.mr.state !== 'inactive') { try { REC.mr.stop(); } catch (e) { /* noop */ } }
    if (REC.stream) { try { REC.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* noop */ } }
    REC.stream = null;
    recUi(false);
    if (silent) recStopBeat();
  }
  function recBeat(on) {
    var s = V.stage;
    if (!s) return;
    if (!on) { recStopBeat(); return; }
    var run = makeRun({
      bpm: s.bpm, steps: s.steps, drums: s.drums, anchors: s.anchors,
      bars: 32, tempo: R.tempo, feel: V.feel, targets: false
    });
    if (!run) return;
    RUN.loop = true;
    playRun(run, 'rec', null);
  }
  function recStopBeat() {
    RUN.loop = false;
    stopRun();
  }
  function recPlay(withBeat) {
    if (!REC.url) return;
    try {
      if (!REC.el) { REC.el = new Audio(); }
      REC.el.src = REC.url;
      REC.el.currentTime = 0;
      if (withBeat) recBeat(true);
      var p = REC.el.play();
      if (p && p.catch) p.catch(function () { /* noop */ });
    } catch (e) { /* noop */ }
  }

  /* ---------------- 테스트 화면 ---------------- */
  function openTest() {
    TST.step = 'intro'; TST.i = 0; TST.r = []; TST.e = [];
    renderTest();
    showView('test');
  }

  function testProg(step, i) {
    var dots = '';
    var items = [['리듬 1', 0], ['리듬 2', 0], ['리듬 3', 0], ['영어 1', 0], ['영어 2', 0]];
    var pos = step === 'rhythm' ? i : (step === 'eng' ? 3 + i : -1);
    items.forEach(function (it, k) {
      dots += '<i class="' + (k < pos ? 'done' : k === pos ? 'on' : '') + '"></i>';
    });
    return '<div class="rap-prog">' + dots + '</div>';
  }

  function renderTest() {
    var host = $('#rapTest');
    if (!host) return;
    if (TST.step === 'intro') {
      host.innerHTML =
        '<div class="rap-thd"><b>🎯 입장 레벨 테스트</b><span>1분 30초 · 세 가지만 확인해요</span></div>' +
        '<div class="rap-tcard">' +
        '<div class="rap-tstep"><span class="n">1</span><div><b>리듬 정확도</b><span>8비트 정박 → 16비트 엇박 → 셋잇단음표, 직접 톡톡 (ms 판정)</span></div></div>' +
        '<div class="rap-tstep"><span class="n">2</span><div><b>영어 발음 & 연음</b><span>짧은 랩 2문장 — 마이크로 말하거나, 없으면 자가 체크</span></div></div>' +
        '<div class="rap-tstep"><span class="n">3</span><div><b>시작 레벨 결정</b><span>이미 되는 단계는 건너뛰고 그 레벨부터 바로</span></div></div>' +
        '<button class="rap-btn primary wide" type="button" data-rap="testgo">✊ 시작</button>' +
        '<button class="rap-btn wide" type="button" data-rap="testskip">건너뛰고 LV.1부터</button>' +
        '</div>';
      return;
    }
    if (TST.step === 'rhythm') {
      var t = TESTS[TST.i];
      host.innerHTML =
        '<div class="rap-thd"><b>① 리듬 정확도</b><span>' + (TST.i + 1) + ' / ' + TESTS.length + '</span></div>' +
        testProg('rhythm', TST.i) +
        '<div class="rap-tcard">' +
        '<div class="rap-tname">' + esc(t.name) + '<span>' + esc(t.sub) + ' · ' + t.bpm + ' BPM</span></div>' +
        gridHtml('rapTGrid', t.steps, t.drums, t.anchors) +
        '<button class="rap-pad" type="button" data-rap="pad">👆 들리는 자리에 톡톡<em>카운트 1 · 2 · 3 · 4 뒤에 두 마디</em></button>' +
        '<button class="rap-btn primary wide" type="button" data-rap="teststart">▶ 카운트 · 시작</button>' +
        '<div class="rap-score" id="rapTScore">' + scoreHtml('긴장 안 해도 돼요 — <b>지금 실력</b>만 보면 돼요.') + '</div>' +
        '</div>';
      return;
    }
    if (TST.step === 'eng') {
      var e = EN_TESTS[TST.i];
      host.innerHTML =
        '<div class="rap-thd"><b>② 영어 발음 & 연음</b><span>' + (TST.i + 1) + ' / ' + EN_TESTS.length + '</span></div>' +
        testProg('eng', TST.i) +
        '<div class="rap-tcard">' +
        '<div class="rap-enline">' + lyrHtml({ text: e.text }) + '</div>' +
        '<div class="rap-guide"><span>' + esc(e.guide) + '</span><em>🔗 ' + e.link + '</em></div>' +
        '<div class="rap-row">' +
        '<button class="rap-btn primary" type="button" data-rap="engmic">🎤 마이크로 말하기</button>' +
        '<button class="rap-btn" type="button" data-rap="tts-en">🔈 듣기</button>' +
        '</div>' +
        '<div class="rap-selfbox"><b>마이크가 없어도 괜찮아요</b><span>스스로 체크:</span>' +
        '<div class="rap-row">' +
        '<button class="rap-btn small" type="button" data-rap="self" data-v="90">😎 잘 했어요</button>' +
        '<button class="rap-btn small" type="button" data-rap="self" data-v="70">🙂 괜찮아요</button>' +
        '<button class="rap-btn small" type="button" data-rap="self" data-v="40">😅 다시</button>' +
        '</div></div>' +
        '<div class="rap-micfb" id="rapTestFb"></div>' +
        '</div>';
      return;
    }
    // result
    var lv = R.place ? R.place.lv : 1;
    host.innerHTML =
      '<div class="rap-thd"><b>🎤 시작 레벨</b><span>준비 끝!</span></div>' +
      '<div class="rap-result">' +
      '<span class="em">🎤</span>' +
      '<b>당신의 시작 레벨은 <em>LV.' + lv + '</em></b>' +
      '<span>리듬 평균 ±' + (R.place ? R.place.ms : 0) + 'ms · 착지 ' + (R.place ? R.place.hit : 0) + '% · 영어 ' + (R.place ? R.place.eng : 0) + '%</span>' +
      '<p>' + (lv === 2 ? 'LV.1은 <b>건너뜀</b>으로 표시했어요. 언제든 다시 열 수 있어요.' : lv > 2 ? 'LV.1 ~ LV.' + (lv - 1) + '은 <b>건너뜀</b>으로 표시했어요. 언제든 다시 열 수 있어요.' : '기초부터 차근차근 — 6단계면 충분해요.') + '</p>' +
      '<button class="rap-btn primary wide" type="button" data-rap="startlv">LV.' + lv + '부터 시작</button>' +
      '<button class="rap-btn wide" type="button" data-rap="startall">LV.1부터 모두 보기</button>' +
      '</div>';
  }

  function testStartRhythm() {
    var t = TESTS[TST.i];
    var run = makeRun({
      bpm: t.bpm, steps: t.steps, drums: t.drums, anchors: t.anchors,
      bars: 2, countIn: true, tempo: 1
    });
    if (!run) return;
    playRun(run, 'testr', function (st) {
      var acc = scoreOf(st);
      var hits = st.total ? st.n / st.total : 0;
      TST.r.push({ ms: st.n ? Math.round(st.absSum / st.n) : 999, hit: Math.round(hits * 100), acc: acc });
      var el = $('#rapTScore');
      if (el) el.innerHTML = '<div class="rap-sc-in">' + scChips(st) +
        '<div class="rap-acc">이 패턴 <b>' + acc + '%</b></div>' +
        '<button class="rap-btn primary wide" type="button" data-rap="testnext">' +
        (TST.i < TESTS.length - 1 ? '다음 패턴 →' : '영어 발음 테스트 →') + '</button></div>';
    });
  }

  function testNext() {
    if (TST.step === 'rhythm') {
      TST.i++;
      if (TST.i >= TESTS.length) { TST.step = 'eng'; TST.i = 0; }
    } else if (TST.step === 'eng') {
      TST.i++;
      if (TST.i >= EN_TESTS.length) { finishTest(); return; }
    }
    renderTest();
  }

  function engScore(v, who) {
    TST.e.push(v);
    var fb = $('#rapTestFb');
    if (fb) fb.innerHTML = '✅ ' + who + ' — ' + v + '%';
    setTimeout(testNext, 520);
  }

  function finishTest() {
    var rs = TST.r, es = TST.e;
    var ms = 0, hit = 0;
    rs.forEach(function (x) { ms += x.ms; hit += x.hit; });
    ms = rs.length ? Math.round(ms / rs.length) : 999;
    hit = rs.length ? Math.round(hit / rs.length) : 0;
    var eng = es.length ? Math.round(es.reduce(function (a, b) { return a + b; }, 0) / es.length) : 0;
    var lv = 1;
    if (hit >= 80 && ms <= 60) lv = 4;
    else if (hit >= 70 && ms <= 90) lv = 3;
    else if (hit >= 55 && ms <= 120) lv = 2;
    else lv = 1;
    var p3 = rs[2];
    if (p3) {
      if (p3.hit >= 70 && p3.ms <= 80) lv = Math.max(lv, 4);
      if (p3.hit >= 80 && p3.ms <= 55) lv = Math.max(lv, 5);
      if (p3.hit >= 85 && p3.ms <= 40 && ms <= 50) lv = Math.max(lv, 6);
    }
    if (eng >= 80) lv = Math.min(6, lv + 1);
    lv = clamp(lv, 1, 6);
    R.place = { lv: lv, ms: ms, hit: hit, eng: eng, at: Date.now() };
    R.lv = lv;
    R.unlocked = Math.max(R.unlocked, lv);
    save();
    TST.step = 'result';
    renderTest();
  }

  /* ---------------- 이벤트 ---------------- */
  function onRap(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var pad = t.closest('.rap-pad');
    if (pad) { e.preventDefault(); tapNow(); return; }
    var el = t.closest('[data-rap]');
    if (!el) return;
    var act = el.getAttribute('data-rap');
    if (act === 'back') { stopRun(); renderHome(); showView('home'); return; }
    if (act === 'world') { renderWorld(); showView('world'); return; }
    if (act === 'test') { openTest(); return; }
    if (act === 'open') { openStage(+el.dataset.st); return; }
    if (act === 'mode') { V.mode = el.dataset.m; stopRun(); paintTabs(); paintPanels(); return; }
    if (act === 'tempo') {
      R.tempo = parseFloat(el.dataset.v) || 1; save();
      $$('.rap-chip.s').forEach(function (b) { b.classList.toggle('on', parseFloat(b.dataset.v) === R.tempo); });
      if (RUN.on) {
        if (RUN.kind === 'tap') startTap();
        else if (RUN.kind === 'ear') startEar();
        else if (RUN.kind === 'lyric') lyrPlay();
        else if (RUN.kind === 'rec') recBeat(true);
      }
      return;
    }
    if (act === 'feel') {
      V.feel = parseInt(el.dataset.v, 10) || 0;
      $$('.rap-chip[data-rap="feel"]').forEach(function (b) { b.classList.toggle('on', parseInt(b.dataset.v, 10) === V.feel); });
      return;
    }
    if (act === 'tapstart') { startTap(); return; }
    if (act === 'earstart') { startEar(); return; }
    if (act === 'lyrplay') { lyrPlay(); return; }
    if (act === 'stop') { RUN.loop = false; stopRun(); return; }
    if (act === 'guide') { V.guide = !V.guide; paintPanels(); return; }
    if (act === 'tts') { tts(el.dataset.lang === 'en' ? 'en' : 'ko'); return; }
    if (act === 'lyrmic') { lyrMic(); return; }
    if (act === 'rec') { recStart(); return; }
    if (act === 'recstop') { recStop(); return; }
    if (act === 'playrec') { recPlay(false); return; }
    if (act === 'playrecbeat') { recPlay(true); return; }
    if (act === 'nextstage') { openStage(Math.min(6, (V.stage ? V.stage.n : 1) + 1)); return; }
    if (act === 'testgo') { TST.step = 'rhythm'; TST.i = 0; renderTest(); return; }
    if (act === 'testskip') {
      R.place = null; R.lv = 1; R.unlocked = Math.max(R.unlocked, 1); save();
      openStage(1); return;
    }
    if (act === 'teststart') { testStartRhythm(); return; }
    if (act === 'testnext') { testNext(); return; }
    if (act === 'engmic') { engMic(); return; }
    if (act === 'tts-en') { tts('en'); return; }
    if (act === 'self') { engScore(parseInt(el.dataset.v, 10) || 70, '자가 체크'); return; }
    if (act === 'startlv') { openStage(R.place ? R.place.lv : 1); return; }
    if (act === 'startall') { openStage(1); return; }
  }

  function engMic() {
    var e = EN_TESTS[TST.i];
    var fb = $('#rapTestFb');
    if (fb) fb.innerHTML = '🎤 “' + esc(e.text) + '” — 3초 뒤 듣기 시작해요…';
    setTimeout(function () {
      listen({
        words: e.words,
        onDone: function (score, said) {
          if (fb) fb.innerHTML = '🎤 들었어요: “' + esc(said) + '” → <b>' + score + '%</b>';
          engScore(score, '마이크 인식');
        },
        onFail: function (why) {
          if (fb) fb.innerHTML = '🎤 마이크를 못 켰어요 (' + esc(why) + ') — 아래 <b>스스로 체크</b>로 이어가요.';
        }
      });
    }, 600);
  }

  function paintTabs() {
    $$('.rap-tab').forEach(function (b) { b.classList.toggle('on', b.dataset.m === V.mode); });
  }

  function wire() {
    var root = $('#rapRoot');
    if (!root) return;
    root.addEventListener('pointerdown', function (e) {
      var pad = e.target && e.target.closest ? e.target.closest('.rap-pad') : null;
      if (!pad) return;
      e.preventDefault();
      tapNow();
    }, { passive: false });
    root.addEventListener('click', onRap);
    var home = $('#rapHomeBtn');
    if (home) home.addEventListener('click', closeRap);
    var player = $('#rapPlayerBtn');
    if (player) player.addEventListener('click', function () {
      stopRun();
      var r = $('#rapRoot'); if (r) r.hidden = true;
      var b = $('#modeVocal'); if (b) b.click();
    });
    var entry = $('#modeRap');
    if (entry) entry.addEventListener('click', openRap);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { RUN.loop = false; stopRun(); recStop(true); }
    });
  }

  function init() {
    wire();
    renderHome();
    showView('home');
  }

  window.VP = window.VP || {};
  window.VP.rap = {
    open: openRap,
    close: closeRap,
    home: function () { renderHome(); showView('home'); },
    test: openTest,
    stage: openStage,
    mode: function (m) { V.mode = m; paintTabs(); paintPanels(); },
    start: function () { if (V.mode === 'ear') startEar(); else if (V.mode === 'tap') startTap(); else lyrPlay(); },
    stop: function () { RUN.loop = false; stopRun(); },
    preview: function (spec) {
      var s = stageOf(spec && spec.stage) || STAGES[0];
      var run = makeRun({
        bpm: s.bpm, steps: s.steps, drums: s.drums, anchors: s.anchors,
        bars: 2, tempo: 1, feel: s.feel || 0, targets: false
      });
      if (!run) return null;
      var A = audio();
      if (!A) return null;
      var bus = A.ctx.createGain();
      bus.gain.value = 0.95;
      bus.connect(A.drum && A.drum.connect ? A.drum : A.master);
      run.events.forEach(function (e) { A.hit(e.k, e.t, e.v, bus); });
      return {
        dur: run.dur + 0.2,
        stop: function () { try { bus.disconnect(); } catch (e) { /* noop */ } }
      };
    },
    state: function () {
      return {
        view: V.view, stage: V.stage ? V.stage.n : 0, mode: V.mode,
        playing: RUN.on, kind: RUN.kind, stats: RUN.stats ? { n: RUN.stats.n, total: RUN.stats.total, perfect: RUN.stats.perfect, good: RUN.stats.good } : null,
        lv: R.lv, unlocked: R.unlocked, place: R.place, done: R.done, tempo: R.tempo, feel: V.feel,
        rec: !!REC.url, guide: V.guide
      };
    },
    data: function () { return { stages: STAGES, tests: TESTS, en: EN_TESTS }; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
