#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.0 로컬 QA — 랩 박자 훈련소 (http 로 띄우고 390x844 로 확인)."""
import os, sys, threading, functools
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work/soul/vocal-player'
PORT = 8812
handler = functools.partial(SimpleHTTPRequestHandler, directory=ROOT)
srv = ThreadingHTTPServer(('127.0.0.1', PORT), handler)
srv.RequestHandlerClass.log_message = lambda *a, **k: None
threading.Thread(target=srv.serve_forever, daemon=True).start()

errs = []
def wait_phase(pg, want, limit=12):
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
    pg.goto('http://127.0.0.1:%d/index.html?v=qa80b' % PORT, wait_until='load')
    pg.wait_for_timeout(700)
    print('build:', pg.inner_text('#buildTag'))

    pg.click('#modeStudio'); pg.wait_for_timeout(250)
    print('entry card:', pg.inner_text('#modeRap .stx').replace('\n', ' | '))
    pg.click('#modeRap'); pg.wait_for_timeout(500)
    print('rap visible:', pg.evaluate("!document.querySelector('#rapRoot').hidden"))
    print('lv card:', pg.inner_text('#rflLvCard').replace('\n', ' | ')[:120])
    print('cards Lv1:', pg.evaluate("document.querySelectorAll('#rflList .rfl-p').length"),
          'tests:', pg.evaluate("document.querySelectorAll('#rflList .rfl-t').length"),
          'svg:', pg.evaluate("document.querySelectorAll('#rflList svg.mini-svg').length"))
    print('chip 전체 →', end=' ')
    pg.click('#rflChips button[data-v="0"]'); pg.wait_for_timeout(300)
    print(pg.evaluate("document.querySelectorAll('#rflList .rfl-p').length"), 'patterns,',
          pg.evaluate("document.querySelectorAll('#rflList .rfl-t').length"), 'tests')
    pg.click('#rflChips button[data-v="1"]'); pg.wait_for_timeout(200)
    pg.screenshot(path='/workspace/browser/x-qa80-home.png', full_page=False)

    # ---- 패턴 실행 + 자동 타격
    pg.click('#rflList .rfl-p[data-id="p01"]'); pg.wait_for_timeout(500)
    print('play:', pg.evaluate("VP.rap.state().view"), pg.inner_text('#rflPName'))
    ok = wait_phase(pg, '따라 치기', 14)
    print('resp phase reached:', ok)
    pg.screenshot(path='/workspace/browser/x-qa80-play-resp.png')
    n = pg.evaluate("VP.rap.auto(0)")
    print('auto taps queued:', n)
    pg.wait_for_timeout(2200)
    print('result:', pg.evaluate("!document.querySelector('#rflRes').hidden"))
    print('result head:', pg.inner_text('#rflRes .rfl-hero-res').replace('\n', ' | ')[:170])
    print('again btn:', pg.evaluate("document.querySelector('#rflRes [data-rfl=\"retry\"]').textContent.trim()"))
    pg.screenshot(path='/workspace/browser/x-qa80-result.png')
    pg.click('#rflRes [data-rfl="close"]'); pg.wait_for_timeout(500)
    print('after close — play hidden:', pg.evaluate("document.querySelector('#rflPlay').hidden"),
          '| progress:', pg.inner_text('#rflProg'))

    # ---- 세계관
    pg.locator('#rapHome [data-rfl="world"]').first.click(); pg.wait_for_timeout(500)
    print('world:', pg.evaluate("!document.querySelector('#rapWorld').hidden"),
          'tl:', pg.evaluate("document.querySelectorAll('#rapWorld .rap-tlrow').length"),
          'elems:', pg.evaluate("document.querySelectorAll('#rapWorld .rfl-4c').length"),
          'lines:', pg.evaluate("document.querySelectorAll('#rapWorld .rap-line').length"))
    pg.click('#rflLegend .rfl-acc-h'); pg.wait_for_timeout(350)
    print('accordion:', pg.evaluate("document.querySelector('#rflLegend').className"),
          '| artists:', pg.evaluate("document.querySelectorAll('#rflLegend .rfl-acard').length"))
    pg.screenshot(path='/workspace/browser/x-qa80-world.png', full_page=False)
    imgs = pg.evaluate("""(() => [...document.querySelectorAll('#rflLegend .rfl-acard img')]
        .map(i => [i.alt, i.naturalWidth]))()""")
    print('imgs:', imgs)
    pg.click('#rflLegend .rfl-acard[data-id="nas"]'); pg.wait_for_timeout(400)
    print('popup:', pg.evaluate("!document.querySelector('#rflArt').hidden"),
          '|', pg.inner_text('#rflArtCard h3'),
          '| imgw:', pg.evaluate("(() => {const i=document.querySelector('#rflArtCard img'); return i?i.naturalWidth:0;})()"))
    pg.screenshot(path='/workspace/browser/x-qa80-popup.png')
    pg.click('#rflArtCard [data-rfl="artclose"]'); pg.wait_for_timeout(200)
    # biggie (사진 없음 → 배지 대체)
    pg.click('#rflLegend .rfl-acard[data-id="biggie"]'); pg.wait_for_timeout(300)
    print('biggie fallback:', pg.evaluate("document.querySelector('#rflArtCard .rfl-am-ph').className"),
          '| img?', pg.evaluate("!!document.querySelector('#rflArtCard img')"))
    pg.screenshot(path='/workspace/browser/x-qa80-popup-biggie.png')
    pg.click('#rflArtCard [data-rfl="artclose"]'); pg.wait_for_timeout(200)

    # ---- 프로필
    pg.click('#rapProfBtn'); pg.wait_for_timeout(800)
    print('profile:', pg.evaluate("!document.querySelector('#profRoot').hidden"),
          '| trainer row:', '랩 박자 훈련소' in pg.inner_text('#profBody'))
    pg.screenshot(path='/workspace/browser/x-qa80-profile.png')
    pg.click('#profClose'); pg.wait_for_timeout(400)

    # ---- 사전 레벨 테스트 (5단계 전부)
    if pg.evaluate("!document.querySelector('#rapHome').hidden") is False:
        if pg.evaluate("!document.querySelector('#rapWorld').hidden"):
            pg.click('#rapWorld [data-rfl="worldback"]'); pg.wait_for_timeout(400)
    pg.click('#rapHome [data-rfl="test"]'); pg.wait_for_timeout(400)
    print('test view:', pg.evaluate("!document.querySelector('#rapTest').hidden"))
    pg.screenshot(path='/workspace/browser/x-qa80-test.png')
    pg.click('#rapTest [data-rfl="ptstart"]'); pg.wait_for_timeout(400)
    for step in range(5):
        pg.click('#rapTest [data-rfl="ptstep"]'); pg.wait_for_timeout(500)
        print('  step', step + 1, '|', pg.inner_text('#rflPName'), '|', pg.evaluate("VP.rap.state().view"))
        if step == 0:
            pg.screenshot(path='/workspace/browser/x-qa80-test-play.png')
        ok = wait_phase(pg, '따라 치기', 16)
        n = pg.evaluate("VP.rap.auto(0)")
        print('   resp:', ok, '| taps:', n)
        for _ in range(90):
            pg.wait_for_timeout(200)
            if pg.evaluate("document.querySelector('#rflPlay').hidden"):
                break
        print('   back to test:', pg.inner_text('#rapTest .rap-thd').replace('\n', ' '))
    pg.wait_for_timeout(500)
    print('test result:', pg.inner_text('#rapTest .rap-result').replace('\n', ' | ')[:200])
    print('place:', pg.evaluate("JSON.parse(localStorage.getItem('yhFlowV80')).place"))
    pg.screenshot(path='/workspace/browser/x-qa80-test-result.png')
    pg.click('#rapTest [data-rfl="ptgo"]'); pg.wait_for_timeout(600)
    print('after 시작:', pg.evaluate("VP.rap.state().view"), '|', pg.inner_text('#rflPName'),
          '| filter:', pg.evaluate("JSON.parse(localStorage.getItem('yhFlowV80')).filter"))
    pg.evaluate("VP.rap.stop()")
    pg.wait_for_timeout(300)

    # ---- 싱크 화면
    pg.click('#rapHomeBtn') if False else None
    print('errors:', len(errs))
    for e in errs[:15]:
        print('  ', e)
    b.close()
srv.shutdown()
