import os, json
os.environ.setdefault('LD_LIBRARY_PATH','/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright
URL='https://jsoulpa-source.github.io/soul/vocal-player/'
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    pg=ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('PAGEERROR: '+str(e)))
    pg.on('console', lambda m: errs.append('CONSOLE: '+m.text[:160]) if m.type=='error' else None)
    pg.goto(URL+'?lab=test', wait_until='load')
    pg.wait_for_timeout(1600)
    # 캐릭터 3번 톡톡 → 비밀 연구실 카운트에 영향 없는지
    for i in range(3):
        pg.evaluate("() => document.querySelector('#hmMascot').click()")
        pg.wait_for_timeout(250)
    print('poke text:', pg.inner_text('#hmAngry'))
    print('lab modal open before 5 taps:', pg.evaluate("() => !document.querySelector('#labm').hidden"))
    for i in range(5):
        pg.evaluate("() => document.querySelector('#hmGold').click()")
        pg.wait_for_timeout(180)
    pg.wait_for_timeout(500)
    print('lab modal after 5 taps:', pg.evaluate("() => !document.querySelector('#labm').hidden"))
    print('lab title:', pg.evaluate("() => (document.querySelector('#labm')||{}).innerText ? document.querySelector('#labm').innerText.split('\\n').slice(0,3) : null"))
    pg.screenshot(path='/workspace/browser/yh-studio-v811-lab-390.png')
    ctx.close(); b.close()
print('ERRORS:', errs or 'none')
