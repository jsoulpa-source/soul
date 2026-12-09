/* ==========================================================================
   v8.57 · 스페셜 그룹 무대 · 🔇/🔊 보컬 토글 · 질감 3택 노출 수정 · 단선 아이콘
   --------------------------------------------------------------------------
   · css/v857.css 와 한 쌍. 기존 동작을 지우지 않고 덧붙인다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH857) return;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function on(el, ev, fn, opt) { if (el) el.addEventListener(ev, fn, opt || false); }
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }

  /* ======================================================================
     1) 질감 3택(현재 / 가죽 / 신문지) — 컬러 모드 창을 열 때마다 100% 그린다
        (v8.54 는 스크립트 순서에 따라 한 번도 못 그리는 기기가 있었다)
     ====================================================================== */
  var TEX_KEY = 'yh-tex';
  var TEXES = [
    { id: 'none', nm: '현재 모드', ds: '지금 컬러 그대로' },
    { id: 'leather', nm: '가죽 모드', ds: '고급 가죽 질감' },
    { id: 'paper', nm: '신문지 종이', ds: '미국 신문지 느낌' }
  ];
  function texNow() {
    var v = ls(TEX_KEY, 'none');
    return (v === 'leather' || v === 'paper') ? v : 'none';
  }
  function ensureTexRow() {
    var mask = $('#cmMask');
    if (!mask) return false;
    var card = $('.cm-card', mask);
    if (!card) return false;
    if ($('#cm854TexRow', mask)) { paintTex(); return true; }
    var grid = $('#cmGrid', mask);
    var row = document.createElement('div');
    row.className = 'cm-texrow';
    row.id = 'cm854TexRow';
    row.innerHTML = TEXES.map(function (t) {
      return '<button class="cm-tex" type="button" data-tex="' + t.id + '" aria-pressed="false">' +
        '<span class="tx-chip" aria-hidden="true"></span><b>' + t.nm + '</b><i>' + t.ds + '</i></button>';
    }).join('');
    var sub = document.createElement('p');
    sub.className = 'cm-texsub';
    sub.id = 'cm854TexSub';
    var hd = $('.cm-hd + .cm-sub', card) || $('.cm-sub', card);
    if (hd && hd.parentNode) {
      hd.parentNode.insertBefore(row, hd.nextSibling);
      hd.parentNode.insertBefore(sub, row.nextSibling);
    } else if (grid && grid.parentNode) {
      grid.parentNode.insertBefore(row, grid);
      grid.parentNode.insertBefore(sub, grid);
    } else {
      card.appendChild(row); card.appendChild(sub);
    }
    on(row, 'click', function (e) {
      var b = e.target.closest ? e.target.closest('.cm-tex') : null;
      if (!b) return;
      var v = b.getAttribute('data-tex');
      try { localStorage.setItem(TEX_KEY, v); } catch (err) { /* noop */ }
      if (window.YH854 && window.YH854.setTex) window.YH854.setTex(v); else applyTexRaw(v);
      paintTex();
    });
    paintTex();
    return true;
  }
  function paintTex() {
    var v = texNow();
    $$('#cm854TexRow .cm-tex').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-tex') === v ? 'true' : 'false');
    });
    var sub = $('#cm854TexSub');
    if (!sub) return;
    sub.textContent = v === 'leather'
      ? '표면이 가죽 결로 바뀌어요 — 색은 위에서 고른 컬러 모드 그대로'
      : (v === 'paper' ? '오프화이트 신문지 + 먹빛 글자 — 인쇄된 지면 같은 느낌' : '지금 쓰는 화면 그대로예요');
  }
  function applyTexRaw(v) {
    var r = document.documentElement;
    if (v === 'none') r.removeAttribute('data-tex');
    else r.setAttribute('data-tex', v);
  }
  /* 컬러 모드 창이 열리는 모든 경로를 잡는다 (버튼 · 시트 내부 · 다시 그리기) */
  function hookTex() {
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (ensureTexRow() || tries > 40) clearInterval(t);
    }, 120);
    on(document, 'click', function (e) {
      var t2 = e.target;
      if (!t2 || !t2.closest) return;
      if (t2.closest('.cm-entry') || t2.closest('.cm-blk') || t2.closest('#cmMask')) {
        setTimeout(ensureTexRow, 30);
        setTimeout(ensureTexRow, 260);
      }
    }, true);
    try {
      new MutationObserver(function () { if ($('#cmMask') && !$('#cm854TexRow')) ensureTexRow(); })
        .observe(document.body, { childList: true, subtree: true });
    } catch (e) { /* noop */ }
  }

  /* ======================================================================
     2) 🎬 스페셜 그룹 무대 — 통짜 영상 걸기
     ====================================================================== */
  var SP_SRC = {
    boy: { webm: 'img/motion/boygroup-loop.webm', mp4: 'img/motion/boygroup-loop.mp4' },
    girl: { webm: 'img/motion/girlgroup-loop.webm', mp4: 'img/motion/girlgroup-loop.mp4' }
  };
  function webmOK() {
    try {
      var v = document.createElement('video');
      return !!(v.canPlayType && v.canPlayType('video/webm; codecs="vp9"'));
    } catch (e) { return false; }
  }
  function mountSp() {
    $$('.pf-stage.pf-sp').forEach(function (st) {
      var v = $('.pf-spvid', st);
      if (!v) return;
      var sp = st.getAttribute('data-sp') || 'boy';
      var src = SP_SRC[sp] || SP_SRC.boy;
      var want = webmOK() ? src.webm : src.mp4;
      if (v.getAttribute('data-src') !== want) {
        v.setAttribute('data-src', want);
        v.innerHTML = '';
        var s1 = document.createElement('source'); s1.src = src.webm; s1.type = 'video/webm';
        var s2 = document.createElement('source'); s2.src = src.mp4; s2.type = 'video/mp4';
        if (webmOK()) { v.appendChild(s1); v.appendChild(s2); } else { v.appendChild(s2); }
        try { v.load(); } catch (e) { /* noop */ }
      }
      try { var p = v.play(); if (p && p.catch) p.catch(function () { /* noop */ }); } catch (e) { /* noop */ }
    });
  }

  /* ======================================================================
     3) 🔇 / 🔊 캐릭터 보컬 토글
        · 기본 무음 · 누르면 그 캐릭터의 시그니처 보컬 루프를 재생
        · 음원 파일이 없으면 Web Audio 로 짧은 허밍 프리뷰 (오류 없이)
     ====================================================================== */
  var VOC = { on: false, el: null, audio: null, id: '', synth: null };
  var ICO_SOUND_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h3.1L12 5.9v12.2L7.1 14H4z"/><path d="M15.9 9.7l4.3 4.6M20.2 9.7l-4.3 4.6"/></svg>';
  var ICO_SOUND_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h3.1L12 5.9v12.2L7.1 14H4z"/><path d="M15.6 9.2a4.2 4.2 0 0 1 0 5.6"/><path d="M18.2 6.9a7.6 7.6 0 0 1 0 10.2"/></svg>';

  function curChar() {
    var st = $('#pfStage');
    var ch = st && st.getAttribute('data-ch');
    if (ch) return ch;
    try { var o = JSON.parse(localStorage.getItem('yhDailyV9') || '{}'); if (o && o.char) return o.char; } catch (e) { /* noop */ }
    return 'eden';
  }
  function vocId() {
    var st = $('#pfStage');
    var sp = st && st.getAttribute('data-sp');
    if (sp === 'boy') return 'boygroup';
    if (sp === 'girl') return 'girlgroup';
    return curChar();
  }
  var VOC_NAME = {
    dokkaebi: '도깨비 보컬', nagi: '나기 보컬', quokkaf: '쿼카 리아 보컬', snowquokka: '눈쿼카 보컬',
    boygroup: '보이그룹 보컬', girlgroup: '걸그룹 보컬'
  };

  function paintVocEl(b) {
    if (!b) return;
    var html = (VOC.on ? ICO_SOUND_ON : ICO_SOUND_OFF) + '<span>' + (VOC.on ? '보컬 켜짐' : '보컬') + '</span>';
    if (b.getAttribute('aria-pressed') !== (VOC.on ? 'true' : 'false')) b.setAttribute('aria-pressed', VOC.on ? 'true' : 'false');
    if (b.getAttribute('data-html') !== html) { b.setAttribute('data-html', html); b.innerHTML = html; }
    b.setAttribute('title', VOC.on ? '캐릭터 보컬 끄기' : '캐릭터 보컬 듣기');
    b.setAttribute('aria-label', VOC.on ? '캐릭터 보컬 끄기' : '캐릭터 보컬 듣기');
  }
  function paintVoc() {
    $$('.pf-stage .pf-voc').forEach(paintVocEl);
  }

  function synthPreview(id) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!VOC.synth) VOC.synth = new AC();
      var ctx = VOC.synth;
      if (ctx.state === 'suspended') ctx.resume();
      var base = { dokkaebi: [392, 523], nagi: [523, 659], quokkaf: [587, 784], snowquokka: [440, 587],
        boygroup: [330, 494], girlgroup: [494, 659] }[id] || [440, 587];
      var t0 = ctx.currentTime + 0.02;
      var master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);
      var seq = [0, 0.42, 0.84];
      seq.forEach(function (off, k) {
        var f = base[k % 2];
        [1, 2, 3].forEach(function (mul, j) {
          var o = ctx.createOscillator();
          o.type = j === 0 ? 'sine' : 'triangle';
          o.frequency.value = f * mul * (1 + 0.004 * Math.sin(k));
          var g = ctx.createGain();
          g.gain.value = (j === 0 ? 0.5 : 0.12) / (mul * 1.3);
          var lfo = ctx.createOscillator(), lg = ctx.createGain();
          lfo.frequency.value = 5.2 + k * 0.4; lg.gain.value = f * 0.006;
          lfo.connect(lg); lg.connect(o.frequency);
          o.connect(g); g.connect(master);
          o.start(t0 + off); lfo.start(t0 + off);
          o.stop(t0 + off + 0.46); lfo.stop(t0 + off + 0.46);
        });
      });
      master.gain.setValueAtTime(0.0001, t0);
      master.gain.exponentialRampToValueAtTime(0.16, t0 + 0.06);
      master.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.3);
    } catch (e) { /* noop */ }
  }

  function stopVoc() {
    VOC.on = false;
    if (VOC.audio) { try { VOC.audio.pause(); VOC.audio.currentTime = 0; } catch (e) { /* noop */ } }
    paintVoc();
  }
  var VOC_FILES = { dokkaebi: 1, nagi: 1, quokkaf: 1, snowquokka: 1, boygroup: 1, girlgroup: 1 };
  function playVoc() {
    var id = vocId();
    VOC.id = id;
    VOC.on = true;
    paintVoc();
    if (!VOC_FILES[id]) { synthPreview(id); return; }   /* 음원이 없는 캐릭터는 합성 프리뷰 (404 없음) */
    var src = 'audio/vocal/' + id + '.mp3';
    try {
      if (!VOC.audio) {
        VOC.audio = new Audio();
        VOC.audio.loop = true;
        VOC.audio.preload = 'auto';
        VOC.audio.volume = 0.85;
      }
      if (VOC.audio.getAttribute('data-id') !== id) {
        VOC.audio.setAttribute('data-id', id);
        VOC.audio.src = src;
        VOC.audio.onerror = function () { if (VOC.on) synthPreview(id); };
      }
      var p = VOC.audio.play();
      if (p && p.catch) p.catch(function () { if (VOC.on) synthPreview(id); });
    } catch (e) { synthPreview(id); }
  }
  function toggleVoc() {
    if (VOC.on) stopVoc();
    else {
      var snd = window.YH_SFX;
      if (snd && snd.on && !snd.on()) { try { snd.set(true); } catch (e) { /* noop */ } }
      playVoc();
    }
  }
  function mountVoc() {
    $$('.pf-stage').forEach(function (st) {
      var b = st.querySelector('.pf-voc');
      if (!b) {
        b = document.createElement('button');
        b.type = 'button';
        b.className = 'pf-voc';
        b.setAttribute('data-voc', '1');
        on(b, 'click', function (e) { e.preventDefault(); e.stopPropagation(); toggleVoc(); });
        st.appendChild(b);
      }
      paintVocEl(b);
    });
  }

  /* ======================================================================
     4) 이모지 → 아이폰 감성 단선 아이콘 (화음 상단 🎶)
     ====================================================================== */
  var SVG_NOTE = '<svg class="yh857-ico" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M9.2 17.4V6.6l8-1.8v10.2"/><circle cx="6.9" cy="16.6" r="2.3"/><circle cx="14.9" cy="14.2" r="2.3"/></svg>';
  function trimEmojiIcons() {
    var b = $('#harmonyRoot .hx-top .rt-ttl b');
    if (b) {
      var tile = b.querySelector('.sf-em.harmony');
      if (tile && !tile.classList.contains('yh857-line')) {
        tile.classList.add('yh857-line');
        tile.style.background = 'none';
        tile.style.width = 'auto';
        tile.style.height = 'auto';
        tile.style.boxShadow = 'none';
        tile.innerHTML = '<svg class="yh857-ico" viewBox="0 0 24 24" aria-hidden="true">' +
          '<path d="M9.2 17.4V6.6l8-1.8v10.2"/><circle cx="6.9" cy="16.6" r="2.3"/><circle cx="14.9" cy="14.2" r="2.3"/></svg>';
      } else if (!tile && !b.querySelector('.yh857-ico') && /🎶/.test(b.textContent)) {
        b.innerHTML = SVG_NOTE + b.innerHTML.replace(/🎶\s*/, '');
      }
    }
    var t = $('.pd-top .rt-ttl b');
    if (t && !t.querySelector('.yh857-ico') && /🎛️/.test(t.textContent)) {
      t.innerHTML = '<svg class="yh857-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6.5h14M5 12h14M5 17.5h14"/>' +
        '<circle cx="9" cy="6.5" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="17.5" r="2"/></svg>' +
        t.innerHTML.replace(/🎛️\s*/, '');
    }
    var r = $('#rapRoot .rap-ttl b');
    if (r && !r.querySelector('.yh857-ico') && /🥁/.test(r.textContent)) {
      r.innerHTML = '<svg class="yh857-ico" viewBox="0 0 24 24" aria-hidden="true">' +
        '<ellipse cx="12" cy="8.4" rx="7.4" ry="3"/><path d="M4.6 8.4v6.4c0 1.7 3.3 3 7.4 3s7.4-1.3 7.4-3V8.4"/></svg>' +
        r.innerHTML.replace(/🥁\s*/, '');
    }
  }

  /* ======================================================================
     5) 화면이 다시 그려질 때마다
     ====================================================================== */
  var PAINT_T = 0, PAINTING = false;
  function afterPaint() {
    if (PAINTING) return;
    PAINTING = true;
    try { mountSp(); mountVoc(); trimEmojiIcons(); } catch (e) { /* noop */ }
    PAINTING = false;
  }
  function schedulePaint() {
    if (PAINT_T) return;
    PAINT_T = setTimeout(function () { PAINT_T = 0; afterPaint(); }, 120);
  }

  function boot() {
    hookTex();
    afterPaint();
    try {
      new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) {
          var t = ms[i].target;
          if (t && t.closest && t.closest('.pf-voc')) continue;
          schedulePaint(); return;
        }
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) { /* noop */ }
    on(document, 'visibilitychange', function () {
      if (document.visibilityState !== 'visible') return;
      $$('.pf-spvid').forEach(function (v) { try { v.play(); } catch (e) { /* noop */ } });
    });
  }

  window.YH857 = {
    afterPaint: afterPaint,
    ensureTexRow: ensureTexRow,
    voc: { toggle: toggleVoc, on: function () { return VOC.on; }, stop: stopVoc }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
