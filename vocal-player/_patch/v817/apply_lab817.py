#!/usr/bin/env python3
"""yh-vocal-lab/index.html (잠금 화면) 에 v8.17 패치(테마·라벨 정리·뒤로가기)를 주입한다."""
import json, sys

SRC = sys.argv[1] if len(sys.argv) > 1 else 'soul-v817/yh-vocal-lab/index.html'
OUT = sys.argv[2] if len(sys.argv) > 2 else SRC

s = open(SRC, encoding='utf-8').read()
if 'labVip817' in s:
    print('already patched')
    sys.exit(0)

css = open('work/lab_vip.css', encoding='utf-8').read()
js = open('work/lab817.js', encoding='utf-8').read()
patch = '<style id="labVip817">' + css + '</style>\n<script id="labPatch817">' + js + '</script>'
js_line = json.dumps(patch, ensure_ascii=False).replace('</', '<\\/')

old = '<script src="app.enc.js?v=7.9.2"></script>'
assert old in s, 'app.enc.js script tag not found'
s = s.replace(old, old + '\n<script id="lab817Patch">window.__LAB817PATCH = ' + js_line + ';</script>', 1)

old2 = """  function showApp(html){
    say('열었어요', 'ok');"""
new2 = """  function showApp(html){
    say('열었어요', 'ok');
    /* v8.17 — 화면 정리 패치(테마 · 표준 목소리 카드 · 뒤로가기)를 붙여서 그린다 */
    if (window.__LAB817PATCH) html = html + window.__LAB817PATCH;"""
assert old2 in s
s = s.replace(old2, new2, 1)

s = s.replace('app.enc.js?v=7.9.2', 'app.enc.js?v=8.17', 1)
open(OUT, 'w', encoding='utf-8').write(s)
print('wrote', OUT, len(s))
