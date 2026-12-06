/* =========================================================================
   v8.18 · 🌙 다크모드 기본 · 아이폰 감성 아이콘(집 · 리듬 · 화음 · 세계관)
   · 화면을 다시 그려도 계속 적용되도록 가벼운 감시(sweep)로 붙인다.
   ========================================================================= */
(function () {
  if (window.__V818) return;
  window.__V818 = 1;

  /* ---------------- 🏠 SF Symbols 느낌의 집 아이콘 ---------------- */
  var HOUSE =
    '<svg class="sf-house" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M12.7 3.3a1.1 1.1 0 0 0-1.4 0L3.6 9.7A1.4 1.4 0 0 0 3 10.8v8.1A2.1 2.1 0 0 0 5.1 21h4.2a.9.9 0 0 0 .9-.9v-3.4c0-.9.7-1.6 1.6-1.6h.4c.9 0 1.6.7 1.6 1.6v3.4c0 .5.4.9.9.9h4.2a2.1 2.1 0 0 0 2.1-2.1v-8.1c0-.4-.2-.8-.5-1.1l-7.8-6.4Z"/>' +
    '<path class="sf-hd" d="M9.4 21v-4.1c0-.7.5-1.2 1.2-1.2h2.8c.7 0 1.2.5 1.2 1.2V21H9.4Z"/>' +
    '</svg>';

  var ICON = {
    rhythm:
      '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M9.7 3.6h4.6l3.5 15.6c.1.6-.3 1.2-.9 1.2H7.1c-.6 0-1-.6-.9-1.2L9.7 3.6Z" fill="#FFF3E8"/>' +
      '<path d="M11.9 17.4 15 6.4" stroke="#C2350F" stroke-width="1.9" stroke-linecap="round"/>' +
      '<circle cx="15.2" cy="6" r="1.6" fill="#C2350F"/>' +
      '<path d="M8.6 15.2h6.8" stroke="#C2350F" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>' +
      '</svg>',
    harmony:
      '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<circle cx="7.1" cy="17.1" r="2.7" fill="#0E4A63"/>' +
      '<circle cx="16.1" cy="15.1" r="2.7" fill="#0E4A63"/>' +
      '<rect x="8.8" y="6.1" width="1.7" height="11.1" rx=".85" fill="#0E4A63"/>' +
      '<rect x="17.8" y="4.1" width="1.7" height="11.1" rx=".85" fill="#0E4A63"/>' +
      '<path d="M8.8 6.1 19.5 4v2.6L8.8 8.7Z" fill="#0E4A63"/>' +
      '</svg>',
    world:
      '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="8.4" fill="#0C4B39"/>' +
      '<ellipse cx="12" cy="12" rx="3.6" ry="8.4" fill="none" stroke="#EAFBF2" stroke-width="1.2"/>' +
      '<path d="M3.9 9.4h16.2M3.9 14.6h16.2" stroke="#EAFBF2" stroke-width="1.2" stroke-linecap="round"/>' +
      '</svg>'
  };

  var HOME_IDS = ['homeBtn', 'dlHomeBtn', 'rtHomeBtn', 'rtLHome', 'hxHomeBtn', 'pdHomeBtn',
    'rapHomeBtn', 'profClose', 'studioBack', 'dlrBack'];

  function decoHomes() {
    for (var i = 0; i < HOME_IDS.length; i++) {
      var b = document.getElementById(HOME_IDS[i]);
      if (!b || b.getAttribute('data-sf') === '1') continue;
      b.setAttribute('data-sf', '1');
      var html = b.innerHTML.replace(/🏠\s*/g, '').replace(/^\s*←\s*/, '');
      b.innerHTML = HOUSE + html;
      if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', '홈으로');
    }
  }

  /* ---------------- 리듬 · 화음 · 세계관 배지 ---------------- */
  var EMO = { '🥁': 'rhythm', '🎶': 'harmony', '🌍': 'world' };
  var EMO_RE = /^(?:\s*)(🥁|🎶|🌍)\uFE0F?\s*/;

  function badge(kind) {
    var s = document.createElement('span');
    s.className = 'sf-em ' + kind;
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = ICON[kind];
    return s;
  }

  function decoOne(el) {
    if (!el || el.getAttribute('data-sf-ico') === '1') return;
    var node = el.firstChild;
    while (node && node.nodeType !== 3) node = node.nextSibling;   /* 첫 글자 텍스트 노드 */
    if (!node) return;
    var m = EMO_RE.exec(node.nodeValue);
    if (!m) return;
    node.nodeValue = node.nodeValue.replace(EMO_RE, '');
    el.insertBefore(badge(EMO[m[1]]), el.firstChild);
    el.setAttribute('data-sf-ico', '1');
  }

  function decoIcons() {
    var SEL = ['.dl-tab', '.rt-ttl b', '.rap-ttl b', '#dlrTop', '.home .stu-row .stx b', '.rap-wsec > b'];
    for (var s = 0; s < SEL.length; s++) {
      var list = document.querySelectorAll(SEL[s]);
      for (var i = 0; i < list.length; i++) decoOne(list[i]);
    }
  }

  function sweep() {
    decoHomes();
    decoIcons();
  }

  /* ---------------- 화면이 바뀌어도 계속 ---------------- */
  function boot() {
    sweep();
    document.addEventListener('click', function () { setTimeout(sweep, 80); }, true);
    try {
      var mo = new MutationObserver(function () { clearTimeout(window.__v818t); window.__v818t = setTimeout(sweep, 60); });
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    } catch (e) { /* noop */ }
    var n = 0, iv = setInterval(function () { sweep(); if (++n > 12) clearInterval(iv); }, 700);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
