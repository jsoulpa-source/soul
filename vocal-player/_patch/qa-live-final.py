#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v7.4 LIVE 최종 검증 — 5축 오각형 라벨 잘림 0 · 진화 · 싱크 · OTL · 뒤로가기
   스크린샷: browser/yh-studio-v74-profile-390.png, browser/yh-studio-v74-otl-390.png 등
"""
import os
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright

URL = 'https://jsoulpa-source.github.io/soul/vocal-player/?v=74final'
OUT = '/workspace/browser'
errs = []

with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
    pg.on('console', lambda m: errs.append('CONSOLE %s: %s' % (m.type, m.text[:150])) if m.type == 'error' else None)
    pg.goto(URL, wait_until='load')
    pg.wait_for_timeout(1000)
    print('build', pg.inner_text('#buildTag'))

    # 기록 심기 → 오각형이 의미 있게
    pg.evaluate("""() => {
      localStorage.setItem('yhDailyV6', JSON.stringify({rhythm:{1:1,2:1,3:1,4:1},harmony:{1:1,2:1,3:1},world:{1:1,2:1},notes:{},last:{}}));
      localStorage.setItem('yhRapV73', JSON.stringify({lv:4,unlocked:5,done:{1:{tap:1,lyric:1,ear:1},2:{tap:1,lyric:1,ear:1},3:{tap:1,lyric:1,ear:1},4:{tap:1,lyric:1}},place:{lv:4,ms:58,hit:90,eng:80,at:Date.now()},tempo:0.85,sc:{1:{tap:88},2:{tap:74},3:{ear:81},4:{tap:69}}}));
      localStorage.setItem('yhFavV72', JSON.stringify([{id:'a',kind:'rhythm',title:'a',sub:'',spec:{},at:1},{id:'b',kind:'harmony',title:'b',sub:'',spec:{},at:1},{id:'c',kind:'melisma',title:'c',sub:'',spec:{},at:1}]));
      localStorage.setItem('vpRhythmV24', JSON.stringify({p1:{s1:1,s2:2,s3:0},p2:{s1:1,s2:0,s3:0},p3:{s1:0,s2:1,s3:0}}));
      localStorage.setItem('yhOtlV74', JSON.stringify({best:84,runs:4,sec:{hook:84},at:Date.now()}));
      localStorage.removeItem('yhProfV74');
    }""")
    pg.reload(wait_until='load')
    pg.wait_for_timeout(900)

    # ---------------- 프로필
    pg.click('#hmProf')
    pg.wait_for_timeout(800)
    st = pg.evaluate("JSON.stringify(YHProfile.state())")
    print('state', st)
    labels = pg.evaluate("""(() => {
      const svg = document.querySelector('#profBody .pf-dia svg');
      const box = svg.getBoundingClientRect();
      const out = [];
      svg.querySelectorAll('text').forEach(t => {
        const r = t.getBoundingClientRect();
        out.push({ txt: t.textContent, left: Math.round(r.left - box.left), right: Math.round(r.right - box.left), inside: (r.left >= box.left - 1 && r.right <= box.right + 1) });
      });
      return { box: [Math.round(box.width), Math.round(box.height)], texts: out };
    })()""")
    print('radar labels:')
    for t in labels['texts']:
        print('   ', t)
    print('ALL INSIDE:', all(t['inside'] for t in labels['texts']))
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-profile-390.png'))
    pg.evaluate("document.querySelector('#profBody').scrollTop = 860")
    pg.wait_for_timeout(500)
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-profile-radar-390.png'))
    print('evolution', pg.evaluate("JSON.stringify(YHProfile.stage())"))
    pg.click('#profClose')
    pg.wait_for_timeout(500)
    print('after close', pg.evaluate("YHNav.key()"))

    # ---------------- 랩 홈 (싱크 카드)
    pg.click('#modeStudio'); pg.wait_for_timeout(300)
    pg.click('#modeRap'); pg.wait_for_timeout(700)
    print('sync card:', pg.inner_text('.rap-sync').replace('\n', ' | '))
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-rap-home-390.png'))

    # ---------------- 싱크 맞추기
    pg.click('[data-rap="sync"]'); pg.wait_for_timeout(500)
    pg.click('[data-rap="syncgo"]'); pg.wait_for_timeout(1000)
    for i in range(6):
        pg.mouse.click(196, 785); pg.wait_for_timeout(600)
    pg.wait_for_timeout(1200)
    print('sync ms', pg.evaluate("localStorage.getItem('yhRapSyncMs')"))
    print('sync big', pg.inner_text('#smBig'))
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-sync-390.png'))
    pg.click('[data-rap="syncclose"]'); pg.wait_for_timeout(500)

    # ---------------- 리듬 3단계 (시범 → 카운트 → 내 차례)
    pg.click('[data-rap="open"][data-st="1"]'); pg.wait_for_timeout(600)
    pg.click('[data-rap="tapstart"]')
    pg.wait_for_timeout(1500)
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-demo-390.png'))
    print('phase1', pg.evaluate("document.getElementById('rapGo').textContent"))
    pg.wait_for_timeout(3000)
    print('phase2', pg.evaluate("document.getElementById('rapGo').textContent"))
    pg.wait_for_timeout(3400)
    for i in range(10):
        pg.mouse.click(196, 785); pg.wait_for_timeout(200)
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-tap-390.png'))
    print('phase3', pg.inner_text('#rapTapScore').replace('\n', ' ')[:70])
    pg.wait_for_timeout(9000)

    # ---------------- OTL
    pg.evaluate("VP.rap.home()"); pg.wait_for_timeout(400)
    pg.click('[data-rap="otl"]'); pg.wait_for_timeout(700)
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-otl-390.png'))
    pg.click('[data-otl="part"][data-p="2"]'); pg.wait_for_timeout(500)
    pg.click('[data-otl="start"]'); pg.wait_for_timeout(1400)
    print('otl count', pg.inner_text('#otlNow'))
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-otl-count-390.png'))
    pg.wait_for_timeout(2500)
    for i in range(12):
        pg.mouse.click(196, 785); pg.wait_for_timeout(260)
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-otl-play-390.png'))
    print('otl stats', pg.evaluate("JSON.stringify(YHOtl.state().stats)"))
    pg.click('[data-otl="stop"]'); pg.wait_for_timeout(400)

    # ---------------- 뒤로가기 (OTL → 랩 → 연습실 → 홈 → 종료 확인)
    for i in range(5):
        pg.evaluate("history.back()")
        pg.wait_for_timeout(600)
        print(' back', i + 1, pg.evaluate("YHNav.key()"), '|', pg.evaluate("(document.getElementById('yhToast')||{}).textContent||''")[:40])
    pg.screenshot(path=os.path.join(OUT, 'yh-studio-v74-exit-390.png'))
    print('url', pg.url)
    b.close()

print('errors', len(errs))
for e in errs[:10]:
    print(' ', e)
