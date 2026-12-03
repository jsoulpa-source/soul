#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.0 QA 3 — 화면 모양 확인용 스크린샷 (홈/설정/테스트 소개/싱크/세계관 상단)."""
import os, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work/soul/vocal-player'
PORT = 8814
handler = functools.partial(SimpleHTTPRequestHandler, directory=ROOT)
srv = ThreadingHTTPServer(('127.0.0.1', PORT), handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()

errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
    pg.on('console', lambda m: errs.append('CONSOLE %s: %s' % (m.type, m.text[:160])) if m.type == 'error' else None)
    pg.goto('http://127.0.0.1:%d/index.html?v=q3' % PORT, wait_until='load')
    pg.wait_for_timeout(600)
    pg.click('#modeStudio'); pg.wait_for_timeout(200)
    pg.click('#modeRap'); pg.wait_for_timeout(400)
    pg.screenshot(path='/workspace/browser/x3-home-top.png')

    # 테스트 소개 (인라인 b 확인)
    pg.click('#rapHome [data-rfl="test"]'); pg.wait_for_timeout(400)
    pg.screenshot(path='/workspace/browser/x3-test-intro.png')
    pg.click('#rapTest [data-rfl="ptstart"]'); pg.wait_for_timeout(300)
    pg.screenshot(path='/workspace/browser/x3-test-step1.png')
    pg.evaluate("VP.rap.home()"); pg.wait_for_timeout(400)

    # 싱크
    if pg.evaluate("document.querySelector('#rflSet').hidden"):
        pg.click('#rflSetBtn'); pg.wait_for_timeout(250)
    pg.click('#rflSet [data-rfl="sync"]'); pg.wait_for_timeout(300)
    pg.screenshot(path='/workspace/browser/x3-sync.png')
    pg.click('#rflSyncGo'); pg.wait_for_timeout(1500)
    pg.screenshot(path='/workspace/browser/x3-sync-run.png')
    pg.click('#rflSyncGo'); pg.wait_for_timeout(300)
    pg.click('#rflSync [data-rfl="syncclose"]'); pg.wait_for_timeout(300)
    if not pg.evaluate("document.querySelector('#rflSet').hidden"):
        pg.click('#rflSetBtn'); pg.wait_for_timeout(200)

    # 세계관 상단
    pg.locator('#rapHome [data-rfl="world"]').first.click(); pg.wait_for_timeout(400)
    pg.screenshot(path='/workspace/browser/x3-world-top.png')
    pg.evaluate("document.querySelector('#rapBody').scrollTop = 0")
    pg.wait_for_timeout(200)
    pg.screenshot(path='/workspace/browser/x3-world-top2.png')
    # 계보 아래 레전드
    pg.click('#rflLegend .rfl-acc-h'); pg.wait_for_timeout(300)
    pg.evaluate("document.querySelector('#rflLegend').scrollIntoView({block:'start'})"); pg.wait_for_timeout(300)
    pg.screenshot(path='/workspace/browser/x3-legends.png')
    print('errors:', errs)
    b.close()
srv.shutdown()
