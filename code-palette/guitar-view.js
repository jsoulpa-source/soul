/* CHORD PALETTE — guitar-view.js
 * 96개 기타 코드 운지 SVG 렌더러 (오픈 ○ · 뮤트 × · 시작 프렛 · 바레)
 */
(function () {
  'use strict';
  var CP = (window.CP = window.CP || {});
  var GOLD = '#D4B06A', CREAM = '#F2ECE0', LINE = 'rgba(206,174,108,0.34)', STR = 'rgba(242,236,224,0.55)';

  function voicingOf(chord) {
    var V = (CP.Guitar && CP.Guitar.VOICINGS) || {};
    var r = V[String(chord.r)];
    return r ? r[chord.q] : null;
  }

  function svg(chord, opts) {
    opts = opts || {};
    var v = voicingOf(chord);
    if (!v) return '';
    var f = v.f, base = v.base || 1;
    var rel = f.map(function (x) { return x > 0 ? x - base + 1 : x; });
    var mx = 1;
    rel.forEach(function (x) { if (x > mx) mx = x; });
    var rows = Math.max(4, Math.min(6, mx));
    var top = 22, gap = 17;
    var W = 100, H = top + rows * gap + 12;
    var xs = [20, 32.8, 45.6, 58.4, 71.2, 84];
    var dotR = opts.mini ? 5.6 : 5.2;
    var s = '<svg class="gtr' + (opts.mini ? ' gtr-mini' : '') + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (opts.label || '') + '">';

    /* 너트/프렛선 */
    s += '<line x1="14" y1="' + top + '" x2="90" y2="' + top + '" stroke="' + (base === 1 ? GOLD : LINE) + '" stroke-width="' + (base === 1 ? 2.4 : 1.1) + '" stroke-linecap="round"/>';
    for (var j = 1; j <= rows; j++) {
      var y = top + j * gap;
      s += '<line x1="14" y1="' + y + '" x2="90" y2="' + y + '" stroke="' + LINE + '" stroke-width="1"/>';
    }
    /* 현 */
    for (var i = 0; i < 6; i++) {
      s += '<line x1="' + xs[i] + '" y1="' + top + '" x2="' + xs[i] + '" y2="' + (top + rows * gap) + '" stroke="' + STR + '" stroke-width="' + (i === 0 ? 1.5 : 1.1) + '"/>';
    }
    /* 시작 프렛 라벨 */
    if (base > 1) {
      s += '<text x="10" y="' + (top + gap * 0.68) + '" text-anchor="end" font-size="11" fill="' + GOLD + '" font-family="Georgia, serif">' + base + '</text>';
    }
    /* 뮤트 × · 개방 ○ */
    for (var k = 0; k < 6; k++) {
      var cxp = xs[k], cyp = 12;
      if (f[k] === -1) {
        s += '<path d="M' + (cxp - 3.4) + ' ' + (cyp - 3.4) + 'l6.8 6.8M' + (cxp + 3.4) + ' ' + (cyp - 3.4) + 'l-6.8 6.8" stroke="' + STR + '" stroke-width="1.3" stroke-linecap="round" fill="none"/>';
      } else if (f[k] === 0) {
        s += '<circle cx="' + cxp + '" cy="' + cyp + '" r="3.1" fill="none" stroke="' + CREAM + '" stroke-width="1.3"/>';
      }
    }
    /* 바레 */
    var barreCovered = {};
    if (v.b) {
      var bf = v.b[0] - base + 1, from = v.b[1], to = v.b[2];
      if (bf >= 1 && bf <= rows) {
        var by = top + (bf - 1) * gap + 1.6;
        s += '<rect x="' + (xs[from] - dotR) + '" y="' + by + '" width="' + (xs[to] - xs[from] + dotR * 2) + '" height="' + (gap - 3.2) + '" rx="' + ((gap - 3.2) / 2) + '" fill="' + GOLD + '" opacity="0.92"/>';
        for (var q = from; q <= to; q++) barreCovered[q] = true;
      }
    }
    /* 도트 */
    for (var m = 0; m < 6; m++) {
      if (f[m] > 0) {
        var ry = top + (rel[m] - 0.5) * gap;
        if (barreCovered[m] && rel[m] === (v.b[0] - base + 1)) continue;
        s += '<circle cx="' + xs[m] + '" cy="' + ry + '" r="' + dotR + '" fill="' + GOLD + '"/>';
      }
    }
    s += '</svg>';
    return s;
  }

  CP.Guitar = CP.Guitar || {};
  CP.Guitar.svg = svg;
  CP.Guitar.voicingOf = voicingOf;
})();
