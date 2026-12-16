#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.0.1 — 회귀: 화음 레슨 하단 바는 그대로 동작하는지"""
import os, functools, threading, http.server, socketserver, random
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work/soul/vocal-player'
PORT = 8244
errs = []


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()


serve()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
    pg.on('console', lambda m: errs.append('CONSOLE %s: %s' % (m.type, m.text[:200])) if m.type == 'error' else None)
    pg.goto('http://127.0.0.1:%d/index.html?qa=%d' % (PORT, random.randint(1000, 99999)), wait_until='load')
    pg.wait_for_timeout(1200)
    pg.click('#modeDaily'); pg.wait_for_timeout(500)
    pg.click('.dl-tab[data-track="harmony"]'); pg.wait_for_timeout(400)
    pg.click('#dlList [data-open="1"]'); pg.wait_for_timeout(500)
    pg.click('#dlsStart'); pg.wait_for_timeout(1400)
    print('harmony bar hidden?', pg.evaluate("() => document.querySelector('#dlBar').hidden"),
          '| title:', pg.evaluate("() => document.querySelector('#dlBarTitle').textContent"))
    pg.screenshot(path='/workspace/browser/x-v801-harmony-dock-390.png')
    pg.click('#dlBarDone'); pg.wait_for_timeout(900)
    print('after ✓ 완료 → daily visible:', pg.evaluate("() => !document.querySelector('#dailyRoot').hidden"),
          '| done:', pg.evaluate("() => JSON.parse(localStorage.getItem('yhDailyV6')).harmony"))
    ctx.close()
    b.close()
print('ERRORS:', len(errs))
for e in errs[:8]:
    print(' ', e)
