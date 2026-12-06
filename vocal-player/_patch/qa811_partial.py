import os, threading, functools, http.server, socketserver, json
os.environ.setdefault('LD_LIBRARY_PATH','/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright
ROOT='/workspace/work/soul/vocal-player'; PORT=8821; errs=[]
def serve():
    h=functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address=True
    socketserver.TCPServer(('127.0.0.1',PORT),h).serve_forever()
threading.Thread(target=serve,daemon=True).start()
cases = {
 'onlyguitar': {'own':{'stage':['room'],'light':['basic'],'member':['guitarist']},'eq':{'stage':'room','light':'basic','members':['guitarist']}},
 'guitar_chorus': {'own':{'stage':['festival'],'light':['gold'],'member':['guitarist','chorus']},'eq':{'stage':'festival','light':'gold','members':['guitarist','chorus']}},
 'drumonly': {'own':{'stage':['dome'],'light':['laser'],'member':['drummer','keyboardist']},'eq':{'stage':'dome','light':'laser','members':['drummer','keyboardist']}},
}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    for name,st in cases.items():
        ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
        pg=ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(name+': '+str(e)))
        pg.on('console', lambda m: errs.append(name+' console: '+m.text[:160]) if m.type=='error' else None)
        pg.add_init_script("localStorage.setItem('yhCoinsV75', JSON.stringify({spent:0, own:%s, eq:%s}));"
                           "localStorage.setItem('yhProfV74', JSON.stringify({v:1,active:'p1',list:[{id:'p1',name:'연호',av:'roa'}],data:{p1:{base:null}}}));" % (json.dumps(st['own']), json.dumps(st['eq'])))
        pg.goto('http://127.0.0.1:%d/index.html?c=%s'%(PORT,name), wait_until='load')
        pg.wait_for_timeout(1100)
        pg.evaluate("() => YHProfile.open()")
        pg.wait_for_timeout(700)
        pg.screenshot(path='/workspace/browser/yh-studio-v811-partial-%s.png'%name)
        print(name, pg.evaluate("() => ({riser: !!document.querySelector('.pf-riser:not([hidden])'), empty: !!document.querySelector('.pf-emptyband'), tip: !!document.querySelector('#pfBandTip'), figs: document.querySelectorAll('.pf-fig').length})"))
        ctx.close()
    b.close()
print('ERRORS:', errs or 'none')
