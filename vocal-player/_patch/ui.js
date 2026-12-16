/* =====================================================================
   v7.2 · ⭐ 즐겨찾기 반복 플레이어 — 🎵 플레이어의 두 번째 탭
   · 🥁 리듬(드럼 패턴) · 🎹 화음/3·5도 · 🎶 멜리즈마 런을 한 줄로 이어 무한 반복
   · 속도 0.7 / 0.85 / 1.0 · 멜리즈마는 화음 화면의 키 조절(반음)을 그대로 따른다
   · 잠금화면 MediaSession + 무음 <audio> 로 화면이 꺼져도 계속
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var BADGE = { rhythm: '🥁 리듬', harmony: '🎹 화음', melisma: '🎶 멜리즈마' };
  var GAP = 600;                       // 아이템 사이 0.6초

  /* 데일리 레슨 카드 → 반복 재생 스펙 (레슨이 여는 연습을 그대로) */
  var DLSPEC = {
    'dr:1': { pack: 'pop', level: 3, cycles: 2 },
    'dr:2': { pack: 'pop', level: 3, cycles: 2 },
    'dr:3': { pack: 'pop', level: 3, cycles: 2 },
    'dr:4': { pack: 'rock', level: 3, cycles: 2 },
    'dr:5': { pack: 'pop', level: 3, cycles: 2 },
    'dr:6': { pack: 'rock', level: 3, cycles: 2 },
    'dh:1': { type: 'root' },
    'dh:2': { type: 'interval', interval: 4 },
    'dh:3': { type: 'chord', chord: 'maj' },
    'dh:4': { type: 'chord', chord: 'maj', dir: 'down' },
    'dh:5': { type: 'chord', chord: 'maj7' },
    'dh:6': { type: 'melisma', chord: 'm7', rnb: 0, idx: 0 }
  };

  var F = {
    view: 'mine', mode: 'seq', idx: 0, speed: 1,
    on: false, endAt: 0, timer: 0, handle: null,
    selfPause: false, devicePaused: false
  };
  var ka = null, kaUrl = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function favList() { return (window.YHFav && YHFav.list) ? YHFav.list() : []; }

  function specOf(id) {
    if (!id) return null;
    if (id.indexOf('hi:') === 0) {
      return { kind: 'harmony', spec: { type: 'interval', interval: parseInt(id.slice(3), 10) || 4 } };
    }
    if (id.indexOf('h:') === 0) return { kind: 'harmony', spec: { type: 'chord', chord: id.slice(2) } };
    if (id.indexOf('mn:') === 0) {
      var r = parseInt(id.slice(3), 10) || 0;
      return { kind: 'melisma', spec: { type: 'melisma', chord: 'maj', rnb: r, idx: r } };
    }
    if (id.indexOf('m:') === 0) {
      var p = id.split(':');
      return { kind: 'melisma', spec: { type: 'melisma', chord: p[1] || 'maj', idx: parseInt(p[2], 10) || 0, rnb: null } };
    }
    if (id.indexOf('dr:') === 0) {
      return DLSPEC[id] ? { kind: 'rhythm', spec: DLSPEC[id] } : null;
    }
    if (id.indexOf('dh:') === 0) {
      return DLSPEC[id] ? { kind: 'harmony', spec: DLSPEC[id] } : null;
    }
    if (id.indexOf('r:') === 0) return { kind: 'rhythm', spec: { pack: id.slice(2), level: 3, cycles: 2 } };
    return null;
  }

  function resolve(el) {
    if (!el) return null;
    var id = el.getAttribute('data-fav');
    var d = specOf(id);
    if (!d) return null;
    return {
      id: id,
      kind: d.kind,
      title: el.getAttribute('data-ftitle') || id,
      sub: el.getAttribute('data-fsub') || '',
      spec: d.spec
    };
  }

  /* ---------------- 무음 <audio> (화면이 꺼져도 세션 유지) ---------------- */
  function makeKeepAlive() {
    try {
      ka = document.createElement('audio');
      ka.setAttribute('playsinline', '');
      ka.setAttribute('webkit-playsinline', '');
      ka.preload = 'auto';
      ka.style.display = 'none';
      document.body.appendChild(ka);
      ka.addEventListener('pause', function () { if (F.on && !F.selfPause) pauseNow(); });
      ka.addEventListener('play', function () { if (F.devicePaused) resumeNow(); });
    } catch (e) { ka = null; }
  }
  function kaSrc() {
    if (kaUrl) return kaUrl;
    try {
      var sr = 8000, n = sr, ab = new ArrayBuffer(44 + n), dv = new DataView(ab);
      var put = function (o, s) { for (var i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
      put(0, 'RIFF'); dv.setUint32(4, 36 + n, true); put(8, 'WAVE'); put(12, 'fmt ');
      dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
      dv.setUint32(24, sr, true); dv.setUint32(28, sr, true);
      dv.setUint16(32, 1, true); dv.setUint16(34, 8, true);
      put(36, 'data'); dv.setUint32(40, n, true);
      for (var i = 0; i < n; i++) dv.setUint8(44 + i, 128);
      kaUrl = URL.createObjectURL(new Blob([ab], { type: 'audio/wav' }));
    } catch (e) { kaUrl = null; }
    return kaUrl;
  }
  function kaPlay() {
    if (!ka) return;
    var u = kaSrc();
    if (!u) return;
    try {
      if (ka.src !== u) ka.src = u;
      ka.loop = true;
      if (ka.paused) { var p = ka.play(); if (p && p.catch) p.catch(function () { /* noop */ }); }
    } catch (e) { /* noop */ }
  }
  function kaStop() {
    if (!ka) return;
    F.selfPause = true;
    try { ka.pause(); } catch (e) { /* noop */ }
    setTimeout(function () { F.selfPause = false; }, 150);
  }

  /* ---------------- 잠금화면 ---------------- */
  function mediaSet(it) {
    if (!('mediaSession' in navigator)) return;
    it = it || {};
    try {
      if (window.MediaMetadata) {
        var art = [];
        try {
          art.push({ src: new URL('icon-512.png', location.href).href, sizes: '512x512', type: 'image/png' });
          art.push({ src: new URL('icon-192.png', location.href).href, sizes: '192x192', type: 'image/png' });
        } catch (e) { /* noop */ }
        navigator.mediaSession.metadata = new MediaMetadata({
          title: it.title || '연호 스튜디오',
          artist: '⭐ 즐겨찾기 반복 · ' + (BADGE[it.kind] || '연호 스튜디오'),
          album: '연호 스튜디오',
          artwork: art
        });
      }
      navigator.mediaSession.playbackState = F.on ? 'playing' : 'paused';
      var set = function (a, fn) { try { navigator.mediaSession.setActionHandler(a, fn); } catch (e) { /* noop */ } };
      set('play', function () { if (!F.on) startAt(F.idx, F.mode); });
      set('pause', function () { pauseNow(); });
      set('stop', function () { stopAll(); });
      set('nexttrack', function () { startAt(F.idx + 1, F.mode); });
      set('previoustrack', function () { startAt(F.idx - 1, F.mode); });
      set('seekto', null); set('seekbackward', null); set('seekforward', null);
    } catch (e) { /* noop */ }
  }

  /* ---------------- 재생 ---------------- */
  function runItem(it) {
    if (!it) return null;
    var h = null;
    try {
      if (it.kind === 'rhythm') {
        if (window.VP && VP.rhythm && VP.rhythm.preview) {
          h = VP.rhythm.preview(it.spec.pack, {
            level: it.spec.level || 3,
            speed: F.speed,
            cycles: it.spec.cycles || 2
          });
        }
      } else if (window.VP && VP.harmony && VP.harmony.preview) {
        h = VP.harmony.preview(it.spec, { speed: F.speed });
      }
    } catch (e) { h = null; }
    return h;
  }

  function stopSound() {
    if (F.handle && F.handle.stop) { try { F.handle.stop(); } catch (e) { /* noop */ } }
    F.handle = null;
  }

  function startAt(i, mode) {
    var list = favList();
    if (!list.length) { stopAll(); return; }
    if (mode) F.mode = mode;
    i = ((i % list.length) + list.length) % list.length;
    F.idx = i;
    stopSound();
    var it = list[i];
    var h = runItem(it);
    if (!h) {
      stopAll();
      var hh = $('#fvHint');
      if (hh) hh.textContent = '지금은 재생할 수 없어요';
      return;
    }
    F.handle = h;
    F.on = true;
    F.devicePaused = false;
    F.endAt = performance.now() + (h.dur || 2) * 1000;
    if (!F.timer) F.timer = setInterval(tick, 150);
    kaPlay();
    mediaSet(it);
    paintItems();
  }

  function tick() {
    if (!F.on) return;
    if (performance.now() < F.endAt + GAP) return;
    var n = favList().length;
    if (!n) { stopAll(); return; }
    if (F.mode === 'one') startAt(F.idx, 'one');
    else startAt((F.idx + 1) % n, 'seq');
  }

  function stopAll() {
    F.on = false;
    F.devicePaused = false;
    stopSound();
    if (F.timer) { clearInterval(F.timer); F.timer = 0; }
    kaStop();
    try { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'none'; } catch (e) { /* noop */ }
    try { if (window.VP && VP.mediaRefresh) VP.mediaRefresh(); } catch (e) { /* noop */ }
    paintItems();
  }

  function pauseNow() {
    if (!F.on) return;
    F.devicePaused = true;
    F.on = false;
    stopSound();
    if (F.timer) { clearInterval(F.timer); F.timer = 0; }
    kaStop();
    try { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'paused'; } catch (e) { /* noop */ }
    paintItems();
  }

  function resumeNow() {
    if (!F.devicePaused) return;
    F.devicePaused = false;
    startAt(F.idx, F.mode);
  }

  /* ---------------- 그리기 ---------------- */
  function render() {
    var list = favList();
    var host = $('#fvList'), empty = $('#fvEmpty'), bar = $('#fvBar'), cnt = $('#fvCnt');
    if (cnt) cnt.textContent = String(list.length);
    if (!host) return;
    if (F.idx >= list.length) F.idx = Math.max(0, list.length - 1);
    host.innerHTML = list.map(function (it, i) {
      var cls = 'fv-item' + (i === F.idx ? ' on' : '') + (F.on && i === F.idx ? ' playing' : '');
      return '<div class="' + cls + '" data-fvi="' + i + '">' +
        '<span class="fv-badge">' + (BADGE[it.kind] || '⭐') + '</span>' +
        '<button class="fv-tx" type="button" data-fvplay="' + i + '">' +
          '<b>' + esc(it.title) + '</b><span>' + esc(it.sub || '') + '</span>' +
        '</button>' +
        '<button class="fv-del" type="button" data-fvdel="' + esc(it.id) + '" aria-label="즐겨찾기에서 빼기">🗑️</button>' +
      '</div>';
    }).join('');
    if (empty) empty.hidden = list.length > 0;
    if (bar) bar.hidden = list.length === 0;
    paintNow();
    paintButtons();
  }

  function paintNow() {
    var list = favList(), it = list[F.idx];
    var b = $('#fvNowBadge'), t = $('#fvNowTitle');
    if (b) b.textContent = it ? (BADGE[it.kind] || '⭐') : '⭐';
    if (t) t.textContent = it ? it.title : '—';
  }

  function paintButtons() {
    var a = $('#fvPlayAll'), o = $('#fvPlayOne'), st = $('#fvStop'), hint = $('#fvHint');
    if (a) {
      a.classList.toggle('on', F.on && F.mode === 'seq');
      a.textContent = (F.on && F.mode === 'seq') ? '⏸ 전체 반복 멈춤' : '▶ 전체 연속 반복';
    }
    if (o) {
      o.classList.toggle('on', F.on && F.mode === 'one');
      o.textContent = (F.on && F.mode === 'one') ? '⏸ 한 곡 멈춤' : '🔂 한 곡 무한 반복';
    }
    if (st) st.disabled = !(F.on || F.devicePaused);
    if (hint) {
      hint.textContent = (F.on || F.devicePaused)
        ? (Math.round(F.speed * 100) / 100 + 'x · 화면을 꺼도 계속')
        : '화면을 꺼도 계속돼요';
    }
  }

  /* 목록을 다시 그리지 않고 재생 표시만 바꾼다 (스크롤 유지) */
  function paintItems() {
    var list = favList();
    $$('#fvList .fv-item').forEach(function (el, i) {
      el.classList.toggle('on', i === F.idx);
      el.classList.toggle('playing', F.on && i === F.idx);
    });
    if (F.idx >= list.length) F.idx = Math.max(0, list.length - 1);
    paintNow();
    paintButtons();
  }

  /* ---------------- 화면 전환 ---------------- */
  function setView(v) {
    var fav = v === 'fav';
    F.view = v;
    var app = $('#app');
    if (app) app.classList.toggle('fav-mode', fav);
    var fr = $('#favRoot');
    if (fr) fr.hidden = !fav;
    $$('#fvSwitch .fv-tab').forEach(function (b) {
      var on = b.getAttribute('data-view') === v;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (fav) {
      try { if (window.VP && VP.stopPlayer) VP.stopPlayer(); } catch (e) { /* noop */ }
      render();
    } else {
      stopAll();
    }
  }

  /* ---------------- ⭐ 버튼 (모든 연습 아이템 공통) ---------------- */
  function onStar(e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-fav]') : null;
    if (!el || !window.YHFav) return;
    e.preventDefault();
    e.stopPropagation();
    var it = resolve(el);
    if (!it) return;
    YHFav.toggle(it);
  }

  function addStarRow(afterSel, cls, cells) {
    var anchor = $(afterSel);
    if (!anchor || !anchor.parentNode) return;
    var id = afterSel.replace('#', '') + 'Fav';
    if ($('#' + id)) return;
    var row = document.createElement('div');
    row.className = 'fav-row ' + cls;
    row.id = id;
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', '이 화음 즐겨찾기');
    row.innerHTML = cells.map(function (c) {
      return '<button class="fav-star" type="button" data-fav="' + c.id + '"' +
        ' data-ftitle="' + esc(c.title) + '" data-fsub="' + esc(c.sub) + '"' +
        ' aria-label="' + esc(c.title) + ' 즐겨찾기">☆</button>';
    }).join('');
    anchor.parentNode.insertBefore(row, anchor.nextSibling);
  }

  function buildStars() {
    addStarRow('#hxIntRow', 'r3', [
      { id: 'hi:4', title: '장3도', sub: '화음 · +4반음' },
      { id: 'hi:3', title: '단3도', sub: '화음 · +3반음' },
      { id: 'hi:7', title: '완전5도', sub: '화음 · +7반음' }
    ]);
    addStarRow('#hxChordRow', 'r5', [
      { id: 'h:maj', title: 'Major', sub: '3화음 · 1·3·5' },
      { id: 'h:min', title: 'Minor', sub: '3화음 · 1·♭3·5' },
      { id: 'h:maj7', title: 'Maj7', sub: '4화음 · 1·3·5·7' },
      { id: 'h:m7', title: 'm7', sub: '4화음 · 1·♭3·5·♭7' },
      { id: 'h:add9', title: 'add9', sub: '1·3·5·9' }
    ]);
  }

  function wire() {
    var sw = $('#fvSwitch');
    if (sw) sw.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.fv-tab') : null;
      if (b) setView(b.getAttribute('data-view') || 'mine');
    });

    var list = $('#fvList');
    if (list) list.addEventListener('click', function (e) {
      var del = e.target.closest ? e.target.closest('[data-fvdel]') : null;
      if (del) {
        var id = del.getAttribute('data-fvdel');
        var cur = favList()[F.idx];
        if (cur && cur.id === id) stopAll();
        YHFav.remove(id);
        render();
        return;
      }
      var play = e.target.closest ? e.target.closest('[data-fvplay]') : null;
      if (play) {
        var i = +play.getAttribute('data-fvplay');
        if (F.on || F.devicePaused) startAt(i, F.mode);
        else { F.idx = i; paintItems(); }
      }
    });

    var all = $('#fvPlayAll');
    if (all) all.addEventListener('click', function () {
      if (F.on && F.mode === 'seq') { pauseNow(); return; }
      startAt(F.idx, 'seq');
    });
    var one = $('#fvPlayOne');
    if (one) one.addEventListener('click', function () {
      if (F.on && F.mode === 'one') { pauseNow(); return; }
      startAt(F.idx, 'one');
    });
    var st = $('#fvStop');
    if (st) st.addEventListener('click', function () { stopAll(); });

    $$('#fvSpd [data-fvsp]').forEach(function (b) {
      b.addEventListener('click', function () {
        F.speed = parseFloat(b.getAttribute('data-fvsp')) || 1;
        $$('#fvSpd [data-fvsp]').forEach(function (x) { x.classList.toggle('on', x === b); });
        if (F.on || F.devicePaused) startAt(F.idx, F.mode);
        else paintButtons();
      });
    });

    var go = $('#fvGoDaily');
    if (go) go.addEventListener('click', function () {
      setView('mine');
      var b = $('#modeDaily');
      if (b) b.click();
    });

    document.addEventListener('click', onStar, true);

    /* 홈·다른 화면으로 나가면 반복을 멈춘다 */
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      if (e.target.closest('#homeBtn, #modeVocal, #modeRhythm, #modeHarmony, #modeProduce, #modeDaily, #modeStudio, #rtHomeBtn, #hxHomeBtn, #pdHomeBtn')) {
        if (F.on || F.devicePaused) stopAll();
      }
    }, true);

    /* 화면이 다시 켜지면 잠금화면 핸들을 우리 것으로 다시 */
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState !== 'visible') return;
      if (!(F.on || F.devicePaused)) return;
      var it = favList()[F.idx];
      if (it) mediaSet(it);
    });
  }

  function init() {
    if (!window.YHFav) return;
    makeKeepAlive();
    buildStars();
    wire();
    render();
    YHFav.onChange(function () { render(); });
    YHFav.refresh();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
