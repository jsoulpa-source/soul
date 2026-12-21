/* ==========================================================================
   연호 스튜디오 v8.38 — 듀엣 무대 (중앙 대칭 · 두 명 모두 움직임)
     · 캐릭터 바꾸기 팝업의 제목 오른쪽에 「듀엣」 ON/OFF
     · 두 명을 고르면 홈 무대 · 데일리 무대 · 내 프로필 무대에 34% / 66% 대칭으로
     · 루프 영상(.webm 알파)이 있는 캐릭터는 둘 다 각자 영상이 동시에 재생
     · 영상이 없거나 줄인 동작 설정이면 CSS 모션으로 움직인다
   ========================================================================== */
(function () {
  'use strict';
  var DKEY = 'yhDuetV838';
  var OKEY = 'yhDuetOnV838';
  /* v9.29 — 듀엣 임시 닫기. true 로 바꾸면 듀엣 진입 버튼과 듀엣 무대가 다시 열린다.
     (듀엣 코드·저장된 짝 DKEY 는 그대로 보존 — 이 값만 true 로 되돌리면 된다) */
  var SHOW_DUET = false;
  var LOOP = {
    eden: 'img/motion/eden-loop.webm?v=909', sera: 'img/motion/sera-loop.webm?v=907',
    noah: 'img/motion/noah-loop.webm?v=909', julian: 'img/motion/julian-loop.webm?v=909',
    leo: 'img/motion/leo-loop.webm?v=909', soul: 'img/motion/soul-loop.webm?v=909',
    fred: 'img/motion/fred-loop.webm?v=909', marcus: 'img/motion/marcus-loop.webm?v=909',
    ace: 'img/motion/ace-loop.webm?v=907', ren: 'img/motion/ren-loop.webm?v=909',
    roa: 'img/motion/roa-loop.webm?v=907', seoyeon: 'img/motion/seoyeon-loop.webm?v=907',
    /* v8.50 — 나기: 성인 비율 재작화로 루프 영상 없이 CSS 모션
       v8.52 — 성인 체형 재작화 + 새 루프 영상(듀엣에서도 둘 다 각자 영상으로 움직인다)
       v8.44 — 실제 AI 영상 루프 4종 */
    quokka: 'img/motion/quokka-loop.webm?v=907', miko: 'img/motion/miko-loop.webm?v=908',
    mask: 'img/motion/mask-loop.webm?v=908', guitar: 'img/motion/guitar-loop.webm?v=908',
    nagi: 'img/motion/nagi-loop.webm?v=907', nova: 'img/motion/nova-loop.webm?v=908',
    crt: 'img/motion/crt-loop.webm?v=908', gumiho: 'img/motion/gumiho-loop.webm?v=908',
    dokkaebi: 'img/motion/dokkaebi-loop.webm?v=908',
    /* v8.73 — CHAR 25명 전원 반영 (이비·아리·쿼카 리아·눈쿼카가 빠져 있었다) */
    ebi: 'img/motion/lumi-loop.webm?v=907',
    /* v9.02 — 아리·쿼카 리아·눈쿼카는 새 누끼 그림으로 교체(옛 루프 영상 폐기)
       v9.04 — 새 그림으로 4명(아리·시안·눈쿼카·쿼카 리아) 춤 모션 영상을 새로 만들어 듀엣에도 연결 */
    roa2: 'img/motion/roa2-loop.webm?v=906', cyan: 'img/motion/cyan-loop.webm?v=906',
    snowquokka: 'img/motion/snowquokka-loop.webm?v=906', quokkaf: 'img/motion/quokkaf-loop.webm?v=906',
    /* v9.25 — 🦭 하프물범: 듀엣 무대에서 영상 없이 굳어 있던 문제 */
    seal: 'img/motion/seal-loop.webm'
  };
  /* v8.73 — mp4 대체본이 아직 없는 5명 (알파 webm 만) */
  var WEBM_ONLY = { fred: 1, julian: 1, leo: 1, noah: 1, soul: 1 };
  var MOT = {
    eden:   { k: 'bounce',  amp: 10, dur: 0.90, sw: 0,  rot: 0 },
    roa:    { k: 'sway',    amp: 3,  dur: 3.20, sw: 9,  rot: 1.4 },
    sera:   { k: 'nod',     amp: 5,  dur: 0.55, sw: 0,  rot: 0 },
    noah:   { k: 'sway',    amp: 3,  dur: 3.20, sw: 22, rot: 1.2 },
    julian: { k: 'twist',   amp: 3,  dur: 2.00, sw: 4,  rot: 3 },
    leo:    { k: 'bounce',  amp: 8,  dur: 0.75, sw: 0,  rot: 0 },
    soul:   { k: 'breathe', amp: 6,  dur: 4.00, sw: 0,  rot: 0.8 },
    seoyeon:{ k: 'sway',    amp: 3,  dur: 4.20, sw: 7,  rot: 1.0 },
    fred:   { k: 'bounce',  amp: 12, dur: 0.70, sw: 5,  rot: 1.5 },
    ren:    { k: 'tilt',    amp: 3,  dur: 2.40, sw: 9,  rot: 2.0 },
    nagi:   { k: 'breathe', amp: 4,  dur: 3.40, sw: 3,  rot: 0.8 },
    marcus: { k: 'sway',    amp: 3,  dur: 2.80, sw: 10, rot: 1.4 },
    ace:    { k: 'bounce',  amp: 7,  dur: 0.88, sw: 2,  rot: 0 },
    /* v8.50 — 노바 · 씨알티 · 구미호 (영상이 꺼질 때 쓰는 CSS 모션 · v8.52 영상 루프 합류) */
    nova:   { k: 'breathe', amp: 7,  dur: 3.60, sw: 6,  rot: 1.0 },
    crt:    { k: 'bounce',  amp: 9,  dur: 0.80, sw: 3,  rot: 0.8 },
    gumiho: { k: 'sway',    amp: 3,  dur: 2.60, sw: 11, rot: 2.2 },
    dokkaebi:{ k: 'bounce', amp: 9,  dur: 0.78, sw: 6,  rot: 2.0 },
    /* v8.73 — MOT 목록에 없던 캐릭터 (이든 모션으로 대신 흔들리던 것) */
    quokka: { k: 'bounce',  amp: 10, dur: 0.86, sw: 2,  rot: 0.4 },
    miko:   { k: 'sway',    amp: 3,  dur: 2.90, sw: 9,  rot: 1.2 },
    mask:   { k: 'bounce',  amp: 9,  dur: 0.82, sw: 4,  rot: 1.0 },
    guitar: { k: 'sway',    amp: 3,  dur: 3.60, sw: 5,  rot: 1.0 },
    ebi:    { k: 'sway',    amp: 4,  dur: 2.60, sw: 10, rot: 1.6 },
    roa2:   { k: 'bounce',  amp: 8,  dur: 0.78, sw: 3,  rot: 0.8 },
    quokkaf:{ k: 'sway',    amp: 3,  dur: 3.00, sw: 9,  rot: 1.2 },
    snowquokka:{ k: 'bounce', amp: 9, dur: 0.86, sw: 2, rot: 0.6 },
    /* v9.02 — 새 캐릭터 시안(cyan): 루프 영상이 없어 CSS 모션으로만 움직인다 */
    cyan:   { k: 'bounce',  amp: 8,  dur: 0.82, sw: 4,  rot: 1.0 },
    /* v9.25 — 🦭 하프물범 몽글몽글 물결 몸짓 (이든 바운스로 대신 흔들리던 것) */
    seal:   { k: 'bob',     amp: 6,  dur: 1.35, sw: 7,  rot: 1.6 }
  };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var failed = {};

  function alphaOK() {
    try {
      if (/^((?!chrome|android|crios|edg|samsungbrowser).)*safari/i.test(navigator.userAgent)) return false;
      var v = document.createElement('video');
      return !!(v.canPlayType && v.canPlayType('video/webm; codecs="vp09.00.10.08"'));
    } catch (e) { return false; }
  }
  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }
  function curId() {
    var m = document.getElementById('hmMascot');
    var src = (m && m.getAttribute('src')) || '';
    var mm = /img\/singers\/([a-z0-9]+)\.webp/.exec(src);
    if (mm) return mm[1];
    try { var o = JSON.parse(localStorage.getItem('yhDailyV9') || '{}'); if (o && o.char) return o.char; } catch (e) { /* noop */ }
    return 'seal';   /* v9.28 — 기본 하프물범 */
  }
  function nameOf(id) { return (id || '').toUpperCase().slice(0, 1) + (id || '').slice(1); }

  /* ---------- 상태 ---------- */
  function pair() {
    try {
      var a = JSON.parse(localStorage.getItem(DKEY) || '[]');
      if (!Array.isArray(a)) return [];
      return a.filter(function (x) { return typeof x === 'string'; }).slice(0, 2);
    } catch (e) { return []; }
  }
  function isOn() { if (!SHOW_DUET) return false; try { return localStorage.getItem(OKEY) === '1'; } catch (e) { return false; } }
  function setOn(v) { try { localStorage.setItem(OKEY, v ? '1' : '0'); } catch (e) { /* noop */ } }
  function setPair(a) {
    try { localStorage.setItem(DKEY, JSON.stringify((a || []).slice(0, 2))); } catch (e) { /* noop */ }
    schedule();
  }

  /* ---------- 한 사람 ---------- */
  function motionVars(img, id) {
    var m = MOT[id] || MOT.eden;
    img.setAttribute('data-motion', m.k);
    img.setAttribute('data-singer', id);
    img.style.setProperty('--m-amp', m.amp + 'px');
    img.style.setProperty('--m-sw', m.sw + 'px');
    img.style.setProperty('--m-rot', m.rot + 'deg');
    img.style.setProperty('--m-dur', m.dur + 's');
    img.style.setProperty('--m-base', 'translateX(0)');
  }
  function makeVideo(id, slot) {
    if (!LOOP[id] || failed[id] || reduced()) return;
    if (!visible(slot.parentNode)) return;
    /* v9.00 — 아이보리·코냑 같은 밝은 테마에서도 듀엣은 «춰야» 한다.
       전에는 라이트 테마면 영상을 아예 안 붙여서, 키만 커진 정지 그림 두 개가 서 있었다
       (정현호 님: "아리·루미가춤을 안 추고 정지해 있어"). 알파 영상은 테마와 상관 없다. */
    var v = document.createElement('video');
    v.className = 'pf-loopvid alpha';
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    v.setAttribute('aria-hidden', 'true'); v.setAttribute('data-id', id);
    v.preload = 'auto';
    v.addEventListener('playing', function () {
      v.classList.add('on');
      slot.classList.add('has-vid');
    });
    v.addEventListener('error', function () {
      failed[id] = 1;
      try { v.remove(); } catch (e) { /* noop */ }
      slot.classList.remove('has-vid');
    });
    /* v8.73 — 알파 webm 을 못 트는 기기(iOS 사파리 등)는 mp4 로 내려간다.
       전에는 webm 하나만 걸어 두어 사파리에서 정지 그림으로 남았다. */
    var s0 = document.createElement('source');
    s0.src = LOOP[id]; s0.type = 'video/webm';
    v.appendChild(s0);
    if (!WEBM_ONLY[id]) {
      var s1 = document.createElement('source');
      s1.src = LOOP[id].replace(/\.webm$/, '.mp4'); s1.type = 'video/mp4';
      v.appendChild(s1);
    }
    slot.appendChild(v);
    try { v.load(); } catch (e) { /* noop */ }
    var p = v.play(); if (p && p.catch) p.catch(function () { /* noop */ });
  }
  /* v8.95 — 캐릭터마다 루프 영상 안의 실루엣 높이가 달라서(발밑·머리 위 여백)
     같은 슬롯 높이에 앉혀도 키가 달라 보였다. 실루엣 높이 비율로 한 번 더 맞춘다.
     (값 = 영상 프레임에서 캐릭터가 차지하는 세로 비율 · 루프 8프레임 합집합) */
  /* v9.02 — 영상이 없는 3명(roa2·quokkaf·snowquokka)은 새 그림 파일에서 잰 값으로 바꿨다 */
  /* v9.04 — 아리·시안·눈쿼카·쿼카 리아는 새 모션 영상의 실루엣 합집합(손끝·모자까지) 비율로 다시 쟀다 */
  var SILY = { ace: .991, crt: .979, dokkaebi: .776, ebi: .855, lumi: .855, eden: .971, fred: .984,
    guitar: .942, gumiho: .979, julian: .988, leo: .985, marcus: .992, mask: .999, miko: .941, nagi: .903,
    noah: .985, nova: .980, quokka: .860, quokkaf: .944, ren: .996, roa: .945, roa2: .956, seal: .729,
    seoyeon: .948, sera: .942, snowquokka: .907, soul: .983, cyan: .888 };
  function buildSlot(id, right) {
    var d = document.createElement('div');
    d.className = 'duet-slot' + (right ? ' duet-r' : '');
    /* 홈 무대 '가까이'에서 키를 맞추는 배율 (CSS 가 --kb 를 쓴다) */
    d.style.setProperty('--kb', (0.86 / (SILY[id] || 0.95)).toFixed(3));
    d.setAttribute('data-id', id);
    d.setAttribute('data-name', nameOf(id));
    var img = document.createElement('img');
    img.alt = nameOf(id);
    img.decoding = 'async';
    img.src = 'img/singers/' + id + '.webp';
    img.setAttribute('srcset', 'img/singers/' + id + '@2x.webp 2x');
    d.appendChild(img);
    motionVars(img, id);
    makeVideo(id, d);
    return d;
  }
  function clearHost(host) {
    $$('.duet-slot', host).forEach(function (n) {
      var v = n.querySelector('video');
      if (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { /* noop */ } }
      n.parentNode.removeChild(n);
    });
    host.classList.remove('duet-on');
  }

  /* ---------- 무대별 배치 ---------- */
  function visible(el) {
    if (!el || el.hidden) return false;
    if (el.closest && el.closest('[hidden]')) return false;
    return el.getClientRects().length > 0;
  }
  function ensure(host, p) {
    if (!host) return;
    if (p.length < 2) { if (host.classList.contains('duet-on')) clearHost(host); return; }
    /* 듀엣 중에는 무대가 따로 붙인 한 명짜리 루프 영상을 멈춰 둔다 (같은 영상 두 번 재생 방지) */
    $$('video.pf-loopvid, video.loopvid', host).forEach(function (v) {
      if (!v.closest('.duet-slot')) { try { v.pause(); } catch (e) { /* noop */ } }
    });
    var slots = $$('.duet-slot', host);
    var same = slots.length === 2 && slots[0].getAttribute('data-id') === p[0] && slots[1].getAttribute('data-id') === p[1];
    if (!same) {
      clearHost(host);
      host.appendChild(buildSlot(p[0], false));
      host.appendChild(buildSlot(p[1], true));
      host.classList.add('duet-on');
    } else {
      /* 영상이 빠졌으면 다시 붙이고, 멈췄으면 재생 */
      slots.forEach(function (s) {
        var id = s.getAttribute('data-id');
        var v = s.querySelector('video');
        if (!v) { if (LOOP[id] && !failed[id]) { makeVideo(id, s); } }
        else if (v.paused && !document.hidden && visible(host)) { try { v.play(); } catch (e) { /* noop */ } }
      });
    }
    /* 화면에 보이지 않는 무대(프로필·데일리가 닫혀 있을 때)의 영상은 멈춰 둔다 — 렉 줄이기 */
    if (!visible(host)) {
      $$('.duet-slot video', host).forEach(function (v) { try { v.pause(); } catch (e) { /* noop */ } });
    }
  }
  var applying = false, again = false;
  function apply() {
    if (applying) { again = true; return; }
    applying = true;
    try {
      var p = isOn() ? pair() : [];
      ensure(document.getElementById('hmLead'), p);
      ensure(document.getElementById('pfAv'), p);
      ensure(document.getElementById('dlV9Char'), p);
      ensure(document.querySelector('#dlv9Narrow .v9n-main'), p);
    } finally {
      applying = false;
      if (again) { again = false; schedule(); }
    }
  }
  var rafT = 0;
  function schedule() {
    if (rafT) return;
    rafT = requestAnimationFrame(function () { rafT = 0; apply(); });
  }

  /* ---------- 팝업 상단 듀엣 토글 ---------- */
  function modalOpen() {
    var m = document.getElementById('yhMask');
    return !!(m && !m.hidden);
  }
  function paintToggle() {
    var btn = document.getElementById('yhDuetTog');
    var cnt = document.getElementById('yhDuetCnt');
    var body = document.getElementById('yhModalBody');
    var on = isOn();
    var p = pair();
    if (btn) {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.setAttribute('aria-label', on ? '듀엣 무대 끄기 (현재 ' + p.length + '/2명)' : '듀엣 무대 켜기 — 두 명을 골라 함께 세우기');
      btn.title = on ? '듀엣 무대 끄기' : '듀엣 무대 켜기 — 두 명을 골라 함께 세우기';
      btn.firstChild.textContent = on ? '듀엣 ON' : '듀엣';
    }
    if (cnt) cnt.textContent = p.length + '/2';
    if (body) {
      body.classList.toggle('duet-mode', on);
      $$('[data-char]', body).forEach(function (b) {
        var id = b.getAttribute('data-char');
        b.classList.toggle('duet-sel', on && p.indexOf(id) >= 0);
      });
    }
  }
  function injectHeader() {
    var hd = document.querySelector('#yhMask .yhm-hd');
    var title = document.getElementById('yhModalTitle');
    var card = document.querySelector('#yhMask .yhm-card');
    var body = document.getElementById('yhModalBody');
    if (!hd || !title) return;
    var isChar = /캐릭터\s*바꾸기/.test(title.textContent || '');
    var btn = document.getElementById('yhDuetTog');
    if (!isChar || !SHOW_DUET) {
      if (btn) btn.remove();
      if (card) card.classList.remove('is-char-modal');
      if (body) body.classList.remove('duet-mode');
      return;
    }
    if (card) card.classList.add('is-char-modal');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'yhDuetTog';
      btn.className = 'duet-hd';
      btn.innerHTML = '<span>듀엣</span><i id="yhDuetCnt">0/2</i>';
      btn.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var next = !isOn();
        setOn(next);
        if (next) {
          /* v8.78 — 「듀엣」을 누르면 기존에 골라 둔 두 사람은 모두 취소되고 0/2 에서
             새로 두 명을 고른다 (정현호 님 요청). 예전에는 지금 캐릭터 한 명이
             자동으로 1/2 로 남아 있었다. */
          setPair([]);
          try { if (window.YH873 && YH873.close) YH873.close(); } catch (er) { /* noop */ }
        }
        paintToggle();
        apply();
        try { if (window.YH_SFX) window.YH_SFX.play('tap'); } catch (er) { /* noop */ }
      });
      hd.insertBefore(btn, document.getElementById('yhModalX'));
    }
    paintToggle();
  }

  /* 듀엣 모드에서는 캐릭터 칸을 누르면 '고르기' (캐릭터 바꾸기 대신) */
  document.addEventListener('click', function (e) {
    if (!isOn() || !modalOpen()) return;
    var t = e.target;
    var cell = t && t.closest ? t.closest('#yhModalBody [data-char]') : null;
    if (!cell) return;
    e.preventDefault();
    e.stopPropagation();
    var id = cell.getAttribute('data-char');
    var p = pair();
    var i = p.indexOf(id);
    if (i >= 0) p.splice(i, 1);
    else { if (p.length >= 2) p.shift(); p.push(id); }
    setPair(p);
    paintToggle();
    try { if (window.YH_SFX) window.YH_SFX.play('tap'); } catch (er) { /* noop */ }
    /* v8.73 — 듀엣에서 두 번째 캐릭터를 고른 순간: 춤 대기 없이 곧바로 좌우 2장 카드
       (1명째는 선택 표시만 · 카드가 다 뜬 뒤 1번째 → 2번째 순서로 등장 보이스) */
    if (p.length >= 2) {
      try { if (window.YH873 && YH873.duet) setTimeout(function () { YH873.duet(); }, 40); } catch (er) { /* noop */ }
    }
  }, true);

  /* ---------- 시작 ---------- */
  function boot() {
    /* v9.29 — SHOW_DUET=false: 예전에 켜 둔 듀엣 상태가 남아 있어도 버튼·듀엣 무대를 모두 걷어 내고 솔로로 보여 준다 */
    if (!SHOW_DUET) {
      var oldBtn = document.getElementById('yhDuetTog'); if (oldBtn) oldBtn.remove();
      $$('.duet-hd').forEach(function (b) { b.remove(); });
      var body0 = document.getElementById('yhModalBody'); if (body0) body0.classList.remove('duet-mode');
      setTimeout(apply, 0); setTimeout(apply, 400); setTimeout(apply, 1200);
    }
    var mask = document.getElementById('yhMask');
    var body = document.getElementById('yhModalBody');
    if (body && window.MutationObserver) {
      new MutationObserver(function () { injectHeader(); }).observe(body, { childList: true });
    }
    if (mask && window.MutationObserver) {
      new MutationObserver(function () { injectHeader(); }).observe(mask, { attributes: true, attributeFilter: ['hidden', 'class'] });
    }
    apply();
    /* v8.40 — '크기가 0 인 영상은 잠재운다'(sleepHidden) 규칙을 없앴다.
       화면을 옮기는 순간 잠깐 크기가 0 으로 측정된 무대 영상까지 멈춰 버려
       가수가 갑자기 서 있던 원인이었다. 지금은 js/v840.js 무대 지킴이가
       '정말 안 보이는 무대'만 재우고, 보이는 무대는 곧바로 다시 재생한다. */
    setInterval(function () {
      if (!isOn() || pair().length < 2) return;
      if (document.hidden) return;
      apply();
    }, 2500);
    window.addEventListener('yh:char', function () { apply(); });
    /* 화면이 바뀌면(프로필 열기·데일리 열기) 그 무대의 영상을 곧바로 붙인다 */
    document.addEventListener('click', function () { setTimeout(schedule, 80); }, true);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        $$('.duet-slot video').forEach(function (v) { try { v.pause(); } catch (e) { /* noop */ } });
      } else {
        apply();
        $$('.duet-slot video').forEach(function (v) { try { v.play(); } catch (e) { /* noop */ } });
      }
    });
    if (document.readyState === 'complete') schedule();
  }

  window.YH_DUET = {
    SHOW: SHOW_DUET,
    pair: pair, isOn: isOn, set: setPair, toggle: function (v) { if (!SHOW_DUET) return; setOn(!!v); paintToggle(); apply(); },
    /* v8.73 — 내 프로필로 들어올 때 두 명이 곧바로 서 있게 (다른 모듈이 슬롯을 건드린 뒤에도) */
    refresh: function () { apply(); setTimeout(apply, 120); setTimeout(apply, 420); },
    apply: apply,
    status: function () {
      var hosts = ['hmLead', 'pfAv', 'dlV9Char'];
      var o = { on: isOn(), pair: pair() };
      hosts.forEach(function (h) {
        var el = document.getElementById(h);
        if (!el) { o[h] = null; return; }
        var slots = $$('.duet-slot', el);
        var vids = $$('video', el).filter(function (v) { return v.classList.contains('on') && !v.paused; });
        var boxes = slots.map(function (s) {
          var r = s.getBoundingClientRect();
          return { id: s.getAttribute('data-id'), x: Math.round(r.left + r.width / 2), w: Math.round(r.width*10)/10 };
        });
        o[h] = { duet: el.classList.contains('duet-on'), slots: slots.length, playing: vids.length, boxes: boxes };
      });
      return o;
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
