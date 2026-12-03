#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import os, functools, threading, http.server, socketserver, random, sys
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright
ROOT = '/workspace/work/soul/vocal-player'
PORT = 8233


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()


serve()
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844})
    pg = ctx.new_page()
    pg.goto('http://127.0.0.1:%d/index.html?v=%d' % (PORT, random.randint(1000, 9999)), wait_until='load')
    pg.wait_for_timeout(800)
    print(pg.evaluate("""() => {
      function chain(el){ var out=[]; while(el && el!==document.documentElement){ out.push(el.tagName+'.'+(el.className||'')+'#'+(el.id||'')); el=el.parentElement; } return out.slice(0,5); }
      return {
        studio: chain(document.querySelector('#studioView')),
        hmInKids: Array.prototype.map.call(document.querySelector('.hm-in').children, c=>c.tagName+'.'+c.className+'#'+c.id),
        homeKids: Array.prototype.map.call(document.querySelector('#homeScreen').children, c=>c.tagName+'.'+c.className+'#'+c.id),
        scrollH: document.querySelector('#homeScreen').scrollHeight,
        clientH: document.querySelector('#homeScreen').clientHeight
      };
    }"""))
    b.close()
