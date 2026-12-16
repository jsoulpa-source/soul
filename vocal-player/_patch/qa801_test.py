#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.0.1 — 사전 레벨 판정 테스트 단계별 결과 · 다시 하기 검증"""
import os, functools, threading, http.server, socketserver, random
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work/soul/vocal-player'
OUT = '/workspace/browser'
PORT = 8242
errs = []


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()


def phase_is(pg, want, limit=40):
    for _ in range(limit):
        try:
            if pg.inner_text('#rflPhase').strip() == want:
                return True
        except Exception:
            pass
        pg.wait_for_timeout(200)
    return False


def run_stage(pg):
    """현재 단계 ▶ 시작 → 따라 치기까지 기다리고 자동 타격 → 결과 카드까지."""
    pg.click('#rapTest [data-rfl="ptstep"]')
    ok = phase_is(pg, '따라 치기', 60)
    if not ok:
        print('   ! phase wait failed; phase=', pg.inner_text('#rflPhase') if pg.query_selector('#rflPhase') else 'n/a')
    pg.evaluate("VP.rap.auto(0)")
    for _ in range(80):
        pg.wait_for_timeout(250)
        if pg.evaluate("() => { const p=document.querySelector('#rflPlay'); return !p || p.hidden; }"):
            break


serve()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                        is_mobile=True, has_touch=True)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
    pg.on('console', lambda m: errs.append('CONSOLE %s: %s' % (m.type, m.text[:200])) if m.type == 'error' else None)
    pg.goto('http://127.0.0.1:%d/index.html?qa=%d' % (PORT, random.randint(1000, 99999)), wait_until='load')
    pg.wait_for_timeout(1200)
    pg.click('#modeStudio'); pg.wait_for_timeout(400)
    pg.click('#modeRap'); pg.wait_for_timeout(800)
    pg.click('#rapHome [data-rfl="test"]'); pg.wait_for_timeout(600)
    pg.click('#rapTest [data-rfl="ptstart"]'); pg.wait_for_timeout(700)
    print('ready:', pg.evaluate("() => document.querySelector('#rapTest').innerText.includes('이 단계 다시 하기')"))
    pg.screenshot(path=OUT + '/x-v801-pt-ready-390.png')

    run_stage(pg)
    pg.wait_for_timeout(600)
    txt = pg.evaluate("() => document.querySelector('#rapTest').innerText")
    print('stage result has 다음 단계:', '다음 단계' in txt, '| has 다시 하기:', '이 단계 다시 하기' in txt)
    print('   text:', txt[:160].replace('\n', ' | '))
    pg.screenshot(path=OUT + '/yh-studio-v801-test-retry-390.png')

    # 다시 하기 → 같은 단계가 다시 (재생 화면)
    pg.click('#rapTest [data-rfl="ptagain"]')
    pg.wait_for_timeout(900)
    print('after 다시 하기 → playing:', pg.evaluate("() => { const p=document.querySelector('#rflPlay'); return p && !p.hidden; }"),
          '| test view:', pg.evaluate("VP.rap.state().view"))
    for _ in range(60):
        pg.wait_for_timeout(250)
        if pg.evaluate("() => { const p=document.querySelector('#rflPlay'); return !p || p.hidden; }"):
            break
    pg.wait_for_timeout(600)
    pg.screenshot(path=OUT + '/x-v801-pt-retried-390.png')

    # 다음 단계 → 2단계 ready
    pg.click('#rapTest [data-rfl="ptnext"]')
    pg.wait_for_timeout(700)
    print('after 다음 단계:', pg.evaluate("() => document.querySelector('#rapTest').innerText.slice(0,60).replace(/\\n/g,' | ')"))
    pg.screenshot(path=OUT + '/x-v801-pt-step2-390.png')
    ctx.close()
    b.close()
print('ERRORS:', len(errs))
for e in errs[:10]:
    print(' ', e)
