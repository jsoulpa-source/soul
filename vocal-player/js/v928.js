/* ==========================================================================
   연호 스튜디오 v9.28 (2026-12-21) — 🎤 보컬 전문 다이어트
   --------------------------------------------------------------------------
   · 삭제 없이 숨김·이동만 한다 (언젠가 다시 돌릴 수 있게)
   · ① 🎧 음악 인사이트 화면 — 이번 주 월드팝 · 차트인 분석 · 음악 역사 연재 만화 ·
        힙합 세계관 레전드 아티스트(기존 rapRoot 레전드 화면을 그대로 열어 준다)
   · ② 박자(플레이어) 화면 최하단 — 잠시 쉬기 자리에 곡(④) · 심화(⑥) · 피치 노트 & 건반
   · ③ 리듬 연습은 ④곡 · ⑥심화 페이지만 (입문 · 기둥 · 장르 · 필인 숨김)
   · ④ 그 밖의 숨김·문구 정리는 css/v928.css · index.html 이 맡는다
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH928) return;
  window.__V928_DIET = true;   /* v925 moveMore 등 기존 스크립트가 이 플래그를 본다 */

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ======================================================================
     ① 🎧 음악 인사이트 — 월드팝 · 차트인 분석 · 연재 만화 · 레전드 아티스트
     ====================================================================== */
  function moveInsight() {
    var body = $('#insightBody');
    if (!body) return;
    ['wpCard', 'wpcBar', 'mcEntryWpc'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.parentNode !== body) body.appendChild(el);
    });
    ensureLegendBtn();
  }
  function ensureLegendBtn() {
    var body = $('#insightBody');
    if (!body || document.getElementById('insightLegendsBtn')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'insightLegendsBtn';
    b.className = 'rap-world v928-legends-btn';
    b.setAttribute('aria-label', '힙합 세계관 레전드 아티스트 열기');
    b.innerHTML = '<span class="em" aria-hidden="true">🎤</span>' +
      '<div><b>힙합 세계관 레전드 아티스트</b>' +
      '<span>나스 · 투팍 · BIG · 에미넴 · 켄드릭 … 타이거 JK · 다듀 · 이센스 · 빈지노 · 루피</span></div>' +
      '<span class="go">열기 →</span>';
    b.addEventListener('click', function (e) { e.preventDefault(); openLegendsFromInsight(); });
    body.appendChild(b);
  }

  function openInsight() {
    var iv = $('#insightView'), st = $('#studioView'), hs = $('#homeScreen');
    if (!iv) return;
    var hero = $('#hmHero'), main = $('#homeMain'), bd = $('#boardRoot');
    if (hero) hero.hidden = true;
    if (main) main.hidden = true;
    if (bd) bd.hidden = true;
    if (st) st.hidden = true;
    if (hs) { hs.hidden = false; hs.classList.add('studio-open'); hs.classList.remove('board-open'); try { hs.scrollTop = 0; } catch (e) { /* noop */ } }
    moveInsight();
    iv.hidden = false;
    try { window.dispatchEvent(new Event('resize')); } catch (e) { /* noop */ }
  }
  function backToStudio() {
    var iv = $('#insightView'), st = $('#studioView'), hs = $('#homeScreen');
    if (iv) iv.hidden = true;
    if (st) st.hidden = false;
    if (hs) { hs.hidden = false; hs.classList.add('studio-open'); try { hs.scrollTop = 0; } catch (e) { /* noop */ } }
  }
  function insightGoHome() {
    var iv = $('#insightView');
    if (iv) iv.hidden = true;
    var sb = document.getElementById('studioBack');   /* resetHomeView() */
    if (sb) { try { sb.click(); } catch (e) { /* noop */ } }
  }

  /* ======================================================================
     ② 힙합 세계관 레전드 아티스트 — 기존 rapRoot '레전드' 화면을 인사이트 안에서 연다
     ====================================================================== */
  var legendMode = false;
  function openLegendsFromInsight() {
    var rr = $('#rapRoot'), iv = $('#insightView');
    if (!rr) return;
    if (iv) iv.hidden = true;
    var hs = $('#homeScreen'); if (hs) hs.hidden = true;   /* rapRoot(z 297) 가 홈(z 300) 아래에 깔리지 않게 */
    legendMode = true;
    document.body.classList.add('v928-insight-legend');
    rr.hidden = false;
    /* 기존 rapHome 의 「레전드 아티스트」 버튼을 그대로 눌러 renderLegends + showView('legend') */
    var src = rr.querySelector('#rapHome [data-rfl="legends"]') || rr.querySelector('[data-rfl="legends"]');
    if (src) { try { src.click(); } catch (e) { /* noop */ } }
    var tb = rr.querySelector('.rap-ttl b');
    if (tb) tb.textContent = '🎤 레전드 아티스트';
    var rs = rr.querySelector('#rapSub');
    if (rs) rs.textContent = '음악 인사이트 · 꼭 들어야 하는 16명';
    var rb = rr.querySelector('#rapLegend [data-rfl="rapback"]');
    if (rb) rb.innerHTML = '← 🎧 음악 인사이트로';
    var lb = rr.querySelector('#rapLegend [data-rfl="legendback"]');
    if (lb) lb.style.display = 'none';
    var body = rr.querySelector('#rapBody'); if (body) { try { body.scrollTop = 0; } catch (e) { /* noop */ } }
  }
  function resetLegend() {
    legendMode = false;
    document.body.classList.remove('v928-insight-legend');
    var rr = $('#rapRoot');
    var tb = rr && rr.querySelector('.rap-ttl b');
    if (tb) tb.textContent = '랩 박자 훈련소';
  }
  function exitLegendToInsight() {
    resetLegend();
    var rr = $('#rapRoot'); if (rr) rr.hidden = true;
    var hs = $('#homeScreen'); if (hs) { hs.hidden = false; hs.classList.add('studio-open'); }
    var iv = $('#insightView'); if (iv) iv.hidden = false;
    try { if (window.VP && VP.rap && VP.rap.stop) VP.rap.stop(); } catch (e) { /* noop */ }
    try { window.dispatchEvent(new Event('resize')); } catch (e) { /* noop */ }
  }
  document.addEventListener('click', function (e) {
    if (!legendMode) return;
    var t = e.target && e.target.closest ? e.target.closest('[data-rfl="rapback"], [data-rfl="legendback"], #rapHomeBtn') : null;
    if (!t) return;
    e.preventDefault(); e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    if (t.id === 'rapHomeBtn') {
      resetLegend();
      var rr = $('#rapRoot'); if (rr) rr.hidden = true;
      var iv = $('#insightView'); if (iv) iv.hidden = true;
      var b = document.getElementById('homeBtn'); if (b) { try { b.click(); } catch (e) { /* noop */ } }
      return;
    }
    exitLegendToInsight();
  }, true);

  /* ======================================================================
     ③ 박자(플레이어) 화면 최하단 — 곡(④) · 심화(⑥) · 피치 노트 & 건반
     ====================================================================== */
  function openRhythmPage(n) {
    var rr = $('#rapRoot'); if (rr) rr.hidden = true;
    try { if (window.VP && VP.rap && VP.rap.stop) VP.rap.stop(); } catch (e) { /* noop */ }
    var btn = document.getElementById('modeRhythm');
    if (btn) { try { btn.click(); } catch (e) { /* noop */ } }
    var go = function () {
      try { if (window.VP && VP.rhythm && VP.rhythm.book) VP.rhythm.book(n); } catch (e) { /* noop */ }
    };
    setTimeout(go, 40);
    setTimeout(go, 260);
  }
  function ensureRapExtras() {
    var home = $('#rapHome');
    if (!home) return;
    var rest = document.getElementById('rflRestBtn');
    function addBtn(id, emoji, title, sub, handler) {
      if (document.getElementById(id)) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.id = id;
      b.className = 'rap-world v928-jump';
      b.innerHTML = '<span class="em" aria-hidden="true">' + emoji + '</span>' +
        '<div><b>' + title + '</b><span>' + sub + '</span></div>' +
        '<span class="go">열기 →</span>';
      b.addEventListener('click', function (e) { e.preventDefault(); handler(); });
      if (rest && rest.parentNode === home) home.insertBefore(b, rest);
      else home.appendChild(b);
    }
    addBtn('v928RapSong', '🎵', '곡 — 장르별 6종 곡 연습',
      '① 원곡·리듬 듣기 → ② 악보 보고 치기 → ③ 귀로만 맞추기',
      function () { openRhythmPage(4); });
    addBtn('v928RapAdv', '🔥', '심화 — 장르별 그루브 8패턴',
      '붐뱁 · 트랩 · 올드스쿨 · 하우스 · 딥하우스 · 댄스 · 발라드 · 팝',
      function () { openRhythmPage(6); });
    addBtn('v928RapPitch', '🎹', '피치 노트 & 건반',
      '내 음이름·센트 · 흐르는 타임라인 · 건반',
      function () {
        var p = document.getElementById('modePitch');
        if (p) { try { p.click(); } catch (e) { /* noop */ } }
      });
  }

  /* ======================================================================
     ④ 리듬 연습 — 처음부터 ④ 곡(4) 페이지만 보이게 (bookGo 도 숨긴 페이지를 건너뛴다)
     ====================================================================== */
  function fixRhythmPage() {
    try {
      if (window.VP && VP.rhythm && VP.rhythm.book) VP.rhythm.book(4);
    } catch (e) { /* noop */ }
  }

  /* ======================================================================
     배선 · 부팅
     ====================================================================== */
  function wire() {
    var ins = document.getElementById('modeInsight');
    if (ins) ins.addEventListener('click', function (e) { e.preventDefault(); openInsight(); });
    var bk = document.getElementById('insightBack');
    if (bk) bk.addEventListener('click', function (e) { e.preventDefault(); backToStudio(); });
    var ih = document.getElementById('insightHomeBtn');
    if (ih) ih.addEventListener('click', function (e) { e.preventDefault(); insightGoHome(); });

    /* 심화 과정으로 돌아갈 때 인사이트는 닫는다 */
    var sb = document.getElementById('studioBack');
    if (sb) sb.addEventListener('click', function () { var iv = $('#insightView'); if (iv) iv.hidden = true; }, true);

    /* 리듬 타일로 들어오면 숨긴 페이지가 아니라 ④ 곡부터 */
    var mr = document.getElementById('modeRhythm');
    if (mr) mr.addEventListener('click', function () {
      setTimeout(function () {
        try {
          var pg = window.VP && VP.rhythm && VP.rhythm.bookPage ? VP.rhythm.bookPage() : 4;
          if (pg === 1 || pg === 2 || pg === 3 || pg === 5) fixRhythmPage();
        } catch (e) { /* noop */ }
      }, 60);
    });
  }

  /* v893 이 인라인 !important 로 칠한 박자 화면 그래피티 벽을 지운다 (css/v928.css 가 깔끔한 톤으로) */
  function clearWallPaint() {
    ['rapRoot', 'rapWorld', 'rapLegend'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      ['background-image', 'background-position', 'background-size', 'background-repeat', 'background-color'].forEach(function (k) {
        try { el.style.removeProperty(k); } catch (e) { /* noop */ }
      });
    });
  }

  function boot() {
    document.body.classList.add('v928');
    clearWallPaint();
    setTimeout(clearWallPaint, 900);
    wire();
    moveInsight();
    setTimeout(moveInsight, 700);
    setTimeout(moveInsight, 1800);
    setTimeout(moveInsight, 3200);
    ensureRapExtras();
    setTimeout(ensureRapExtras, 500);
    setTimeout(fixRhythmPage, 300);
    setTimeout(fixRhythmPage, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.YH928 = {
    v: '928a',
    openInsight: openInsight,
    backToStudio: backToStudio,
    openLegends: openLegendsFromInsight,
    exitLegend: exitLegendToInsight,
    moveInsight: moveInsight,
    ensureRapExtras: ensureRapExtras,
    fixRhythmPage: fixRhythmPage
  };
})();
