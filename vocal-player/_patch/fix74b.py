#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v7.4 patch B — OTL 데이터/음절 띄어쓰기 · 칩 정리 · 다이아몬드 라벨 · 호랑이 아바타 · 화면 채우기"""
import io, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
VP = os.path.dirname(HERE)
SRC = os.path.join(VP, 'index.html')

s = io.open(SRC, encoding='utf-8').read()
n0 = len(s)


def sub(old, new, tag, count=1):
    global s
    c = s.count(old)
    if c != count:
        raise SystemExit('ANCHOR FAIL [%s] count=%d' % (tag, c))
    s = s.replace(old, new, count)
    print(' ·', tag)


# ---------------------------------------------------------------- 1. OTL 데이터 교체
data_js = io.open(os.path.join(HERE, 'otl_data.js'), encoding='utf-8').read().strip()
i = s.find('window.__OTL74=')
assert i > 0
j = s.find('\n', i)
s = s[:i] + data_js + s[j:]
print(' · otl-data', len(data_js))

# ---------------------------------------------------------------- 2. 음절 띄어쓰기 (g 배열)
sub("""  function sylHtml(ln) {
    var out = '';
    ln.n.forEach(function (n, i) {
      var s = n[1];
      var prev = i ? ln.n[i - 1][1] : '';
      var sep = (i && /[A-Za-z]/.test(s) && /[A-Za-z]/.test(prev)) ? ' ' : '';
      var cls = 'otl-syl' + (ln.acc.indexOf(i) >= 0 ? ' acc' : '') + (ln.rhy === i ? ' rhy' : '');
      out += sep + '<span class="' + cls + '">' + esc(s) + '</span>';
    });
    return out;
  }""",
    """  function sylHtml(ln) {
    var out = '';
    ln.n.forEach(function (n, i) {
      var s = n[1];
      var sep = (i && ln.g && ln.g[i]) ? ' ' : '';
      var cls = 'otl-syl' + (ln.acc.indexOf(i) >= 0 ? ' acc' : '') + (ln.rhy === i ? ' rhy' : '');
      out += sep + '<span class="' + cls + '">' + esc(s) + '</span>';
    });
    return out;
  }""", 'syl-html')

sub("""      var cls = i === g.ni ? 'on' : '';
      out += (i && /[A-Za-z]/.test(n[1]) && /[A-Za-z]/.test(g.ln.n[i - 1][1]) ? ' ' : '') +
        '<span class="' + cls + '">' + esc(n[1]) + '</span>';""",
    """      var cls = i === g.ni ? 'on' : '';
      out += ((i && g.ln.g && g.ln.g[i]) ? ' ' : '') +
        '<span class="' + cls + '">' + esc(n[1]) + '</span>';""", 'ctxline-gap')

# ---------------------------------------------------------------- 3. 속도 칩 1.0x · 구간 칩 줄바꿈
sub("""      return '<button class="otl-chip tm' + (cur === r ? ' on' : '') + '" type="button" data-otl="tempo" data-r="' + r + '">' + r + 'x</button>';""",
    """      return '<button class="otl-chip tm' + (cur === r ? ' on' : '') + '" type="button" data-otl="tempo" data-r="' + r + '">' +
        (r === 1 ? '1.0x' : r + 'x') + '</button>';""", 'tempo-label')

sub("""      html += '<div class="otl-chips">' + D.sections.map(function (s) {""",
    """      html += '<div class="otl-chips wrap">' + D.sections.map(function (s) {""", 'chips-p1')

sub("""      html += '<div class="otl-chips">' + ['all'].concat(D.sections.map(function (s) { return s.id; })).map(function (id) {""",
    """      html += '<div class="otl-chips wrap">' + ['all'].concat(D.sections.map(function (s) { return s.id; })).map(function (id) {""", 'chips-p2')

# ---------------------------------------------------------------- 4. 무대에 실시간 채점 줄
sub("""        '<div class="otl-combo" id="otlCombo">🔥 0 연속</div>' +""",
    """        '<div class="otl-combo" id="otlCombo">🔥 0 연속</div>' +
        '<div class="otl-live" id="otlLive">Perfect 0 · Good 0 · 빠름 0 · 늦음 0</div>' +""", 'stage-live')

sub("""    if (combo) combo.textContent = '🔥 ' + RUN.combo + ' 연속' + (RUN.maxCombo ? ' · 최고 ' + RUN.maxCombo : '');""",
    """    if (combo) combo.textContent = '🔥 ' + RUN.combo + ' 연속' + (RUN.maxCombo ? ' · 최고 ' + RUN.maxCombo : '');
    var live = $('#otlLive');
    if (live && RUN.stats) {
      live.textContent = 'Perfect ' + RUN.stats.perfect + ' · Good ' + RUN.stats.good +
        ' · 빠름 ' + RUN.stats.early + ' · 늦음 ' + RUN.stats.late +
        ' · 평균 ±' + (RUN.stats.n ? Math.round(RUN.stats.absSum / RUN.stats.n) : 0) + 'ms';
    }""", 'live-update')

# ---------------------------------------------------------------- 5. 다이아몬드 기하·라벨
sub("""  function diamond(cur, base) {
    var cx = 158, cy = 140, R = 92;
    var L = [['🥁', '박자·리듬', 'top'], ['🎤', '랩·플로우', 'right'], ['🎹', '음정·화음', 'bottom'], ['📚', '세계관·꾸준함', 'left']];""",
    """  function diamond(cur, base) {
    var cx = 168, cy = 148, R = 86;
    var L = [['🥁', '박자', 'top'], ['🎤', '랩', 'right'], ['🎹', '음정', 'bottom'], ['📚', '세계관', 'left']];""",
    'dia-geom')

sub("""    var labels = '';
    L.forEach(function (l, k) {
      var a = (-90 + k * 90) * Math.PI / 180;
      var x = cx + Math.cos(a) * (R + 26), y = cy + Math.sin(a) * (R + 26);
      var anchor = k === 0 ? 'middle' : (k === 1 ? 'start' : (k === 2 ? 'middle' : 'end'));
      var dy = k === 0 ? -2 : (k === 2 ? 12 : 4);
      labels += '<text x="' + x.toFixed(1) + '" y="' + (y + dy).toFixed(1) + '" text-anchor="' + anchor +
        '" font-size="11" font-weight="900" fill="#3b2a63">' + l[0] + ' ' + esc(l[1]) + '</text>';
      var v = cur[keys[k]];
      labels += '<text x="' + x.toFixed(1) + '" y="' + (y + dy + 15).toFixed(1) + '" text-anchor="' + anchor +
        '" font-size="13" font-weight="900" fill="#7c3aed">' + v + '<tspan font-size="8" fill="#a79dc2">/100</tspan></text>';
    });""",
    """    var labels = '';
    L.forEach(function (l, k) {
      var x, y, anchor, dy;
      if (k === 0) { x = cx; y = cy - R - 26; anchor = 'middle'; dy = 0; }
      else if (k === 2) { x = cx; y = cy + R + 26; anchor = 'middle'; dy = 12; }
      else if (k === 1) { x = cx + R + 16; y = cy + 4; anchor = 'start'; dy = 0; }
      else { x = cx - R - 16; y = cy + 4; anchor = 'end'; dy = 0; }
      labels += '<text x="' + x.toFixed(1) + '" y="' + (y + dy).toFixed(1) + '" text-anchor="' + anchor +
        '" font-size="11" font-weight="900" fill="#3b2a63">' + l[0] + ' ' + esc(l[1]) + '</text>';
      var v = cur[keys[k]];
      labels += '<text x="' + x.toFixed(1) + '" y="' + (y + dy + 16).toFixed(1) + '" text-anchor="' + anchor +
        '" font-size="13" font-weight="900" fill="#7c3aed">' + v + '<tspan font-size="8" fill="#a79dc2">/100</tspan></text>';
    });""", 'dia-labels')

sub("""    return '<svg viewBox="0 0 316 292" role="img" aria-label="4축 다이아몬드 실력 그래프">' +""",
    """    return '<svg viewBox="0 0 336 306" role="img" aria-label="4축 다이아몬드 실력 그래프">' +""", 'dia-viewbox')

# ---------------------------------------------------------------- 6. 아기 호랑이 아바타
old_tiger = s[s.find("id: 'tiger', name: '아기 호랑이',"):s.find("id: 'rabbit'")]
new_tiger = """id: 'tiger', name: '아기 호랑이',
      svg: '<svg viewBox="0 0 72 72" aria-hidden="true">' +
        '<rect x="1" y="1" width="70" height="70" rx="22" fill="#FFF1E1"/>' +
        '<circle cx="20.6" cy="24.6" r="9" fill="#F7B96E"/><circle cx="51.4" cy="24.6" r="9" fill="#F7B96E"/>' +
        '<circle cx="20.6" cy="24.6" r="4.4" fill="#F6A5A0"/><circle cx="51.4" cy="24.6" r="4.4" fill="#F6A5A0"/>' +
        '<circle cx="36" cy="40.4" r="18.8" fill="#F8BC72"/>' +
        '<path d="M36 22.4c1.6 3.6 1.6 5.6-.1 8.2" stroke="#7A4A1E" stroke-width="2.3" fill="none" stroke-linecap="round"/>' +
        '<path d="M28.6 25.6c1.1 2.6.7 4.8-.7 6.4M43.4 25.6c-1.1 2.6-.7 4.8.7 6.4" stroke="#7A4A1E" stroke-width="2.1" fill="none" stroke-linecap="round"/>' +
        '<path d="M17.6 33.6c2.6 1.2 4.6 1.2 6.6.4M54.4 33.6c-2.6 1.2-4.6 1.2-6.6.4M16.8 40.4c2.4.6 4.2.3 5.8-.4M55.2 40.4c-2.4.6-4.2.3-5.8-.4" stroke="#7A4A1E" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="36" cy="47" rx="10.6" ry="8" fill="#FFF5E8"/>' +
        '<circle cx="29.8" cy="37.8" r="2.5" fill="#3E2A17"/><circle cx="42.2" cy="37.8" r="2.5" fill="#3E2A17"/>' +
        '<circle cx="30.6" cy="37" r=".9" fill="#fff"/><circle cx="43" cy="37" r=".9" fill="#fff"/>' +
        '<path d="M33.9 44.6h4.2l-2.1 2.9z" fill="#D97C6A"/>' +
        '<path d="M36 47.5v2M36 49.5c-1.3 1.5-3.1 1.5-4.2.2M36 49.5c1.3 1.5 3.1 1.5 4.2.2" stroke="#8A5A2B" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="23.4" cy="44.6" rx="3.4" ry="2.2" fill="#F6A5A0" opacity=".5"/>' +
        '<ellipse cx="48.6" cy="44.6" rx="3.4" ry="2.2" fill="#F6A5A0" opacity=".5"/></svg>'
    },
    {
      """
s = s.replace(old_tiger, new_tiger, 1)
print(' · tiger')

io.open(SRC, 'w', encoding='utf-8').write(s)
print('OK %d → %d (+%d)' % (n0, len(s), len(s) - n0))
