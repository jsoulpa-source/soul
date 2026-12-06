#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.0 라이브 검증 — https://jsoulpa-source.github.io/soul/vocal-player/ 390x844
   · buildTag v8.0 · JS 오류 0 · 훈련소/사전 테스트/세계관/레전드 팝업 스크린샷
   · 계획서 경로: browser/yh-studio-v80-trainer-390.png, -test-390.png, -world-390.png, -artist-popup-390.png
"""
import os, random
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright

URL = 'https://jsoulpa-source.github.io/soul/vocal-player/?v=80live%d' % random.randint(1000, 9999)
OUT = '/workspace/browser'
errs = []

def phase(pg, want, limit=18):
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
    pg.goto(URL, wait_until='load')
    pg.wait_for_timeout(1200)
    print('build:', pg.inner_text('#buildTag'))
    print('sw cache:', pg.evaluate("navigator.serviceWorker.controller ? 'controlled' : 'new'"))

    # 자유 연습실 → 랩 박자 훈련소
    pg.click('#modeStudio'); pg.wait_for_timeout(300)
    print('entry:', pg.inner_text('#modeRap .stx').replace('\n', ' | '))
    pg.click('#modeRap'); pg.wait_for_timeout(700)
    print('home:', pg.inner_text('#rapSub'), '|', pg.inner_text('#rflProg'))
    pg.screenshot(path=OUT + '/yh-studio-v80-trainer-390.png')

    # 사전 레벨 판정 테스트 — 화면
    pg.click('#rapHome [data-rfl="test"]'); pg.wait_for_timeout(600)
    pg.screenshot(path=OUT + '/x-v80-test-intro-390.png')
    print('test intro ok:', '사전 레벨 판정 테스트' in pg.inner_text('#rapTest'))

    # 한 단계 실제 실행 (라이브 오디오 확인)
    pg.click('#rapTest [data-rfl="ptstart"]'); pg.wait_for_timeout(500)
    pg.screenshot(path=OUT + '/yh-studio-v80-test-390.png')
    pg.click('#rapTest [data-rfl="ptstep"]'); pg.wait_for_timeout(600)
    ok = phase(pg, '따라 치기', 18)
    taps = pg.evaluate("VP.rap.auto(0)") if ok else 0
    print('live step resp:', ok, '| auto taps:', taps)
    for _ in range(60):
        pg.wait_for_timeout(200)
        if pg.evaluate("document.querySelector('#rflPlay').hidden"):
            break
    print('step back:', pg.inner_text('#rapTest .rap-thd').replace('\n', ' '))
    pg.screenshot(path=OUT + '/x-v80-test-step-done.png')
    pg.evaluate("VP.rap.home()"); pg.wait_for_timeout(500)

    # 세계관 + 레전드
    pg.locator('#rapHome [data-rfl="legends"]').first.click(); pg.wait_for_timeout(900)
    print('world:', pg.evaluate("!document.querySelector('#rapWorld').hidden"),
          '| legend open:', pg.evaluate("document.querySelector('#rflLegend').className"))
    pg.evaluate("document.querySelector('#rflLegend').scrollIntoView({block:'center'})")
    pg.wait_for_timeout(400)
    pg.screenshot(path=OUT + '/yh-studio-v80-world-390.png')
    bad = pg.evaluate("""(() => [...document.querySelectorAll('#rflLegend .rfl-acard img')]
        .filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src))()""")
    print('broken photos:', bad)
    print('photo count:', pg.evaluate("document.querySelectorAll('#rflLegend .rfl-acard img').length"))

    # 팝업
    pg.click('#rflLegend .rfl-acard[data-id="kendrick"]'); pg.wait_for_timeout(700)
    print('popup:', pg.evaluate("!document.querySelector('#rflArt').hidden"),
          '|', pg.inner_text('#rflArtCard h3'),
          '| img:', pg.evaluate("(() => {const i=document.querySelector('#rflArtCard img'); return i ? i.naturalWidth : 0;})()"))
    pg.screenshot(path=OUT + '/yh-studio-v80-artist-popup-390.png')
    pg.click('#rflArtCard [data-rfl="artclose"]'); pg.wait_for_timeout(250)

    # 프로필 연결 확인
    pg.click('#rapProfBtn'); pg.wait_for_timeout(900)
    body = pg.inner_text('#profBody')
    print('profile trainer row:', '랩 박자 훈련소' in body)
    pg.screenshot(path=OUT + '/x-v80-profile-390.png')
    pg.click('#profClose'); pg.wait_for_timeout(400)

    print('--- errors:', len(errs))
    for e in errs[:15]:
        print('   ', e)
    b.close()
