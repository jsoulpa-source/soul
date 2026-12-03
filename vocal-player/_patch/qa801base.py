#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.0.1 QA — 로컬 서버로 index.html 을 띄워 390 / 768 폭에서 확인한다."""
import os, random, threading, functools, http.server, socketserver, sys, json
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work/soul/vocal-player'
OUT = '/workspace/browser'
PORT = 8231
errs = []


def serve():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(('127.0.0.1', PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def hook(pg):
    pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
    pg.on('console', lambda m: errs.append('CONSOLE %s: %s' % (m.type, m.text[:200])) if m.type == 'error' else None)


SEED = """
localStorage.setItem('yhCoinsV75', JSON.stringify({spent:0,
  own:{stage:['room'], light:['basic'], item:['glasses','chain','guitar']},
  eq:{stage:'room', light:'basic', items:['glasses','chain','guitar']}}));
localStorage.setItem('yhProfV74', JSON.stringify({v:1, active:'p1',
  list:[{id:'p1', name:'연호', av:'capybara'}],
  data:{p1:{base:null}}}));
localStorage.setItem('yhDailyV6', JSON.stringify({rhythm:{1:true,2:true,3:true}, harmony:{}, world:{}}));
"""


def main():
    serve()
    which = sys.argv[1] if len(sys.argv) > 1 else 'all'
    with sync_playwright() as p:
        b = p.chromium.launch()
        for (w, h, tag) in [(390, 844, '390'), (768, 1024, 'fold')]:
            ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2,
                                is_mobile=(w < 500), has_touch=True)
            pg = ctx.new_page()
            hook(pg)
            pg.goto('http://127.0.0.1:%d/index.html?v=%d' % (PORT, random.randint(1000, 99999)), wait_until='load')
            pg.evaluate("() => { %s }" % SEED)
            pg.reload(wait_until='load')
            pg.wait_for_timeout(1400)
            print(tag, 'build:', pg.inner_text('#buildTag'))
            pg.screenshot(path='%s/qa-home-%s.png' % (OUT, tag))

            # 프로필
            pg.evaluate("() => { if (window.YHProfile) YHProfile.open(); }")
            pg.wait_for_timeout(900)
            pg.screenshot(path='%s/qa-prof-%s.png' % (OUT, tag))
            pg.evaluate("() => { var s=document.querySelector('#profRoot'); if(s){s.scrollTop=0;} }")
            ctx.close()
        b.close()
    print('ERRORS:', len(errs))
    for e in errs[:12]:
        print(' ', e)


if __name__ == '__main__':
    main()
