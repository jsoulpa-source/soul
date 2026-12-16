#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.2 라이브 검증 — https://jsoulpa-source.github.io/soul/vocal-player/
   390x844 · 768x1024 · JS 에러 0 · 필수 캡처 4장"""
import os
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/deb/libs')
from playwright.sync_api import sync_playwright

URL = 'https://jsoulpa-source.github.io/soul/vocal-player/'
OUT = '/workspace/browser'
errs = []
failed = []


def seed(stage, light='pin'):
    return ("""localStorage.setItem('yhCoinsV75', JSON.stringify({spent:0,
 own:{stage:['yeonnam','hongdae','yonsei','mnet','haeundae','songdo','gocheok','mars'],light:['basic','pin'],member:['drummer','guitarist','bassist','keyboardist','chorus']},
 eq:{stage:'%s', light:'%s', members:['drummer','guitarist','bassist','keyboardist','chorus']}}));
localStorage.setItem('yhProfV74', JSON.stringify({v:1,active:'p1',list:[{id:'p1',name:'연호',av:'noah'}],data:{p1:{base:null}}}));
localStorage.setItem('yhDailyV6', JSON.stringify({rhythm:{1:true,2:true,3:true},harmony:{},world:{}}));""" % (stage, light))


def hook(pg, tag):
    pg.on('pageerror', lambda e: errs.append(tag + ' PAGEERROR: ' + str(e)))
    pg.on('console', lambda m: errs.append(tag + ' CONSOLE: ' + m.text[:200]) if m.type == 'error' else None)
    pg.on('requestfailed', lambda r: failed.append(tag + ' FAILED: ' + r.url + ' ' + str(r.failure)))


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox'])

        # ---------- 390 : 홈 + 홍대 버스킹 무대 + 무대 샵 ----------
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                            is_mobile=True, has_touch=True)
        pg = ctx.new_page(); hook(pg, '390')
        pg.goto(URL + '?v=82live', wait_until='load')
        pg.wait_for_timeout(1600)
        print('390 build:', pg.inner_text('#buildTag'))
        print('390 sw:', pg.evaluate("() => !!navigator.serviceWorker.controller"))
        pg.screenshot(path=OUT + '/yh-studio-v82-home-390.png')
        box = pg.evaluate("""() => {const t=document.querySelector('.hm-title').getBoundingClientRect(),
          m=document.querySelector('.hm-mascot').getBoundingClientRect();
          return {gap: Math.round(m.top - t.bottom)}}""")
        print('390 home gap:', box)

        pg.evaluate(seed('hongdae'))
        pg.goto(URL + '?v=82live&s=1', wait_until='load')
        pg.wait_for_timeout(1400)
        pg.evaluate("() => document.querySelector('#profBtn').click()")
        pg.wait_for_timeout(1200)
        st = pg.query_selector('#pfStage')
        st.screenshot(path=OUT + '/yh-studio-v82-hongdae-390.png')
        pg.screenshot(path=OUT + '/yh-studio-v82-hongdae-full-390.png')
        print('390 hongdae bg:', pg.evaluate("() => getComputedStyle(document.querySelector('#pfStage')).getPropertyValue('--st-bg')"))
        print('390 hongdae img loaded:', pg.evaluate("() => {const i=new Image(); i.src='img/stages/hongdae.webp'; return i.complete && i.naturalWidth;}"))
        # 무대 샵
        pg.evaluate("() => document.querySelector('[data-pfmodal=\"shop\"]').click()")
        pg.wait_for_timeout(1000)
        print('390 shop cards:', pg.evaluate("() => document.querySelectorAll('#yhModalBody .shop-c').length"))
        print('390 shop thumbs loaded:', pg.evaluate("() => Array.from(document.querySelectorAll('#yhModalBody .shop-sw')).map(e=>getComputedStyle(e).backgroundImage.includes('th/')).join(',')"))
        pg.screenshot(path=OUT + '/yh-studio-v82-stages-shop-390.png')
        ctx.close()

        # ---------- 768 Fold : 화성 드론샷 ----------
        ctx2 = b.new_context(viewport={'width': 768, 'height': 1024}, device_scale_factor=2, has_touch=True)
        pg2 = ctx2.new_page(); hook(pg2, 'fold')
        pg2.goto(URL + '?v=82live&f=1', wait_until='load')
        pg2.wait_for_timeout(1400)
        print('fold build:', pg2.inner_text('#buildTag'))
        pg2.evaluate(seed('mars'))
        pg2.goto(URL + '?v=82live&f=2', wait_until='load')
        pg2.wait_for_timeout(1400)
        pg2.evaluate("() => document.querySelector('#profBtn').click()")
        pg2.wait_for_timeout(1100)
        pg2.evaluate("() => document.querySelector('.pf-cam-btn[data-cam=\\\"drone\\\"]').click()")
        pg2.wait_for_timeout(1100)
        print('fold cam:', pg2.get_attribute('#pfStage', 'data-cam'))
        print('fold mars bg:', pg2.evaluate("() => getComputedStyle(document.querySelector('#pfStage')).getPropertyValue('--st-bg')"))
        st2 = pg2.query_selector('#pfStage')
        st2.screenshot(path=OUT + '/yh-studio-v82-mars-drone-fold.png')
        pg2.screenshot(path=OUT + '/yh-studio-v82-mars-drone-full-fold.png')
        ctx2.close()

        # ---------- 768 : 홈 ----------
        ctx3 = b.new_context(viewport={'width': 768, 'height': 1024}, device_scale_factor=2, has_touch=True)
        pg3 = ctx3.new_page(); hook(pg3, 'foldhome')
        pg3.goto(URL + '?v=82live&h=1', wait_until='load')
        pg3.wait_for_timeout(1500)
        pg3.screenshot(path=OUT + '/yh-studio-v82-home-fold.png')
        g = pg3.evaluate("""() => {const t=document.querySelector('.hm-title').getBoundingClientRect(),
          m=document.querySelector('.hm-mascot').getBoundingClientRect(); return Math.round(m.top - t.bottom)}""")
        print('fold home gap:', g)
        ctx3.close()
        b.close()

    print('--- errors ---')
    for e in errs:
        print(e)
    print('--- failed requests ---')
    for f in failed:
        print(f)
    print('error count:', len(errs), 'failed:', len(failed))


main()
