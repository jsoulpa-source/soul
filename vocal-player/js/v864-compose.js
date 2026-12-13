/* ==========================================================================
   v8.64 · 🎼 작곡 체험 개편 (6단계 · 2코드 접기 · 3리듬 신설 · 4멜로디 팝업)
   --------------------------------------------------------------------------
   정현호 님 (2026-12-10):
     "1. 가사 → 2. 코드 → 3. 리듬 → 4. 멜로디 → 5. 믹스 → 6. 유통 —
      리듬은 선택이 아니라 정식 단계다. 리듬은 4마디가 아니라 8마디로."
   --------------------------------------------------------------------------
   · 2. 코드  — 스타일을 고르면 목록이 접히고 「선택됨: ○○ ▾」 한 줄만 남는다
                · 4개 코드 칸 바로 위에 [▶ 8마디 들어보기]
                · 대리 코드 설명·심화 코드는 기본 접힘(아코디언)
   · 3. 리듬  — 장르 18종을 갈래별로 · 모든 리듬 8마디 재생 · 나만의 리듬 A/B 8마디
   · 4. 멜로디 — 추천 멜로디 → [세부 수정] → [🎙️ 내가 직접 부르기](거의 풀 화면)
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH864C) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function C() { return window.YHCOMP || null; }
  function toast(msg) {
    try {
      if (window.YH862Toast) { window.YH862Toast(msg); return; }
      if (window.toast) { window.toast(msg); return; }
    } catch (e) { /* noop */ }
  }

  /* ------------------------------------------------------------ 리듬 18종 */
  var E = [];
  function pat(kick, snare, hat) { return { kick: kick, snare: snare || [], hat: hat || [] }; }
  var GENRES = [
    /* 기본 */
    { id: 'ballad', cat: '기본 리듬', name: '발라드', sub: '8비트 · 잔잔하게', p: pat([0, 8], [4, 12], [2, 4, 6, 10, 12, 14]) },
    { id: 'rnb', cat: '기본 리듬', name: 'R&B', sub: '16비트 · 여유 있게', p: pat([0, 6, 11], [4, 12], [2, 3, 6, 7, 10, 11, 14, 15]) },
    { id: 'pop', cat: '기본 리듬', name: '팝·록', sub: '8비트 · 밝게', p: pat([0, 5, 8], [4, 12], [2, 4, 6, 8, 10, 12, 14]) },
    /* 힙합 & R&B */
    { id: 'boom', cat: '힙합 & R&B', name: '붐뱁', sub: '킥·스네어 도드라지게', p: pat([0, 10], [4, 12], [2, 6, 8, 10, 14]) },
    { id: 'trap', cat: '힙합 & R&B', name: '트랩', sub: '808 · 하이햇 롤', p: pat([0, 7, 10], [4, 12], [0, 2, 3, 4, 6, 8, 10, 11, 12, 14]) },
    { id: 'oldschool', cat: '힙합 & R&B', name: '올드스쿨', sub: '정박 킥 · 4온더플로어', p: pat([0, 4, 8, 12], [4, 12], [0, 2, 4, 6, 8, 10, 12, 14]) },
    { id: 'lofi', cat: '힙합 & R&B', name: '로파이 (Lo-Fi)', sub: '느슨한 16비트', p: pat([0, 7, 10], [4, 12], [3, 6, 11, 14]) },
    { id: 'neosoul', cat: '힙합 & R&B', name: '네오 소울', sub: '재즈 힙합 · 살짝 늦게', p: pat([0, 5, 10], [4, 12], [2, 7, 10, 15]) },
    /* 댄스 & 펑키 */
    { id: 'house', cat: '댄스 & 펑키', name: '하우스', sub: '4온더플로어', p: pat([0, 4, 8, 12], [4, 12], [2, 6, 10, 14]) },
    { id: 'deep', cat: '댄스 & 펑키', name: '딥하우스', sub: '낮게 · 여백 있게', p: pat([0, 4, 8, 12], [12], [2, 3, 6, 7, 10, 11, 14, 15]) },
    { id: 'disco', cat: '댄스 & 펑키', name: '디스코 / 펑크', sub: '하이햇 촘촘 · 신나게', p: pat([0, 4, 8, 12], [4, 12], [0, 2, 4, 6, 8, 10, 12, 14]) },
    { id: 'garage', cat: '댄스 & 펑키', name: 'UK 거라지 (2-Step)', sub: '엇박 스네어', p: pat([0, 8], [3, 6, 11, 14], [2, 5, 9, 12, 15]) },
    /* 글로벌 팝 */
    { id: 'citypop', cat: '글로벌 팝', name: '시티팝', sub: '80년대 도시 · 산뜻하게', p: pat([0, 6, 8, 14], [4, 12], [2, 4, 6, 10, 12, 14]) },
    { id: 'synthwave', cat: '글로벌 팝', name: '신스웨이브 (80s)', sub: '전자 드럼 · 반짝', p: pat([0, 8], [4, 12], [0, 2, 4, 6, 8, 10, 12, 14]) },
    { id: 'afrobeat', cat: '글로벌 팝', name: '아프로비츠', sub: '엇갈린 킥 · 흥겹게', p: pat([0, 3, 7, 10], [4, 12], [2, 5, 9, 13]) },
    { id: 'reggaeton', cat: '글로벌 팝', name: '레게톤', sub: '뎀보우 리듬', p: pat([0, 8], [3, 6, 11, 14], [0, 4, 8, 12]) },
    /* 감성 & 어쿠스틱 */
    { id: 'folk', cat: '감성 & 어쿠스틱', name: '어쿠스틱 포크 / 셔플', sub: '셔플 · 따뜻하게', p: pat([0, 6, 8, 14], [4, 12], [2, 6, 10, 14]) },
    { id: 'bossa', cat: '감성 & 어쿠스틱', name: '보사노바', sub: '가볍게 흐르는 리듬', p: pat([0, 6, 8, 14], [4, 12], [2, 4, 7, 10, 12, 15]) }
  ];
  var CATS = ['기본 리듬', '힙합 & R&B', '댄스 & 펑키', '글로벌 팝', '감성 & 어쿠스틱'];

  var S = { genre: 'ballad', editing: 'A', barA: null, barB: null, singing: false };

  function patOf(id) {
    var g = GENRES.filter(function (x) { return x.id === id; })[0];
    if (!g) return { kick: [], snare: [], hat: [] };
    return {
      kick: mk(g.p.kick), snare: mk(g.p.snare), hat: mk(g.p.hat)
    };
    function mk(list) { var a = new Array(16).fill(false); (list || []).forEach(function (i) { a[i] = true; }); return a; }
  }

  /* ---------------------------------------------------- 3. 리듬 단계 화면 */
  function rhyHtml() {
    var catHtml = CATS.map(function (cat) {
      var list = GENRES.filter(function (g) { return g.cat === cat; });
      if (!list.length) return '';
      return '<div class="v864-rhy-cat">' +
        '<div class="v864-rhy-h"><b>' + esc(cat) + '</b><span>' + list.length + '종</span></div>' +
        '<div class="v864-rhy-grid">' + list.map(function (g) {
          var on = S.genre === g.id;
          /* v8.68 — 리듬 카드마다 [▶ 리듬] · [⏹ 정지] · [🎹 코드와 함께 재생]
             (정현호 님: "비트별로 바로 들어 보게" · 2단계에서 고른 코드와 같이 듣기) */
          return '<div class="v864-rhy' + (on ? ' on' : '') + '" data-v864genre="' + g.id + '" role="button" tabindex="0" aria-pressed="' + (on ? 'true' : 'false') + '">' +
            '<span class="v864-rhy-tx"><b>' + esc(g.name) + '</b><small>' + esc(g.sub) + '</small></span>' +
            '<span class="v864-rhy-act">' +
              '<button class="v864-rhy-b play" type="button" data-rhy-play="' + g.id + '" aria-label="' + esc(g.name) + ' 리듬 8마디 듣기">▶ 리듬</button>' +
              '<button class="v864-rhy-b stop" type="button" data-rhy-stop="1" aria-label="' + esc(g.name) + ' 리듬 정지">⏹ 정지</button>' +
              '<button class="v864-rhy-b chord" type="button" data-rhy-chord="' + g.id + '" aria-label="' + esc(g.name) + ' 리듬을 2단계 코드와 함께 듣기">🎹 코드와 함께 재생</button>' +
            '</span></div>';
        }).join('') + '</div></div>';
    }).join('');
    return '' +
      '<div class="v864-hero"><b>🥁 3. 리듬 — 이 곡의 심장</b>' +
        '<span>갈래에서 하나를 골라 <b>8마디</b>로 들어 봐요. 고른 리듬은 4·5·6단계 완성곡에 그대로 쓰여요.</span></div>' +
      catHtml +
      '<div class="v864-step">' +
        '<div class="v864-rhy-bar"><b>▶ 리듬 듣기</b>' +
          '<button class="v864-chip on" type="button" id="v864RhyPlay">▶ 8마디 듣기</button></div>' +
        '<div class="v864-sub" id="v864RhyTx">— 기본 리듬 · 발라드 · 8마디</div>' +
      '</div>' +
      '<div class="v864-step">' +
        '<div class="v864-rhy-bar"><b>✏️ 나만의 리듬</b><span class="v864-sub" style="margin:0">16칸 = 한 마디</span></div>' +
        '<div class="v864-bar-tabs">' +
          '<button type="button" data-v864bar="A" class="on">마디 A</button>' +
          '<button type="button" data-v864bar="B">마디 B</button>' +
        '</div>' +
        '<div class="pd-seq" id="pdSeq"></div>' +
        '<div class="pd-row" style="display:flex;gap:6px;margin-top:6px">' +
          '<button class="pd-btn" id="pdSeqClear" type="button">🧹 비우기</button>' +
          '<button class="pd-btn primary" id="pdSeqPlay" type="button">▶ 8마디 듣기 (A·B)</button>' +
        '</div>' +
        '<div class="pd-note" id="pdSeqNote">칸을 톡톡 눌러 찍어 보세요 · A·B 두 마디가 번갈아 8마디로 돌아요</div>' +
      '</div>';
  }

  /* ---------------------------------------------------- 2. 코드 — 접기 정리 */
  function tidyCodes() {
    var p2 = $('#pdPages .pd-pg[data-pd="2"]');
    if (!p2 || p2.getAttribute('data-v864') === '1') return;
    p2.setAttribute('data-v864', '1');
    var pre = $('#pdProgPresets');
    if (pre) {
      /* 스타일 목록은 접어 두고, 고르면 한 줄만 보이게 (v8.70 — 처음에도 접힌 채로) */
      var wrap = document.createElement('div');
      wrap.className = 'v864-prestyle';
      wrap.id = 'v864PreBar';
      wrap.innerHTML =
        '<button type="button" class="v864-chip again" id="v864PreOpen">🎹 스타일 고르기</button>' +
        '<span class="v864-sub" id="v864PreSel" style="margin:0">—</span>';
      pre.parentNode.insertBefore(wrap, pre);
      pre.classList.add('v864-prel');
      pre.hidden = false;
      setTimeout(function () { closePresets(); paintPreBar(); }, 0);
    }
    /* 대리 코드 설명은 아코디언으로 접는다 */
    var beg = $('#pdSubGuide');
    if (beg && !beg.closest('details')) {
      var d = document.createElement('details');
      d.className = 'yhd';
      d.id = 'v864SubFold';
      d.innerHTML = '<summary>🔁 대리 코드가 뭐예요?</summary><div class="yhd-b"></div>';
      beg.parentNode.insertBefore(d, beg);
      d.querySelector('.yhd-b').appendChild(beg);
      beg.style.display = '';
    }
    /* 8마디 들어보기 — 4개 코드 칸 바로 위 */
    var bars = $('#pdBars');
    if (bars && !$('#v864Prog8')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pd-btn primary';
      b.id = 'v864Prog8';
      b.style.margin = '0 0 6px';
      b.textContent = '▶ 8마디 들어보기';
      bars.parentNode.insertBefore(b, bars);
    }
  }
  function paintPreBar() {
    var sel = $('#v864PreSel');
    var open = $('#v864PreOpen');
    var on = $$('#pdProgPresets .pd-pp').filter(function (b) { return b.classList.contains('on'); })[0];
    if (open) {
      open.innerHTML = on ? '🎹 스타일 다시 고르기' : '🎹 스타일 고르기';
      open.classList.add('again');
    }
    if (!on) {
      if (sel) sel.textContent = '아직 고르지 않았어요';
      return;
    }
    var nm = on.querySelector('.pd-pp-nm');
    var name = ((nm ? nm.textContent : on.textContent) || '').replace(/^\u2713\s*/, '').trim();
    if (sel) sel.innerHTML = '지금 스타일 <b>' + esc(name) + '</b>';
  }
  function closePresets() {
    var list = $('#pdProgPresets');
    if (!list) return;
    list.classList.remove('open');
    list.classList.add('collapsed');
    list.style.maxHeight = '0px';
    list.style.overflow = 'hidden';
    list.style.padding = '0';
    list.style.margin = '0';
    list.style.opacity = '0';
    list.style.pointerEvents = 'none';
    list.setAttribute('aria-hidden', 'true');
  }
  function openPresets() {
    var list = $('#pdProgPresets');
    if (!list) return;
    list.classList.add('open');
    list.classList.remove('collapsed');
    list.style.maxHeight = '';
    list.style.overflow = '';
    list.style.padding = '';
    list.style.margin = '';
    list.style.opacity = '';
    list.style.pointerEvents = '';
    list.removeAttribute('aria-hidden');
  }

  /* -------------------------------------------------------- 4. 멜로디 정리 */
  function tidyMelody() {
    var p4 = $('#pdPages .pd-pg[data-pd="4"]');
    if (!p4 || p4.getAttribute('data-v864') === '1') return;
    p4.setAttribute('data-v864', '1');
    /* 안내 문구·흥얼거리기·가이드 설명 등은 접어 두고 추천 멜로디만 크게 */
    $$('#pdPages .pd-pg[data-pd="4"] > .pd-sec').forEach(function (sec) {
      var t = (sec.textContent || '');
      if (/내 코드 진행/.test(t) || /흥얼거리기/.test(t) || /가상 보컬 가이드/.test(t)) {
        sec.hidden = true;
      }
    });
    var sub = p4.querySelector('.pd-sub');
    if (sub) sub.textContent = '추천 멜로디를 눌러 바로 듣고, 마음에 드는 걸로 정해요.';
    /* 세부 수정 열기 버튼 + 내가 직접 부르기 */
    var nav = p4.querySelector('.pd-nav');
    var bar = document.createElement('div');
    bar.className = 'pd-row';
    bar.style.cssText = 'display:flex;gap:6px;margin-top:6px';
    bar.id = 'v864MelBar';
    /* v9.02 — 🎼 악보 팝업 에디터 (추천 멜로디의 음표를 격자에서 직접 고친다) */
    bar.innerHTML =
      '<button class="pd-btn" type="button" id="v902ScoreOpenTop">🎼 악보로 고치기</button>' +
      '<button class="pd-btn" type="button" id="v864MelEdit">✏️ 세부 수정</button>' +
      '<button class="pd-btn pink" type="button" id="v864SingOpen">🎙️ 내가 직접 부르기</button>';
    if (nav) p4.insertBefore(bar, nav); else p4.appendChild(bar);
  }

  /* -------------------------------------------------- 내가 직접 부르기 팝업 (v8.68 풀스크린) */
  var POP = null;
  function popBuild() {
    if (POP) return POP;
    var d = document.createElement('div');
    d.className = 'v864-pop2';
    d.id = 'v864SingPop';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-label', '내가 직접 부르기');
    d.innerHTML =
      '<div class="v864-pop2-in">' +
        '<div class="v864-pop-top"><b>🎙️ 따라 불러요 — 8마디</b>' +
        '<button class="v864-x" type="button" id="v864SingClose" aria-label="닫기">✕</button></div>' +
        '<div class="v864-pop-stage">' +
          '<div class="v864-pop2-big" id="v864SingBig">준비</div>' +
          '<div class="v864-pop-sub" id="v864SingSub">가사를 보며 3·2·1 뒤에 불러요</div>' +
        '</div>' +
        /* ① 가사 낙하 레인 — 판정선에 가사가 닿을 때 부른다 */
        '<div class="v862-rain-lane v864-sing-lane" id="v864SingLane"><i class="v862-rain-line"></i></div>' +
        '<div class="v864-lyr" id="v864SingLyrics"></div>' +
        /* ② 멜로디 다시 듣기 / 따라 부르기 */
        '<div class="v864-again" style="margin-top:8px">' +
          '<button class="v864-big demo" type="button" id="v864MrPlay">🔊 멜로디 다시 들어보기</button>' +
          '<button class="v864-big pink" type="button" id="v864RecStart">🎤 따라 부르기</button>' +
        '</div>' +
        /* ③ 가이드 멜로디 음량 (0~100%) */
        '<div class="v864-vol">' +
          '<b>가이드 멜로디</b>' +
          '<input type="range" id="v864GuideVol" min="0" max="100" step="5" value="70" aria-label="가이드 멜로디 음량">' +
          '<span id="v864GuideVolN">70%</span>' +
        '</div>' +
        /* ④ 정지 상태 — 음표를 눌러 고치기 (터치 드래그로 반음) */
        '<div class="v864-sing-notes" id="v864SingNotes"></div>' +
        '<div class="v862-hbadge" id="v864SingBadge" aria-live="polite"></div>' +
        '<div class="v864-row4" id="v864SingEdit">' +
          '<button type="button" data-sing-shift="-1">♭ 반음 ↓</button>' +
          '<button type="button" data-sing-shift="1">♯ 반음 ↑</button>' +
          '<button type="button" data-sing-len="0.8">길이 −</button>' +
          '<button type="button" data-sing-len="1.25">길이 +</button>' +
        '</div>' +
        '<div class="v864-again" style="margin-top:8px">' +
          '<button class="v864-big" type="button" id="v864RecPlay" disabled>▶ 내 목소리 듣기</button>' +
          '<button class="v864-big" type="button" id="v864RecDone">✅ 완료 — 5. 믹스로</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(d);
    POP = d;
    /* 가이드 멜로디 음량 — 좌우로 밀어 바로 조절 */
    var sl = d.querySelector('#v864GuideVol');
    if (sl) {
      sl.addEventListener('input', function () {
        var v = +sl.value;
        var n = d.querySelector('#v864GuideVolN');
        if (n) n.textContent = v + '%';
        try { if (VP.produce && VP.produce.guideLevel) VP.produce.guideLevel(v); } catch (e) { /* noop */ }
      });
    }
    d.addEventListener('click', function (e) {
      var t = e.target; if (!t || !t.closest) return;
      var sh = t.closest('[data-sing-shift]');
      if (sh) { popEdit(+sh.getAttribute('data-sing-shift'), 0); return; }
      var ln = t.closest('[data-sing-len]');
      if (ln) { popEdit(0, +ln.getAttribute('data-sing-len')); return; }
    });
    /* 음표 끌기 (위/아래 = 반음) — 손가락이 화면 스크롤과 겹치지 않게 touch-action:none */
    if (window.YH862C && YH862C.wireNoteDrag) YH862C.wireNoteDrag(d.querySelector('#v864SingNotes'), popPaintNotes);
    return d;
  }
  function popSelNote() {
    var st = (window.YH862C && YH862C.state) ? YH862C.state() : null;
    return 0;
  }
  function popEdit(semi, len) {
    if (!window.YH862C) return;
    var info = YH862C.noteInfo ? YH862C.noteInfo() : null;
    if (!info) return;
    var k = info.sel;
    var n = info.notes[k];
    if (!n) return;
    if (semi) YH862C.editNote(k, (n.p || 0) + semi, null);
    if (len) YH862C.editNote(k, null, Math.max(0.35, Math.min(3, Math.round((n.l || 1) * len * 100) / 100)));
    popPaintNotes();
  }
  function popPaintNotes() {
    var host = POP && POP.querySelector('#v864SingNotes');
    if (!host || !window.YH862C || !YH862C.noteInfo) return;
    var info = YH862C.noteInfo();
    if (!info) { host.innerHTML = ''; return; }
    host.innerHTML = info.notes.map(function (n, k) {
      var tags = [];
      if (+n.p) tags.push((n.p > 0 ? '♯+' : '♭') + Math.abs(n.p));
      if (+n.l && +n.l !== 1) tags.push('×' + n.l);
      return '<button type="button" class="v862-notechip v864-singchip' + (k === info.sel ? ' on' : '') + '" data-v862noteidx="' + k + '">' +
        (n.name || '') + '<small>' + (n.ko || '') + (tags.length ? ' ' + tags.join(' ') : '') + '</small></button>';
    }).join('');
    /* 배지 */
    var bd = POP.querySelector('#v864SingBadge');
    if (bd && info.badge) {
      bd.className = 'v862-hbadge ' + info.badge.k;
      bd.innerHTML = '<b>' + info.badge.badge + '</b><span class="n">' + info.badge.name + ' · ' + info.badge.bar + '마디 ' + info.badge.chord + '</span><p>' + info.badge.tx + '</p>';
    }
  }
  function popLyrics() {
    var el = POP && POP.querySelector('#v864SingLyrics');
    if (!el) return;
    var st = (window.YH862C && YH862C.lyricsText) ? YH862C.lyricsText() : '';
    var t = (st || '').trim();
    el.innerHTML = t ? '<b>📝 가사</b><span>' + t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>') + '</span>'
      : '<b>📝 가사</b><span>1단계에 가사를 적으면 여기에 보여요.</span>';
    el.classList.toggle('empty', !t);
  }
  function popOpen2() {
    var d = popBuild();
    d.classList.add('on');
    document.body.style.overflow = 'hidden';
    /* v8.68 — 멜로디 화면에서 틀어 둔 소리는 멈추고 깨끗하게 시작 */
    try { if (window.YH862C && YH862C.stop) YH862C.stop(); } catch (e) { /* noop */ }
    try { if (window.YH862C && YH862C.rain && YH862C.rain.hide) YH862C.rain.hide(); } catch (e) { /* noop */ }
    try { if (VP.produce && VP.produce.stop) VP.produce.stop(); } catch (e) { /* noop */ }
    var lane = d.querySelector('#v864SingLane');
    try { if (window.YH862C && YH862C.rain && lane) YH862C.rain.stop(lane); } catch (e) { /* noop */ }
    var big = $('#v864SingBig'); if (big) big.textContent = '준비';
    var sub = $('#v864SingSub'); if (sub) sub.textContent = '가사를 보며 3·2·1 뒤에 불러요';
    var sl = d.querySelector('#v864GuideVol');
    if (sl) { var cur = 70; try { cur = (VP.produce.guideLevel && VP.produce.guideLevel()) || 70; } catch (e) { cur = 70; } sl.value = cur; var n = d.querySelector('#v864GuideVolN'); if (n) n.textContent = cur + '%'; }
    popLyrics();
    popPaintNotes();
    return d;
  }
  function popClose2() {
    stopAllAudio();
    micOff2();
    try { if (window.YH862C && YH862C.rain) YH862C.rain.stop(POP && POP.querySelector('#v864SingLane')); } catch (e) { /* noop */ }
    if (POP) POP.classList.remove('on');
    document.body.style.overflow = '';
    S.singing = false;
  }
  function isRecording() { return !!(S.singing || (REC.mr && REC.mr.state === 'recording')); }
  /* 팝업 레인에 가사 낙하 시작 */
  function singRain(delayMs) {
    try {
      if (window.YH862C && YH862C.rain) YH862C.rain.start(POP && POP.querySelector('#v864SingLane'), delayMs || 0);
    } catch (e) { /* noop */ }
  }
  function micOff2() {
    try { if (window.VP && VP.harmony && VP.harmony.mic && VP.harmony.mic.off) VP.harmony.mic.off(); } catch (e) { /* noop */ }
  }
  function stopAllAudio() {
    try { if (window.YH862C && YH862C.stop) YH862C.stop(); } catch (e) { /* noop */ }
    try { if (window.VP && VP.produce && VP.produce.stop) VP.produce.stop(); } catch (e) { /* noop */ }
    try { if (REC.timer) clearTimeout(REC.timer); } catch (e) { /* noop */ }
  }

  function playMix(bars) {
    try {
      if (bars >= 8 && VP.produce.playMix8) { VP.produce.playMix8(); return true; }
      if (VP.produce && VP.produce.playMix) { VP.produce.playMix(); return true; }
    } catch (e) { /* noop */ }
    try { if (window.YH862C && YH862C.play) { YH862C.play({ song: YH862C.snapshot(), voice: true }); return true; } } catch (e) { /* noop */ }
    return false;
  }

  /* 녹음 — 마이크는 녹음 시작을 눌렀을 때만 */
  var REC = { mr: null, chunks: [], buf: null, stream: null, timer: 0, t0: 0 };
  function recStart() {
    if (S.singing) return;
    S.singing = true;
    var big = $('#v864SingBig'), sub = $('#v864SingSub');
    var AC = window.AudioContext || window.webkitAudioContext;
    var cc = window.YH862C && YH862C.state ? true : false;
    playCountIn().then(function () {
      startCapture();
    });
  }
  function beep(c, t, strong) {
    if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.value = strong ? 1400 : 1000;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(strong ? 0.16 : 0.1, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g); g.connect(c.destination);
    try { o.start(t); o.stop(t + 0.14); } catch (e) { /* noop */ }
  }
  function playCountIn() {
    return new Promise(function (res) {
      var big = $('#v864SingBig'), sub = $('#v864SingSub');
      var AC = window.AudioContext || window.webkitAudioContext;
      var c = null;
      try { c = AC ? new AC() : null; } catch (e) { c = null; }
      var beat = 60 / 78;
      var t = c ? c.currentTime + 0.15 : 0;
      /* 딱 · 딱 · 딱 · 딱 (4박) */
      if (c) for (var i = 0; i < 4; i++) beep(c, t + i * beat, i === 0);
      if (big) big.textContent = '딱 · 딱 · 딱 · 딱';
      if (sub) sub.textContent = '4박 뒤에 셋 · 둘 · 하나 · 시작!';
      var words = ['3', '2', '1', '시작!'];
      words.forEach(function (w, k) {
        setTimeout(function () {
          if (big) { big.textContent = w; big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop'); }
          if (sub) sub.textContent = k === 3 ? '지금부터 8마디 — 반주에 맞춰 불러요' : '첫 코드를 준비하세요';
          if (c) beep(c, c.currentTime + 0.01, k === 3);
          /* "3" 타이밍에 첫 코드를 '딩~' 하고 먼저 들려준다 */
          if (k === 0) { try { VP.produce.chord(0); } catch (e) { /* noop */ } }
        }, Math.max(0, (t + (4 + k) * beat - (c ? c.currentTime : 0)) * 1000));
      });
      setTimeout(res, Math.max(300, (t + 8 * beat - (c ? c.currentTime : 0)) * 1000));
    });
  }
  function startCapture() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      var sub = $('#v864SingSub');
      if (sub) sub.textContent = '이 브라우저에서는 녹음이 안 돼요 — 반주만 들어 보세요';
      S.singing = false;
      return;
    }
    var opener = window.YH_MIC ? YH_MIC.open({ echo: true, ns: false, agc: true }) : navigator.mediaDevices.getUserMedia({ audio: true });
    opener.then(function (got) {
      var st = got.stream || got;
      REC.stream = st;
      REC.chunks = [];
      var mr;
      try { mr = new MediaRecorder(st); } catch (e) { mr = null; }
      if (!mr) { finishCapture(); return; }
      REC.mr = mr;
      mr.ondataavailable = function (e) { if (e.data && e.data.size) REC.chunks.push(e.data); };
      mr.onstop = function () { buildTake(); };
      try { mr.start(); } catch (e) { /* noop */ }
      REC.t0 = Date.now();
      var big = $('#v864SingBig'), sub = $('#v864SingSub');
      if (big) big.textContent = '🎙️ 녹음 중';
      if (sub) sub.textContent = '8마디 — 같은 가사로 끝까지 불러 보세요';
      playMix(8);
      singRain(140);
      REC.timer = setTimeout(finishCapture, 8 * 4 * (60 / 78) * 1000 + 500);
    }).catch(function () {
      var sub = $('#v864SingSub');
      if (sub) sub.textContent = '🎤 마이크 권한이 없어요 — 허용하면 녹음할 수 있어요';
      S.singing = false;
    });
  }
  function finishCapture() {
    S.singing = false;
    try { if (REC.mr && REC.mr.state === 'recording') REC.mr.stop(); } catch (e) { /* noop */ }
    if (REC.stream) { REC.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) { /* noop */ } }); REC.stream = null; }
    micOff2();
    try { VP.produce.stop(); } catch (e) { /* noop */ }
    var big = $('#v864SingBig'), sub = $('#v864SingSub');
    if (big) big.textContent = '✅ 녹음 끝';
    if (sub) sub.textContent = '▶ 내 녹음 듣기로 확인하고, [완료]를 누르면 5. 믹스로 넘어가요';
  }
  function buildTake() {
    if (!REC.chunks.length) return;
    var blob = new Blob(REC.chunks, { type: REC.chunks[0].type || 'audio/webm' });
    REC.buf = blob;
    var b = $('#v864RecPlay');
    if (b) b.disabled = false;
  }
  function playTake() {
    if (!REC.buf) { toast('녹음이 아직 없어요'); return; }
    try {
      var url = URL.createObjectURL(REC.buf);
      var a = new Audio(url);
      a.volume = 0.95;
      a.play();
      a.onended = function () { try { URL.revokeObjectURL(url); } catch (e) { /* noop */ } };
    } catch (e) { /* noop */ }
  }

  /* ------------------------------------------------------------- 이벤트 */
  function wire() {
    /* v8.70 — 목록은 [✓ 선택] 을 눌렀을 때만 접는다 (▶ 미리 듣기·⏹ 정지는 열어 둔다) */
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#pdProgPresets [data-ppsel]')) {
        setTimeout(function () { closePresets(); paintPreBar(); }, 80);
      }
    }, true);
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;

      /* 2. 코드 */
      if (t.closest('#v864PreOpen')) { openPresets(); return; }
      if (t.closest('#v864PreSel')) { openPresets(); return; }
      var pp = t.closest('#pdProgPresets .pd-pp');
      if (pp) {
        /* v8.70 — 목록 안의 ▶·⏹·✓ 선택 버튼은 각자 일을 하고, 접는 것은 ✓ 선택만 */
        if (t.closest('[data-ppplay]') || t.closest('[data-ppstop]')) return;
        if (t.closest('[data-ppsel]')) return;   /* 캡처 단계에서 처리 */
        return;
      }
      if (t.closest('#v864Prog8')) {
        var pre = null;
        try { pre = VP.produce.playProg; } catch (e) { pre = null; }
        /* 8마디 = 코드 진행 두 바퀴 */
        if (pre) {
          pre();
          setTimeout(function () { try { if (VP.produce.playProg) VP.produce.playProg(); } catch (e) { /* noop */ } }, 4 * 4 * (60 / 78) * 1000);
          var note = $('#pdChordNote');
          if (note) note.textContent = '▶ 8마디 — 코드 진행을 두 바퀴 들려줘요';
        }
        return;
      }

      /* 3. 리듬 */
      /* v8.68 — 카드 안 재생·정지·코드와 함께 (카드 선택보다 먼저 받는다) */
      var rp = t.closest('[data-rhy-play]');
      if (rp) { playGenre(rp.getAttribute('data-rhy-play')); return; }
      if (t.closest('[data-rhy-stop]')) { stopRhythm(); return; }
      var rc = t.closest('[data-rhy-chord]');
      if (rc) { playWithChords(rc.getAttribute('data-rhy-chord')); return; }
      var g = t.closest('[data-v864genre]');
      if (g) {
        S.genre = g.getAttribute('data-v864genre');
        $$('.v864-rhy').forEach(function (b) {
          var on = b.getAttribute('data-v864genre') === S.genre;
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        S.barA = patOf(S.genre); S.barB = patOf(S.genre); S.editing = 'A';
        $$('.v864-bar-tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v864bar') === 'A'); });
        try { if (VP.produce && VP.produce.beat) VP.produce.beat(S.genre); } catch (e) { /* noop */ }
        try { if (VP.produce && VP.produce.setPat) VP.produce.setPat(S.barA); } catch (e) { /* noop */ }
        var tx = $('#v864RhyTx');
        var gg = GENRES.filter(function (x) { return x.id === S.genre; })[0] || {};
        if (tx) tx.textContent = '— ' + gg.cat + ' · ' + gg.name + ' · 8마디';
        return;
      }
      if (t.closest('#v864RhyPlay')) { playGenre(S.genre); return; }
      var bt = t.closest('[data-v864bar]');
      if (bt) { switchBar(bt.getAttribute('data-v864bar')); return; }

      /* 16칸 시퀀서 — 칸을 톡톡 (동적으로 그린 칸이라 여기서 직접 받는다) */
      var cell = t.closest('#pdSeq .pd-seqcell');
      if (cell) {
        try { VP.produce.tap(cell.getAttribute('data-tr'), +cell.getAttribute('data-s')); } catch (e) { /* noop */ }
        return;
      }
      if (t.closest('#pdSeqPlay')) { playBars(); return; }
      if (t.closest('#pdSeqClear')) {
        try { VP.produce.seqClear(); } catch (e) { /* noop */ }
        var nn = $('#pdSeqNote'); if (nn) nn.textContent = '🧹 비웠어요 — 원하는 칸만 톡톡 찍어 보세요';
        return;
      }

      /* 4. 멜로디 */
      if (t.closest('#v902ScoreOpenTop')) {
        if (window.YH862C && YH862C.openScore) YH862C.openScore();
        return;
      }
      if (t.closest('#v864MelEdit')) {
        var card = $('#v862MelCard');
        if (card) {
          card.hidden = !card.hidden;
          toast(card.hidden ? '세부 수정을 접었어요' : '음을 눌러 높이·길이를 고칠 수 있어요');
        }
        return;
      }
      if (t.closest('#v864SingOpen')) { popOpen2(); return; }
      if (t.closest('#v864SingClose')) { popClose2(); return; }
      if (t.closest('#v864MrPlay')) {
        /* v8.68 — 멜로디 다시 들어보기 (가사 레인과 함께) */
        var big = $('#v864SingBig'), sub = $('#v864SingSub');
        if (big) big.textContent = '🔊 멜로디';
        if (sub) sub.textContent = '가이드 멜로디를 가사와 함께 들어 봐요';
        if (window.YH862C && YH862C.play) {
          YH862C.play({ song: YH862C.snapshot(), guide: true, tx: '🔊 가이드 멜로디 — 가사를 보며 불러 보세요' }).then(function (ok) {
            if (ok) singRain(0);
          });
        } else { playMix(8); singRain(140); }
        return;
      }
      if (t.closest('#v864RecStart')) { recStart(); return; }
      if (t.closest('#v864RecPlay')) { playTake(); return; }
      if (t.closest('#v864RecDone')) {
        popClose2();
        try { VP.produce.step(5); } catch (e) { /* noop */ }
        toast('🎚️ 5. 믹스로 넘어왔어요');
        return;
      }
    }, false);
  }

  /* 나만의 리듬 — A·B 두 마디를 번갈아 8마디 */
  function playBars() {
    saveCur(S.editing);
    var a = S.barA, b = S.barB;
    var empty = !a || (!a.kick.some(Boolean) && !a.snare.some(Boolean) && !a.hat.some(Boolean));
    if (empty) { toast('칸을 먼저 찍어 주세요'); return; }
    try {
      if (VP.produce.setPat) VP.produce.setPat(a);
      VP.produce.rhythm8('custom', 8, b);
    } catch (e) { /* noop */ }
    var tx = $('#pdSeqNote');
    if (tx) tx.textContent = '🔊 마디 A·B가 번갈아 8마디로 돌아요';
  }

  function playGenre(id) {
    try { if (VP.produce && VP.produce.stop) VP.produce.stop(); } catch (e2) { /* noop */ }
    try {
      if (VP.produce && VP.produce.beat) VP.produce.beat(id);
      if (VP.produce && VP.produce.rhythm8) VP.produce.rhythm8(id, 8);
    } catch (e) { /* noop */ }
    /* 장르를 고르면 마디 A·B 도 그 장르 패턴으로 채운다 */
    S.genre = id;
    $$('.v864-rhy').forEach(function (b) {
      var on = b.getAttribute('data-v864genre') === id;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    S.barA = patOf(id); S.barB = patOf(id); S.editing = 'A';
    $$('.v864-bar-tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v864bar') === 'A'); });
    try { VP.produce.setPat(S.barA); } catch (e) { /* noop */ }
    var gg = GENRES.filter(function (x) { return x.id === id; })[0] || {};
    var tx = $('#v864RhyTx');
    if (tx) tx.textContent = '🔊 ' + (gg.name || id) + ' · 8마디 — 이 리듬으로 곡이 만들어져요';
  }

  /* v8.68 — ⏹ 정지 : 지금 울리는 리듬을 바로 끊는다 */
  function stopRhythm() {
    try { if (VP.produce && VP.produce.stop) VP.produce.stop(); } catch (e) { /* noop */ }
    try { if (window.YH862C && YH862C.stop) YH862C.stop(); } catch (e) { /* noop */ }
    var tx = $('#v864RhyTx');
    if (tx) tx.textContent = '⏹ 멈췄어요 — 다시 들으려면 ▶ 리듬';
  }

  /* v8.68 — 🎹 코드와 함께 재생 : 2단계에서 고른 코드 진행 위에 고른 리듬을 엮어 8마디 */
  function playWithChords(id) {
    var gg = GENRES.filter(function (x) { return x.id === id; })[0] || {};
    S.genre = id;
    $$('.v864-rhy').forEach(function (b) {
      var on = b.getAttribute('data-v864genre') === id;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    S.barA = patOf(id); S.barB = patOf(id); S.editing = 'A';
    $$('.v864-bar-tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v864bar') === 'A'); });
    try { VP.produce.setPat(S.barA); } catch (e) { /* noop */ }
    try { VP.produce.stop(); } catch (e) { /* noop */ }
    var names = '';
    try {
      var pr = (window.YHCOMP && YHCOMP.PD && YHCOMP.PD.prog) ? YHCOMP.PD.prog : [];
      names = pr.map(function (c) { return (window.YHCOMP.cname ? YHCOMP.cname(c.root, c.type) : ''); }).join(' - ');
    } catch (e) { names = ''; }
    var barSec = 4 * (60 / 78);
    try { if (VP.produce.playProg) VP.produce.playProg(); } catch (e) { /* noop */ }
    setTimeout(function () { try { if (VP.produce.playProg) VP.produce.playProg(); } catch (e) { /* noop */ } }, barSec * 1000);
    var tx = $('#v864RhyTx');
    if (tx) tx.textContent = '🎹 ' + (gg.name || id) + ' 리듬 + 코드' + (names ? ' (' + names + ')' : '') + ' · 8마디';
  }

  /* 나만의 리듬 — A/B 두 마디 (기존 16칸 시퀀서를 그대로 쓴다) */
  function syncSeqEditor() {
    var note = $('#pdSeqNote');
    if (note) note.textContent = S.editing === 'A'
      ? '마디 A — 8마디 중 홀수 마디(1·3·5·7)에 쓰여요'
      : '마디 B — 8마디 중 짝수 마디(2·4·6·8)에 쓰여요';
  }

  /* --------------------------------------------------------------- 부팅 */
  function mount() {
    var p3 = $('#pdPages .pd-pg[data-pd="3"]');
    var host = $('#v864Rhy');
    if (p3 && host && host.getAttribute('data-built') !== '1') {
      host.innerHTML = rhyHtml();
      host.setAttribute('data-built', '1');
      S.barA = S.barA || patOf(S.genre);
      S.barB = S.barB || patOf(S.genre);
      /* v8.70 — 부팅에서는 소리를 내지 않는다 (beatSet = 패턴만 세팅) */
      try {
        if (VP.produce && VP.produce.beatSet) VP.produce.beatSet(S.genre);
        else if (VP.produce && VP.produce.beat) VP.produce.beat(S.genre);
      } catch (e) { /* noop */ }
      setTimeout(function () { try { VP.produce.seqPaint(); } catch (e) { /* noop */ } }, 60);
    }
    tidyCodes();
    tidyMelody();
    paintPreBar();
    /* v8.64 — 4. 멜로디의 세부 편집 카드는 [세부 수정]을 눌러야 열린다 */
    var mc = $('#v862MelCard');
    if (mc && mc.getAttribute('data-v864') !== '1') {
      mc.setAttribute('data-v864', '1');
      mc.hidden = true;
    }
  }

  /* 마디 A·B 편집 — 화면의 16칸(#pdSeq)은 지금 편집 중인 마디를 보여 준다 */
  function loadBar(which) {
    if (!S.barA) S.barA = patOf(S.genre);
    if (!S.barB) S.barB = patOf(S.genre);
    var p = which === 'B' ? S.barB : S.barA;
    try { VP.produce.setPat(p); } catch (e) { /* noop */ }
  }
  function saveCur(which) {
    try {
      var cur = VP.produce.pat ? VP.produce.pat() : null;
      if (!cur) return;
      if (which === 'B') S.barB = cur; else S.barA = cur;
    } catch (e) { /* noop */ }
  }
  function switchBar(next) {
    if (next === S.editing) return;
    saveCur(S.editing);
    S.editing = next;
    $$('.v864-bar-tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v864bar') === S.editing); });
    loadBar(S.editing);
    syncSeqEditor();
  }
  function boot() {
    wire();
    mount();
    setInterval(mount, 1400);
  }
  window.YH864C = {
    mount: mount,
    genres: function () { return GENRES.map(function (g) { return { id: g.id, cat: g.cat, name: g.name }; }); },
    genre: function (id) {
      if (!GENRES.some(function (g) { return g.id === id; })) return S.genre;
      S.genre = id;
      try { VP.produce.beat(id); } catch (e) { /* noop */ }
      return S.genre;
    },
    playGenre: playGenre,
    state: function () { return { genre: S.genre, editing: S.editing, singing: S.singing, recorded: !!REC.buf }; },
    singOpen: popOpen2, singClose: popClose2, openSing: popOpen2,
    recording: isRecording,
    stopRhythm: stopRhythm, playWithChords: playWithChords
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
