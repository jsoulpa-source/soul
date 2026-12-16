import os, threading, functools, http.server, socketserver
os.environ.setdefault('LD_LIBRARY_PATH','/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/deb/libs')
from playwright.sync_api import sync_playwright
ROOT='/workspace/work/soul/vocal-player'; PORT=8836
ids=['yeonnam','hongdae','yonsei','mnet','haeundae','songdo','gocheok','mars']
def serve():
    h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=ROOT)
    socketserver.TCPServer.allow_reuse_address=True
    socketserver.TCPServer(('127.0.0.1',PORT),h).serve_forever()
threading.Thread(target=serve,daemon=True).start()
def seed(sid):
    return ("localStorage.setItem('yhCoinsV75', JSON.stringify({spent:0,own:{stage:%r,light:['basic'],member:['drummer','guitarist','bassist','keyboardist','chorus']},eq:{stage:'%s',light:'basic',members:['drummer','guitarist','bassist','keyboardist','chorus']}}));"
           "localStorage.setItem('yhProfV74', JSON.stringify({v:1,active:'p1',list:[{id:'p1',name:'연호',av:'noah'}],data:{p1:{base:null}}}));") % (ids, sid)
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    for sid in ids:
        for w,h,tag in [(390,844,'390'),(768,1024,'fold')]:
            ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=w<600,has_touch=True)
            pg=ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto('http://127.0.0.1:%d/index.html?v=t'%PORT,wait_until='domcontentloaded')
            pg.evaluate(seed(sid))
            pg.goto('http://127.0.0.1:%d/index.html?v=t2'%PORT,wait_until='load'); pg.wait_for_timeout(700)
            pg.evaluate("() => document.querySelector('#profBtn').click()"); pg.wait_for_timeout(500)
            st=pg.query_selector('#pfStage')
            st.screenshot(path='/workspace/browser/tour-%s-%s.png'%(sid,tag))
            if tag=='390':
                pg.evaluate("() => document.querySelector('.pf-cam-btn[data-cam=\\\"drone\\\"]').click()"); pg.wait_for_timeout(650)
                st.screenshot(path='/workspace/browser/tour-%s-%s-drone.png'%(sid,tag))
            ctx.close()
    b.close()
print('errors',errs[:5], len(errs))
