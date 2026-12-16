#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.0 QA 2 — 설정 패널 · 싱크 · 패드 탭 · 다음 버튼 · 필터."""
import os, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work/soul/vocal-player'
PORT = 8813
handler = functools.partial(SimpleHTTPRequestHandler, directory=ROOT)
srv = ThreadingHTTPServer(('127.0.0.1', PORT), handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()

errs = []
def wait_phase(pg, want, limit=16):
    for _ in range(limit * 10):
        if pg.inner_text('#rflPhase') == want:
            return True
        pg.wait_for_timeout(100)
    return False

with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
    pg.on('console', lambda m: errs.append('CONSOLE %s: %s' % (m.type, m.text[:200])) if m.type == 'error' else None)
    pg.goto('http://127.0.0.1:%d/index.html?v=q2' % PORT, wait_until='load')
    pg.wait_for_timeout(600)
    pg.click('#modeStudio'); pg.wait_for_timeout(200)
    pg.click('#modeRap'); pg.wait_for_timeout(400)

    # 설정 패널
    pg.click('#rflSetBtn'); pg.wait_for_timeout(300)
    print('settings open:', pg.evaluate("!document.querySelector('#rflSet').hidden"))
    pg.click('#rflBeatSeg button[data-v="trap"]'); pg.wait_for_timeout(200)
    pg.click('#rflGuideSeg button[data-v="pluck"]'); pg.wait_for_timeout(200)
    pg.click('#rflScrollSeg button[data-v="flow"]'); pg.wait_for_timeout(200)
    pg.click('#rflClickBtn'); pg.wait_for_timeout(200)
    print('settings saved:', pg.evaluate("(() => {const d=JSON.parse(localStorage.getItem('yhFlowV80')); return [d.beat,d.guide,d.scroll,d.click];})()"))
    pg.screenshot(path='/workspace/browser/x-qa80-settings.png')
    # 되돌리기
    pg.click('#rflBeatSeg button[data-v="boombap"]'); pg.click('#rflGuideSeg button[data-v="wood"]')
    pg.click('#rflScrollSeg button[data-v="fall"]'); pg.click('#rflClickBtn'); pg.wait_for_timeout(200)

    # 전체 필터 → 중간 테스트 카드 확인
    pg.click('#rflChips button[data-v="0"]'); pg.wait_for_timeout(300)
    print('all patterns:', pg.evaluate("document.querySelectorAll('#rflList .rfl-p').length"),
          'tests:', pg.evaluate("document.querySelectorAll('#rflList .rfl-t').length"),
          'lv heads:', pg.evaluate("[...document.querySelectorAll('#rflList .rfl-lvhead b')].map(e=>e.textContent)"))
    pg.click('#rflChips button[data-v="1"]'); pg.wait_for_timeout(200)

    # 패드 탭(사람처럼 클릭) — 판정 문구가 떠야 함
    pg.click('#rflList .rfl-p[data-id="p02"]'); pg.wait_for_timeout(400)
    ok = wait_phase(pg, '따라 치기', 16)
    print('resp:', ok)
    pg.click('#rflPad')
    pg.wait_for_timeout(120)
    print('judge text:', pg.inner_text('#rflJudge').replace('\n', ' '))
    pg.evaluate("VP.rap.auto(10)")
    pg.wait_for_timeout(2500)
    for _ in range(40):
        if pg.evaluate("!document.querySelector('#rflRes').hidden"):
            break
        pg.wait_for_timeout(200)
    print('result:', pg.evaluate("!document.querySelector('#rflRes').hidden"))
    print('head:', pg.inner_text('#rflRes .rfl-hero-res').replace('\n', ' | ')[:150])
    # 다음 버튼
    nx = pg.evaluate("(() => {const q=document.querySelector('#rflRes [data-rfl=next]'); return q? q.textContent.trim():'none';})()")
    print('next btn:', nx)
    if nx != 'none':
        pg.click('#rflRes [data-rfl="next"]'); pg.wait_for_timeout(700)
        print('next pattern:', pg.inner_text('#rflPName'), '| playing:', pg.evaluate("VP.rap.state().playing"))
        pg.evaluate("VP.rap.stop()"); pg.wait_for_timeout(300)
        print('play hidden after stop:', pg.evaluate("document.querySelector('#rflPlay').hidden"))

    # 싱크 화면
    pg.evaluate("VP.rap.home()"); pg.wait_for_timeout(400)
    if pg.evaluate("document.querySelector('#rflSet').hidden"):
        pg.click('#rflSetBtn'); pg.wait_for_timeout(250)
    pg.click('#rflSet [data-rfl="sync"]'); pg.wait_for_timeout(400)
    print('sync open:', pg.evaluate("!document.querySelector('#rflSync').hidden"))
    pg.screenshot(path='/workspace/browser/x-qa80-sync.png')
    pg.click('#rflSyncGo'); pg.wait_for_timeout(1200)
    print('sync running big:', pg.inner_text('#rflSyncBig').replace('\n', ' ')[:60])
    pg.screenshot(path='/workspace/browser/x-qa80-sync-run.png')
    # 카운트 뒤 6번 탭
    pg.wait_for_timeout(2600)
    for i in range(6):
        pg.click('#rflSyncPad')
        pg.wait_for_timeout(600)
    pg.wait_for_timeout(1500)
    print('sync result:', pg.inner_text('#rflSyncBig').replace('\n', ' ')[:80])
    print('sync key:', pg.evaluate("localStorage.getItem('yhRapSyncMs')"))
    pg.screenshot(path='/workspace/browser/x-qa80-sync-done.png')
    pg.click('#rflSyncGo'); pg.wait_for_timeout(300)
    print('sync closed:', pg.evaluate("document.querySelector('#rflSync').hidden"))

    # 뒤로가기(안드로이드 ◀) — 재생 중 한 번
    pg.click('#rflList .rfl-p[data-id="p01"]'); pg.wait_for_timeout(500)
    print('view for nav:', pg.evaluate("YHNav.key()"))
    pg.go_back(); pg.wait_for_timeout(600)
    print('after back — key:', pg.evaluate("YHNav.key()"), '| play hidden:', pg.evaluate("document.querySelector('#rflPlay').hidden"))

    print('errors:', len(errs))
    for e in errs[:12]:
        print('  ', e)
    b.close()
srv.shutdown()
