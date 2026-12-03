#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""연호 스튜디오 v8.2 — 로컬 QA (390 · 768) : 리얼 무대 8종 · 카메라 3종 · OTL 제거 · 홈 타이틀"""
import os, threading, functools, http.server, socketserver
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/deb/libs')
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work/soul/vocal-player'
OUT = '/workspace/browser'
PORT = 8822
errs = []

# 예전(v8.1.1) 저장값 그대로 — 무대 마이그레이션도 같이 확인
SEED = """localStorage.setItem('yhCoinsV75', JSON.stringify({spent:200,
  own:{stage:['room','club','dome'], light:['basic','pin'], member:['drummer','guitarist','bassist','keyboardist','chorus']},
  eq:{stage:'dome', light:'pin', members:['drummer','guitarist','bassist','keyboardist','chorus']}}));
localStorage.setItem('yhProfV74', JSON.stringify({v:1, active:'p1',
  list:[{id:'p1', name:'연호', av:'noah'}], data:{p1:{base:null}}}));
localStorage.setItem('yhDailyV6', JSON.stringify({rhythm:{1:true,2:true,3:true}, harmony:{}, world:{}}));"""


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(('127.0.0.1', PORT), h)
    srv.serve_forever()


threading.Thread(target=serve, daemon=True).start()


def shot(pg, name, el=None):
    p = os.path.join(OUT, name)
    if el is not None:
        el.screenshot(path=p)
    else:
        pg.screenshot(path=p)
    print('shot', p)


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox'])

        for w, h, tag in [(390, 844, '390'), (768, 1024, 'fold')]:
            ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2,
                                is_mobile=w < 600, has_touch=True)
            pg = ctx.new_page()
            pg.on('pageerror', lambda e, t=tag: errs.append(t + ' PAGEERROR: ' + str(e)))
            pg.on('console', lambda m, t=tag: errs.append(t + ' CONSOLE: ' + m.text[:200]) if m.type == 'error' else None)
            pg.add_init_script(SEED)
            pg.goto('http://127.0.0.1:%d/index.html?v=82' % PORT, wait_until='load')
            pg.wait_for_timeout(1200)
            print(tag, 'build:', pg.inner_text('#buildTag'))
            print(tag, 'removed blocks on home:', pg.evaluate("() => ({gold:document.querySelectorAll('.hm-gold').length, tag:document.querySelectorAll('.hm-tag').length, tip:document.querySelectorAll('.hm-tip').length, arch:document.querySelectorAll('.hm-arch').length})"))
            # 🔐 5탭 비밀 연구실
            for _ in range(5):
                pg.evaluate("() => document.querySelector('.hm-title').click()")
                pg.wait_for_timeout(90)
            pg.wait_for_timeout(300)
            print(tag, 'lab modal open after 5 taps:', pg.evaluate("() => document.querySelector('#labm').classList.contains('on')"))
            pg.evaluate("() => document.querySelector('#labm').classList.remove('on')")
            pg.wait_for_timeout(200)
            print(tag, 'shop:', pg.evaluate("() => localStorage.getItem('yhCoinsV75')"))
            shot(pg, 'q82-home-%s.png' % tag)

            # 홈 타이틀 vs 캐릭터 머리 겹침 측정
            box = pg.evaluate("""() => {
              const t = document.querySelector('.hm-title').getBoundingClientRect();
              const m = document.querySelector('.hm-mascot').getBoundingClientRect();
              return {title:[t.left,t.top,t.right,t.bottom], mascot:[m.left,m.top,m.right,m.bottom]};
            }""")
            print(tag, 'title/mascot box:', box)
            print(tag, 'overlap y (mascot.top - title.bottom):', round(box['mascot'][1] - box['title'][3], 1))

            pg.evaluate("() => document.querySelector('#profBtn').click()")
            pg.wait_for_timeout(700)
            stage = pg.query_selector('#pfStage')
            print(tag, 'stage bg:', pg.evaluate("() => getComputedStyle(document.querySelector('#pfStage')).getPropertyValue('--st-bg')"))
            print(tag, 'cam attr:', pg.get_attribute('#pfStage', 'data-cam'))
            shot(pg, 'q82-profile-%s.png' % tag)
            shot(pg, 'q82-stage-%s-full.png' % tag, stage)

            pg.evaluate("() => document.querySelector('.pf-cam-btn[data-cam=\\\"close\\\"]').click()")
            pg.wait_for_timeout(700)
            shot(pg, 'q82-stage-%s-close.png' % tag, stage)
            pg.evaluate("() => document.querySelector('.pf-cam-btn[data-cam=\\\"drone\\\"]').click()")
            pg.wait_for_timeout(700)
            shot(pg, 'q82-stage-%s-drone.png' % tag, stage)
            print(tag, 'cam after:', pg.get_attribute('#pfStage', 'data-cam'),
                  pg.evaluate("() => localStorage.getItem('yhCamViewV82')"))

            pg.evaluate("() => document.querySelector('[data-pfmodal=\\\"shop\\\"]').click()")
            pg.wait_for_timeout(700)
            shot(pg, 'q82-shop-%s.png' % tag)
            print(tag, 'shop cards:', pg.evaluate("() => document.querySelectorAll('#yhModalBody .shop-c').length"))
            print(tag, 'shop names:', pg.evaluate("() => Array.from(document.querySelectorAll('#yhModalBody .shop-n')).map(e=>e.textContent).join(' / ')"))
            ctx.close()

            # 📋 레슨 기록판 — OTL 흔적 (새 페이지)
            ctx2 = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2,
                                 is_mobile=w < 600, has_touch=True)
            pg2 = ctx2.new_page()
            pg2.on('pageerror', lambda e, t=tag: errs.append(t + ' PAGEERROR2: ' + str(e)))
            pg2.add_init_script(SEED)
            pg2.goto('http://127.0.0.1:%d/index.html?v=82&log=1' % PORT, wait_until='load')
            pg2.wait_for_timeout(900)
            pg2.evaluate("() => document.querySelector('#profBtn').click()")
            pg2.wait_for_timeout(500)
            print(tag, 'log subtitle:', pg2.evaluate("() => document.querySelector('[data-pfmodal=\\\"log\\\"]').innerText.replace(/\\n/g,' | ')"))
            pg2.evaluate("() => document.querySelector('[data-pfmodal=\\\"log\\\"]').click()")
            pg2.wait_for_timeout(600)
            log_txt = pg2.inner_text('#yhModalBody')
            print(tag, 'log body:', log_txt.replace('\n', ' | '))
            print(tag, 'OTL in log:', 'OTL' in log_txt)
            shot(pg2, 'q82-log-%s.png' % tag)
            ctx2.close()

        b.close()

    print('--- errors ---')
    for e in errs:
        print(e)
    print('error count:', len(errs))


main()
