/* ==========================================================================
   v8.61 · 🎶 오늘의 가사 — 「오늘의 읽을거리」 네 번째 칸
   --------------------------------------------------------------------------
   · 하루 한 곡 (팝·한국 가요 구분 없음)
   · 저작권 때문에 전체 가사는 담지 않는다 — 핵심 1~2줄만 인용
     (영어 곡은 원문 + 한글 번역 함께)
   · 공식 유튜브 링크는 oEmbed 200으로 확인한 주소만 (데이터에 검증일 기록)
   · 날짜가 지나도 새 곡이 없으면 가장 최근 지난 곡을 그대로 보여 준다
   ========================================================================== */
(function () {
  'use strict';
  if (window.YHLyrics) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var KEY = 'yhLyricsRead';
  var D = { data: null, cur: null, ready: false };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function todayKey() {
    var d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function lsGet(k, dflt) {
    try { var v = localStorage.getItem(k); return v == null ? dflt : JSON.parse(v); } catch (e) { return dflt; }
  }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* noop */ } }
  function readList() { var a = lsGet(KEY, []); return Array.isArray(a) ? a : []; }

  /* 오늘 곡 고르기 — 오늘 날짜 → 지난 것 중 가장 최근 → 첫 곡 */
  function pick(list, today) {
    if (!list || !list.length) return null;
    var sorted = list.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
    var same = sorted.filter(function (e) { return e.date === today; })[0];
    if (same) return same;
    var past = sorted.filter(function (e) { return String(e.date) <= today; });
    if (past.length) return past[past.length - 1];
    return sorted[0];
  }

  function paint() {
    var e = D.cur, btn = $('#yh35ReadLyrics');
    if (!e) {
      var t0 = $('#yh35ReadLyricsT');
      if (t0) t0.textContent = '오늘의 곡을 준비 중…';
      return;
    }
    var t = $('#yh35ReadLyricsT'), meta = $('#yh35ReadLyricsMeta');
    if (t) t.textContent = e.title + ' — ' + e.artist;
    if (meta) meta.textContent = e.genre || e.album || '';
    if (btn) {
      btn.setAttribute('data-read', readList().indexOf(e.date) >= 0 ? '1' : '0');
      btn.setAttribute('aria-label', '오늘의 가사 — ' + e.title + ' ' + e.artist + ' 열기');
    }
    fixDate();
  }
  /* 앱 본체(paintReadCards)가 늦게 '매일 3칸'으로 다시 써도 4칸으로 되돌린다 */
  function fixDate() {
    var date = $('#yh35ReadDate');
    if (!date) return;
    var t = date.textContent || '';
    if (/3칸|3 가지|세 칸/.test(t)) {
      var d = new Date();
      date.textContent = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 · 매일 4칸';
    } else if (!/4칸/.test(t)) {
      var d2 = new Date();
      date.textContent = (d2.getMonth() + 1) + '월 ' + d2.getDate() + '일 · 매일 4칸';
    }
  }

  function quoteHtml(e) {
    var ko = String(e.quote_ko || '').split('\n').map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('');
    var en = String(e.quote_en || '').split('\n').filter(Boolean).map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('');
    return '<div class="ly-quote">' +
      (en ? '<p class="en" lang="en">' + en + '</p>' : '') +
      '<p class="ko">' + ko + '</p>' +
      '<span class="ly-qmark" aria-hidden="true">“</span>' +
      '</div>';
  }
  function listHtml(arr) {
    if (!arr || !arr.length) return '';
    return '<ul>' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
  }

  function render() {
    var body = $('#yhLyricsBody');
    if (!body) return;
    var e = D.cur;
    if (!e) {
      body.innerHTML = '<p class="ly-miss">오늘의 가사를 불러오지 못했어요. 연결을 확인해 주세요.</p>';
      return;
    }
    body.innerHTML =
      '<div class="ly-hero">' +
        '<b>' + esc(e.title) + '</b>' +
        '<i>' + esc(e.artist) + '</i>' +
        '<em>' + esc(e.album || '') + (e.genre ? ' · ' + esc(e.genre) : '') + '</em>' +
      '</div>' +
      quoteHtml(e) +
      (e.why ? '<div class="ly-block why"><b>이 구절을 고른 이유</b><p>' + esc(e.why) + '</p></div>' : '') +
      (e.story ? '<div class="ly-block"><b>곡 배경</b><p>' + esc(e.story) + '</p></div>' : '') +
      (e.listen && e.listen.length ? '<div class="ly-block"><b>감상 포인트</b>' + listHtml(e.listen) + '</div>' : '') +
      '<a class="ly-yt" href="' + esc(e.youtube) + '" target="_blank" rel="noopener">' +
        '<span class="ic" aria-hidden="true">▶</span>' +
        '<span class="tx"><b>공식 유튜브에서 듣기</b><em>' + esc(e.youtube_title || e.title) + ' · ' + esc(e.youtube_channel || '') + '</em></span>' +
        '<span class="go">열기 →</span>' +
      '</a>' +
      '<p class="ly-note">가사는 핵심 1~2줄만 인용했어요 · 전체 가사는 공식 영상에서 확인해 주세요</p>';
    var hd = $('#yhLyricsHdSub');
    if (hd) hd.textContent = (e.date || '') + ' · 매일 1곡';
  }

  function markRead() {
    if (!D.cur) return;
    var a = readList();
    if (a.indexOf(D.cur.date) < 0) { a.push(D.cur.date); lsSet(KEY, a); }
    paint();
  }
  function open() {
    var box = $('#yhLyricsSheet');
    if (!box) return;
    render();
    box.hidden = false;
    try { if (window.YH_SFX) window.YH_SFX.play('tap'); } catch (e) { /* noop */ }
    markRead();
  }
  function close() {
    var box = $('#yhLyricsSheet');
    if (!box) return;
    box.hidden = true;
  }

  function wire() {
    var card = $('#yh35ReadLyrics');
    if (card && card.getAttribute('data-wired') !== '1') {
      card.setAttribute('data-wired', '1');
      card.addEventListener('click', function (ev) { ev.preventDefault(); open(); });
    }
    var x = $('#yhLyricsX');
    if (x && !x.__w) { x.__w = 1; x.addEventListener('click', function (ev) { ev.preventDefault(); close(); }); }
    var box = $('#yhLyricsSheet');
    if (box && !box.__w) {
      box.__w = 1;
      box.addEventListener('click', function (ev) { if (ev.target === box) close(); });
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && !box.hidden) { ev.stopPropagation(); close(); }
      }, true);
    }
  }

  function load() {
    var row = $('#yh35ReadRow');
    if (row && !row.classList.contains('cols4')) {
      row.classList.remove('cols3');
      row.classList.add('cols4');
    }
    wire();
    fetch('data/daily-lyrics.json?v=861a', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        D.data = j; D.ready = true;
        D.cur = pick(j.entries || [], todayKey());
        paint();
        if (D.cur) render();
      })
      .catch(function () { D.ready = false; paint(); });
  }

  window.YHLyrics = {
    open: open, close: close, reload: load,
    current: function () { return D.cur; },
    state: function () { return { ready: D.ready, date: D.cur && D.cur.date, title: D.cur && D.cur.title }; }
  };

  /* 날짜 문구를 지켜본다 (다른 스크립트가 덮어쓰는 즉시 되돌림) */
  function watchDate() {
    var d = $('#yh35ReadDate');
    if (!d) return;
    try {
      new MutationObserver(function () { fixDate(); })
        .observe(d, { childList: true, characterData: true, subtree: true });
    } catch (e) { /* noop */ }
    setInterval(fixDate, 2500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { load(); watchDate(); });
  else { load(); watchDate(); }
})();
