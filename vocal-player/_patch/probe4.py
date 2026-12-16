#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import os, functools, threading, http.server, socketserver, random
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright
ROOT = '/workspace/work/soul/vocal-player'
PORT = 8236


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()


serve()
JS = """() => {
  const e = document.elementFromPoint(200, 100);
  const out = [];
  let x = e;
  while (x && x !== document.documentElement) { out.push(x.tagName + '.' + (x.className||'') + '#' + (x.id||'')); x = x.parentElement; }
  const hs = document.querySelector('#homeScreen');
  return { chain: out.slice(0, 8), homeStyle: hs.getAttribute('style'),
           bgImg: getComputedStyle(hs).backgroundImage.slice(0,80),
           sections: Array.prototype.map.call(document.body.children, c => c.tagName + '#' + c.id + '.' + c.className + ':' + getComputedStyle(c).display + '/z' + getComputedStyle(c).zIndex) };
}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844})
    pg = ctx.new_page()
    pg.goto('http://127.0.0.1:%d/index.html?v=%d' % (PORT, random.randint(1000, 9999)), wait_until='load')
    pg.wait_for_timeout(600)
    r = pg.evaluate(JS)
    print(r['chain'])
    print(r['bgImg'], '| style=', r['homeStyle'])
    for s in r['sections']:
        print('  ', s[:110])
    b.close()
