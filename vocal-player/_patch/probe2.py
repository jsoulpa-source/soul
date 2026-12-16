#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import os, functools, threading, http.server, socketserver, random, sys
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright
ROOT = '/workspace/work/soul/vocal-player'
PORT = 8234


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()


serve()
JS = """() => {
  const q = s => document.querySelector(s);
  const r = s => { const e=q(s); if(!e) return null; const b=e.getBoundingClientRect(); return {t:Math.round(b.top),b:Math.round(b.bottom),h:Math.round(b.height),w:Math.round(b.width)}; };
  const home=q('#homeScreen');
  return {
    vp:[innerWidth,innerHeight],
    scrollH:home.scrollHeight, clientH:home.clientHeight, scrollTop:home.scrollTop,
    hmIn:r('.hm-in'), arch:r('.hm-arch'), mascot:r('.hm-mascot'),
    bg:getComputedStyle(home).backgroundColor,
    align:getComputedStyle(home).alignItems,
    margin:getComputedStyle(q('.hm-in')).margin,
    vocal:q('#vocalRoot') ? getComputedStyle(q('#vocalRoot')).display : 'none'
  };
}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h) in [(390, 844), (390, 700), (768, 1024), (768, 700)]:
        ctx = b.new_context(viewport={'width': w, 'height': h})
        pg = ctx.new_page()
        pg.goto('http://127.0.0.1:%d/index.html?v=%d' % (PORT, random.randint(1000, 9999)), wait_until='load')
        pg.wait_for_timeout(900)
        print(w, h, pg.evaluate(JS))
        pg.screenshot(path='/workspace/browser/probe-%dx%d.png' % (w, h))
        ctx.close()
    b.close()
