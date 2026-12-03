#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.0 최종 라이브 검증 + 계획서 스크린샷"""
import os, random
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright

URL = 'https://jsoulpa-source.github.io/soul/vocal-player/?v=final%d' % random.randint(10000, 99999)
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

    pg.click('#modeStudio'); pg.wait_for_timeout(300)
    pg.click('#modeRap'); pg.wait_for_timeout(700)
    pg.screenshot(path=OUT + '/yh-studio-v80-trainer-390.png')

    # 패턴 실행 화면 (따라 치기 순간)
    pg.click('#rflList .rfl-p[data-id="p04"]'); pg.wait_for_timeout(400)
    phase(pg, '따라 치기', 18)
    pg.wait_for_timeout(350)
    pg.screenshot(path=OUT + '/x-v80-play-390.png')
    pg.evaluate("VP.rap.auto(0)")
    for _ in range(50):
        pg.wait_for_timeout(200)
        if pg.evaluate("!document.querySelector('#rflRes').hidden"):
            break
    print('result:', pg.inner_text('#rflRes .rfl-hero-res').replace('\n', ' | ')[:120])
    pg.screenshot(path=OUT + '/x-v80-result-390.png')
    pg.click('#rflRes [data-rfl="close"]'); pg.wait_for_timeout(500)

    # 사전 레벨 테스트
    pg.click('#rapHome [data-rfl="test"]'); pg.wait_for_timeout(500)
    pg.screenshot(path=OUT + '/x-v80-test-intro-390.png')
    pg.click('#rapTest [data-rfl="ptstart"]'); pg.wait_for_timeout(500)
    pg.screenshot(path=OUT + '/yh-studio-v80-test-390.png')

    # 2단계까지 진행해서 계획표 확인
    for i in range(2):
        pg.click('#rapTest [data-rfl="ptstep"]'); pg.wait_for_timeout(500)
        phase(pg, '따라 치기', 18)
        pg.evaluate("VP.rap.auto(0)")
        for _ in range(50):
            pg.wait_for_timeout(200)
            if pg.evaluate("document.querySelector('#rflPlay').hidden"):
                break
    pg.screenshot(path=OUT + '/x-v80-test-step2-390.png')
    pg.evaluate("VP.rap.home()"); pg.wait_for_timeout(500)

    # 세계관 (상단)
    pg.locator('#rapHome [data-rfl="world"]').first.click(); pg.wait_for_timeout(700)
    pg.screenshot(path=OUT + '/x-v80-world-top-390.png')
    # 레전드 펼치고
    pg.click('#rflLegend .rfl-acc-h'); pg.wait_for_timeout(500)
    pg.evaluate("document.querySelector('#rflLegend').scrollIntoView({block:'start'})")
    pg.wait_for_timeout(400)
    pg.screenshot(path=OUT + '/yh-studio-v80-world-390.png')
    # 팝업
    pg.click('#rflLegend .rfl-acard[data-id="rakim"]'); pg.wait_for_timeout(700)
    pg.screenshot(path=OUT + '/yh-studio-v80-artist-popup-390.png')
    print('popup:', pg.inner_text('#rflArtCard h3'),
          '| img:', pg.evaluate("(() => {const i=document.querySelector('#rflArtCard img'); return i ? i.naturalWidth : 0;})()"))
    pg.click('#rflArtCard [data-rfl="artclose"]'); pg.wait_for_timeout(250)
    print('broken imgs:', pg.evaluate("""(() => [...document.querySelectorAll('#rflLegend .rfl-acard img')]
        .filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src))()"""))

    print('errors:', len(errs))
    for e in errs[:10]:
        print('  ', e)
    b.close()
