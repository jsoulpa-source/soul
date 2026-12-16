#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""연호 스튜디오 v8.1.1 — 로컬 QA (390 · 768)"""
import os, sys, threading, functools, http.server, socketserver, json
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work/soul/vocal-player'
OUT = '/workspace/browser'
PORT = 8817
errs = []

SEED = """localStorage.setItem('yhCoinsV75', JSON.stringify({spent:0,
  own:{stage:['room','club'], light:['basic','pin'], member:['drummer','guitarist','bassist','keyboardist','chorus']},
  eq:{stage:'club', light:'pin', members:['drummer','guitarist','bassist','keyboardist','chorus']}}));
localStorage.setItem('yhProfV74', JSON.stringify({v:1, active:'p1',
  list:[{id:'p1', name:'연호', av:'noah'}], data:{p1:{base:null}}}));
localStorage.setItem('yhDailyV6', JSON.stringify({rhythm:{1:true,2:true,3:true}, harmony:{}, world:{}}));"""


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(('127.0.0.1', PORT), h)
    srv.serve_forever()


threading.Thread(target=serve, daemon=True).start()


def shot(pg, name):
    p = os.path.join(OUT, name)
    pg.screenshot(path=p)
    print('shot', p)


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox'])

        # ---------- 390 ----------
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                            is_mobile=True, has_touch=True)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('390 PAGEERROR: ' + str(e)))
        pg.on('console', lambda m: errs.append('390 CONSOLE: ' + m.text[:200]) if m.type == 'error' else None)
        pg.add_init_script(SEED)
        pg.goto('http://127.0.0.1:%d/index.html?v=811' % PORT, wait_until='load')
        pg.wait_for_timeout(1500)
        print('build:', pg.inner_text('#buildTag'))
        shot(pg, 'yh-studio-v811-home-390.png')

        # 캐릭터 탭 반응
        pg.evaluate("() => document.querySelector('#hmMascot').click()")
        pg.wait_for_timeout(350)
        print('poke:', pg.inner_text('#hmAngry'))
        shot(pg, 'yh-studio-v811-poke-390.png')
        pg.wait_for_timeout(2000)

        pg.evaluate("() => YHProfile.open()")
        pg.wait_for_timeout(900)
        shot(pg, 'yh-studio-v811-stage-390.png')
        box = pg.evaluate("""() => {
          const st = document.querySelector('#pfStage').getBoundingClientRect();
          const out = {};
          [['lead','.pf-lead'],['drummer','.bm-drummer'],['key','.bm-key'],['chorus','.bm-chorus'],
           ['guitar','.bm-guitar'],['bass','.bm-bass'],['riser','.pf-riser'],['coin','.pf-coin']].forEach(([k,s])=>{
            const el = document.querySelector(s); if(!el){ out[k]=null; return; }
            const r = el.getBoundingClientRect();
            out[k] = {l:+(r.left-st.left).toFixed(1), t:+(r.top-st.top).toFixed(1),
                      r:+(r.right-st.left).toFixed(1), b:+(r.bottom-st.top).toFixed(1),
                      w:+r.width.toFixed(1), h:+r.height.toFixed(1)};
          });
          out.stage = {w:st.width, h:st.height};
          out.tip = !!document.querySelector('#pfBandTip');
          out.stg = !!document.querySelector('.pf-stg');
          return out;
        }""")
        print('GEOM390', json.dumps(box, ensure_ascii=False))

        # 캐릭터 팝업
        pg.click('[data-pfmodal="char"]')
        pg.wait_for_timeout(600)
        shot(pg, 'yh-studio-v811-story-390.png')
        pg.click('[data-char="soul"]')
        pg.wait_for_timeout(500)
        print('story soul:', pg.inner_text('#chrStory')[:200])
        shot(pg, 'yh-studio-v811-story-soul-390.png')
        pg.click('[data-char="noah"]')
        pg.wait_for_timeout(400)
        pg.click('#yhModalOk')
        pg.wait_for_timeout(500)

        # 샵 → 밴드 멤버 스토리
        pg.click('[data-pfmodal="shop"]')
        pg.wait_for_timeout(500)
        shot(pg, 'yh-studio-v811-shop-stage-390.png')
        pg.click('[data-shop="tab"][data-k="member"]')
        pg.wait_for_timeout(400)
        pg.click('[data-smem="drummer"]')
        pg.wait_for_timeout(600)
        shot(pg, 'yh-studio-v811-shop-story-390.png')
        print('shop story:', pg.inner_text('.sm-wrap.open .story-card')[:220])
        pg.click('#yhModalOk')
        pg.wait_for_timeout(400)

        # 툴팁 닫기
        print('tip before:', pg.evaluate("() => !!document.querySelector('#pfBandTip')"))
        pg.evaluate("() => { localStorage.removeItem('yhCoinsV75'); }")
        ctx.close()

        # ---------- 툴팁 있는 상태 (밴드 0명) ----------
        ctx2 = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                             is_mobile=True, has_touch=True)
        pg2 = ctx2.new_page()
        pg2.on('pageerror', lambda e: errs.append('390b PAGEERROR: ' + str(e)))
        pg2.on('console', lambda m: errs.append('390b CONSOLE: ' + m.text[:200]) if m.type == 'error' else None)
        pg2.add_init_script("""localStorage.setItem('yhProfV74', JSON.stringify({v:1, active:'p1',
          list:[{id:'p1', name:'연호', av:'tiger'}], data:{p1:{base:null}}}));""")
        pg2.goto('http://127.0.0.1:%d/index.html?v=811b' % PORT, wait_until='load')
        pg2.wait_for_timeout(1200)
        pg2.evaluate("() => YHProfile.open()")
        pg2.wait_for_timeout(800)
        print('tip empty band:', pg2.evaluate("() => { const t=document.querySelector('#pfBandTip'); return t? {txt:t.innerText, r:t.getBoundingClientRect().toJSON()} : null; }"))
        shot(pg2, 'yh-studio-v811-tip-390.png')
        pg2.click('[data-tipclose]', force=True)
        pg2.wait_for_timeout(400)
        print('tip after close:', pg2.evaluate("() => !!document.querySelector('#pfBandTip')"),
              '| ls:', pg2.evaluate("() => localStorage.getItem('yhBandTipV811')"))
        shot(pg2, 'yh-studio-v811-tip-closed-390.png')
        ctx2.close()

        # ---------- 768 fold ----------
        ctx3 = b.new_context(viewport={'width': 768, 'height': 1024}, device_scale_factor=2,
                             is_mobile=True, has_touch=True)
        pg3 = ctx3.new_page()
        pg3.on('pageerror', lambda e: errs.append('768 PAGEERROR: ' + str(e)))
        pg3.on('console', lambda m: errs.append('768 CONSOLE: ' + m.text[:200]) if m.type == 'error' else None)
        pg3.add_init_script(SEED)
        pg3.goto('http://127.0.0.1:%d/index.html?v=811c' % PORT, wait_until='load')
        pg3.wait_for_timeout(1300)
        pg3.evaluate("() => YHProfile.open()")
        pg3.wait_for_timeout(900)
        shot(pg3, 'yh-studio-v811-stage-fold.png')
        print('GEOM768', json.dumps(pg3.evaluate("""() => {
          const st = document.querySelector('#pfStage').getBoundingClientRect(); const out={};
          [['lead','.pf-lead'],['drummer','.bm-drummer'],['key','.bm-key'],['chorus','.bm-chorus'],
           ['guitar','.bm-guitar'],['bass','.bm-bass'],['riser','.pf-riser']].forEach(([k,s])=>{
            const el=document.querySelector(s); if(!el){out[k]=null;return;} const r=el.getBoundingClientRect();
            out[k]={l:+(r.left-st.left).toFixed(1),b:+(r.bottom-st.top).toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1)};});
          out.stage={w:st.width,h:st.height}; return out;}"""), ensure_ascii=False))
        pg3.click('[data-pfmodal="char"]')
        pg3.wait_for_timeout(500)
        shot(pg3, 'yh-studio-v811-story-fold.png')
        ctx3.close()

        b.close()
    print('ERRORS:', errs if errs else 'none')


main()
