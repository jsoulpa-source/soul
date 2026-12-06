import os, threading, functools, http.server, socketserver, json
os.environ.setdefault('LD_LIBRARY_PATH','/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright
ROOT='/workspace/work/soul/vocal-player'; PORT=8819
def serve():
    h=functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address=True
    socketserver.TCPServer(('127.0.0.1',PORT),h).serve_forever()
threading.Thread(target=serve,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    pg=ctx.new_page()
    pg.goto('http://127.0.0.1:%d/index.html?p=1'%PORT, wait_until='load')
    pg.wait_for_timeout(1200)
    print(json.dumps(pg.evaluate("""() => {
      const g = s => { const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return {t:+r.top.toFixed(1),b:+r.bottom.toFixed(1),l:+r.left.toFixed(1),r:+r.right.toFixed(1),h:+r.height.toFixed(1)}; };
      return {emblem:g('.hm-emblem'), char:g('.hm-char'), mascot:g('#hmMascot'), bubble:g('#hmBubble'), angry:g('#hmAngry')};
    }"""), ensure_ascii=False, indent=1))
    b.close()
