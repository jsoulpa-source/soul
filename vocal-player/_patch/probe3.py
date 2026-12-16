#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import os, functools, threading, http.server, socketserver, random
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright
ROOT = '/workspace/work/soul/vocal-player'
PORT = 8235


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()


serve()
JS = """() => {
  const el = document.querySelector('#homeScreen');
  const out = [];
  for (const sh of document.styleSheets) {
    let rules; try { rules = sh.cssRules; } catch(e) { continue; }
    for (const r of rules) {
      if (!r.selectorText) continue;
      if (!/background/.test(r.style.cssText)) continue;
      try { if (!el.matches(r.selectorText)) continue; } catch(e){}
      out.push(r.selectorText + ' => ' + (r.style.background||r.style.backgroundColor));
    }
  }
  return out.slice(-6);
}"""
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844})
    pg = ctx.new_page()
    pg.goto('http://127.0.0.1:%d/index.html?v=%d' % (PORT, random.randint(1000, 9999)), wait_until='load')
    pg.wait_for_timeout(600)
    for line in pg.evaluate(JS):
        print(' *', line[:220])
    b.close()
