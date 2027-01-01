/* CHORD PALETTE — ui.js
 * 라인 아이콘(SVG, 이모지 0) · DOM 헬퍼 · 토스트/모달 · 기타 코드 다이어그램 SVG · 퀴즈 보기 섞기
 */
(function () {
  'use strict';
  var CP = (window.CP = window.CP || {});
  CP.Screens = CP.Screens || {};

  /* ---------- 아이콘 (24x24, stroke 1.5, 라인) ---------- */
  var ICONS = {
    back: '<path d="M15 5l-7 7 7 7"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>',
    chevronRight: '<path d="M9 5l7 7-7 7"/>',
    chevronDown: '<path d="M5 9l7 7 7-7"/>',
    chevronUp: '<path d="M5 15l7-7 7 7"/>',
    book: '<path d="M12 6c-2-1.4-4.5-2-7-2v14c2.5 0 5 .6 7 2 2-1.4 4.5-2 7-2V4c-2.5 0-5 .6-7 2z"/><path d="M12 6v14"/>',
    sliders: '<path d="M4 8h9"/><path d="M17 8h3"/><circle cx="15" cy="8" r="2"/><path d="M4 16h3"/><path d="M11 16h9"/><circle cx="9" cy="16" r="2"/>',
    note: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    bars: '<path d="M5 20v-6"/><path d="M10 20V8"/><path d="M15 20v-9"/><path d="M20 20V4"/>',
    link: '<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>',
    flame: '<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.2 1 2 2 2 0-3-.5-5 1-8z"/>',
    play: '<path d="M7 5l12 7-12 7z" fill="currentColor" stroke="none"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor" stroke="none"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
    repeat: '<path d="M4 12a7 7 0 0 1 12-4.9L17 8"/><path d="M20 12a7 7 0 0 1-12 4.9L7 16"/><path d="M17 4v4h-4"/><path d="M7 20v-4h4"/>',
    download: '<path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/>',
    share: '<circle cx="6" cy="12" r="2.5"/><circle cx="17" cy="6" r="2.5"/><circle cx="17" cy="18" r="2.5"/><path d="M8.2 10.8l6.6-3.6M8.2 13.2l6.6 3.6"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3M8.5 21h7"/>',
    guitar: '<circle cx="9.5" cy="14.5" r="5.5"/><circle cx="9.5" cy="14.5" r="1.6"/><path d="M13.5 10.5L20 4"/><path d="M17 7l2.5 2.5"/>',
    staff: '<path d="M4 6h16M4 9h16M4 12h16M4 15h16M4 18h16"/><circle cx="8.5" cy="16" r="1.6" fill="currentColor" stroke="none"/><path d="M10.1 16V8l5-1.3"/>',
    save: '<path d="M6 4h12v16l-6-4-6 4z"/>',
    loop: '<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
    undo: '<path d="M9 7L4 12l5 5"/><path d="M4 12h10a5 5 0 0 1 5 5v1"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.1" fill="currentColor"/><circle cx="15" cy="15" r="1.1" fill="currentColor"/><circle cx="15" cy="9" r="1.1" fill="currentColor"/><circle cx="9" cy="15" r="1.1" fill="currentColor"/>',
    metronome: '<path d="M9 20h6"/><path d="M12 20L7 5h10z"/><path d="M12 15l4-7"/>',
    bass: '<path d="M3 12c2 0 2-6 4-6s2 12 4 12 2-10 4-10 2 6 4 6h2"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.8 2.1c-.8.5-1.3 1-1.3 1.9"/><circle cx="12" cy="17" r=".9" fill="currentColor" stroke="none"/>',
    eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 6.2A9.7 9.7 0 0 1 12 6c5 0 9 6 9 6a15 15 0 0 1-3.2 3.8"/><path d="M6.5 7.6A15 15 0 0 0 3 12s4 6 9 6c1.4 0 2.7-.4 3.8-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    drum: '<ellipse cx="12" cy="9" rx="8" ry="3"/><path d="M4 9v6c0 1.7 3.6 3 8 3s8-1.3 8-3V9"/><path d="M8 4l8 10M16 4L8 14"/>',
    midi: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 15h6M9 18h4"/>',
    arrowUp: '<path d="M12 19V5"/><path d="M6 11l6-6 6 6"/>',
    arrowDown: '<path d="M12 5v14"/><path d="M6 13l6 6 6-6"/>',
    edit: '<path d="M4 20h4l11-11-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    home: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>',
    chart: '<path d="M4 4v16h16"/><path d="M8 16l4-5 3 3 5-7"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".9" fill="currentColor" stroke="none"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4.5" cy="6" r="1" fill="currentColor"/><circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="4.5" cy="18" r="1" fill="currentColor"/>',
    wave: '<path d="M3 12h3l2-7 3 14 3-11 2 6 2-2h3"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    pencil: '<path d="M4 20h4l11-11-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    pen: '<path d="M4 20l4-1 10-10-3-3L5 16z"/><path d="M13.5 6.5l3 3"/>',
    postit: '<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5"/><path d="M8 9h8M8 12.5h5"/>',
    sound: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>',
    flag: '<path d="M6 21V4"/><path d="M6 4h12l-2.5 4L18 12H6"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'
  };

  function icon(name, size, cls) {
    var s = size || 20;
    var inner = ICONS[name] || ICONS.info;
    return '<svg class="ic ' + (cls || '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  }

  /* ---------- DOM 헬퍼 ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function h(html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  /* ---------- 토스트 ---------- */
  var toastTimer = null;
  function toast(msg, ms) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, ms || 2000);
  }

  /* ---------- 모달 ---------- */
  function modal(opts) {
    var ov = document.getElementById('modal');
    var card = document.getElementById('modal-card');
    var html = '<div class="modal-head"><div class="modal-title">' + esc(opts.title || '') + '</div>' +
      '<button class="icon-btn modal-x" data-modal-close aria-label="닫기">' + icon('close', 18) + '</button></div>' +
      '<div class="modal-body">' + (opts.html || '') + '</div>';
    if (opts.actions && opts.actions.length) {
      html += '<div class="modal-actions">';
      opts.actions.forEach(function (a, i) {
        html += '<button class="btn ' + (a.cls || 'btn-ghost') + '" data-modal-act="' + i + '">' + (a.icon ? icon(a.icon, 16) : '') + '<span>' + esc(a.label) + '</span></button>';
      });
      html += '</div>';
    }
    card.innerHTML = html;
    card.className = 'modal-card ' + (opts.cls || '');
    ov.classList.add('on');
    ov.setAttribute('aria-hidden', 'false');
    function close() { ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true'); card.innerHTML = ''; }
    $$('[data-modal-close]', card).forEach(function (b) { b.addEventListener('click', close); });
    if (opts.actions) {
      $$('[data-modal-act]', card).forEach(function (b) {
        b.addEventListener('click', function () {
          var a = opts.actions[Number(b.getAttribute('data-modal-act'))];
          if (a && a.onClick) a.onClick(close, card); else close();
        });
      });
    }
    if (!card._bgBound) {
      card._bgBound = true;
      ov.addEventListener('click', function (e) { if (e.target === ov) { ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true'); document.getElementById('modal-card').innerHTML = ''; } });
    }
    return { close: close, card: card };
  }
  function closeModal() {
    var ov = document.getElementById('modal');
    if (ov) { ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true'); document.getElementById('modal-card').innerHTML = ''; }
  }

  /* ---------- 퀴즈 보기 섞기 (문항마다 결정적) ---------- */
  function hashStr(s) { var x = 2166136261; for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul ? Math.imul(x, 16777619) : (x * 16777619); } return x >>> 0; }
  function rng(seed) {
    var a = seed >>> 0;
    return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuffled(question, seedKey) {
    var opts = question.o.slice();
    var correct = opts[question.a];
    var r = rng(hashStr(seedKey || (question.q + '|' + correct)));
    for (var i = opts.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = opts[i]; opts[i] = opts[j]; opts[j] = t;
    }
    return { options: opts, answer: opts.indexOf(correct), correctText: correct };
  }

  function fmtClock(sec) {
    sec = Math.max(0, sec);
    var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return (m > 0 ? m + ':' + (s < 10 ? '0' : '') + s : s + '초');
  }
  function dateLabel(ts) {
    var d = new Date(ts);
    return (d.getMonth() + 1) + '.' + (d.getDate() < 10 ? '0' : '') + d.getDate();
  }
  function isEmoji(str) {
    return /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{1F1E6}-\u{1F1FF}]/u.test(str);
  }

  /* ---------- 포스트잇 한 줄 설명 (v3) ---------- */
  var postitTimer = null;
  function postitShow(text, ms) {
    if (!text) return;
    var el = document.getElementById('postit');
    if (!el) {
      el = document.createElement('div'); el.id = 'postit'; el.className = 'postit'; el.setAttribute('role', 'note');
      document.body.appendChild(el);
    }
    el.innerHTML = '<span class="pi-tape" aria-hidden="true"></span><span class="pi-txt">' + esc(text) + '</span>';
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    clearTimeout(postitTimer);
    postitTimer = setTimeout(function () { el.classList.remove('on'); }, ms || 2800);
  }
  function postitHide() {
    var el = document.getElementById('postit');
    if (el) el.classList.remove('on');
    clearTimeout(postitTimer);
  }
  CP.PostIt = { show: postitShow, hide: postitHide };

  CP.UI = {
    ICONS: ICONS, icon: icon, $: $, $$: $$, esc: esc, h: h,
    toast: toast, modal: modal, closeModal: closeModal,
    shuffled: shuffled, fmtClock: fmtClock, dateLabel: dateLabel, isEmoji: isEmoji
  };
})();
