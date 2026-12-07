/* ==========================================================================
   연호 스튜디오 v8.36 — 🌐 힙합 아티스트 관계도
     · 풀화면 + 화면 맞춤(fit-to-screen) + 핀치 줌 / 드래그 / 휠
     · 그룹(지역·세대)별 탭 필터 · 구역별 바탕색 · 선 색/점선/굵기 구분
     · 배경 워터마크: 해외 = 미국 성조기, 한국 = 태극기 (아주 옅은 모노톤, 분리 레이어)
   사용: YHRelations.mount(host, data, { tabs, panel })
   ========================================================================== */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var TYPE = {}, GROUP = {}, GROUP_LABEL = {}, FLAG = '';

  function el(tag, attrs) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, attrs[k]);
    return n;
  }
  function yearOf(n) {
    var m = /(19|20)\d{2}/.exec(n.era || '');
    return m ? parseInt(m[0], 10) : 2000;
  }

  /* ---------------- 배경 워터마크 (모노톤) ---------------- */
  function flagOverseas(w, h) {
    var g = el('g', { class: 'yhr-flag-art' });
    var fw = w * 0.66, fh = fw * 0.526, x = (w - fw) / 2, y = (h - fh) / 2;
    var st = { fill: 'none', stroke: '#ffffff', 'stroke-width': Math.max(1.2, fw * 0.004) };
    g.appendChild(el('rect', { x: x, y: y, width: fw, height: fh, rx: 6, fill: 'none', stroke: '#ffffff', 'stroke-width': Math.max(1.6, fw * 0.006) }));
    for (var i = 1; i < 13; i++) {
      g.appendChild(el('line', { x1: x, y1: y + (fh / 13) * i, x2: x + fw, y2: y + (fh / 13) * i, stroke: '#ffffff', 'stroke-width': Math.max(.8, fw * 0.0026) }));
    }
    g.appendChild(el('rect', { x: x, y: y, width: fw * 0.42, height: fh * (7 / 13), fill: 'none', stroke: '#ffffff', 'stroke-width': Math.max(1.4, fw * 0.005) }));
    /* 별자리 — 작은 원 5×4 */
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 5; c++) {
        g.appendChild(el('circle', {
          cx: x + fw * 0.06 + c * fw * 0.075, cy: y + fh * 0.07 + r * fh * 0.1,
          r: Math.max(1.4, fw * 0.007), fill: 'none', stroke: '#ffffff', 'stroke-width': Math.max(.9, fw * 0.003)
        }));
      }
    }
    return g;
  }
  function flagKorea(w, h) {
    var g = el('g', { class: 'yhr-flag-art' });
    var fw = w * 0.62, fh = fw * 0.667, x = (w - fw) / 2, y = (h - fh) / 2;
    g.appendChild(el('rect', { x: x, y: y, width: fw, height: fh, rx: 6, fill: 'none', stroke: '#ffffff', 'stroke-width': Math.max(1.8, fw * 0.006) }));
    var cx = x + fw / 2, cy = y + fh / 2, rr = fh * 0.25;
    var sw = Math.max(1.4, fw * 0.005);
    g.appendChild(el('circle', { cx: cx, cy: cy, r: rr, fill: 'none', stroke: '#ffffff', 'stroke-width': sw }));
    /* 태극 — 위/아래 반원 두 개를 선으로 */
    g.appendChild(el('path', { d: 'M' + (cx - rr) + ',' + cy + ' A' + rr + ',' + rr + ' 0 0 1 ' + (cx + rr) + ',' + cy, fill: 'none', stroke: '#ffffff', 'stroke-width': sw }));
    g.appendChild(el('path', { d: 'M' + (cx - rr) + ',' + cy + ' A' + (rr / 2) + ',' + (rr / 2) + ' 0 0 0 ' + (cx + rr) + ',' + cy, fill: 'none', stroke: '#ffffff', 'stroke-width': sw }));
    function trigram(tx, ty, rot, bits) {
      var t = el('g', { transform: 'translate(' + tx + ',' + ty + ') rotate(' + rot + ')' });
      for (var i = 0; i < 3; i++) {
        var bw = rr * 0.72, bh = Math.max(1.6, rr * 0.075);
        if (bits[i]) t.appendChild(el('rect', { x: -bw / 2, y: (i - 1) * bh * 2.6 - bh / 2, width: bw, height: bh, rx: bh / 2, fill: '#ffffff' }));
        else {
          t.appendChild(el('rect', { x: -bw / 2, y: (i - 1) * bh * 2.6 - bh / 2, width: bw * 0.4, height: bh, rx: bh / 2, fill: '#ffffff' }));
          t.appendChild(el('rect', { x: bw * 0.1, y: (i - 1) * bh * 2.6 - bh / 2, width: bw * 0.4, height: bh, rx: bh / 2, fill: '#ffffff' }));
        }
      }
      return t;
    }
    var d = rr * 1.95;
    g.appendChild(trigram(cx - d, cy - d, -45, [1, 1, 1]));
    g.appendChild(trigram(cx + d, cy - d, 45, [0, 1, 0]));
    g.appendChild(trigram(cx - d, cy + d, 45, [0, 1, 0]));
    g.appendChild(trigram(cx + d, cy + d, -45, [1, 1, 1]));
    return g;
  }

  function flagSvg(isKR) {
    var w = 420, h = isKR ? 280 : 240;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '">';
    s += '<g fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round">';
    if (!isKR) {
      s += '<rect x="10" y="10" width="' + (w - 20) + '" height="' + (h - 20) + '" rx="6" stroke-width="3"/>';
      for (var i = 1; i < 13; i++) {
        var yy = 10 + ((h - 20) / 13) * i;
        s += '<line x1="10" y1="' + yy + '" x2="' + (w - 10) + '" y2="' + yy + '" stroke-width="1.4"/>';
      }
      s += '<rect x="10" y="10" width="' + (w - 20) * 0.42 + '" height="' + (h - 20) * 7 / 13 + '" stroke-width="2.6"/>';
      for (var r = 0; r < 4; r++) for (var c = 0; c < 5; c++) {
        s += '<circle cx="' + (22 + c * ((w - 20) * 0.42 - 24) / 4) + '" cy="' + (26 + r * ((h - 20) * 7 / 13 - 34) / 3) + '" r="4"/>';
      }
    } else {
      s += '<rect x="10" y="10" width="' + (w - 20) + '" height="' + (h - 20) + '" rx="6" stroke-width="3"/>';
      var cx = w / 2, cy = h / 2, rr = (h - 20) * 0.29;
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" stroke-width="2.6"/>';
      s += '<path d="M' + (cx - rr) + ',' + cy + ' A' + rr + ',' + rr + ' 0 0 1 ' + (cx + rr) + ',' + cy + '" stroke-width="2.6"/>';
      s += '<path d="M' + (cx - rr) + ',' + cy + ' A' + (rr / 2) + ',' + (rr / 2) + ' 0 0 0 ' + (cx + rr) + ',' + cy + '" stroke-width="2.6"/>';
      var bars = [[1,1,1],[0,1,0]];
      var spots = [[cx - rr * 1.9, cy - rr * 1.9, -45, bars[0]], [cx + rr * 1.9, cy - rr * 1.9, 45, bars[1]],
                   [cx - rr * 1.9, cy + rr * 1.9, 45, bars[1]], [cx + rr * 1.9, cy + rr * 1.9, -45, bars[0]]];
      spots.forEach(function (sp) {
        for (var k = 0; k < 3; k++) {
          var bw = rr * 0.8, bh = 3.2, yy2 = (k - 1) * bh * 2.8;
          if (sp[3][k]) s += '<rect x="' + (-bw / 2) + '" y="' + yy2 + '" width="' + bw + '" height="' + bh + '" fill="#ffffff" stroke="none" transform="translate(' + sp[0] + ',' + sp[1] + ') rotate(' + sp[2] + ')"/>';
          else {
            s += '<rect x="' + (-bw / 2) + '" y="' + yy2 + '" width="' + bw * 0.4 + '" height="' + bh + '" fill="#ffffff" stroke="none" transform="translate(' + sp[0] + ',' + sp[1] + ') rotate(' + sp[2] + ')"/>';
            s += '<rect x="' + (bw * 0.1) + '" y="' + yy2 + '" width="' + bw * 0.4 + '" height="' + bh + '" fill="#ffffff" stroke="none" transform="translate(' + sp[0] + ',' + sp[1] + ') rotate(' + sp[2] + ')"/>';
          }
        }
      });
    }
    s += '</g></svg>';
    return s;
  }

  /* ---------------- 레이아웃 ---------------- */
  function build(data, viewId) {
    var view = (data.views || []).filter(function (v) { return v.id === viewId; })[0] || data.views[0];
    var groups = (view.groups || []).slice();
    var nodes = (data.nodes || []).filter(function (n) { return groups.indexOf(n.group) >= 0; });
    var byId = {};
    nodes.forEach(function (n) { byId[n.id] = n; });
    var edges = (data.edges || []).filter(function (e) { return byId[e.from] && byId[e.to]; });

    var LANE = 150, PADX = 120, LANE_TOP = 84;
    var width = 900;
    groups.forEach(function (g) {
      var n = nodes.filter(function (x) { return x.group === g; }).length;
      width = Math.max(width, PADX * 2 + Math.max(0, n - 1) * 132);
    });
    var height = LANE_TOP + groups.length * LANE + 60;
    var pos = {};
    groups.forEach(function (g, gi) {
      var lane = nodes.filter(function (n) { return n.group === g; })
        .sort(function (a, b) { return (yearOf(a) - yearOf(b)) || String(a.name).localeCompare(String(b.name)); });
      var y = LANE_TOP + gi * LANE + LANE / 2;
      var span = width - PADX * 2;
      lane.forEach(function (n, i) {
        var t = lane.length <= 1 ? 0.5 : i / (lane.length - 1);
        pos[n.id] = { x: PADX + t * span, y: y + ((i % 3) - 1) * 18, lane: gi };
      });
    });
    return { view: view, groups: groups, nodes: nodes, edges: edges, byId: byId, pos: pos, width: width, height: height, LANE: LANE, LANE_TOP: LANE_TOP };
  }

  function edgeStyle(t) {
    var s = TYPE[t] || { color: '#8a8a8a', style: 'solid' };
    var w = 1.2, dash = '';
    if (s.style === 'dashed') { dash = '7 5'; w = 1.6; }
    else if (s.style === 'dotted') { dash = '1.5 6'; w = 2.2; }
    else if (s.style === 'thick') { w = 3.2; }
    else if (s.style === 'thin') { w = 0.9; }
    else if (s.style === 'double') { dash = '10 3 2 3'; w = 1.8; }
    return { color: s.color, w: w, dash: dash };
  }

  function mount(host, data, opts) {
    opts = opts || {};
    (data.groups || []).forEach(function (g) { GROUP[g.id] = g.color; GROUP_LABEL[g.id] = g.label_ko || g.id; });
    (data.legend && data.legend.edge_types || []).forEach(function (t) { TYPE[t.type] = t; });

    var viewId = (data.views[0] || {}).id;
    var active = null;                /* null = 전체 */
    var sc = build(data, viewId);

    host.innerHTML = '';
    var shell = document.createElement('div');
    shell.className = 'yhr-shell';
    host.appendChild(shell);

    /* 그룹 필터 */
    var chips = document.createElement('div');
    chips.className = 'yhr-chips';
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', '지역·세대 필터');
    shell.appendChild(chips);

    /* 그래프 무대 */
    var vp = document.createElement('div');
    vp.className = 'yhr-viewport';
    shell.appendChild(vp);

    var wm = document.createElement('div');
    wm.className = 'yhr-watermark';
    wm.setAttribute('aria-hidden', 'true');
    vp.appendChild(wm);

    var laneTags = document.createElement('div');
    laneTags.className = 'yhr-lanetags';
    vp.appendChild(laneTags);

    var zoomBox = document.createElement('div');
    zoomBox.className = 'yhr-zoom';
    zoomBox.innerHTML = '<button type="button" data-z="in" aria-label="확대">＋</button>' +
      '<button type="button" data-z="out" aria-label="축소">−</button>' +
      '<button type="button" data-z="fit" aria-label="화면에 맞추기">⤢</button>';
    shell.appendChild(zoomBox);

    var legend = document.createElement('div');
    legend.className = 'yhr-legend';
    (data.legend && data.legend.edge_types || []).forEach(function (t) {
      var s = edgeStyle(t.type);
      var item = document.createElement('span');
      item.className = 'yhr-lg';
      item.innerHTML = '<i style="background:' + s.color + ';height:' + Math.min(4, s.w + 1) + 'px' +
        (s.dash ? ';background-image:repeating-linear-gradient(90deg,' + s.color + ' 0 3px,transparent 3px 5px);background-color:transparent' : '') +
        '"></i>' + t.label_ko;
      legend.appendChild(item);
    });
    shell.appendChild(legend);

    var svg = el('svg', { class: 'yhr-svg', width: sc.width, height: sc.height, viewBox: '0 0 ' + sc.width + ' ' + sc.height });
    vp.appendChild(svg);
    var world = el('g', { class: 'yhr-world' });
    svg.appendChild(world);

    /* 배경 레이어 — 구역 바탕 + 워터마크 (따로 분리해 두어 나중에 쉽게 뺄 수 있다) */
    var bgLayer = el('g', { class: 'yhr-bg' });
    world.appendChild(bgLayer);

    var edgeLayer = el('g', { class: 'yhr-edges' });
    world.appendChild(edgeLayer);
    var nodeLayer = el('g', { class: 'yhr-nodes' });
    world.appendChild(nodeLayer);

    function drawChips() {
      chips.innerHTML = '';
      var all = document.createElement('button');
      all.type = 'button';
      all.className = 'yhr-chip' + (active === null ? ' is-on' : '');
      all.textContent = '전체';
      all.addEventListener('click', function () { active = null; draw(); });
      chips.appendChild(all);
      sc.groups.forEach(function (g) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'yhr-chip' + (active === g ? ' is-on' : '');
        b.style.setProperty('--gc', GROUP[g] || '#999');
        b.innerHTML = '<i></i>' + (GROUP_LABEL[g] || g).replace(/\s*\(.*\)$/, '');
        b.title = GROUP_LABEL[g] || g;
        b.addEventListener('click', function () { active = (active === g ? null : g); draw(); });
        chips.appendChild(b);
      });
    }

    function drawBg() {
      bgLayer.innerHTML = '';
      sc.groups.forEach(function (g, gi) {
        var y = sc.LANE_TOP + gi * sc.LANE;
        if (active && active !== g) return;
        var col = GROUP[g] || '#888';
        bgLayer.appendChild(el('rect', {
          x: 0, y: y - 6, width: sc.width, height: sc.LANE - 6, rx: 18,
          fill: col, opacity: '0.22'
        }));
        bgLayer.appendChild(el('rect', {
          x: 0, y: y - 6, width: 12, height: sc.LANE - 6, rx: 6, fill: col, opacity: '.95'
        }));
      });
    }

    function drawFlag() {
      var isKR = /korea|한국/.test(viewId);
      wm.style.backgroundImage = 'url("data:image/svg+xml,' + encodeURIComponent(flagSvg(isKR)) + '")';
    }

    function drawEdges() {
      edgeLayer.innerHTML = '';
      sc.edges.forEach(function (e) {
        var a = sc.byId[e.from], b = sc.byId[e.to];
        if (active && a.group !== active && b.group !== active) return;
        var p1 = sc.pos[e.from], p2 = sc.pos[e.to];
        if (!p1 || !p2) return;
        var s = edgeStyle(e.type);
        var mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2 - Math.min(46, Math.abs(p1.x - p2.x) * 0.06 + 14);
        var path = el('path', {
          d: 'M' + p1.x + ',' + p1.y + ' Q' + mx + ',' + my + ' ' + p2.x + ',' + p2.y,
          stroke: s.color, 'stroke-width': s.w, 'stroke-dasharray': s.dash,
          'stroke-linecap': 'round', fill: 'none', opacity: '.62', class: 'yhr-edge'
        });
        path.addEventListener('click', function () {
          pick({ kind: 'edge', edge: e, a: a, b: b });
        });
        edgeLayer.appendChild(path);
      });
    }

    function drawNodes() {
      nodeLayer.innerHTML = '';
      sc.nodes.forEach(function (n) {
        if (active && n.group !== active) return;
        var p = sc.pos[n.id];
        if (!p) return;
        var col = GROUP[n.group] || '#999';
        var g = el('g', { class: 'yhr-node', tabindex: '0', role: 'button', 'aria-label': n.name + ' (' + (n.era || '') + ')' });
        if (n.kind === 'label') g.appendChild(el('rect', { x: p.x - 13, y: p.y - 10, width: 26, height: 20, rx: 5, fill: col }));
        else if (n.kind === 'crew') g.appendChild(el('polygon', { points: p.x + ',' + (p.y - 13) + ' ' + (p.x + 13) + ',' + p.y + ' ' + p.x + ',' + (p.y + 13) + ' ' + (p.x - 13) + ',' + p.y, fill: col }));
        else g.appendChild(el('circle', { cx: p.x, cy: p.y, r: 11, fill: col, stroke: 'rgba(0,0,0,.45)', 'stroke-width': '.8' }));
        var label = el('text', { x: p.x + 16, y: p.y + 6, class: 'yhr-label' });
        label.textContent = String(n.name).length > 17 ? String(n.name).slice(0, 16) + '…' : n.name;
        g.appendChild(label);
        g.addEventListener('click', function () { pick({ kind: 'node', node: n, edges: sc.edges }); });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick({ kind: 'node', node: n, edges: sc.edges }); } });
        nodeLayer.appendChild(g);
      });
    }

    function pick(p) { if (opts.panel) opts.panel.innerHTML = detail(p, data); }

    function draw() {
      sc = build(data, viewId);
      drawChips(); drawBg(); drawFlag(); drawEdges(); drawNodes();
      fit();
    }

    /* ---------- 화면 맞춤 · 핀치 줌 · 드래그 ---------- */
    var view = { s: 1, x: 0, y: 0 };
    function applyView() {
      world.setAttribute('transform', 'translate(' + view.x + ',' + view.y + ') scale(' + view.s + ')');
      paintLaneTags();
    }
    function paintLaneTags() {
      var vh = vp.clientHeight || 420;
      laneTags.innerHTML = '';
      sc.groups.forEach(function (g, gi) {
        if (active && active !== g) return;
        var y = view.y + (sc.LANE_TOP + gi * sc.LANE + 34) * view.s;
        if (y < 10 || y > vh - 6) return;
        var t = document.createElement('span');
        t.className = 'yhr-lanetag';
        t.style.top = Math.round(y) + 'px';
        t.style.setProperty('--gc', GROUP[g] || '#999');
        t.textContent = GROUP_LABEL[g] || g;
        laneTags.appendChild(t);
      });
    }
    function fit(all) {
      var vw = vp.clientWidth || 360, vh = vp.clientHeight || 420;
      svg.setAttribute('width', vw); svg.setAttribute('height', vh);
      svg.setAttribute('viewBox', '0 0 ' + vw + ' ' + vh);
      var sw = (vw - 12) / sc.width, sh = (vh - 12) / sc.height;
      /* 기본은 세로(모든 구역)에 맞춘다 — 가로는 넓어서 필요하면 끌어서 본다.
         ⤢ 버튼은 전체(가로·세로)를 한 화면에 담는다. */
      var s = all ? Math.min(sw, sh) : Math.min(sh, Math.max(sw, 0.34));
      s = Math.max(0.12, Math.min(2.4, s));
      view.s = s;
      view.x = (vw - sc.width * s) / 2;
      view.y = (vh - sc.height * s) / 2;
      applyView();
    }
    function zoomAt(factor, cx, cy) {
      var s2 = Math.max(0.25, Math.min(4, view.s * factor));
      var r = s2 / view.s;
      view.x = cx - (cx - view.x) * r;
      view.y = cy - (cy - view.y) * r;
      view.s = s2;
      applyView();
    }

    var pts = {}, pinchD = 0, dragging = false, last = null;
    function local(ev) { var r = vp.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; }
    vp.addEventListener('pointerdown', function (ev) {
      vp.setPointerCapture && vp.setPointerCapture(ev.pointerId);
      pts[ev.pointerId] = local(ev);
      if (Object.keys(pts).length === 2) {
        var a = pts[Object.keys(pts)[0]], b = pts[Object.keys(pts)[1]];
        pinchD = Math.hypot(a.x - b.x, a.y - b.y);
      } else { dragging = true; last = local(ev); }
    });
    vp.addEventListener('pointermove', function (ev) {
      if (!pts[ev.pointerId]) return;
      var p = local(ev); pts[ev.pointerId] = p;
      var ks = Object.keys(pts);
      if (ks.length >= 2) {
        var a = pts[ks[0]], b = pts[ks[1]];
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchD > 0) zoomAt(d / pinchD, (a.x + b.x) / 2, (a.y + b.y) / 2);
        pinchD = d;
      } else if (dragging && last) {
        view.x += p.x - last.x; view.y += p.y - last.y; last = p; applyView();
      }
    });
    function up(ev) {
      delete pts[ev.pointerId];
      if (Object.keys(pts).length < 2) pinchD = 0;
      if (!Object.keys(pts).length) { dragging = false; last = null; }
    }
    vp.addEventListener('pointerup', up);
    vp.addEventListener('pointercancel', up);
    vp.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      var p = local(ev);
      zoomAt(ev.deltaY > 0 ? 0.9 : 1.1, p.x, p.y);
    }, { passive: false });

    zoomBox.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-z]'); if (!b) return;
      var r = vp.getBoundingClientRect();
      var k = b.getAttribute('data-z');
      if (k === 'fit') { fit(true); return; }
      zoomAt(k === 'in' ? 1.25 : 0.8, r.width / 2, r.height / 2);
    });

    /* 상단 보기 탭 (해외/한국) */
    if (opts.tabs) {
      opts.tabs.innerHTML = '';
      (data.views || []).forEach(function (v) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'yhr-tab' + (v.id === viewId ? ' is-on' : '');
        b.textContent = v.label_ko || v.id;
        b.addEventListener('click', function () {
          viewId = v.id; active = null;
          Array.prototype.forEach.call(opts.tabs.children, function (c) { c.classList.remove('is-on'); });
          b.classList.add('is-on');
          draw();
        });
        opts.tabs.appendChild(b);
      });
    }

    draw();
    if (opts.panel) opts.panel.innerHTML = '<p class="yhr-empty">아티스트를 누르면 대표곡과 관계가 표시됩니다. 두 손가락으로 확대하고, 끌어서 옮겨 보세요.</p>';
    window.addEventListener('resize', function () { try { fit(); } catch (e) { /* noop */ } });
  }

  function detail(pick, data) {
    if (pick.kind === 'edge') {
      var t = TYPE[pick.edge.type] || {};
      return '<h3>' + pick.a.name + ' ↔ ' + pick.b.name + '</h3>' +
        '<p class="yhr-tag">' + (t.label_ko || pick.edge.type) + '</p><p>' + (pick.edge.note_ko || '') + '</p>';
    }
    var n = pick.node;
    var rel = (pick.edges || []).filter(function (e) { return e.from === n.id || e.to === n.id; });
    var rows = rel.map(function (e) {
      var otherId = e.from === n.id ? e.to : e.from;
      var other = (data.nodes || []).filter(function (x) { return x.id === otherId; })[0] || { name: otherId };
      var t = TYPE[e.type] || {};
      return '<li><b>' + (t.label_ko || e.type) + '</b> · ' + other.name +
        '<span>' + (e.note_ko || '') + '</span></li>';
    }).join('');
    return '<h3>' + n.name + (n.ko && n.ko !== n.name ? ' <small>' + n.ko + '</small>' : '') + '</h3>' +
      '<p class="yhr-tag">' + (n.era || '') + (n.from ? ' · ' + n.from : '') + (n.signature ? ' · ' + n.signature : '') + '</p>' +
      '<p>' + (n.note_ko || '') + '</p>' +
      (rows ? '<h4>관계 ' + rel.length + '</h4><ul class="yhr-rel">' + rows + '</ul>' : '');
  }

  window.YHRelations = { mount: mount };
})();
