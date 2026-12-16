#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""연호 스튜디오 v8.1.1 — 라이브 확인 (390 · 768) + 계획서 스크린샷"""
import os, json
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright

URL = 'https://jsoulpa-source.github.io/soul/vocal-player/'
OUT = '/workspace/browser'
errs = []

BAND4 = ['drummer', 'guitarist', 'bassist', 'chorus']
BAND5 = ['drummer', 'guitarist', 'bassist', 'keyboardist', 'chorus']


def seed(members):
    m = json.dumps(members)
    return ("""localStorage.setItem('yhCoinsV75', JSON.stringify({spent:0,
  own:{stage:['room','club'], light:['basic','pin'], member:%s},
  eq:{stage:'club', light:'pin', members:%s}}));
localStorage.setItem('yhProfV74', JSON.stringify({v:1, active:'p1',
  list:[{id:'p1', name:'연호', av:'noah'}], data:{p1:{base:null}}}));
localStorage.setItem('yhDailyV6', JSON.stringify({rhythm:{1:true,2:true,3:true}, harmony:{}, world:{}}));""" % (m, m))


def watch(pg, tag):
    pg.on('pageerror', lambda e: errs.append(tag + ' PAGEERROR: ' + str(e)))
    pg.on('console', lambda m: errs.append(tag + ' CONSOLE: ' + m.text[:200]) if m.type == 'error' else None)


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox'])

        # ---------- 390 : 밴드 4/5 + 영입 툴팁 ----------
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                            is_mobile=True, has_touch=True)
        pg = ctx.new_page(); watch(pg, '390')
        pg.add_init_script(seed(BAND4))
        pg.goto(URL, wait_until='load')
        pg.wait_for_timeout(1800)
        print('build:', pg.inner_text('#buildTag'))
        print('sw ctrl:', pg.evaluate("() => !!navigator.serviceWorker.controller"))
        pg.evaluate("() => YHProfile.open()")
        pg.wait_for_timeout(900)
        print('tip shown:', pg.evaluate("() => !!document.querySelector('#pfBandTip')"),
              '| circle badge:', pg.evaluate("() => !!document.querySelector('.pf-stg')"))
        pg.screenshot(path=OUT + '/yh-studio-v811-stage-390.png')

        # 캐릭터 팝업 (스토리 카드)
        pg.click('[data-pfmodal="char"]')
        pg.wait_for_timeout(700)
        print('char story:', pg.inner_text('#chrStory')[:120].replace('\n', ' / '))
        pg.screenshot(path=OUT + '/yh-studio-v811-story-390.png')
        pg.click('[data-char="eden"]')
        pg.wait_for_timeout(700)
        print('eden story:', pg.inner_text('#chrStory')[:140].replace('\n', ' / '))
        pg.screenshot(path=OUT + '/yh-studio-v811-story-eden-390.png')
        pg.click('[data-char="noah"]')
        pg.wait_for_timeout(400)
        pg.click('#yhModalOk')
        pg.wait_for_timeout(500)

        # 샵 → 밴드 멤버 스토리 카드
        pg.click('[data-pfmodal="shop"]')
        pg.wait_for_timeout(500)
        pg.click('[data-shop="tab"][data-k="member"]')
        pg.wait_for_timeout(400)
        print('hint3:', pg.inner_text('.shop-hint')[:160].replace('\n', ' / '))
        pg.click('[data-smem="drummer"]')
        pg.wait_for_timeout(600)
        pg.screenshot(path=OUT + '/yh-studio-v811-shop-story-390.png')
        print('band story:', pg.inner_text('.sm-wrap.open .story-card')[:140].replace('\n', ' / '))
        pg.click('#yhModalOk')
        pg.wait_for_timeout(300)

        # 툴팁 ✕ 닫기
        pg.click('[data-tipclose]', force=True)
        pg.wait_for_timeout(400)
        print('tip after close:', pg.evaluate("() => !!document.querySelector('#pfBandTip')"),
              '| ls:', pg.evaluate("() => localStorage.getItem('yhBandTipV811')"))
        ctx.close()

        # ---------- 390 : 밴드 5/5 → 툴팁 자동 숨김 ----------
        ctx2 = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                             is_mobile=True, has_touch=True)
        pg2 = ctx2.new_page(); watch(pg2, '390b')
        pg2.add_init_script(seed(BAND5))
        pg2.goto(URL + '?b=5', wait_until='load')
        pg2.wait_for_timeout(1600)
        pg2.evaluate("() => YHProfile.open()")
        pg2.wait_for_timeout(800)
        print('5/5 tip (자동 숨김 기대):', pg2.evaluate("() => !!document.querySelector('#pfBandTip')"))
        pg2.screenshot(path=OUT + '/yh-studio-v811-stage-full-390.png')
        ctx2.close()

        # ---------- 768 fold ----------
        ctx3 = b.new_context(viewport={'width': 768, 'height': 1024}, device_scale_factor=2,
                             is_mobile=True, has_touch=True)
        pg3 = ctx3.new_page(); watch(pg3, '768')
        pg3.add_init_script(seed(BAND5))
        pg3.goto(URL + '?c=fold', wait_until='load')
        pg3.wait_for_timeout(1600)
        pg3.evaluate("() => YHProfile.open()")
        pg3.wait_for_timeout(900)
        pg3.screenshot(path=OUT + '/yh-studio-v811-stage-fold.png')
        print('GEOM768', json.dumps(pg3.evaluate("""() => {
          const st = document.querySelector('#pfStage').getBoundingClientRect(); const out={};
          [['lead','.pf-lead'],['drummer','.bm-drummer'],['key','.bm-key'],['chorus','.bm-chorus'],
           ['guitar','.bm-guitar'],['bass','.bm-bass'],['riser','.pf-riser'],['coin','.pf-coin']].forEach(([k,s])=>{
            const el=document.querySelector(s); if(!el){out[k]=null;return;} const r=el.getBoundingClientRect();
            out[k]={l:+(r.left-st.left).toFixed(1),t:+(r.top-st.top).toFixed(1),b:+(r.bottom-st.top).toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1)};});
          out.stage={w:st.width,h:st.height}; out.tip=!!document.querySelector('#pfBandTip'); return out;}"""), ensure_ascii=False))
        pg3.click('[data-pfmodal="char"]')
        pg3.wait_for_timeout(600)
        pg3.screenshot(path=OUT + '/yh-studio-v811-story-fold.png')
        ctx3.close()

        b.close()
    print('ERRORS:', errs if errs else 'none')


main()
