#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.0.1 — 사전 레벨 테스트 5단계 끝까지 (결과 화면·에러 확인)"""
import os, functools, threading, http.server, socketserver, random
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work/soul/vocal-player'
OUT = '/workspace/browser'
PORT = 8243
errs = []


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()


def phase_is(pg, want, limit=60):
    for _ in range(limit):
        try:
            if pg.inner_text('#rflPhase').strip() == want:
                return True
        except Exception:
            pass
        pg.wait_for_timeout(200)
    return False


def run_stage(pg):
    pg.click('#rapTest [data-rfl="ptstep"]')
    phase_is(pg, '따라 치기', 80)
    pg.evaluate("VP.rap.auto(0)")
    for _ in range(100):
        pg.wait_for_timeout(250)
        if pg.evaluate("() => { const p=document.querySelector('#rflPlay'); return !p || p.hidden; }"):
            break


serve()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
    pg.on('console', lambda m: errs.append('CONSOLE %s: %s' % (m.type, m.text[:200])) if m.type == 'error' else None)
    pg.goto('http://127.0.0.1:%d/index.html?qa=%d' % (PORT, random.randint(1000, 99999)), wait_until='load')
    pg.wait_for_timeout(1200)
    pg.click('#modeStudio'); pg.wait_for_timeout(400)
    pg.click('#modeRap'); pg.wait_for_timeout(800)
    pg.click('#rapHome [data-rfl="test"]'); pg.wait_for_timeout(600)
    pg.click('#rapTest [data-rfl="ptstart"]'); pg.wait_for_timeout(600)
    for i in range(5):
        run_stage(pg)
        pg.wait_for_timeout(500)
        txt = pg.evaluate("() => document.querySelector('#rapTest').innerText")
        print('stage', i + 1, 'ok:', '이 단계 정확도' in txt, '| next label 있음:', '다음 단계' in txt or '결과 보기' in txt)
        pg.click('#rapTest [data-rfl="ptnext"]')
        pg.wait_for_timeout(700)
    txt = pg.evaluate("() => document.querySelector('#rapTest').innerText")
    print('FINAL:', txt[:220].replace('\n', ' | '))
    pg.screenshot(path=OUT + '/x-v801-pt-final-390.png')
    print('place:', pg.evaluate("() => window.VP.rap.state().place"))
    ctx.close()
    b.close()
print('ERRORS:', len(errs))
for e in errs[:10]:
    print(' ', e)
