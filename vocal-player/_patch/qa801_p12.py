#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import os, random
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright
BASE = 'https://jsoulpa-source.github.io/soul/vocal-player/'
errs = []
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
    pg.goto(BASE + '?qa=%d' % random.randint(1000, 999999), wait_until='load')
    pg.wait_for_timeout(1500)
    pg.click('#modeDaily'); pg.wait_for_timeout(600)
    pg.click('#dlList [data-open="1"]'); pg.wait_for_timeout(500)
    pg.click('#dlsStart'); pg.wait_for_timeout(1300)
    pg.screenshot(path='/workspace/browser/x-live-rhythm1-390.png')
    print('bar hidden', pg.evaluate("() => document.querySelector('#dlBar').hidden"))
    pg.click('#rtP1Next'); pg.wait_for_timeout(800)
    pg.screenshot(path='/workspace/browser/x-live-rhythm2-390.png')
    ctx.close(); b.close()
print('ERRORS:', len(errs))
