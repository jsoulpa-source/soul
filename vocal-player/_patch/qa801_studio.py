#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.0.1 — 자유 연습실(studio-open) 홈 회귀 확인"""
import os, random
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright

BASE = 'https://jsoulpa-source.github.io/soul/vocal-player/'
errs = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h, tag) in [(390, 844, '390'), (768, 1024, 'fold')]:
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, is_mobile=(w < 500), has_touch=True)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE %s: %s' % (m.type, m.text[:200])) if m.type == 'error' else None)
        pg.goto(BASE + '?qa=%d' % random.randint(1000, 999999), wait_until='load')
        pg.wait_for_timeout(1500)
        pg.click('#modeStudio')
        pg.wait_for_timeout(700)
        print(tag, pg.evaluate("""() => {
          const h=document.querySelector('#homeScreen'), s=document.querySelector('#studioView');
          const r=s.getBoundingClientRect();
          return {studioTop: Math.round(r.top), studioH: Math.round(r.height), scrollTop: h.scrollTop, scrollH: h.scrollHeight};
        }"""))
        pg.screenshot(path='/workspace/browser/x-live-studio-%s.png' % tag)
        ctx.close()
    b.close()
print('ERRORS:', len(errs))
for e in errs[:6]:
    print(' ', e)
