/* ==========================================================================
   연호 스튜디오 v8.35 — 힙합 아티스트 관계도 (동작 스니펫)
   사용:
     <link rel="stylesheet" href="snippets/relations-graph.css">
     <script src="snippets/relations-graph.js"></script>
     YHRelations.mount(document.getElementById('host'), data);   // data = hiphop-relations.json
   데이터의 nodes/edges 를 그대로 읽어 SVG 로 그린다. 외부 요청 없음.
   ========================================================================== */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var TYPE_COLOR = {}, TYPE_LABEL = {}, GROUP_COLOR = {}, GROUP_LABEL = {};
  var state = null;

  function buildIndex(data, viewId) {
    var view = data.views.filter(function (v) { return v.id === viewId; })[0] || data.views[0];
    var inView = {};
    (view.groups || []).forEach(function (g) { inView[g] = true; });
    var nodes = data.nodes.filter(function (n) { return inView[n.group]; });
    var byId = {};
    nodes.forEach(function (n) { byId[n.id] = n; });
    var edges = data.edges.filter(function (e) { return byId[e.from] && byId[e.to]; });
    return { view: view, nodes: nodes, edges: edges, byId: byId };
  }

  function yearOf(n) {
    var m = /(19|20)\d{2}/.exec(n.era || '');
    return m ? parseInt(m[0], 10) : 2000;
  }

  function layout(data, sc) {
    var groups = data.views.filter(function (v) { return v.id === sc.view.id; })[0].groups;
    var laneY = {};
    groups.forEach(function (g, i) { laneY[g] = 90 + i * 96; });
    var pad = 70, span = 1900, x = {}, yy = {};
    groups.forEach(function (g) {
      var lane = sc.nodes.filter(function (n) { return n.group === g; })
        .sort(function (a, b) { return (yearOf(a) - yearOf(b)) || a.name.localeCompare(b.name); });
      lane.forEach(function (n, i) {
        var t = lane.length === 1 ? 0.5 : i / (lane.length - 1);
        x[n.id] = pad + t * span;
        yy[n.id] = laneY[g] + ((i % 3) - 1) * 17;
      });
    });
    return { x: x, yy: yy, y: laneY, width: pad * 2 + span, height: 90 + groups.length * 96 };
  }

  function el(tag, attrs) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs.hasOwnProperty(k)) n.setAttribute(k, attrs[k]);
    return n;
  }

  function render(host, data, viewId, onPick) {
    var sc = buildIndex(data, viewId);
    var pos = layout(data, sc);
    host.innerHTML = '';

    var wrap = document.createElement('div');
    wrap.className = 'yhr-wrap';
    var svg = el('svg', { class: 'yhr-svg', width: pos.width, height: pos.height, viewBox: '0 0 ' + pos.width + ' ' + pos.height });
    host.appendChild(wrap);
    wrap.appendChild(svg);

    /* 레인 배경 + 이름 */
    sc.view.groups.forEach(function (g) {
      var y = pos.y[g];
      svg.appendChild(el('rect', { x: 0, y: y - 44, width: pos.width, height: 88, fill: GROUP_COLOR[g] || '#444', opacity: 0.045 }));
      var t = el('text', { x: 14, y: y - 30, class: 'yhr-lane' });
      t.textContent = GROUP_LABEL[g] || g;
      svg.appendChild(t);
    });

    /* 엣지 */
    var gEdge = el('g');
    svg.appendChild(gEdge);
    sc.edges.forEach(function (e) {
      var x1 = pos.x[e.from], y1 = pos.yy[e.from];
      var x2 = pos.x[e.to], y2 = pos.yy[e.to];
      var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      var path = el('path', {
        d: 'M' + x1 + ',' + y1 + ' Q' + mx + ',' + (my - 26) + ' ' + x2 + ',' + y2,
        stroke: TYPE_COLOR[e.type] || '#888',
        'stroke-width': Math.max(1, Math.min(3, e.weight || 1)),
        'stroke-dasharray': e.type === 'mentor' ? '5 4' : (e.type === 'crew' ? '1.5 4' : ''),
        fill: 'none',
        opacity: 0.5,
        class: 'yhr-edge'
      });
      path.addEventListener('click', function () {
        onPick({ kind: 'edge', edge: e, a: sc.byId[e.from], b: sc.byId[e.to] });
      });
      gEdge.appendChild(path);
    });

    /* 노드 */
    var gNode = el('g');
    svg.appendChild(gNode);
    sc.nodes.forEach(function (n) {
      var cx = pos.x[n.id], cy = pos.yy[n.id];
      var g = el('g', { class: 'yhr-node', tabindex: '0', role: 'button', 'aria-label': n.name + ' (' + n.era + ')' });
      var shape;
      if (n.kind === 'label') {
        shape = el('rect', { x: cx - 9, y: cy - 7, width: 18, height: 14, rx: 4, fill: GROUP_COLOR[n.group] || '#999', opacity: .95 });
      } else if (n.kind === 'crew') {
        shape = el('polygon', { points: cx + ',' + (cy - 9) + ' ' + (cx + 8) + ',' + cy + ' ' + cx + ',' + (cy + 9) + ' ' + (cx - 8) + ',' + cy, fill: GROUP_COLOR[n.group] || '#999' });
      } else {
        shape = el('circle', { cx: cx, cy: cy, r: 6.5, fill: GROUP_COLOR[n.group] || '#999' });
      }
      g.appendChild(shape);
      var label = el('text', { x: cx + 10, y: cy + 3.5, class: 'yhr-label' });
      label.textContent = n.name.length > 22 ? n.name.slice(0, 21) + '…' : n.name;
      g.appendChild(label);
      g.addEventListener('click', function () { onPick({ kind: 'node', node: n, edges: sc.edges }); });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onPick({ kind: 'node', node: n, edges: sc.edges }); } });
      gNode.appendChild(g);
    });

    /* 범례 */
    var legend = document.createElement('div');
    legend.className = 'yhr-legend';
    data.legend.edge_types.forEach(function (t) {
      var s = document.createElement('span');
      s.className = 'yhr-lg';
      s.innerHTML = '<i style="background:' + t.color + '"></i>' + t.label_ko;
      legend.appendChild(s);
    });
    host.appendChild(legend);
    return sc;
  }

  function detailHtml(pick, data) {
    if (pick.kind === 'edge') {
      var label = (TYPE_LABEL[pick.edge.type] || pick.edge.type);
      return '<h3>' + pick.a.name + ' ↔ ' + pick.b.name + '</h3>' +
        '<p class="yhr-tag">' + label + '</p><p>' + (pick.edge.note_ko || '') + '</p>';
    }
    var n = pick.node;
    var rel = (pick.edges || []).filter(function (e) { return e.from === n.id || e.to === n.id; });
    var rows = rel.map(function (e) {
      var otherId = e.from === n.id ? e.to : e.from;
      var other = data.nodes.filter(function (x) { return x.id === otherId; })[0] || { name: otherId };
      return '<li><b>' + (TYPE_LABEL[e.type] || e.type) + '</b> · ' + other.name +
        '<span>' + (e.note_ko || '') + '</span></li>';
    }).join('');
    return '<h3>' + n.name + (n.ko && n.ko !== n.name ? ' <small>' + n.ko + '</small>' : '') + '</h3>' +
      '<p class="yhr-tag">' + (n.era || '') + (n.from ? ' · ' + n.from : '') + (n.signature ? ' · ' + n.signature : '') + '</p>' +
      '<p>' + (n.note_ko || '') + '</p>' +
      (rows ? '<h4>관계 ' + rel.length + '</h4><ul class="yhr-rel">' + rows + '</ul>' : '');
  }

  window.YHRelations = {
    setTheme: function (data) {
      (data.groups || []).forEach(function (g) { GROUP_COLOR[g.id] = g.color; GROUP_LABEL[g.id] = g.label_ko; });
      (data.legend.edge_types || []).forEach(function (t) { TYPE_COLOR[t.type] = t.color; TYPE_LABEL[t.type] = t.label_ko; });
    },
    mount: function (host, data, opts) {
      opts = opts || {};
      this.setTheme(data);
      var panel = opts.panel || null;
      var onPick = function (pick) {
        if (panel) panel.innerHTML = detailHtml(pick, data);
      };
      var tabs = opts.tabs;
      var currentId = (data.views[0] || {}).id;
      function draw() { render(host, data, currentId, onPick); }
      if (tabs) {
        tabs.innerHTML = '';
        data.views.forEach(function (v) {
          var b = document.createElement('button');
          b.className = 'yhr-tab' + (v.id === currentId ? ' is-on' : '');
          b.type = 'button';
          b.textContent = v.label_ko;
          b.addEventListener('click', function () {
            currentId = v.id;
            Array.prototype.forEach.call(tabs.children, function (c) { c.classList.remove('is-on'); });
            b.classList.add('is-on');
            draw();
          });
          tabs.appendChild(b);
        });
      }
      draw();
      if (panel) panel.innerHTML = '<p class="yhr-empty">노드를 누르면 대표곡과 관계가 표시됩니다.</p>';
    }
  };
})();
