#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.0.1 — _patch/v80.{css,html,js} 를 index.html 안의 v8.0 블록에 다시 끼워 넣는다."""
import io, os

ROOT = '/workspace/work/soul/vocal-player'
HTML = os.path.join(ROOT, 'index.html')
P = os.path.join(ROOT, '_patch')

src = io.open(HTML, encoding='utf-8').read()
css = io.open(os.path.join(P, 'v80.css'), encoding='utf-8').read()
body = io.open(os.path.join(P, 'v80.html'), encoding='utf-8').read()
js = io.open(os.path.join(P, 'v80.js'), encoding='utf-8').read()

A = '  <!-- ===================== v8.0 · 🥁 랩 박자 훈련소 (김민정 님) ===================== -->'
B = '<!-- ===================== v6.1 · 🔐 VIP 비밀 발성 연구실'
a = src.find(A)
assert a >= 0
b = src.find(B, a)
assert b >= 0

new_block = (A + '\n<style>\n' + css.rstrip() + '\n</style>\n\n' + body.rstrip() +
             '\n\n<script>\n' + js.rstrip() + '\n</script>\n\n')
out = src[:a] + new_block + src[b:]
io.open(HTML, 'w', encoding='utf-8').write(out)
print('ok %d -> %d chars (%.1fKB)' % (len(src), len(out), len(out) / 1024.0))
