#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import os, functools, threading, http.server, socketserver, random
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright
ROOT = '/workspace/work/soul/vocal-player'
PORT = 8237
SEED = """localStorage.setItem('yhCoinsV75', JSON.stringify({spent:0,
  own:{stage:['room'], light:['basic'], item:['glasses','chain','guitar','headset','crown']},
  eq:{stage:'room', light:'basic', items:['glasses','chain','guitar']}}));
localStorage.setItem('yhProfV74', JSON.stringify({v:1, active:'p1', list:[{id:'p1', name:'연호', av:'capybara'}], data:{p1:{base:null}}}));"""


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()


serve()
JS = """() => {
  const q = s => document.querySelector(s);
  const box = e => { const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
  const wrap = q('.pf-petwrap'), av = q('.pf-av'), img = q('.pf-av .pet-img');
  const out = {wrap: wrap && box(wrap), av: av && box(av), img: img && box(img), items: {}};
  document.querySelectorAll('.pf-items i').forEach(i => { out.items[i.className] = box(i); });
  return out;
}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h) in [(390, 844), (768, 1024)]:
        ctx = b.new_context(viewport={'width': w, 'height': h})
        pg = ctx.new_page()
        pg.goto('http://127.0.0.1:%d/index.html?v=%d' % (PORT, random.randint(1000, 9999)), wait_until='load')
        pg.wait_for_timeout(500)
        pg.evaluate("() => { %s }" % SEED)
        pg.reload(wait_until='load')
        pg.wait_for_timeout(900)
        pg.evaluate("() => { if (window.YHProfile) YHProfile.open(); }")
        pg.wait_for_timeout(700)
        r = pg.evaluate(JS)
        print(w, 'wrap', r['wrap'], 'av', r['av'], 'img', r['img'])
        for k, v in r['items'].items():
            print('   ', k, v, ' rel%:', [round((v[1] - r['img'][1]) / r['img'][3] * 100), round((v[0] + v[2] / 2 - r['img'][0]) / r['img'][2] * 100)])
        ctx.close()
    b.close()
