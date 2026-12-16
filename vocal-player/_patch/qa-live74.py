#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v7.4 라이브 검증 — https://jsoulpa-source.github.io/soul/vocal-player/ 390x844
   계획서에 적힌 그대로: 프로필 → 아바타 → 다이아몬드(점선+보라) → 랩/데일리 후 확장 →
   랩 아카데미 → OTL 미션 → 두 파트 탭 채점 → JS 오류 0
   스크린샷: browser/yh-studio-v74-profile-390.png, browser/yh-studio-v74-otl-390.png
"""
import os, sys
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright

URL = 'https://jsoulpa-source.github.io/soul/vocal-player/?v=74live'
OUT = '/workspace/browser'
errs = []

with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
    pg.on('console', lambda m: errs.append('CONSOLE %s: %s' % (m.type, m.text[:160])) if m.type == 'error' else None)
    pg.goto(URL, wait_until='load')
    pg.wait_for_timeout(900)
    print('build', pg.inner_text('#buildTag'))
    print('live v74 keys', pg.evaluate("!!(window.YHProfile&&window.YHOtl&&window.YHNav)"))

    # 1) 프로필 열기
    pg.click('#hmProf')
    pg.wait_for_timeout(600)
    print('prof key', pg.evaluate("YHNav.key()"))

    # 2) 아바타 (고양이)
    pg.click('[data-pf="av"][data-av="cat"]')
    pg.wait_for_timeout(400)
    print('avatar', pg.evaluate("YHProfile.state().av"))

    # 3) 다이아몬드 두 겹 확인
    print('diamond', pg.evaluate("""(()=>{
      const svg=document.querySelector('#profBody .pf-dia svg');
      const polys=[...svg.querySelectorAll('polygon')];
      const base=polys.find(e=>(e.getAttribute('stroke')||'')==='#b9b0cd');
      const cur=document.getElementById('pfCurPoly');
      return {polys:polys.length, hasDashed:!!(base&&base.getAttribute('stroke-dasharray')),
              curFill:cur?cur.getAttribute('fill'):null, curPts:cur?cur.getAttribute('points').split(' ').length:0};
    })()"""))
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-profile-390.png'))

    # 4) 랩 아이템 하나 완료 → 다이아몬드 확장
    ax0 = pg.evaluate("JSON.stringify(YHProfile.axes())")
    pg.click('#profClose')
    pg.wait_for_timeout(500)
    pg.click('#modeStudio')
    pg.wait_for_timeout(300)
    pg.click('#modeRap')
    pg.wait_for_timeout(600)
    pg.click('[data-rap="open"][data-st="1"]')
    pg.wait_for_timeout(500)
    pg.click('[data-rap="tapstart"]')
    pg.wait_for_timeout(3000)
    for i in range(14):
        pg.mouse.click(195, 770)
        pg.wait_for_timeout(300)
    pg.wait_for_timeout(12000)
    print('tap done:', '완료' in pg.inner_text('#rapTapScore'))
    print('rap sc', pg.evaluate("JSON.parse(localStorage.getItem('yhRapV73')||'{}').sc"))
    pg.evaluate("VP.rap.close(); YHNav.go('home')")
    pg.wait_for_timeout(600)
    pg.click('#hmProf')
    pg.wait_for_timeout(700)
    ax1 = pg.evaluate("JSON.stringify(YHProfile.axes())")
    print('axes', ax0, '→', ax1)
    print('badge', pg.inner_text('.pf-badge'))
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-profile-growing-390.png'))
    pg.click('#profClose')
    pg.wait_for_timeout(500)

    # 5) 랩 아카데미 → OTL 미션
    pg.click('#modeStudio')
    pg.wait_for_timeout(300)
    pg.click('#modeRap')
    pg.wait_for_timeout(600)
    pg.click('[data-rap="otl"]')
    pg.wait_for_timeout(700)
    print('otl view', pg.evaluate("YHNav.key()"), 'lines', pg.evaluate("document.querySelectorAll('.otl-ln').length"))
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-otl-390.png'))
    # 해부 → 한 줄 듣기
    pg.click('.otl-ln')
    pg.wait_for_timeout(1400)
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-otl-analyze-390.png'))
    pg.wait_for_timeout(1800)
    # 원테이크 탭 채점
    pg.click('[data-otl="part"][data-p="2"]')
    pg.wait_for_timeout(500)
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-otl-challenge-390.png'))
    pg.click('[data-otl="start"]')
    pg.wait_for_timeout(2600)
    for i in range(16):
        pg.mouse.click(195, 770)
        pg.wait_for_timeout(240)
    print('otl stats', pg.evaluate("JSON.stringify(YHOtl.state().stats)"))
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-otl-playing-390.png'))
    pg.click('[data-otl="stop"]')
    pg.wait_for_timeout(600)
    print('otl best', pg.evaluate("YHOtl.state().best"))

    # 6) 뒤로가기 체인
    print('--- back')
    for i in range(4):
        pg.evaluate("history.back()")
        pg.wait_for_timeout(500)
        print('  back', i + 1, pg.evaluate("YHNav.key()"), '|', pg.evaluate("(document.getElementById('yhToast')||{}).textContent||''"))
    print('url', pg.url)
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-exit-guard-390.png'))

    # 7) dock 위치
    pg.evaluate("VP.rap.open(); VP.rap.stage(1)")
    pg.wait_for_timeout(600)
    print('dock', pg.evaluate("(()=>{const d=document.getElementById('rapDock').getBoundingClientRect();const pd=document.getElementById('rapThumbPad').getBoundingClientRect();return {dockTop:Math.round(d.top),dockBottom:Math.round(d.bottom),padTop:Math.round(pd.top),padH:Math.round(pd.height),vh:innerHeight};})()"))
    b.close()

print('errors', len(errs))
for e in errs[:10]:
    print(' ', e)
