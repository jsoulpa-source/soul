#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""연호 스튜디오 v8.1 — 로컬 확인 (390 · 768)"""
import os, functools, threading, http.server, socketserver, sys, json
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work/soul/vocal-player'
OUT = '/workspace/browser'
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8261
errs = []


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()


SEED = """localStorage.setItem('yhCoinsV75', JSON.stringify({spent:120,
  own:{stage:['room','club'], light:['basic','pin'], member:['drummer','guitarist','bassist','keyboardist','chorus']},
  eq:{stage:'club', light:'pin', members:['drummer','guitarist','bassist','keyboardist','chorus']}}));
localStorage.setItem('yhProfV74', JSON.stringify({v:1, active:'p1',
  list:[{id:'p1', name:'연호', av:'noah'}], data:{p1:{base:null}}}));
localStorage.setItem('yhDailyV6', JSON.stringify({rhythm:{1:true,2:true,3:true}, harmony:{}, world:{}}));"""


def main():
    serve()
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox'])
        for w, h, tag in [(390, 844, '390'), (768, 1024, 'fold')]:
            ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2,
                                is_mobile=(w < 500), has_touch=(w < 500))
            ctx.add_init_script(SEED)
            pg = ctx.new_page()
            pg.on('console', lambda m: errs.append((tag, 'console', m.type, m.text)) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: errs.append((tag, 'pageerror', '', str(e))))
            pg.goto('http://127.0.0.1:%d/index.html' % PORT, wait_until='load')
            pg.wait_for_timeout(1200)
            pg.screenshot(path='%s/_smoke-home-%s.png' % (OUT, tag), full_page=False)

            # 홈 말풍선
            bub = pg.inner_text('#hmBubbleTx') if pg.query_selector('#hmBubbleTx') else 'NONE'
            src = pg.get_attribute('#hmMascot', 'src')
            print(tag, 'bubble:', bub, '| mascot:', src)

            pg.click('#hmProf')
            pg.wait_for_timeout(700)
            pg.screenshot(path='%s/_smoke-profile-%s.png' % (OUT, tag), full_page=False)

            if tag == '390':
                pg.click('[data-pfmodal="char"]')
                pg.wait_for_timeout(500)
                pg.screenshot(path='%s/_smoke-charpopup-%s.png' % (OUT, tag))
                pg.click('#yhModalOk')
                pg.wait_for_timeout(400)

                pg.click('[data-pfmodal="shop"]')
                pg.wait_for_timeout(400)
                pg.click('[data-shop="tab"][data-k="member"]')
                pg.wait_for_timeout(400)
                pg.screenshot(path='%s/_smoke-shoppopup-%s.png' % (OUT, tag))
                pg.click('#yhModalOk')
                pg.wait_for_timeout(300)

            state = pg.evaluate("() => window.YHProfile ? YHProfile.state() : null")
            print(tag, 'state:', json.dumps(state, ensure_ascii=False)[:300])
            ctx.close()

        # 리듬 2페이지 확인 (390)
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                            is_mobile=True, has_touch=True)
        ctx.add_init_script(SEED)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(('rhythm', 'pageerror', '', str(e))))
        pg.on('console', lambda m: errs.append(('rhythm', 'console', m.type, m.text)) if m.type == 'error' else None)
        pg.goto('http://127.0.0.1:%d/index.html' % PORT, wait_until='load')
        pg.wait_for_timeout(900)
        pg.click('#modeDaily')  # 데일리 → 리듬 진입 경로 확인용 (실패해도 무시)
        pg.wait_for_timeout(600)
        ctx.close()
        b.close()
    print('=== ERRORS ===')
    for e in errs:
        print(e)
    print('count', len(errs))


main()
