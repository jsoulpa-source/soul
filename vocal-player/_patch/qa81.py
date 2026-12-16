#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""연호 스튜디오 v8.1 — 로컬 QA (390 · 768) + 계획서 스크린샷"""
import os, functools, threading, http.server, socketserver, sys, json, random
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work/soul/vocal-player'
OUT = '/workspace/browser'
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8271
errs = []


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()


SEED = """localStorage.setItem('yhCoinsV75', JSON.stringify({spent:0,
  own:{stage:['room','club'], light:['basic','pin'], member:['drummer','guitarist','bassist','keyboardist','chorus']},
  eq:{stage:'club', light:'pin', members:['drummer','guitarist','bassist','keyboardist','chorus']}}));
localStorage.setItem('yhProfV74', JSON.stringify({v:1, active:'p1',
  list:[{id:'p1', name:'연호', av:'noah'}], data:{p1:{base:null}}}));
localStorage.setItem('yhDailyV6', JSON.stringify({rhythm:{1:true,2:true,3:true}, harmony:{}, world:{}}));"""

JS_STAGE = """() => {
  const box = e => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
  const out = {stage: box(document.querySelector('#pfStage')), lead: box(document.querySelector('.pf-lead')), figs: {}};
  document.querySelectorAll('.pf-fig').forEach(f => { out.figs[f.className.replace('pf-fig ', '')] = box(f); });
  out.coin = box(document.querySelector('#pfCoin'));
  out.hf = document.querySelector('.pf-hf2') ? document.querySelector('.pf-hf2').innerText.replace(/\\n/g, ' | ') : '';
  return out;
}"""


def main():
    serve()
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox'])

        # ---------------- 390 ----------------
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                            is_mobile=True, has_touch=True)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('390 PAGEERROR: ' + str(e)))
        pg.on('console', lambda m: errs.append('390 CONSOLE: ' + m.text[:200]) if m.type == 'error' else None)
        pg.add_init_script(SEED)
        pg.goto('http://127.0.0.1:%d/index.html' % PORT, wait_until='load')
        pg.wait_for_timeout(1300)
        print('build:', pg.inner_text('#buildTag'))
        pg.screenshot(path=OUT + '/yh-studio-v81-home-390.png')

        # 말풍선 탭 → 문구 변경
        first = pg.inner_text('#hmBubbleTx')
        pg.click('#hmBubble')
        pg.wait_for_timeout(350)
        second = pg.inner_text('#hmBubbleTx')
        print('bubble:', repr(first), '->', repr(second), 'changed:', first != second)

        # 프로필
        pg.evaluate("() => YHProfile.open()")
        pg.wait_for_timeout(900)
        print('STAGE 390:', json.dumps(pg.evaluate(JS_STAGE), ensure_ascii=False))
        pg.screenshot(path=OUT + '/yh-studio-v81-profile-390.png')

        # 캐릭터 팝업
        pg.click('[data-pfmodal="char"]')
        pg.wait_for_timeout(600)
        pg.screenshot(path=OUT + '/yh-studio-v81-char-popup-390.png')
        pg.click('[data-char="sera"]')
        pg.wait_for_timeout(500)
        print('after pick:', pg.evaluate("() => YHProfile.state().av"))
        pg.click('#yhModalOk')
        pg.wait_for_timeout(500)

        # 샵 팝업 (밴드 멤버)
        pg.click('[data-pfmodal="shop"]')
        pg.wait_for_timeout(500)
        pg.click('[data-shop="tab"][data-k="member"]')
        pg.wait_for_timeout(400)
        pg.screenshot(path=OUT + '/yh-studio-v81-shop-popup-390.png')
        pg.click('#yhModalOk')
        pg.wait_for_timeout(400)

        # 오각형 · 기록판 팝업
        pg.click('[data-pfmodal="radar"]')
        pg.wait_for_timeout(600)
        pg.screenshot(path=OUT + '/x-v81-radar-390.png')
        pg.click('#yhModalOk')
        pg.wait_for_timeout(400)
        pg.click('[data-pfmodal="log"]')
        pg.wait_for_timeout(500)
        pg.screenshot(path=OUT + '/x-v81-log-390.png')
        pg.click('#yhModalOk')
        pg.wait_for_timeout(300)
        pg.click('#profClose')
        pg.wait_for_timeout(500)

        # ---------------- 리듬 ----------------
        pg.click('#modeDaily')
        pg.wait_for_timeout(600)
        pg.click('#dlList [data-open="4"]')
        pg.wait_for_timeout(500)
        pg.click('#dlsStart')
        pg.wait_for_timeout(1100)
        pg.evaluate("() => { const d = document.querySelector('#rtDots [data-pg=\"2\"]'); if (d) d.click(); }")
        pg.wait_for_timeout(700)
        print('rhythm p2 substeps:', pg.evaluate("""() => ({
          aHidden: document.querySelector('#rtP2A').hidden, bHidden: document.querySelector('#rtP2B').hidden,
          onPg: Array.prototype.map.call(document.querySelectorAll('#rtHub .rt-pg.on'), e => e.id),
          dlbar: document.querySelector('#dlBar').hidden,
          hint: !!document.querySelector('.nb-snarehint'),
          beat24: document.querySelectorAll('#nbPillar .nb-gcell.snare.beat24').length,
          navCards: document.querySelectorAll('#rtP2 .rt-navcard').length })"""))
        pg.screenshot(path=OUT + '/x-v81-rhythm2a-390.png')
        pg.click('#rtP2ToB')
        pg.wait_for_timeout(600)
        pg.screenshot(path=OUT + '/x-v81-rhythm2b-390.png')
        pg.click('#nbPillarPlay')
        pg.wait_for_timeout(900)
        print('pulse:', pg.evaluate("() => document.querySelectorAll('#nbPillar .nb-gcell.pulse').length"))
        pg.wait_for_timeout(1600)
        pg.evaluate("() => { const d = document.querySelector('#rtDots [data-pg=\"4\"]'); if (d) d.click(); }")
        pg.wait_for_timeout(800)
        # 장르 카드 전환
        pg.click('#rtCards .gcard .gstep')
        pg.wait_for_timeout(160)
        print('lift:', pg.evaluate("() => !!document.querySelector('#rtCards .gcard.lift')"))
        pg.wait_for_timeout(700)
        print('lesson open:', pg.evaluate("() => !document.querySelector('#rtLesson').hidden"))
        pg.screenshot(path=OUT + '/x-v81-genre-lesson-390.png')
        pg.click('#rtBack')
        pg.wait_for_timeout(600)

        # ---------------- 화음 ----------------
        pg.click('#rtHomeBtn')
        pg.wait_for_timeout(600)
        pg.click('#modeDaily')
        pg.wait_for_timeout(600)
        pg.click('#dailyRoot .dl-tab[data-track="harmony"]')
        pg.wait_for_timeout(500)
        pg.click('#dlList [data-open="1"]')
        pg.wait_for_timeout(500)
        pg.click('#dlsStart')
        pg.wait_for_timeout(1200)
        print('harmony:', pg.evaluate("""() => ({
          concepts: !!document.querySelector('#hxConcepts'),
          defcard: !!document.querySelector('#hxDef1'),
          dlbar: document.querySelector('#dlBar').hidden,
          bodyClass: document.body.className,
          navcards: document.querySelectorAll('#hxP1 .rt-navcard').length })"""))
        pg.screenshot(path=OUT + '/x-v81-harmony-390.png')
        pg.evaluate("() => { document.querySelector('#hxBody').scrollTop = 0; }")
        pg.click('[data-hxinfo]')
        pg.wait_for_timeout(500)
        pg.screenshot(path=OUT + '/x-v81-harmony-info-390.png')
        pg.click('#yhModalOk')
        pg.wait_for_timeout(300)
        # 4 실전
        pg.click('#hxTabs [data-step="4"]')
        pg.wait_for_timeout(700)
        pg.evaluate("() => { document.querySelector('#hxBody').scrollTop = 520; }")
        pg.wait_for_timeout(300)
        print('hx4:', pg.evaluate('''() => ({
          parts: document.querySelectorAll('#hxSamples .hx-smp').length,
          lvls: document.querySelectorAll('#hxLevels [data-hxlv]').length,
          guide: document.querySelector('#hxGuide') ? document.querySelector('#hxGuide').innerText : '',
          flow: document.querySelectorAll('.hx-flow span').length })'''))
        pg.screenshot(path=OUT + '/x-v81-harmony4-390.png')
        pg.click('#hxLevels [data-hxlv="3"]')
        pg.wait_for_timeout(200)
        print('lv3:', pg.evaluate("() => document.querySelector('#hxLevels .on').innerText"))
        ctx.close()

        # ---------------- 768 (폴드) ----------------
        ctx = b.new_context(viewport={'width': 768, 'height': 1024}, device_scale_factor=2)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('768 PAGEERROR: ' + str(e)))
        pg.on('console', lambda m: errs.append('768 CONSOLE: ' + m.text[:200]) if m.type == 'error' else None)
        pg.add_init_script(SEED)
        pg.goto('http://127.0.0.1:%d/index.html' % PORT, wait_until='load')
        pg.wait_for_timeout(1300)
        pg.screenshot(path=OUT + '/x-v81-home-fold.png')
        pg.evaluate("() => YHProfile.open()")
        pg.wait_for_timeout(900)
        print('STAGE 768:', json.dumps(pg.evaluate(JS_STAGE), ensure_ascii=False))
        pg.screenshot(path=OUT + '/yh-studio-v81-profile-fold.png')
        pg.click('[data-pfmodal="char"]')
        pg.wait_for_timeout(600)
        pg.screenshot(path=OUT + '/x-v81-char-popup-fold.png')
        pg.click('#yhModalOk')
        ctx.close()
        b.close()

    print('=== ERRORS ===')
    for e in errs:
        print(e)
    print('count', len(errs))


main()
