#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.0.1 라이브 검증 — https://jsoulpa-source.github.io/soul/vocal-player/
계획서 스크린샷 4장 + 7개 항목 확인 + JS 오류 0 확인"""
import os, random, sys, time
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright

BASE = 'https://jsoulpa-source.github.io/soul/vocal-player/'
OUT = '/workspace/browser'
errs = []

SEED = """localStorage.setItem('yhCoinsV75', JSON.stringify({spent:0,
  own:{stage:['room'], light:['basic'], item:['glasses','chain','guitar']},
  eq:{stage:'room', light:'basic', items:['glasses','chain','guitar']}}));
localStorage.setItem('yhProfV74', JSON.stringify({v:1, active:'p1',
  list:[{id:'p1', name:'연호', av:'capybara'}], data:{p1:{base:null}}}));
localStorage.setItem('yhDailyV6', JSON.stringify({rhythm:{1:true,2:true,3:true}, harmony:{}, world:{}}));"""

JS_HOME = """() => {
  const h = document.querySelector('#homeScreen');
  const a = document.querySelector('.hm-arch').getBoundingClientRect();
  const m = document.querySelector('.hm-mascot').getBoundingClientRect();
  return {archTop: Math.round(a.top), mascotTop: Math.round(m.top), archBottom: Math.round(a.bottom),
          scrollTop: h.scrollTop, scrollH: h.scrollHeight, clientH: h.clientHeight};
}"""
JS_HERO = """() => {
  const box = e => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
  const wrap = document.querySelector('.pf-petwrap'), img = document.querySelector('.pf-av .pet-img');
  const o = {wrap: box(wrap), img: box(img), items: {}};
  document.querySelectorAll('.pf-items i').forEach(i => { o.items[i.className] = box(i); });
  return o;
}"""
JS_LINKS = """() => {
  const w = document.querySelector('#hmLinks'), b = document.querySelector('#hmLinksBody');
  return {open: w.getAttribute('data-open'), bodyShown: getComputedStyle(b).display !== 'none'};
}"""


def phase_is(pg, want, limit=80):
    for _ in range(limit):
        try:
            if pg.inner_text('#rflPhase').strip() == want:
                return True
        except Exception:
            pass
        pg.wait_for_timeout(200)
    return False


def run_stage(pg):
    pg.click('#rapTest [data-rfl="ptstep"]')
    phase_is(pg, '따라 치기')
    pg.evaluate("VP.rap.auto(0)")
    for _ in range(100):
        pg.wait_for_timeout(250)
        if pg.evaluate("() => { const p=document.querySelector('#rflPlay'); return !p || p.hidden; }"):
            break


with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    # ---------- 390 ----------
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
    pg.on('console', lambda m: errs.append('CONSOLE %s: %s' % (m.type, m.text[:220])) if m.type == 'error' else None)
    url = BASE + '?qa=%d' % random.randint(1000, 999999)
    pg.goto(url, wait_until='load')
    pg.evaluate("() => { %s }" % SEED)
    pg.goto(url, wait_until='load')
    pg.wait_for_timeout(1600)
    print('build:', pg.inner_text('#buildTag'))
    print('HOME 390:', pg.evaluate(JS_HOME))
    pg.screenshot(path=OUT + '/yh-studio-v801-home-390.png')

    print('LINKS closed:', pg.evaluate(JS_LINKS))
    pg.evaluate("() => { const h=document.querySelector('#homeScreen'); h.scrollTop = h.scrollHeight; }")
    pg.wait_for_timeout(400)
    pg.screenshot(path=OUT + '/x-live-home-390-links-closed.png')
    pg.click('#hmLinksT')
    pg.wait_for_timeout(450)
    print('LINKS open:', pg.evaluate(JS_LINKS))
    pg.screenshot(path=OUT + '/x-live-home-390-links-open.png')
    pg.click('#hmLinksT')
    pg.wait_for_timeout(300)

    pg.evaluate("() => { if (window.YHProfile) YHProfile.open(); }")
    pg.wait_for_timeout(1000)
    print('HERO 390:', pg.evaluate(JS_HERO))
    pg.screenshot(path=OUT + '/x-live-hero-390.png')
    pg.click('#profClose')
    pg.wait_for_timeout(500)

    pg.click('#modeDaily'); pg.wait_for_timeout(700)
    txt = pg.evaluate("() => document.querySelector('#dlList').innerText")
    print('4강 이름:', "킥의 위치로 정해지는 '장르'" in txt)
    pg.screenshot(path=OUT + '/x-live-daily-390.png')
    pg.click('#dlList [data-open="4"]'); pg.wait_for_timeout(500)
    pg.click('#dlsStart'); pg.wait_for_timeout(1200)
    print('rhythm p3 bar hidden:', pg.evaluate("() => document.querySelector('#dlBar').hidden"))
    pg.click('#rtP3Next'); pg.wait_for_timeout(800)
    print('page4 heads:', pg.evaluate("() => document.querySelectorAll('#rtP4 .rt-pghd, #rtP4 .rt-lead').length"),
          '| bar hidden:', pg.evaluate("() => document.querySelector('#dlBar').hidden"))
    pg.screenshot(path=OUT + '/yh-studio-v801-rhythm-390.png')
    pg.click('#rtP4Next'); pg.wait_for_timeout(900)
    print('rhythm done:', pg.evaluate("() => JSON.parse(localStorage.getItem('yhDailyV6')).rhythm"))

    pg.evaluate("() => { document.querySelector('#rtHomeBtn').click(); }")
    pg.wait_for_timeout(500)
    pg.click('#modeStudio'); pg.wait_for_timeout(400)
    pg.click('#modeRap'); pg.wait_for_timeout(800)
    pg.click('#rapHome [data-rfl="test"]'); pg.wait_for_timeout(600)
    pg.click('#rapTest [data-rfl="ptstart"]'); pg.wait_for_timeout(600)
    ready = pg.evaluate("() => document.querySelector('#rapTest').innerText")
    print('ready has 다시 하기:', '이 단계 다시 하기' in ready)
    run_stage(pg)
    pg.wait_for_timeout(600)
    res = pg.evaluate("() => document.querySelector('#rapTest').innerText")
    print('result has 다시 하기:', '이 단계 다시 하기' in res, '| 다음:', '다음 단계' in res)
    pg.screenshot(path=OUT + '/yh-studio-v801-test-retry-390.png')
    ctx.close()

    # ---------- 768 폴드 ----------
    for (w, h, tag) in [(768, 1024, 'fold'), (768, 700, 'foldshort')]:
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE %s: %s' % (m.type, m.text[:220])) if m.type == 'error' else None)
        url = BASE + '?qa=%d' % random.randint(1000, 999999)
        pg.goto(url, wait_until='load')
        pg.evaluate("() => { %s }" % SEED)
        pg.goto(url, wait_until='load')
        pg.wait_for_timeout(1500)
        print('HOME %s:' % tag, pg.evaluate(JS_HOME))
        pg.screenshot(path=OUT + '/x-live-home-%s.png' % tag)
        pg.evaluate("() => { if (window.YHProfile) YHProfile.open(); }")
        pg.wait_for_timeout(1000)
        print('HERO %s:' % tag, pg.evaluate(JS_HERO))
        if tag == 'fold':
            pg.screenshot(path=OUT + '/yh-studio-v801-fold-hero.png')
            pg.screenshot(path=OUT + '/x-live-fold-hero-crop.png', clip={'x': 0, 'y': 100, 'width': 768, 'height': 430})
        ctx.close()
    b.close()

print('ERRORS:', len(errs))
for e in errs[:15]:
    print(' ', e)
