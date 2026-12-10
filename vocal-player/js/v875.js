/* ==========================================================================
   연호 스튜디오 v8.75 · 🎬 쇼츠 위아래 넘김 피드
   --------------------------------------------------------------------------
   정현호 님 구상 (2026-12-11, 이비 인계):
     "쇼츠를 유튜브 쇼츠 · 틱톡처럼 위아래로 넘기면서 다음/이전 쇼츠를
      이어서 보는 UI — 넘기면 그 캐릭터의 루프 영상과 오디오가 바로 재생."
   --------------------------------------------------------------------------
   · #bdPlay 를 그대로 쓴다 → 뒤로가기(◀) 한 겹 · 닫기(✕) 동작이 기존과 같다.
   · 각 쇼츠 = 한 화면(.bf-slide) · scroll-snap-type:y mandatory 로 딱 붙는다.
   · 소리는 한 번에 한 편만. 화면이 바뀌면 앞 편은 멈추고 새 편이 바로 재생.
   · 오른쪽 위아래 버튼 · 키보드 ↑↓ 로도 넘길 수 있다 (데스크톱).
   · 좋아요 · 댓글 버튼은 그대로 — 댓글은 피드 위로 시트가 올라온다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__YH_FEED_V875) return;
  window.__YH_FEED_V875 = 1;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
  function noop() { }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtDur(s) { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + pad2(s % 60); }
  function fmtDate(ts) {
    var d = new Date(ts), n = new Date();
    if (d.toDateString() === n.toDateString()) return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    if (d.getFullYear() === n.getFullYear()) return (d.getMonth() + 1) + '.' + d.getDate();
    return d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate();
  }
  function toast(m) {
    try { if (window.YHNav && YHNav.toast) { YHNav.toast(m, 2400); return; } } catch (e) { /* noop */ }
    try {
      var t = $('#yhToast');
      if (!t) { t = document.createElement('div'); t.id = 'yhToast'; t.className = 'yh-toast'; document.body.appendChild(t); }
      t.textContent = m; t.classList.add('on');
      clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('on'); }, 2400);
    } catch (e) { /* noop */ }
  }

  /* 바뀐 그림만 새 주소로 (v8.75 — 아리 누끼 6장) */
  var IMG_V = { mask: '871', roa2: '875' };
  function faceImg(id) {
    return 'img/singers/' + id + '-smile.webp' + (IMG_V[id] ? '?v=' + IMG_V[id] : '?v=870');
  }
  function faceFallback(id) { return 'img/singers/' + id + '.webp'; }

  var NM = {
    eden: '이든', noah: '노아', roa: '로아', leo: '카이', sera: '세라', fred: '프레드',
    julian: '줄리안', soul: '소울', seoyeon: '연희', ren: '렌', nagi: '나기', marcus: '마커스',
    ace: '에이스', quokka: '쿼카', miko: '미코', mask: '호랭이', guitar: '그랜트', nova: '노바',
    crt: '씨알티', gumiho: '구미호', dokkaebi: '도깨비', quokkaf: '쿼카 리아',
    snowquokka: '눈쿼카', ebi: '이비', roa2: '아리'
  };
  function charNm(p) { return p.charName || NM[p.char] || p.author || '학생'; }

  var F = {
    open: false, posts: [], idx: 0, scroll: null, audio: null, dur: 10,
    wantPlay: true, playing: false, raf: 0, dirty: false, sheetWatch: null, dev: null,
    prog: 0, progT: 0, scrollT: 0, audioFor: null, trace: []
  };

  function store() { return (window.YHBoard && window.YHBoard.store) ? window.YHBoard.store : null; }
  function playBox() { return $('#bdPlay'); }

  function devId() {
    if (F.dev) return F.dev;
    try {
      var v = JSON.parse(localStorage.getItem('yh-board-dev') || 'null');
      if (v) { F.dev = v; return v; }
    } catch (e) { /* noop */ }
    F.dev = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    try { localStorage.setItem('yh-board-dev', JSON.stringify(F.dev)); } catch (e) { /* noop */ }
    return F.dev;
  }
  function liked(p) { return (p.likes || []).indexOf(devId()) >= 0; }

  /* ------------------------------------------------------------ 화면 만들기 */
  function slideHtml(p, i) {
    var cid = p.char || 'eden';
    var like = liked(p);
    return '<section class="bf-slide" data-i="' + i + '" data-id="' + esc(p.id) + '">' +
      '<div class="bf-stage">' +
        '<img class="bf-img" src="' + esc(faceImg(cid)) + '" alt="' + esc(charNm(p)) + ' 상체" decoding="async" ' +
          'onerror="this.onerror=null;this.src=\'' + esc(faceFallback(cid)) + '\'">' +
      '</div>' +
      '<div class="bf-cap">' +
        '<span class="bf-char">🎤 ' + esc(charNm(p)) + '</span>' +
        '<h3>' + esc(p.title) + '</h3>' +
        (p.body ? '<p>' + esc(p.body) + '</p>' : '') +
        '<div class="bf-meta">' +
          '<span class="bf-by">' + esc(p.author) + ' · ' + fmtDate(p.ts) + ' · ' + fmtDur(p.audio && p.audio.dur) + '</span>' +
          '<button class="bf-like' + (like ? ' on' : '') + '" type="button" data-bflike="' + esc(p.id) + '" ' +
            'aria-pressed="' + (like ? 'true' : 'false') + '">' + (like ? '❤️' : '🤍') + ' <b>' + (p.likes || []).length + '</b></button>' +
          '<button class="bf-cm" type="button" data-bfcm="' + esc(p.id) + '">💬 <b>' + (p.comments || []).length + '</b></button>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function ensureDom() {
    var box = playBox();
    if (!box) return null;
    /* 두 번째부터는 이미 만든 무대를 그대로 쓴다 — F.scroll 도 다시 물려 준다(닫을 때 비웠으므로) */
    var had = $('#bfScroll', box);
    if (had) { F.scroll = had; return box; }
    var wrap = document.createElement('div');
    wrap.className = 'bf';
    wrap.id = 'bf';
    wrap.innerHTML =
      '<div class="bf-scroll" id="bfScroll"></div>' +
      '<div class="bf-top">' +
        '<button class="bf-x" id="bfX" type="button" aria-label="닫기">✕</button>' +
        '<span class="bf-nm" id="bfNm">🎬 쇼츠</span>' +
        '<span class="bf-badge">🎬 쇼츠</span>' +
        '<button class="bf-tg" id="bfTg" type="button" aria-label="일시정지">⏸</button>' +
      '</div>' +
      '<div class="bf-prog"><i id="bfProg"></i></div>' +
      '<div class="bf-nav">' +
        '<button type="button" data-bf="prev" id="bfPrev" aria-label="이전 쇼츠">▲</button>' +
        '<span class="bf-count" id="bfCount">1 / 1</span>' +
        '<button type="button" data-bf="next" id="bfNext" aria-label="다음 쇼츠">▼</button>' +
      '</div>' +
      '<div class="bf-hint" id="bfHint">👆 위아래로 넘겨 다음 쇼츠</div>';
    box.appendChild(wrap);
    F.scroll = $('#bfScroll', box);

    box.addEventListener('click', onClick);
    box.addEventListener('pointerdown', retryPlay);
    F.scroll.addEventListener('scroll', onScroll, { passive: true });
    F.scroll.addEventListener('scrollend', function () { F.prog = 0; });
    $('#bfX', box).addEventListener('click', function () { close(); });
    return box;
  }

  /* ------------------------------------------------------------ 한 편 열기 */
  function openFeed(id) {
    var st = store();
    if (!st) return;
    var posts = st.all('sh');
    if (!posts.length) { toast('아직 쇼츠가 없어요'); return; }
    var box = ensureDom();
    if (!box) return;
    F.posts = posts;
    F.dirty = false;
    F.wantPlay = true;
    var start = 0;
    for (var i = 0; i < posts.length; i++) if (posts[i].id === id) { start = i; break; }
    F.idx = -1;
    $('#bfScroll', box).innerHTML = posts.map(slideHtml).join('');
    box.hidden = false;
    box.classList.add('feed-on');
    F.open = true;
    var hint = $('#bfHint', box);
    if (hint) { hint.classList.remove('on'); void hint.offsetWidth; hint.classList.add('on'); }
    requestAnimationFrame(function () {
      var H = F.scroll.clientHeight || box.clientHeight || 1;
      F.scroll.scrollTop = start * H;
      setActive(start, true);
      paintCount();
    });
    try { if (window.YH_SFX && YH_SFX.play) YH_SFX.play('open'); } catch (e) { /* noop */ }
  }

  /* 손으로 넘길 때 — 멈춘 뒤에 그 편을 켠다 (지나가는 편의 소리가 잇달아 나지 않게) */
  function onScroll() {
    if (!F.open || !F.scroll || F.prog) return;
    clearTimeout(F.scrollT);
    F.scrollT = setTimeout(function () {
      if (!F.open || !F.scroll || F.prog) return;
      var H = F.scroll.clientHeight || 1;
      var i = Math.round(F.scroll.scrollTop / H);
      i = Math.max(0, Math.min(F.posts.length - 1, i));
      if (i !== F.idx) setActive(i, false);
      paintCount();
    }, 110);
  }
  /* 소리가 막혔을 때(자동재생 정책) — 다음 손짓에서 한 번 더 재생을 시도한다 */
  function retryPlay() {
    if (!F.wantPlay || !F.audio || !F.audio.paused) return;
    var pr = F.audio.play();
    if (pr && pr.then) pr.then(function () { F.playing = true; paintTg(); }).catch(function () { });
    else { F.playing = true; paintTg(); }
  }

  function setActive(i, first) {
    tr('act' + i + (first ? '*' : ''));
    if (!first && i !== F.idx) F.wantPlay = true;   /* 넘기면 새 편은 다시 재생 */
    F.idx = i;
    var slides = $$('.bf-slide', F.scroll || document);
    slides.forEach(function (s, k) {
      var v = s.querySelector('video');
      if (k === i) {
        if (!v) v = makeVideo(s, F.posts[k]);
        s.classList.add('on');
        if (v) { try { var pr = v.play(); if (pr && pr.catch) pr.catch(noop); } catch (e) { /* noop */ } }
      } else {
        s.classList.remove('on');
        if (v) { try { v.pause(); v.currentTime = 0; } catch (e) { /* noop */ } }
      }
    });
    /* 위아래 버튼 */
    var prev = $('#bfPrev'), next = $('#bfNext');
    if (prev) prev.disabled = (i <= 0);
    if (next) next.disabled = (i >= F.posts.length - 1);
    var nm = $('#bfNm');
    if (nm) nm.textContent = charNm(F.posts[i]) + ' · ' + F.posts[i].title;
    paintCount();
    loadAudio(i, first);
  }

  function makeVideo(slide, p) {
    var cid = p.char || 'eden';
    var stage = slide.querySelector('.bf-stage');
    if (!stage) return null;
    var v = document.createElement('video');
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.preload = 'auto';
    v.innerHTML = '<source src="img/motion/' + cid + '-loop.webm" type="video/webm">' +
      '<source src="img/motion/' + cid + '-loop.mp4" type="video/mp4">';
    v.addEventListener('playing', function () {
      v.classList.add('on');
      var im = slide.querySelector('.bf-img');
      if (im) im.classList.add('hide');
    });
    v.addEventListener('error', function () { try { v.remove(); } catch (e) { /* noop */ } });
    stage.appendChild(v);
    try { v.load(); } catch (e) { /* noop */ }
    return v;
  }

  /* --------------------------------------------------------------- 소리 */
  function stopAudio() {
    if (F.audio) {
      try { var a = F.audio; F.audio = null; a.pause(); a.src = ''; } catch (e) { /* noop */ }
    }
    F.playing = false;
    paintTg();
  }
  function loadAudio(i, first) {
    var p = F.posts[i];
    if (p && F.audioFor === p.id && F.audio) return;      /* 같은 편이면 그대로 */
    stopAudio();
    F.audioFor = p ? p.id : null;
    if (!p || !p.audio || !p.audio.src) { var pr0 = $('#bfProg'); if (pr0) pr0.style.width = '0%'; return; }
    F.dur = p.audio.dur || 10;
    var a = new Audio();
    a.preload = 'auto';
    a.src = p.audio.src;
    F.audio = a;
    /* 예전 편의 소리가 늦게 '끝'을 알려도 지금 편을 건드리지 않게 — 이 객체가 아직 주인공일 때만 */
    a.addEventListener('loadedmetadata', function () {
      if (a !== F.audio) return;
      if (a.duration && isFinite(a.duration) && a.duration > 0) F.dur = a.duration;
    });
    a.addEventListener('ended', function () {
      if (a !== F.audio) return;
      F.playing = false; paintTg();
      var bar = $('#bfProg'); if (bar) bar.style.width = '100%';
      if (F.idx < F.posts.length - 1) go(F.idx + 1);   /* 쇼츠처럼 끝나면 다음 편으로 */
    });
    a.addEventListener('error', function () { if (a !== F.audio) return; toast('소리를 재생할 수 없어요'); });
    if (F.wantPlay) {
      var pr = a.play();
      if (pr && pr.then) pr.then(function () { F.playing = true; paintTg(); tick(); })
        .catch(function () { F.playing = false; paintTg(); try { if (first) toast('▶ 를 눌러 주세요'); } catch (e) { } });
      else { F.playing = true; paintTg(); tick(); }
    }
    tick();
  }
  function tick() {
    cancelAnimationFrame(F.rafTick);
    var step = function () {
      if (!F.open) return;
      var a = F.audio;
      if (a) {
        var d = (isFinite(a.duration) && a.duration > 0) ? a.duration : (F.dur || 10);
        var pct = Math.min(100, (a.currentTime / d) * 100);
        var bar = $('#bfProg');
        if (bar) bar.style.width = pct.toFixed(1) + '%';
      }
      F.rafTick = requestAnimationFrame(step);
    };
    F.rafTick = requestAnimationFrame(step);
  }
  function paintTg() {
    var t = $('#bfTg');
    if (!t) return;
    t.classList.toggle('is-paused', !F.playing);
    t.setAttribute('aria-label', F.playing ? '일시정지' : '재생');
  }
  function paintCount() {
    var c = $('#bfCount');
    if (c) c.textContent = (F.idx + 1) + ' / ' + F.posts.length;
  }
  function togglePlay() {
    if (!F.audio) return;
    if (F.audio.paused) {
      F.wantPlay = true;
      var pr = F.audio.play(); if (pr && pr.catch) pr.catch(noop);
      F.playing = true; paintTg();
      var s = $$('.bf-slide', F.scroll)[F.idx];
      var v = s && s.querySelector('video');
      if (v) { try { v.play(); } catch (e) { /* noop */ } }
    } else {
      F.wantPlay = false;
      F.audio.pause(); F.playing = false; paintTg();
      var s2 = $$('.bf-slide', F.scroll)[F.idx];
      var v2 = s2 && s2.querySelector('video');
      if (v2) { try { v2.pause(); } catch (e) { /* noop */ } }
    }
  }
  function go(i) {
    tr('go' + i + '/scroll=' + (!!F.scroll));
    if (!F.scroll) return;
    i = Math.max(0, Math.min(F.posts.length - 1, i));
    var H = F.scroll.clientHeight || 1;
    /* 누른 그 순간(제스처 안)에 새 편을 켠다 — 스크롤이 끝난 뒤 켜면 브라우저가 소리를 막는다 */
    if (i !== F.idx) setActive(i, false);
    F.prog = 1;
    clearTimeout(F.progT);
    F.progT = setTimeout(function () { F.prog = 0; }, 700);   /* scrollend 가 없는 브라우저 대비 */
    try { F.scroll.scrollTo({ top: i * H, behavior: 'smooth' }); }
    catch (e) { F.scroll.scrollTop = i * H; }
  }

  /* ---------------------------------------------------------- 좋아요·댓글 */
  function tr(s) { try { F.trace.push(s); if (F.trace.length > 40) F.trace.shift(); } catch (e) { /* noop */ } }
  function onClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    tr('clk:' + (t.id || t.className || t.tagName));
    var lk = t.closest('[data-bflike]');
    if (lk) { tr('->like'); e.preventDefault(); e.stopPropagation(); toggleLike(lk.getAttribute('data-bflike'), lk); return; }
    var cm = t.closest('[data-bfcm]');
    if (cm) { tr('->cm'); e.preventDefault(); e.stopPropagation(); openComments(cm.getAttribute('data-bfcm')); return; }
    if (t.closest('#bfTg')) { tr('->tg'); e.preventDefault(); togglePlay(); return; }
    var nav = t.closest('[data-bf]');
    if (nav) {
      tr('->nav:' + nav.getAttribute('data-bf') + ' idx=' + F.idx);
      e.preventDefault();
      go(F.idx + (nav.getAttribute('data-bf') === 'next' ? 1 : -1));
      return;
    }
    /* 화면(영상)을 누르면 재생/일시정지 — 캡션 글씨를 누를 때는 그대로 */
    if (t.closest('.bf-stage') || t.classList.contains('bf-slide')) { tr('->stage'); togglePlay(); }
    else tr('->none');
  }

  function toggleLike(id, btn) {
    var st = store(); if (!st) return;
    var p = null;
    for (var i = 0; i < F.posts.length; i++) if (F.posts[i].id === id) p = F.posts[i];
    if (!p) return;
    var dev = devId();
    var likes = p.likes || (p.likes = []);
    var k = likes.indexOf(dev);
    var on;
    if (k >= 0) { likes.splice(k, 1); on = false; } else { likes.push(dev); on = true; }
    st.touch(id, function (q) { q.likes = likes; });
    F.dirty = true;
    if (btn) {
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.innerHTML = (on ? '❤️' : '🤍') + ' <b>' + likes.length + '</b>';
    }
    toast(on ? '❤️ 응원했어요' : '응원을 취소했어요');
  }

  function openComments(id) {
    var sh = $('#bdSheet');
    var p = null;
    for (var i = 0; i < F.posts.length; i++) if (F.posts[i].id === id) p = F.posts[i];
    if (!window.YHBoard || !YHBoard.openPost) return;
    if (F.audio && !F.audio.paused) { try { F.audio.pause(); F.playing = false; paintTg(); } catch (e) { /* noop */ } }
    if (sh) sh.classList.add('bf-above');
    YHBoard.openPost(id);
    if (!F.sheetWatch && sh) {
      F.sheetWatch = new MutationObserver(function () {
        if (sh.hidden) {
          sh.classList.remove('bf-above');
          syncSlide(id);
          if (F.wantPlay && F.audio) {
            var pr = F.audio.play(); if (pr && pr.catch) pr.catch(noop);
            F.playing = true; paintTg();
          }
        }
      });
      F.sheetWatch.observe(sh, { attributes: true, attributeFilter: ['hidden'] });
    }
  }

  /* 댓글 시트에서 돌아오면 그 편의 좋아요·댓글 수를 다시 맞춘다 */
  function syncSlide(id) {
    var st = store(); if (!st || !F.scroll) return;
    var p = st.get(id); if (!p) return;
    for (var i = 0; i < F.posts.length; i++) if (F.posts[i].id === id) F.posts[i] = p;
    var s = F.scroll.querySelector('.bf-slide[data-id="' + id + '"]');
    if (!s) return;
    var lk = s.querySelector('.bf-like');
    if (lk) {
      var on = liked(p);
      lk.classList.toggle('on', on);
      lk.setAttribute('aria-pressed', on ? 'true' : 'false');
      lk.innerHTML = (on ? '❤️' : '🤍') + ' <b>' + (p.likes || []).length + '</b>';
    }
    var cm = s.querySelector('.bf-cm');
    if (cm) cm.innerHTML = '💬 <b>' + (p.comments || []).length + '</b>';
  }

  /* ---------------------------------------------------------------- 닫기 */
  function close() {
    if (!F.open) return;
    F.open = false;
    stopAudio();
    cancelAnimationFrame(F.rafTick);
    $$('.bf-slide video', F.scroll || document).forEach(function (v) { try { v.pause(); } catch (e) { /* noop */ } });
    var box = playBox();
    var sh = $('#bdSheet');
    if (sh) sh.classList.remove('bf-above');
    if (box) {
      box.classList.remove('feed-on');
      box.hidden = true;
    }
    /* 무대 DOM 은 남겨 둔다 — 다시 열 때 클릭 리스너가 겹치지 않게 (한 번만 붙인다) */
    var body = $('#bfScroll'); if (body) body.innerHTML = '';
    F.scroll = null; F.posts = []; F.audioFor = null;
    if (window.YHBoard && F.dirty) { try { YHBoard.setTab('sh'); } catch (e) { /* noop */ } }
  }

  /* ---------------------------------------------------- 뒤로가기 · 키보드 */
  function patchBoard() {
    var B = window.YHBoard;
    if (!B || B.__feed875) return;
    B.__feed875 = 1;
    var back = B.backToPost;
    B.backToPost = function () {
      if (F.open) { close(); return; }
      return back ? back.apply(B, arguments) : undefined;
    };
    var backList = B.backToList;
    B.backToList = function () {
      if (F.open) { close(); return; }
      return backList ? backList.apply(B, arguments) : undefined;
    };
    var play = B.play;
    B.play = function (p) {
      if (p && p.id) { openFeed(p.id); return; }
      return play ? play.apply(B, arguments) : undefined;
    };
  }

  window.addEventListener('keydown', function (e) {
    if (!F.open) return;
    var sh = $('#bdSheet');
    if (sh && !sh.hidden) return;                    /* 댓글 시트가 떠 있으면 그쪽 키를 존중 */
    var k = e.key;
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (k === 'ArrowDown' || k === 'PageDown') { e.preventDefault(); e.stopPropagation(); go(F.idx + 1); return; }
    if (k === 'ArrowUp' || k === 'PageUp') { e.preventDefault(); e.stopPropagation(); go(F.idx - 1); return; }
    if (k === ' ' || k === 'Spacebar') { e.preventDefault(); e.stopPropagation(); togglePlay(); return; }
  }, true);

  /* 바깥에서 쓸 이름 */
  window.YHFeed = {
    open: openFeed, close: close, next: function () { go(F.idx + 1); }, prev: function () { go(F.idx - 1); },
    state: function () {
      return { open: F.open, idx: F.idx, count: F.posts.length, playing: F.playing,
        audio: !!F.audio, scroll: !!F.scroll, prog: F.prog, want: F.wantPlay, trace: F.trace.slice(-25) };
    }
  };

  function boot() { patchBoard(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setInterval(patchBoard, 1200);
})();
