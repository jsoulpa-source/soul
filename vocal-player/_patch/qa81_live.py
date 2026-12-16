#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""연호 스튜디오 v8.1 — 라이브 확인 (390 · 768) + 계획서 스크린샷"""
import os, sys, json
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright

URL = 'https://jsoulpa-source.github.io/soul/vocal-player/'
OUT = '/workspace/browser'
errs = []

SEED = """localStorage.setItem('yhCoinsV75', JSON.stringify({spent:0,
  own:{stage:['room','club'], light:['basic','pin'], member:['drummer','guitarist','bassist','keyboardist','chorus']},
  eq:{stage:'club', light:'pin', members:['drummer','guitarist','bassist','keyboardist','chorus']}}));
localStorage.setItem('yhProfV74', JSON.stringify({v:1, active:'p1',
  list:[{id:'p1', name:'연호', av:'noah'}], data:{p1:{base:null}}}));
localStorage.setItem('yhDailyV6', JSON.stringify({rhythm:{1:true,2:true,3:true}, harmony:{}, world:{}}));"""


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox'])

        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                            is_mobile=True, has_touch=True)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('390 PAGEERROR: ' + str(e)))
        pg.on('console', lambda m: errs.append('390 CONSOLE: ' + m.text[:200]) if m.type == 'error' else None)
        pg.add_init_script(SEED)
        pg.goto(URL, wait_until='load')
        pg.wait_for_timeout(1600)
        print('build:', pg.inner_text('#buildTag'))
        pg.screenshot(path=OUT + '/yh-studio-v81-home-390.png')
        print('bubble:', pg.inner_text('#hmBubbleTx'), '| mascot:', pg.get_attribute('#hmMascot', 'src'))

        pg.evaluate("() => YHProfile.open()")
        pg.wait_for_timeout(900)
        pg.screenshot(path=OUT + '/yh-studio-v81-profile-390.png')

        pg.click('[data-pfmodal="char"]')
        pg.wait_for_timeout(600)
        pg.screenshot(path=OUT + '/yh-studio-v81-char-popup-390.png')
        pg.click('[data-char="roa"]')
        pg.wait_for_timeout(500)
        pg.click('#yhModalOk')
        pg.wait_for_timeout(600)
        print('char now:', pg.evaluate("() => YHProfile.state().av"))

        pg.click('[data-pfmodal="shop"]')
        pg.wait_for_timeout(500)
        pg.click('[data-shop="tab"][data-k="member"]')
        pg.wait_for_timeout(400)
        pg.screenshot(path=OUT + '/yh-studio-v81-shop-popup-390.png')
        pg.click('#yhModalOk')
        pg.wait_for_timeout(300)
        pg.click('#profClose')
        pg.wait_for_timeout(500)

        # 리듬
        pg.click('#modeDaily')
        pg.wait_for_timeout(600)
        pg.click('#dlList [data-open="4"]')
        pg.wait_for_timeout(500)
        pg.click('#dlsStart')
        pg.wait_for_timeout(1100)
        pg.evaluate("() => document.querySelector('#rtDots [data-pg=\"2\"]').click()")
        pg.wait_for_timeout(700)
        print('rhythm p2:', pg.evaluate("""() => ({on: Array.prototype.map.call(document.querySelectorAll('#rtHub .rt-pg.on'), e => e.id),
          a: document.querySelector('#rtP2A').hidden, b: document.querySelector('#rtP2B').hidden,
          hint: !!document.querySelector('.nb-snarehint')})"""))
        pg.screenshot(path=OUT + '/yh-studio-v81-rhythm2-390.png')
        pg.click('#rtP2ToB')
        pg.wait_for_timeout(800)
        pg.screenshot(path=OUT + '/yh-studio-v81-rhythm2b-390.png')
        pg.evaluate("() => document.querySelector('#rtDots [data-pg=\"4\"]').click()")
        pg.wait_for_timeout(800)
        pg.screenshot(path=OUT + '/yh-studio-v81-rhythm4-390.png')
        pg.click('#rtCards .gcard .gstep')
        pg.wait_for_timeout(900)
        print('genre lesson open:', pg.evaluate("() => !document.querySelector('#rtLesson').hidden"))

        # 화음
        pg.click('#rtBack')
        pg.wait_for_timeout(700)
        pg.click('#rtHomeBtn')
        pg.wait_for_timeout(600)
        pg.click('#modeDaily')
        pg.wait_for_timeout(600)
        pg.click('#dailyRoot .dl-tab[data-track="harmony"]')
        pg.wait_for_timeout(500)
        pg.click('#dlList [data-open="1"]')
        pg.wait_for_timeout(500)
        pg.click('#dlsStart')
        pg.wait_for_timeout(1200)
        print('harmony:', pg.evaluate("""() => ({concepts: !!document.querySelector('#hxConcepts'),
          def: !!document.querySelector('#hxDef1'), bar: document.querySelector('#dlBar').hidden})"""))
        pg.screenshot(path=OUT + '/yh-studio-v81-harmony-390.png')
        pg.click('#hxTabs [data-step="4"]')
        pg.wait_for_timeout(700)
        pg.evaluate("() => { document.querySelector('#hxBody').scrollTop = 560; }")
        pg.wait_for_timeout(300)
        pg.screenshot(path=OUT + '/yh-studio-v81-harmony4-390.png')
        ctx.close()

        ctx = b.new_context(viewport={'width': 768, 'height': 1024}, device_scale_factor=2)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('768 PAGEERROR: ' + str(e)))
        pg.on('console', lambda m: errs.append('768 CONSOLE: ' + m.text[:200]) if m.type == 'error' else None)
        pg.add_init_script(SEED)
        pg.goto(URL, wait_until='load')
        pg.wait_for_timeout(1600)
        pg.screenshot(path=OUT + '/yh-studio-v81-home-fold.png')
        pg.evaluate("() => YHProfile.open()")
        pg.wait_for_timeout(900)
        pg.screenshot(path=OUT + '/yh-studio-v81-profile-fold.png')
        pg.click('[data-pfmodal="char"]')
        pg.wait_for_timeout(600)
        pg.screenshot(path=OUT + '/yh-studio-v81-char-popup-fold.png')
        pg.click('#yhModalOk')
        ctx.close()
        b.close()

    print('=== ERRORS ===')
    for e in errs:
        print(e)
    print('count', len(errs))


main()
