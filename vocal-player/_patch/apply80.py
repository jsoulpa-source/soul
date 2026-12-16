#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.0 스플라이스 — 랩 아카데미 → 랩 박자 훈련소 교체, OTL 제거, 프로필·코인 연결."""
import io, os, re, sys

ROOT = '/workspace/work/soul/vocal-player'
HTML = os.path.join(ROOT, 'index.html')
PATCH = os.path.join(ROOT, '_patch')

src = io.open(HTML, encoding='utf-8').read()
orig_len = len(src)

css = io.open(os.path.join(PATCH, 'v80.css'), encoding='utf-8').read()
body = io.open(os.path.join(PATCH, 'v80.html'), encoding='utf-8').read()
js = io.open(os.path.join(PATCH, 'v80.js'), encoding='utf-8').read()

def cut(a_marker, b_marker, text, keep_b=True):
    a = text.find(a_marker)
    assert a >= 0, 'start not found: %s' % a_marker[:40]
    b = text.find(b_marker, a + len(a_marker))
    assert b >= 0, 'end not found: %s' % b_marker[:40]
    return text[:a] + (text[b:] if keep_b else text[b + len(b_marker):])

# ---------- 1) OTL 데이터 블록 제거 ----------
otl_a = '<!-- ===================== v7.4 · 프로필 · OTL 실전 미션 · 뒤로가기 ===================== -->'
i = src.find(otl_a)
assert i >= 0
j = src.find('window.__OTL74=', i)
assert j >= 0
k = src.find('</script>', j)
assert k >= 0
src = src[:i] + src[k + len('</script>'):]

# ---------- 2) OTL 스크립트 제거 ----------
m = src.find('   v7.4 · 🏆 루피 〈OTL〉 실전 미션')
assert m >= 0
s = src.rfind('<script>', 0, m)
assert s >= 0
sig = src.find('window.YHOtl = {', m)
assert sig >= 0
e = src.find('</script>', sig)
assert e >= 0
src = src[:s] + src[e + len('</script>'):]

# ---------- 3) 랩 아카데미 블록 → 랩 박자 훈련소 ----------
A = '  <!-- ===================== v7.3 · 🎤 랩 아카데미 ===================== -->'
B = '<!-- ===================== v6.1 · 🔐 VIP 비밀 발성 연구실'
a = src.find(A)
assert a >= 0
b = src.find(B, a)
assert b >= 0
new_block = (
    '  <!-- ===================== v8.0 · 🥁 랩 박자 훈련소 (김민정 님) ===================== -->\n'
    '<style>\n' + css.rstrip() + '\n</style>\n\n' + body.rstrip() + '\n\n<script>\n' + js.rstrip() + '\n</script>\n\n'
)
src = src[:a] + new_block + src[b:]

# ---------- 4) 문서 텍스트 ----------
def rep(old, new, n=1):
    global src
    assert src.count(old) >= 1, 'not found: %s' % old[:70]
    src = src.replace(old, new, n)

rep('<span class="buildtag" id="buildTag">v7.5</span>', '<span class="buildtag" id="buildTag">v8.0</span>')
rep('<span class="stx"><b>랩 아카데미 <span class="sbadge">NEW</span></b><span>입장 테스트 · 6단계 래퍼 실전 리듬 · 한·영 랩</span></span>',
    '<span class="stx"><b>랩 박자 훈련소 <span class="sbadge">NEW</span></b><span>사전 레벨 테스트 · 리듬 22개 · 힙합 세계관</span></span>')
rep('<div class="hm-foot">v7.5 · 📱 풀스크린 집중 모드 · 🎯 싱크 · 🟢/🔴 타임라인 · 🛍️ 샵 · 🔒 잠금화면 컨트롤</div>',
    '<div class="hm-foot">v8.0 · 🥁 랩 박자 훈련소 · 🎯 사전 레벨 테스트 · 🎤 레전드 아티스트 · 🌍 힙합 세계관</div>')
rep("        else if (p[1] === 'otl') VP.rap.view('otl');\n", '')

# ---------- 5) 프로필: 새 훈련소 기록 읽기 ----------
rep("  var NS = ['yhDailyV6', 'yhRapV73', 'yhFavV72', 'vpRhythmV24', 'yhOtlV74'];",
    "  var NS = ['yhDailyV6', 'yhRapV73', 'yhFavV72', 'vpRhythmV24', 'yhOtlV74', 'yhFlowV80'];")

old_readrap = """  function readRap() {
    var o = readJSON('yhRapV73') || {};
    var train = 0, lyric = 0, bestTap = 0, bestEar = 0;
    var d = o.done || {};
    Object.keys(d).forEach(function (k) {
      ['tap', 'lyric', 'ear'].forEach(function (m) {
        if (d[k] && d[k][m]) { train++; if (m === 'lyric') lyric++; }
      });
    });
    var sc = o.sc || {};
    Object.keys(sc).forEach(function (k) {
      var x = sc[k] || {};
      if (+x.tap > bestTap) bestTap = +x.tap;
      if (+x.ear > bestEar) bestEar = +x.ear;
    });
    var place = o.place || null;
    return {
      train: Math.min(18, train), lyric: Math.min(18, lyric),
      lv: place ? clamp(place.lv, 1, 6) : 0,
      ms: place ? clamp(place.ms, 0, 999) : 0,
      bestTap: clamp(bestTap, 0, 100), bestEar: clamp(bestEar, 0, 100), tested: !!place
    };
  }"""
new_readrap = """  /* v8.0 · 🥁 랩 박자 훈련소 (yhFlowV80) 기록 */
  function readFlow() {
    var o = readJSON('yhFlowV80') || {};
    var st = o.st || {}, pats = 0, tests = 0, stars = 0, best = 0;
    Object.keys(st).forEach(function (k) {
      var r = st[k] || {};
      if (!r.stars) return;
      if (k.charAt(0) === 't') tests++; else pats++;
      stars += Math.min(3, +r.stars || 0);
      if (+r.best > best) best = +r.best;
    });
    return {
      pats: pats, tests: tests, stars: stars, best: clamp(best, 0, 100),
      lv: o.place ? clamp(o.place.lv, 1, 3) : 0,
      ms: o.place ? clamp(o.place.ms, 0, 999) : 999,
      placed: !!o.place
    };
  }
  function readRap() {
    var o = readJSON('yhRapV73') || {};
    var train = 0, lyric = 0, bestTap = 0, bestEar = 0;
    var d = o.done || {};
    Object.keys(d).forEach(function (k) {
      ['tap', 'lyric', 'ear'].forEach(function (m) {
        if (d[k] && d[k][m]) { train++; if (m === 'lyric') lyric++; }
      });
    });
    var sc = o.sc || {};
    Object.keys(sc).forEach(function (k) {
      var x = sc[k] || {};
      if (+x.tap > bestTap) bestTap = +x.tap;
      if (+x.ear > bestEar) bestEar = +x.ear;
    });
    var place = o.place || null;
    var fl = readFlow();
    var lvOld = place ? clamp(place.lv, 1, 6) : 0;
    var lvNew = fl.lv ? fl.lv * 2 : 0;                 /* LV.1~3 → 6축 눈금으로 */
    var ms = 999;
    if (place) ms = Math.min(ms, clamp(place.ms, 0, 999));
    if (fl.placed) ms = Math.min(ms, fl.ms);
    return {
      train: Math.min(18, Math.max(train, fl.pats + fl.tests)), lyric: Math.min(18, lyric),
      lv: Math.max(lvOld, lvNew),
      ms: ms === 999 ? 0 : ms,
      bestTap: Math.max(clamp(bestTap, 0, 100), fl.best), bestEar: clamp(bestEar, 0, 100),
      tested: !!(place || fl.placed)
    };
  }"""
rep(old_readrap, new_readrap)

# 코인 — 랩 박자 훈련소 몫 추가
old_coin = """    var otl = readJSON('yhOtlV74') || {};"""
new_coin = """    var flow = readJSON('yhFlowV80') || {};
    var fst = flow.st || {}, fn = 0, fstars = 0;
    Object.keys(fst).forEach(function (k) {
      var r = fst[k] || {};
      if (!r.stars) return;
      fn += (k.charAt(0) === 't') ? 2 : 1;              /* 콤보 테스트 = 패턴 2개 몫 */
      fstars += Math.min(3, +r.stars || 0);
    });
    n += fn * 9 + fstars * 2;                           /* 랩 박자 훈련소 — 패턴 9 · 별 2 */
    if (flow.place) n += 20;                            /* 사전 레벨 테스트 완료 */
    var otl = readJSON('yhOtlV74') || {};"""
rep(old_coin, new_coin)

rep("'<p class=\"shop-hint\">🎵 코인은 랩 아카데미 훈련 · OTL 원테이크 · 데일리 레슨으로 쌓여요.<br>' +",
    "'<p class=\"shop-hint\">🎵 코인은 랩 박자 훈련소 · 사전 레벨 테스트 · 데일리 레슨으로 쌓여요.<br>' +")
rep("      row('🎤', '랩 아카데미', '현재 레벨 LV.' + (rap.lv || 1) + ' · 훈련 ' + rap.train + '/18', rap.tested ? '±' + rap.ms + 'ms' : '테스트 전') +",
    "      row('🥁', '랩 박자 훈련소', '시작 레벨 LV.' + Math.ceil((rap.lv || 2) / 2) + ' · 완료 ' + rap.train + '/27', rap.tested ? '±' + rap.ms + 'ms' : '테스트 전') +")

io.open(HTML, 'w', encoding='utf-8').write(src)
print('ok  %d → %d chars (%.1fKB)' % (orig_len, len(src), len(src) / 1024.0))
