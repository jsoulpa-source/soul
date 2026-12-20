/* ==========================================================================
   연호 스튜디오 v8.44 — 앱 본체를 건드리지 않고 붙는 새 기능 모음
     ① 5축 완주 — 황금빛 스포트라이트 · 골든 아우라 (홈 · 프로필 · 데일리)
     ② 📰 「오늘의 기사」 — 좌우 스와이프 · 페이지 넘김 · 종이 소리
     ③ 📈 차트인 분석 — 홈 한 줄 바 + 크림 화이트 팝업, 오늘 한 곡 (data/worldpop-column.json)
     ④ 📖 오늘의 읽을거리 3칸 (data/daily-reading.json)
     ⑤ 🎢 비브라토 — 메트로놈 세부 세팅 · 집중 팝업(속도/시범/시작·정지/채점)
     ⑥ 🎙️ 데일리 발성 결과지 — 가수/내 목소리 라벨 · 전체 믹스 · 좌우 비교 · 피드백 칸
   · 데이터는 모두 data/*.json — 파일만 갈아 끼우면 앱 본체 수정 없이 반영된다.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fetchJson(path) {
    return fetch(path, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    });
  }

  /* =====================================================================
     ① 5축 완주 — 골든 아우라
     ===================================================================== */
  var AX5 = ['pitch', 'chord', 'rhythm', 'voice', 'world'];
  var GOLD = { ready: false, on: false, last: 0 };

  function ax5Done() {
    try {
      var o = JSON.parse(localStorage.getItem('yhDailyV9') || '{}');
      var d = o && o.days && o.days[todayKey()];
      if (!d || !d.axis) return false;
      for (var i = 0; i < AX5.length; i++) if (!(+d.axis[AX5[i]] > 0)) return false;
      return true;
    } catch (e) { return false; }
  }

  function auraHtml() {
    return '<div class="ax5-aura" aria-hidden="true"><i class="rays"></i><i class="beam"></i><i class="glow"></i><i class="spark"></i></div>' +
      '<div class="ax5-badge" aria-hidden="true">👑 오늘 5축 완주</div>';
  }

  function auraHosts() {
    return [
      document.getElementById('hmStage'),
      document.getElementById('pfStage'),
      document.getElementById('pfStageFull'),
      $('.dlv9-stage'),
      $('#dlv9Narrow .v9n-main')
    ].filter(Boolean);
  }

  /* 아우라는 '배경 위 · 캐릭터 아래' 에 놓는다.
     무대(.pf-stage)는 .pf-bg(z0) → .pf-cam(z1) 순서라 그 사이에 끼워 넣으면
     사진을 덮지 않고 인물 뒤에서만 빛난다. */
  function ensureAura() {
    var hosts = auraHosts();
    for (var i = 0; i < hosts.length; i++) {
      var h = hosts[i];
      if (h.querySelector('.ax5-aura')) {
        if (h.id === 'hmStage' && !h.querySelector('.ax5-badge')) {
          var b = document.createElement('div');
          b.className = 'ax5-badge';
          b.setAttribute('aria-hidden', 'true');
          b.textContent = '👑 오늘 5축 완주';
          h.appendChild(b);
        }
        continue;
      }
      var aura = document.createElement('div');
      aura.className = 'ax5-aura';
      aura.setAttribute('aria-hidden', 'true');
      aura.innerHTML = '<i class="rays"></i><i class="beam"></i><i class="glow"></i><i class="spark"></i>';

      var bg = h.querySelector(':scope > .pf-bg') ||
               h.querySelector(':scope > .pf-stagewin-in > .pf-bg');
      if (bg && bg.parentNode) bg.parentNode.insertBefore(aura, bg.nextSibling);
      else h.insertBefore(aura, h.firstChild);

      if (h.id === 'hmStage') {
        var badge = document.createElement('div');
        badge.className = 'ax5-badge';
        badge.setAttribute('aria-hidden', 'true');
        badge.textContent = '👑 오늘 5축 완주';
        h.appendChild(badge);
      }
    }
  }

  function refreshAura(force) {
    var now = Date.now();
    if (!force && now - GOLD.last < 1500) return;
    GOLD.last = now;
    var done = ax5Done();
    ensureAura();
    if (done === GOLD.on && !force) return;
    GOLD.on = done;
    var root = document.documentElement;
    if (done) root.setAttribute('data-ax5', 'gold');
    else root.removeAttribute('data-ax5');
  }

  /* =====================================================================
     ② 「오늘의 기사」 — 스와이프 · 페이지 넘김 · 종이 소리
     ===================================================================== */
  var NP = { ids: [], ready: false, busy: false, sound: null };

  function paperCtx() {
    try {
      if (!NP.sound) NP.sound = new (window.AudioContext || window.webkitAudioContext)();
      if (NP.sound.state === 'suspended') NP.sound.resume();
      return NP.sound;
    } catch (e) { return null; }
  }

  /* 종이 넘기는 소리 — Web Audio 합성(외부 파일 없음) */
  function paperSound(strength) {
    var c = paperCtx(); if (!c) return;
    var k = strength == null ? 1 : strength;
    var dur = 0.30 + 0.10 * k;
    var n = Math.max(1, Math.round(c.sampleRate * dur));
    var buf = c.createBuffer(1, n, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) {
      var t = i / n;
      /* 종이가 떠나며 사라지는 소리 — 앞은 두껍고 뒤로 갈수록 얇게 */
      var env = Math.pow(1 - t, 2.1) * (0.35 + 0.65 * Math.sin(Math.min(1, t * 2.6) * Math.PI / 2));
      var flutter = 0.55 + 0.45 * Math.sin(t * 46 + 1.2);
      d[i] = (Math.random() * 2 - 1) * env * flutter;
    }
    var src = c.createBufferSource(); src.buffer = buf;
    var bp = c.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2600, c.currentTime);
    bp.frequency.exponentialRampToValueAtTime(1300, c.currentTime + dur);
    bp.Q.value = 0.75;
    var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 700;
    var g = c.createGain();
    g.gain.value = 0.16 * k;
    src.connect(bp); bp.connect(hp); hp.connect(g); g.connect(c.destination);
    try { src.start(); } catch (e) { /* noop */ }
  }

  function npIndex(id) {
    for (var i = 0; i < NP.ids.length; i++) if (NP.ids[i] === id) return i;
    return 0;
  }
  function npCurrentId() {
    var paper = $('.yhnp-paper');
    if (!paper || !paper.getAttribute('data-art')) return NP.ids[0];
    return paper.getAttribute('data-art');
  }

  /* 지면 아래에 넘김 띠를 붙인다 */
  function paintPager() {
    var paper = $('.yhnp-paper');
    if (!paper) return;
    var id = paper.getAttribute('data-art') || NP.ids[0];
    var i = npIndex(id), n = NP.ids.length;
    var old = $('.yhnp-pager', paper); if (old) old.parentNode.removeChild(old);
    var oldH = $('.yhnp-swipehint', paper); if (oldH) oldH.parentNode.removeChild(oldH);

    var hint = document.createElement('div');
    hint.className = 'yhnp-swipehint';
    hint.innerHTML = '<i aria-hidden="true">←</i> 옆으로 밀면 다음 기사로 넘어가요 <i aria-hidden="true">→</i>';

    var nav = document.createElement('div');
    nav.className = 'yhnp-pager';
    nav.innerHTML =
      '<button type="button" data-pg="prev"' + (i <= 0 ? ' disabled' : '') + ' aria-label="이전 기사">← 이전 기사</button>' +
      '<span class="pg-count"><b>' + (i + 1) + '</b> / ' + n + ' · 다음 페이지</span>' +
      '<button type="button" data-pg="next"' + (i >= n - 1 ? ' disabled' : '') + ' aria-label="다음 기사">다음 기사 →</button>';
    paper.appendChild(hint);
    paper.appendChild(nav);
  }

  function npGo(dir) {
    if (NP.busy || !NP.ids.length) return;
    var cur = npCurrentId();
    var i = npIndex(cur) + (dir === 'prev' ? -1 : 1);
    if (i < 0 || i >= NP.ids.length) return;
    if (!window.YHNewspaper) return;
    NP.busy = true;
    var paper = $('.yhnp-paper');
    paperSound(dir === 'prev' ? 0.85 : 1);
    if (paper) {
      paper.classList.remove('turn-in');
      paper.classList.add(dir === 'prev' ? 'turn-prev' : 'turn-next');
    }
    setTimeout(function () {
      window.YHNewspaper.open(NP.ids[i]);
      var np = $('.yhnp-paper');
      if (np) { np.classList.add('turn-in'); setTimeout(function () { np.classList.remove('turn-in'); }, 380); }
      NP.busy = false;
    }, 300);
  }

  function wirePaper() {
    var paper = $('.yhnp-paper');
    if (!paper || paper.getAttribute('data-wired') === '1') return;
    paper.setAttribute('data-wired', '1');
    paintPager();
    /* 언어를 바꾸면 지면을 다시 그려 넘김 띠가 사라진다 — 다시 붙인다 */
    try {
      new MutationObserver(function () {
        if (!document.body.contains(paper)) return;
        if (!$('.yhnp-pager', paper)) setTimeout(paintPager, 40);
      }).observe(paper, { childList: true });
    } catch (e) { /* noop */ }

    /* 버튼 */
    paper.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-pg]') : null;
      if (!b || b.disabled) return;
      npGo(b.getAttribute('data-pg'));
    });

    /* 좌우 스와이프 — 오른쪽에서 왼쪽으로 밀면 다음 기사 */
    var x0 = 0, y0 = 0, t0 = 0, lock = '';
    paper.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); lock = '';
    }, { passive: true });
    paper.addEventListener('touchmove', function (e) {
      if (e.touches.length !== 1) return;
      var dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
      if (!lock && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    }, { passive: true });
    paper.addEventListener('touchend', function (e) {
      if (lock !== 'x') return;
      var t = e.changedTouches && e.changedTouches[0]; if (!t) return;
      var dx = t.clientX - x0, dt = Date.now() - t0;
      if (Math.abs(dx) < 52 || dt > 1100) return;
      npGo(dx < 0 ? 'next' : 'prev');
    }, { passive: true });
  }

  /* 지면은 모듈 안부에서 직접 열리기도 한다(카드 클릭). 그래서 DOM 이 뜨는 순간을 지켜본다. */
  function hookNewspaper() {
    if (window.__YH843NP) return;
    window.__YH843NP = true;
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var nodes = muts[i].addedNodes;
        for (var k = 0; k < nodes.length; k++) {
          var n = nodes[k];
          if (!n.querySelector) continue;
          if (n.classList && n.classList.contains('yhnp-backdrop')) wirePaper();
          else if (n.querySelector('.yhnp-paper')) wirePaper();
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  function bootPaper() {
    fetchJson('data/worldpop-newspaper.json').then(function (j) {
      var list = (j.articles || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
      NP.ids = list.map(function (a) { return a.id; });
      NP.ready = NP.ids.length > 0;
      hookNewspaper();
    }).catch(function () { /* 오프라인 */ });
  }

  /* =====================================================================
     ③ 📈 차트인 분석 — 홈 한 줄 바 + 크림 화이트 팝업 (data/worldpop-column.json)
        · 요일 탭 없음. 오늘(한국 날짜)에 해당하는 딱 한 곡만 보여 준다.
        · 그날 곡이 아직 없으면 첫 번째 곡을 그대로 보여 준다.
        · 매일 아침 7시 정기 업데이트가 이 JSON 한 파일만 갈아 끼우면 그대로 반영된다.
     ===================================================================== */
  var COL = { data: null, pick: null, box: null };
  var COL_READ_KEY = 'yhWorldPopColumnRead';

  /* 기기 시간대와 상관없이 한국 날짜(YYYY-MM-DD) */
  function todaySeoul() {
    var t = new Date(Date.now() + 9 * 3600 * 1000);
    return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate());
  }

  function colPick(d) {
    var list = (d && d.columns) || [];
    var key = todaySeoul();
    for (var i = 0; i < list.length; i++) if (String(list[i].date || '') === key) return list[i];
    return list[0] || null;
  }

  /* 유효한 유튜브 주소만 통과. 없거나 깨졌으면 '가수 + 곡명' 검색 주소로 대신한다. */
  function ytLink(c) {
    var u = String((c && c.youtube) || '').trim();
    if (/^https:\/\/(www\.|m\.)?(youtube\.com\/(watch\?|results\?|shorts\/|playlist\?|embed\/)|youtu\.be\/)/.test(u)) return u;
    var q = [String((c && c.artist) || ''), String((c && c.title) || '')].join(' ').trim();
    return q ? 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q) : '';
  }

  function colDay(c) {
    var m = String(c.date || '').match(/^\d{4}-(\d{2})-(\d{2})$/);
    var dd = m ? (+m[1]) + '/' + (+m[2]) : '';
    return (dd ? dd + ' ' : '') + (c.day || '');
  }

  function colBlock(label, html) {
    if (!html) return '';
    return '<div class="wpc-blk"><span class="lb">' + esc(label) + '</span><p>' + html + '</p></div>';
  }

  function colBody(c) {
    if (!c) return '<p class="wpc-miss">오늘의 차트인 분석을 준비하고 있어요.</p>';
    return '<div class="wpc-cd">' +
        '<div class="wpc-kick">' +
          (colDay(c) ? '<span class="dt">' + esc(colDay(c)) + '</span>' : '') +
          (c.source ? '<span class="src">' + esc(c.source) + '</span>' : '') +
          (c.rank ? '<span class="rk">' + c.rank + '위</span>' : '') +
        '</div>' +
        '<h3 class="wpc-ti">' + esc(c.title) + '</h3>' +
        '<p class="wpc-ar">' + esc(c.artist) + '</p>' +
        (c.why ? '<p class="wpc-why">' + c.why + '</p>' : '') +
        colBlock('가수', c.who) +
        colBlock('보컬 · 음악 분석', c.analysis) +
        (false ? colBlock('데뷔 준비생 연습 포인트', c.practice) : '') +   /* v9.28 — 연습 포인트 미노출 */
      '</div>' +
      ((COL.data && COL.data.note) ? '<p class="wpc-note">' + esc(COL.data.note) + '</p>' : '');
  }

  /* 팝업 껍데기는 처음 열 때 한 번만 만든다 — 안드로이드 뒤로가기는 .yh35-x 를 눌러 닫는다. */
  function colBox() {
    if (COL.box && COL.box.parentNode) return COL.box;
    var box = document.createElement('div');
    box.className = 'yh35-sheet wpc-modal';
    box.id = 'wpcModal';
    box.hidden = true;
    box.innerHTML =
      '<div class="yh35-sheet-card wpc-sheet" role="dialog" aria-modal="true" aria-label="차트인 분석">' +
        '<div class="yh35-sheet-hd wpc-sheet-hd">' +
          '<b>차트인 분석</b>' +
          '<button class="yh35-x" id="wpcX" type="button" aria-label="닫기">×</button>' +
        '</div>' +
        '<div class="yh35-sheet-bd wpc-sheet-bd" id="wpcBody"></div>' +
        '<div class="wpc-ft" id="wpcFt" hidden>' +
          '<a class="wpc-yt" id="wpcYt" href="#" target="_blank" rel="noopener noreferrer">' +
            '▶ 유튜브에서 듣기<span aria-hidden="true">↗</span></a>' +
          /* v8.50 — 다른 읽을거리와 같은 「읽기 완료」 버튼 */
          '<button class="wpc-done" id="wpcDone" type="button">🏆 분석 읽기 완료</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(box);
    box.addEventListener('click', function (ev) { if (ev.target === box) colClose(); });
    var x = box.querySelector('#wpcX');
    if (x) x.addEventListener('click', colClose);
    /* v8.50 — 분석 읽기 완료 → YH STUDIO 점수 획득 연출 (처음 읽을 때만 +3) */
    var dnBtn = box.querySelector('#wpcDone');
    if (dnBtn) dnBtn.addEventListener('click', function () {
      var gain = COL.wasNew ? 3 : 0;
      COL.wasNew = false;
      dnBtn.classList.add('on');
      dnBtn.textContent = '🏆 분석 읽기 완료';
      var c = COL.pick || {};
      if (window.YHAward && window.YHAward.play) {
        window.YHAward.play({ points: gain, sub: '오늘의 읽을거리 · 차트인 분석' + (c.title ? ' · ' + c.title : ''), tag: '읽기 완료', cta: '닫기' });
      }
    });
    COL.box = box;
    return box;
  }

  function colReadList() {
    try { var a = JSON.parse(localStorage.getItem(COL_READ_KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function colMarkRead() {
    var c = COL.pick; if (!c) return;
    var id = c.date || c.title || '';
    var a = colReadList();
    if (a.indexOf(id) < 0) { a.push(id); a = a.slice(-30); try { localStorage.setItem(COL_READ_KEY, JSON.stringify(a)); } catch (e) { /* 무시 */ } }
    var chip = $('#yh35ReadCol'); if (chip) chip.setAttribute('data-read', '1');
  }

  function colOpen() {
    var box = colBox();
    var body = box.querySelector('#wpcBody');
    if (body) body.innerHTML = colBody(COL.pick);
    if (!COL.data) bootColumn();          /* 데이터가 늦게 와도 팝업이 비어 있지 않게 */
    /* 유튜브 버튼은 스크롤과 상관없이 늘 보이게 팝업 아래에 고정한다 */
    var ft = box.querySelector('#wpcFt'), yt = box.querySelector('#wpcYt');
    var url = COL.pick ? ytLink(COL.pick) : '';
    if (ft && yt) {
      if (url) { yt.setAttribute('href', url); ft.hidden = false; }
      else { yt.removeAttribute('href'); ft.hidden = true; }
    }
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    COL.wasNew = colReadList().indexOf((COL.pick && (COL.pick.date || COL.pick.title)) || '') < 0;
    colMarkRead();
    var dn = box.querySelector('#wpcDone');
    if (dn) {
      dn.classList.toggle('on', !COL.wasNew);
      dn.textContent = COL.wasNew ? '🏆 분석 읽기 완료 · +3점' : '🏆 분석 읽기 완료';
    }
    var bd = box.querySelector('.wpc-sheet-bd'); if (bd) bd.scrollTop = 0;
    var x = box.querySelector('#wpcX'); if (x) { try { x.focus(); } catch (e) { /* 무시 */ } }
  }

  function colClose() {
    if (!COL.box) return;
    COL.box.hidden = true;
    document.body.style.overflow = '';
  }

  function colPaintChip() {
    var c = COL.pick || {};
    var t = $('#yh35ReadColT'), meta = $('#yh35ReadColMeta'), chip = $('#yh35ReadCol');
    if (t) t.textContent = c.title || '오늘 한 곡';
    if (meta) meta.textContent = [c.artist, c.rank ? c.rank + '위' : ''].filter(Boolean).join(' · ');
    if (chip) chip.setAttribute('data-read', colReadList().indexOf(c.date || c.title || '') >= 0 ? '1' : '0');
    var bar = $('#wpcBar');
    if (bar) bar.setAttribute('aria-label', c.title ? '차트인 분석 열기 — ' + c.title : '차트인 분석 열기');
  }

  function bootColumn() {
    fetchJson('data/worldpop-column.json').then(function (j) {
      COL.data = j;
      COL.pick = colPick(j);
      colPaintChip();
      if (COL.box && !COL.box.hidden) colOpen();     /* 이미 열려 있으면 한 번 더 그린다 */
    }).catch(function () {
      COL.data = null; COL.pick = null;
      colPaintChip();
    });
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#wpcBar') || t.closest('#yh35ReadCol')) {
      e.preventDefault();
      colOpen();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && COL.box && !COL.box.hidden) colClose();
  });

  /* =====================================================================
     ④ 📖 오늘의 읽을거리 — 3칸 (기사 · 상식 · 차트인 분석)
     ===================================================================== */
  function bootReading() {
    fetchJson('data/daily-reading.json').then(function (j) {
      var cards = j.cards || [];
      var row = $('#yh35ReadRow');
      if (row) row.classList.add('cols3');
      cards.forEach(function (c) {
        if (c.id === 'news') {
          var a = $('#yh35ReadNews .yh35-rc-em'); if (a) a.textContent = c.em || '📰';
          var b = $('#yh35ReadNews .yh35-rc-tx b'); if (b) b.textContent = c.label || b.textContent;
        } else if (c.id === 'hist') {
          var a2 = $('#yh35ReadHist .yh35-rc-em'); if (a2) a2.textContent = c.em || '🎼';
          var b2 = $('#yh35ReadHist .yh35-rc-tx b'); if (b2) b2.textContent = c.label || b2.textContent;
        }
      });
      var date = $('#yh35ReadDate');
      if (date && date.textContent && /2칸/.test(date.textContent)) {
        var d = new Date();
        date.textContent = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 · 매일 3칸';
      }
    }).catch(function () { /* 오프라인 */ });
  }

  /* =====================================================================
     ⑤ 🎢 비브라토 — 메트로놈 세부 세팅
     ===================================================================== */
  function vbApi() { return (window.VP && window.VP.harmony && window.VP.harmony.vibrato) || null; }

  function vbSet(o) {
    var v = vbApi();
    if (!v || !v.set) return null;
    return v.set(o);
  }
  function vbState() {
    var v = vbApi();
    return (v && v.state) ? v.state() : null;
  }

  function paintFine() {
    var st = vbState(); if (!st) return;
    var bpm = $('#vbBpmFine'), rep = $('#vbRepsFine');
    if (bpm) bpm.value = st.bpm;
    if (rep) rep.value = st.reps;
    var bv = $('#vbBpmFineV'); if (bv) bv.textContent = st.bpm + ' BPM';
    var rv = $('#vbRepsFineV'); if (rv) rv.textContent = st.reps + '번';
    var ni = $('#vbNoteFine');
    if (ni) ni.textContent = vbNoteLabel(st.midi);
  }
  function vbNoteLabel(m) {
    var N = ['도', '도#', '레', '레#', '미', '파', '파#', '솔', '솔#', '라', '라#', '시'];
    var oct = Math.floor(m / 12) - 1;
    return 'C' + (oct) + '·' + N[((m % 12) + 12) % 12];
  }

  function wireFine() {
    var fb = $('#vbFocusOpen');
    if (fb && fb.getAttribute('data-wired') !== '1') {
      fb.setAttribute('data-wired', '1');
      fb.addEventListener('click', function () {
        var api = window.VP && window.VP.harmony;
        if (api && api.openFocus) api.openFocus();
        setTimeout(syncFocusMode, 80);
      });
    }
    var row = $('#vbFine'); if (!row || row.getAttribute('data-wired') === '1') return;
    row.setAttribute('data-wired', '1');
    row.addEventListener('input', function (e) {
      var t = e.target;
      if (!t) return;
      if (t.id === 'vbBpmFine') {
        var v = Math.max(40, Math.min(200, Math.round(+t.value || 70)));
        vbSet({ bpm: v });
        var bv = $('#vbBpmFineV'); if (bv) bv.textContent = v + ' BPM';
      } else if (t.id === 'vbRepsFine') {
        var r = Math.max(2, Math.min(16, Math.round(+t.value || 8)));
        vbSet({ reps: r });
        var rv = $('#vbRepsFineV'); if (rv) rv.textContent = r + '번';
      }
    });
    row.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-vbstep]') : null;
      if (!b) return;
      var st = vbState(); if (!st) return;
      var d = +b.getAttribute('data-vbstep');
      var v = Math.max(40, Math.min(200, st.bpm + d));
      vbSet({ bpm: v });
      paintFine();
    });
    var nrow = $('#vbNoteNudge');
    if (nrow) nrow.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-vbnudge]') : null;
      if (!b) return;
      var st = vbState(); if (!st) return;
      var d = +b.getAttribute('data-vbnudge');
      vbSet({ midi: Math.max(36, Math.min(96, st.midi + d)) });
      paintFine();
    });
  }

  /* =====================================================================
     ⑤-2 🎢 비브라토 — 따라 부르기 집중 팝업
     ===================================================================== */
  var VBF = { phase: 'idle', t: 0, timer: 0, watch: 0 };

  function vbfEl(id) { return document.getElementById(id); }

  function vbfBpm() {
    var s = vbState();
    return s ? s.bpm : 70;
  }

  function vbfSetPhase(p) {
    VBF.phase = p;
    var start = vbfEl('vbfStart'), stop = vbfEl('vbfStop'), st = vbfEl('vbfStatus');
    if (start) { start.hidden = (p === 'rec'); }
    if (stop) { stop.hidden = (p !== 'rec'); }
    if (st) {
      st.textContent = p === 'rec'
        ? '🎤 듣고 있어요 — ‘아—’를 같은 펄스로 흔들고, 끝나면 ■ 정지'
        : (p === 'done' ? '✓ 채점이 끝났어요 — 다시 시작할 수 있어요' : '▶ 시작을 누르면 시범 → 카운트인 → 내 차례 순서로 진행돼요');
    }
  }

  function vbfPulse(n, mode) {
    var box = vbfEl('vbfPulse');
    if (!box) return;
    var cnt = Math.max(1, Math.min(16, n || 8));
    var h = '';
    for (var i = 0; i < cnt; i++) h += '<i data-i="' + i + '"></i>';
    box.innerHTML = h;
    box.className = 'vbf-pulse ' + (mode || '');
  }

  /* 가수 기준값 — 파바로티 ‘아—’ 의 중간 단계(4동굴 비중 · 성량)와 엔진의 목표값 */
  function singerRef() {
    var meta = (window.YH_SINGER_META || {}).pavarotti || {};
    var stages = meta.stages || [];
    var st = stages[1] || stages[0] || { sh: [20, 37, 21, 22], db: -25.1 };
    return { rate: 5.5, amp: 35, cents: 0, mix: st.sh || [20, 37, 21, 22], db: (st.db == null ? -25.1 : st.db) };
  }

  function vbfScoreRow(k, cmp, score, bar) {
    var cls = score >= 80 ? 'good' : (score < 55 ? 'warn' : '');
    return '<div class="vbf-score ' + cls + '">' +
      '<span class="k">' + k + '</span>' +
      '<span class="cmp">' + cmp + '</span>' +
      '<span class="sc">' + score + '<small>점</small></span>' +
      '<span class="bar"><i style="width:' + Math.max(3, Math.min(100, bar == null ? score : bar)) + '%"></i></span>' +
    '</div>';
  }

  function vbfRenderResult(an, bands, db) {
    var box = vbfEl('vbfRes'), hd = vbfEl('vbfResHd');
    if (!box) return;
    var ref = singerRef();
    if (!an) {
      box.classList.add('on');
      box.innerHTML = '<div class="vbf-note">소리가 잘 안 잡혔어요 — 조금 더 가까이, 조금 더 크게 ‘아—’를 내고 다시 해 볼까요? (점수 없음)</div>';
      return;
    }
    /* 1) 펄스 — 초당 흔들림 횟수 */
    var pRate = Math.max(0, Math.min(100, 100 - Math.abs(an.rate - ref.rate) * 20));
    /* 2) 음 — 목표음에서 벗어난 센트 */
    var pPitch = Math.max(0, Math.min(100, 100 - Math.abs(an.int) * 1.2));
    /* 3) 발성 — 4동굴 믹스 닮음 + 성량 차이 */
    var pMix = 100, pDb = 100;
    if (bands && bands.length === 4) {
      var tot = bands.reduce(function (a, b) { return a + b; }, 0) || 1;
      var diff = 0;
      for (var i = 0; i < 4; i++) diff += Math.abs(bands[i] / tot * 100 - ref.mix[i]);
      pMix = Math.max(0, Math.min(100, 100 - diff * 0.9));
    }
    if (db != null) pDb = Math.max(0, Math.min(100, 100 - Math.abs(db - ref.db) * 6));
    var pVoice = Math.round(pMix * 0.6 + pDb * 0.4);

    if (hd) hd.textContent = '정지 · 채점 결과';
    box.classList.add('on');
    box.innerHTML =
      vbfScoreRow('펄스', '내 <b>' + an.rate.toFixed(1) + 'Hz</b> · 가수 <b>' + ref.rate.toFixed(1) + 'Hz</b>', Math.round(pRate)) +
      vbfScoreRow('음', '내 <b>' + (an.int > 0 ? '+' : '') + Math.round(an.int) + '센트</b> · 가수 <b>0센트</b>', Math.round(pPitch)) +
      vbfScoreRow('발성', '믹스 <b>' + Math.round(pMix) + '%</b> 닮음 · 성량 <b>' +
        (db == null ? '—' : db.toFixed(1)) + 'dB</b> · 가수 <b>' + ref.db.toFixed(1) + 'dB</b>', pVoice, pVoice) +
      '<div class="vbf-note">점수 = 펄스(흔들림 속도) · 음(목표음과의 거리) · 발성(4동굴 믹스 + 성량)을 가수 기준과 나눠서 매긴 값이에요.</div>';
  }

  function vbfStart() {
    var api = vbApi();
    if (!api || !api.sing) return;
    vbfSetPhase('rec');
    var res = $('#vbResult'); if (res) { res.hidden = true; res.innerHTML = ''; }
    var box = vbfEl('vbfRes'); if (box) { box.classList.remove('on'); box.innerHTML = ''; }
    vbfPulse(vbState() ? vbState().reps : 8, '');
    try { api.sing(); } catch (e) { /* noop */ }
    /* 마이크가 열리고 시범이 끝나면 실제로 듣기 시작한다 — 상태를 지켜본다 */
    clearInterval(VBF.watch);
    var t0 = Date.now();
    VBF.watch = setInterval(function () {
      var st = vbState();
      if (!st) return;
      if (!st.busy && st.rec === false && Date.now() - t0 > 1200) {
        clearInterval(VBF.watch);
        vbfFinish();
      }
      if (st.rec && st.samples > 3) {
        var n = Math.min(16, Math.max(4, vbState().reps));
        vbfPulse(n, 'live');
      }
    }, 240);
  }

  function vbfStop() {
    var api = vbApi();
    clearInterval(VBF.watch);
    if (api && api.stop) { try { api.stop(); } catch (e) { /* noop */ } }
    setTimeout(vbfFinish, 260);
  }

  function vbfFinish() {
    var api = vbApi();
    var samples = (api && api.samples) ? api.samples() : [];
    var bands = (api && api.bands) ? api.bands() : [];
    var db = (api && api.db) ? api.db() : null;
    var an = (api && api.analyze) ? api.analyze(samples) : null;
    vbfRenderResult(an, bands, db);
    vbfSetPhase('done');
  }

  function wireVbf() {
    var box = vbfEl('vbfBox');
    if (!box || box.getAttribute('data-wired') === '1') return;
    box.setAttribute('data-wired', '1');
    box.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#vbfDemo')) {
        var api = vbApi(); if (api && api.demo) { paperCtx() && 0; try { api.demo(); } catch (err) { /* noop */ } }
        return;
      }
      if (t.closest('#vbfStart')) { vbfStart(); return; }
      if (t.closest('#vbfStop')) { vbfStop(); return; }
    });
    box.addEventListener('input', function (e) {
      var t = e.target;
      if (!t) return;
      if (t.id === 'vbfBpm') {
        var v = Math.max(40, Math.min(160, Math.round(+t.value || 70)));
        vbSet({ bpm: v });
        var n = vbfEl('vbfBpmV'); if (n) n.textContent = v + ' BPM';
        var st = vbState();
        vbfPulse(st ? st.reps : 8, '');
      }
    });
    var s = vbState();
    vbfPulse(s ? s.reps : 8, '');
    vbfSetPhase('idle');
  }

  /* 집중 팝업이 열릴 때 — 비브라토 탭이면 팝업을 비브라토용으로 바꾼다 */
  function syncFocusMode() {
    var card = $('.hf-card');
    var box = $('#hxFocus');
    if (!card || !box) return;
    var vbTab = $('#hxP6');
    var isVb = !!(vbTab && !vbTab.hidden);
    card.classList.toggle('vb-mode', isVb);
    if (isVb) {
      wireVbf();
      var st = vbState();
      var bpm = vbfEl('vbfBpm');
      if (st && bpm && document.activeElement !== bpm) {
        bpm.value = st.bpm;
        var n = vbfEl('vbfBpmV'); if (n) n.textContent = st.bpm + ' BPM';
      }
      vbfSetPhase(VBF.phase === 'rec' ? 'rec' : (VBF.phase === 'done' ? 'done' : 'idle'));
    }
  }

  function watchFocus() {
    var box = $('#hxFocus');
    if (!box) return;
    new MutationObserver(function () { syncFocusMode(); })
      .observe(box, { attributes: true, attributeFilter: ['hidden', 'aria-hidden'] });
    var tabs = $('#hxTabs');
    if (tabs) new MutationObserver(function () { syncFocusMode(); })
      .observe(tabs, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    syncFocusMode();
  }

  /* =====================================================================
     ⑥ 🎙️ 데일리 발성 결과지 — 가수/내 목소리 · 전체 믹스 · 좌우 비교 · 피드백
     ===================================================================== */
  var LACK = { 0: '두꺼움', 1: '부드러움', 2: '선명함', 3: '날카로움' };   /* CAVE 순서: 상악·나비·전두·휘슬 */

  /* 결과지가 새로 그려지면 라벨·버튼·피드백 칸을 붙인다 */
  function decorateVrc() {
    var card = $('.vrc');
    if (!card || card.getAttribute('data-v843') === '1') return;
    card.setAttribute('data-v843', '1');
    /* v8.47 — 실제 사람 목소리 카드는 ‘이 목소리’로 부른다 */
    var isReal = card.getAttribute('data-real') === '1';
    var SG_LBL = isReal ? '🎙️ 이 목소리' : '🎙️ 가수 목소리';

    /* ① 두 칸 위에 '가수 목소리 / 내 목소리' 라벨 + 듣기 버튼 */
    var top = $('.vrc-top', card);
    if (top) {
      var sg = $('.vrc-box.sg', top), me = $('.vrc-box.me', top);
      if (sg && !$('.vrc-tag', sg)) {
        var t1 = document.createElement('div');
        t1.className = 'vrc-tag sg';
        t1.innerHTML = '<span class="vrc-th-col">' + SG_LBL + '</span>';
        sg.insertBefore(t1, sg.firstChild);
      }
      if (me && !$('.vrc-tag', me)) {
        var t2 = document.createElement('div');
        t2.className = 'vrc-tag me';
        t2.innerHTML = '<span class="vrc-th-col">🎤 내 목소리</span>';
        me.insertBefore(t2, me.firstChild);
      }
    }

    var row = document.createElement('div');
    row.className = 'vrc-playrow';
    row.innerHTML =
      '<button type="button" data-vr-play="singer">' + SG_LBL + '</button>' +
      '<button type="button" data-vr-play="me">🎤 내 목소리</button>' +
      '<button type="button" data-vr-play="mix">🎚️ 전체 믹스</button>' +
      '<button type="button" data-vr-play="ab">⇄ 좌우 비교</button>';
    var tbl = $('.vrc-tbl', card);
    if (tbl && tbl.parentNode) tbl.parentNode.insertBefore(row, tbl);
    else card.appendChild(row);

    /* ② 표 머리 — 나 / 가수 → 내 목소리 / 가수 목소리 */
    $$('.vrc-tr.hd span', card).forEach(function (s, i) {
      if (i === 1) s.textContent = '내 목소리';
      if (i === 2) s.textContent = isReal ? '이 목소리' : '가수 목소리';
    });

    /* ③ 발성 정리 대신 피드백 칸 */
    injectFbCard();
  }

  function decoBoard() {
    /* 결과지는 피드백 카드(.qfb) 안에 그려지지만, 카드가 다시 그려질 때마다
       라벨·버튼·피드백 칸이 사라지므로 화면에 .vrc 가 보이면 언제든 다시 붙인다. */
    if ($('.vrc')) decorateVrc();
  }

  /* 피드백 칸 — 부족한 동굴을 '무엇이 부족한지' 말로 */
  function injectFbCard() {
    var card = $('.vrc');
    if (!card) return;
    var pp = $('.pp-k', document.getElementById('dlV9Body') || document);
    var tbl = $('.vrc-tbl', card);
    if (!tbl) return;
    var rows = $$('.vrc-tr', tbl).slice(1);
    if (!rows.length) return;
    var lacks = [];
    rows.forEach(function (r, i) {
      var d = $('.vrc-d', r);
      if (!d) return;
      var txt = d.textContent || '';
      var m = txt.match(/([-+]?\d+)/);
      var val = m ? +m[1] : 0;
      if (val <= -6) lacks.push({ i: i, p: -val });
    });
    var box = $('.vrc-fb', card);
    if (!box) {
      box = document.createElement('div');
      box.className = 'vrc-fb';
      tbl.parentNode.insertBefore(box, tbl.nextSibling);
    }
    var html = '';
    if (!lacks.length) {
      html = '<div class="vrc-fb-h"><b>🎯 이번 발성 피드백</b><span>4동굴 고르게</span></div>' +
        '<ul><li class="ok"><i>✓</i><span>네 동굴이 모두 ' + (isRealCard() ? '이 목소리' : '가수') + '와 비슷해요 — <b>지금 이 느낌</b>을 기억해 두세요.</span></li></ul>';
    } else {
      lacks.sort(function (a, b) { return b.p - a.p; });
      html = '<div class="vrc-fb-h"><b>🎯 이번 발성 피드백</b><span>' + lacks.length + '가지</span></div><ul>' +
        lacks.slice(0, 3).map(function (x) {
          return '<li><i>·</i><span><b>' + LACK[x.i] + '이 부족</b> — ' + CAVE_KO(x.i) + ' 쪽 소리를 조금 더 채워 보세요.</span></li>';
        }).join('') +
        '<li class="ok"><i>✓</i><span>표의 <b>%</b>를 눌러 내 소리와 ' + (isRealCard() ? '이 목소리' : '가수 소리') + '를 번갈아 들어 보면 차이가 바로 들려요.</span></li></ul>';
    }
    box.innerHTML = html;
  }
  function CAVE_KO(i) { return ['상악동', '나비굴', '전두동', '휘슬'][i] || ''; }
  function isRealCard() { var c = $('.vrc'); return !!(c && c.getAttribute('data-real') === '1'); }

  /* 전체 믹스 · 좌우 비교 재생 */
  function vrcPlayWhole(which) {
    var c = (function () {
      try { return new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    })();
    if (!c) return;
    var play = function (buf, when, gain) {
      if (!buf) return 0;
      var s = c.createBufferSource(); s.buffer = buf;
      var g = c.createGain(); g.gain.value = gain == null ? 0.9 : gain;
      s.connect(g); g.connect(c.destination);
      try { s.start(when); } catch (e) { /* noop */ }
      return buf.duration;
    };
    var getBuf = function (src) {
      return new Promise(function (res) {
        try {
          if (src === 'singer') {
            var id = (window.VRC_CLIP || '');
            if (id && window.YH_SINGER_CLIPS && window.YH_SINGER_CLIPS[id]) {
              /* 이미 디코드된 버퍼가 있으면 그대로 */
              if (window.YH_SINGER_CLIPS[id] instanceof AudioBuffer) return res(window.YH_SINGER_CLIPS[id]);
              var b64 = window.YH_SINGER_CLIPS[id];
              var bin = atob(b64.split(',').pop());
              var arr = new Uint8Array(bin.length);
              for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
              c.decodeAudioData(arr.buffer, function (b) { res(b); }, function () { res(null); });
              return;
            }
            /* v8.47 — 실제 사람 목소리 카드는 이 mp3가 ‘이 목소리’ */
            if (window.VRC_REAL) {
              fetch(window.VRC_REAL).then(function (r) { return r.arrayBuffer(); })
                .then(function (ab) { c.decodeAudioData(ab, function (b) { res(b); }, function () { res(null); }); })
                .catch(function () { res(null); });
              return;
            }
            res(null);
          } else {
            res(window.__VRC_MYBUF || null);
          }
        } catch (e) { res(null); }
      });
    };
    Promise.all([getBuf('singer'), getBuf('me')]).then(function (bs) {
      var sg = bs[0], me = bs[1];
      var t = c.currentTime + 0.06;
      if (which === 'singer') { play(sg, t); }
      else if (which === 'me') { play(me, t); }
      else if (which === 'mix') { play(sg, t, 0.75); play(me, t, 0.75); }
      else if (which === 'ab') {
        var d = play(sg, t);
        if (d) play(me, t + d + 0.35);
      }
    });
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-vr-play]') : null;
    if (!b) return;
    b.classList.add('on');
    setTimeout(function () { b.classList.remove('on'); }, 420);
    vrcPlayWhole(b.getAttribute('data-vr-play'));
  });

  /* =====================================================================
     부트
     ===================================================================== */
  function boot() {
    refreshAura(true);
    setInterval(function () { refreshAura(false); }, 1800);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) refreshAura(true); });
    window.addEventListener('yh:char', function () { setTimeout(function () { refreshAura(true); }, 60); });

    hookNewspaper();
    bootPaper();
    bootColumn();
    bootReading();
    wireFine();
    watchFocus();
    setInterval(function () { ensureAura(); decoBoard(); }, 1200);

    /* 결과지가 다시 그려질 때마다 라벨·피드백을 다시 붙인다 */
    var body = document.getElementById('dlV9Body');
    if (body && window.MutationObserver) {
      new MutationObserver(function () { decoBoard(); }).observe(body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
