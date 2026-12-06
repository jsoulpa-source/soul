#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""연호 스튜디오 v8.0.1 — 로컬 QA (390 · 768) + 계획서 스크린샷.

확인 항목
 1) 프로필 무대의 아이템(선글라스·체인·기타)이 펫에 붙어 있는가 (390 / 768)
 2) 홈 📍 안내·레슨 문의 기본 접힘 → 누르면 펼침
 3) 리듬 연습 하단 플로팅 바 없음 · ⑤ 필인 도착 시 자동 완료
 4) 데일리 리듬 4강 제목 변경
 5) 리듬 4페이지 머리 중복 제거
 6) 사전 레벨 테스트 단계별 🔄 다시 하기
 7) 홈 상단 아치·호랑이 잘림 없음 (390 / 768, 짧은 높이 포함)
"""
import os, functools, threading, http.server, socketserver, random, sys, json
os.environ.setdefault('LD_LIBRARY_PATH',
                      '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright

ROOT = '/workspace/work/soul/vocal-player'
OUT = '/workspace/browser'
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8241
errs = []


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    s = socketserver.TCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()


SEED = """localStorage.setItem('yhCoinsV75', JSON.stringify({spent:0,
  own:{stage:['room'], light:['basic'], item:['glasses','chain','guitar']},
  eq:{stage:'room', light:'basic', items:['glasses','chain','guitar']}}));
localStorage.setItem('yhProfV74', JSON.stringify({v:1, active:'p1',
  list:[{id:'p1', name:'연호', av:'capybara'}], data:{p1:{base:null}}}));
localStorage.setItem('yhDailyV6', JSON.stringify({rhythm:{1:true,2:true,3:true}, harmony:{}, world:{}}));"""

JS_HOME = """() => {
  const h = document.querySelector('#homeScreen');
  const a = document.querySelector('.hm-arch').getBoundingClientRect();
  const m = document.querySelector('.hm-mascot').getBoundingClientRect();
  return {scrollTop: h.scrollTop, scrollH: h.scrollHeight, clientH: h.clientHeight,
          archTop: Math.round(a.top), mascotTop: Math.round(m.top)};
}"""
JS_HERO = """() => {
  const box = e => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
  const wrap = document.querySelector('.pf-petwrap'), img = document.querySelector('.pf-av .pet-img');
  const out = {wrap: box(wrap), img: box(img), items: {}};
  document.querySelectorAll('.pf-items i').forEach(i => { out.items[i.className] = box(i); });
  return out;
}"""
JS_LINKS = """() => {
  const w = document.querySelector('#hmLinks');
  const body = document.querySelector('#hmLinksBody');
  return {open: w.getAttribute('data-open'), bodyShown: !!body && getComputedStyle(body).display !== 'none',
          expanded: document.querySelector('#hmLinksT').getAttribute('aria-expanded'),
          links: Array.prototype.map.call(document.querySelectorAll('#hmLinksBody .hm-link'),
            a => a.querySelector('b').textContent)};
}"""
JS_RHYTHM = """() => {
  const bar = document.querySelector('#dlBar');
  const p4 = document.querySelector('#rtP4');
  const hd = p4 ? p4.querySelectorAll('.rt-pghd, .rt-lead') : [];
  const pages = Array.prototype.map.call(document.querySelectorAll('#rtHub .rt-pg.on'), p => p.id);
  return {barHidden: bar.hidden, barClass: document.body.className,
          page4Leads: hd.length,
          page4Text: p4 ? p4.querySelector('.rt-lead') ? 'has-lead' : 'no-lead' : 'none',
          onPage: pages,
          done: JSON.parse(localStorage.getItem('yhDailyV6') || '{}').rhythm || {}};
}"""
JS_PT = """() => {
  const t = document.querySelector('#rapTest');
  return {html: t ? t.innerText.slice(0, 600) : '', view: (window.VP && VP.rap) ? VP.rap.state().view : ''};
}"""


def main():
    serve()
    with sync_playwright() as p:
        b = p.chromium.launch()
        # ---------- 390 ----------
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                            is_mobile=True, has_touch=True)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE %s: %s' % (m.type, m.text[:220])) if m.type == 'error' else None)
        pg.goto('http://127.0.0.1:%d/index.html?qa=%d' % (PORT, random.randint(1000, 99999)), wait_until='load')
        pg.evaluate("() => { %s }" % SEED)
        pg.reload(wait_until='load')
        pg.wait_for_timeout(1300)
        print('build:', pg.inner_text('#buildTag'))

        # 7) 홈 잘림
        print('HOME 390:', pg.evaluate(JS_HOME))
        pg.screenshot(path=OUT + '/yh-studio-v801-home-390.png')

        # 2) 안내 접힘 → 펼침
        print('LINKS closed:', pg.evaluate(JS_LINKS))
        pg.screenshot(path=OUT + '/x-v801-links-closed-390.png')
        pg.evaluate("() => { const h=document.querySelector('#homeScreen'); h.scrollTop = h.scrollHeight; }")
        pg.wait_for_timeout(400)
        pg.screenshot(path=OUT + '/yh-studio-v801-home-390-links.png')
        pg.click('#hmLinksT')
        pg.wait_for_timeout(500)
        print('LINKS open:', pg.evaluate(JS_LINKS))
        pg.screenshot(path=OUT + '/x-v801-links-open-390.png')
        pg.click('#hmLinksT')
        pg.wait_for_timeout(300)

        # 1) 프로필 무대
        pg.evaluate("() => { if (window.YHProfile) YHProfile.open(); }")
        pg.wait_for_timeout(900)
        print('HERO 390:', pg.evaluate(JS_HERO))
        pg.screenshot(path=OUT + '/x-v801-hero-390.png')
        pg.screenshot(path=OUT + '/yh-studio-v801-hero-390.png',
                      clip={'x': 0, 'y': 60, 'width': 390, 'height': 330})
        pg.click('#profClose')
        pg.wait_for_timeout(500)

        # 4·5·3) 데일리 리듬 4강 → 리듬 연습
        pg.click('#modeDaily')
        pg.wait_for_timeout(600)
        pg.screenshot(path=OUT + '/x-v801-daily-390.png')
        pg.click('#dlList [data-open="4"]')
        pg.wait_for_timeout(500)
        pg.screenshot(path=OUT + '/x-v801-sheet-390.png')
        pg.click('#dlsStart')
        pg.wait_for_timeout(1100)
        print('RHYTHM p3:', pg.evaluate(JS_RHYTHM))
        pg.screenshot(path=OUT + '/x-v801-rhythm3-390.png')
        pg.click('#rtP3Next')
        pg.wait_for_timeout(700)
        print('RHYTHM p4:', pg.evaluate(JS_RHYTHM))
        pg.screenshot(path=OUT + '/yh-studio-v801-rhythm-390.png')
        pg.click('#rtP4Next')
        pg.wait_for_timeout(900)
        print('RHYTHM p5:', pg.evaluate(JS_RHYTHM))
        pg.screenshot(path=OUT + '/x-v801-rhythm5-390.png')

        # 6) 사전 레벨 테스트
        pg.evaluate("() => { document.querySelector('#rtHomeBtn').click(); }")
        pg.wait_for_timeout(500)
        pg.click('#modeStudio')
        pg.wait_for_timeout(400)
        pg.click('#modeRap')
        pg.wait_for_timeout(700)
        pg.click('#rapHome [data-rfl="test"]')
        pg.wait_for_timeout(500)
        pg.click('#rapTest [data-rfl="ptstart"]')
        pg.wait_for_timeout(600)
        print('PT ready:', pg.evaluate(JS_PT)['html'][:200].replace('\n', ' | '))
        pg.screenshot(path=OUT + '/x-v801-pt-ready-390.png')
        pg.click('#rapTest [data-rfl="ptstep"]')
        pg.wait_for_timeout(600)
        pg.evaluate("VP.rap.auto(0)")
        for _ in range(60):
            pg.wait_for_timeout(200)
            if pg.evaluate("!document.querySelector('#rflPlay') || document.querySelector('#rflPlay').hidden"):
                break
        pg.wait_for_timeout(500)
        print('PT stage result:', pg.evaluate(JS_PT)['html'][:300].replace('\n', ' | '))
        pg.screenshot(path=OUT + '/yh-studio-v801-test-retry-390.png')
        # 다시 하기 → 같은 단계로
        pg.click('#rapTest [data-rfl="ptagain"]')
        pg.wait_for_timeout(700)
        print('PT again view:', pg.evaluate(JS_PT)['view'])
        ctx.close()

        # ---------- 768 (폴드 펼친 폭) ----------
        for (w, h, tag) in [(768, 1024, 'fold'), (768, 700, 'foldshort')]:
            ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2)
            pg = ctx.new_page()
            pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
            pg.on('console', lambda m: errs.append('CONSOLE %s: %s' % (m.type, m.text[:220])) if m.type == 'error' else None)
            pg.goto('http://127.0.0.1:%d/index.html?qa=%d' % (PORT, random.randint(1000, 99999)), wait_until='load')
            pg.evaluate("() => { %s }" % SEED)
            pg.reload(wait_until='load')
            pg.wait_for_timeout(1200)
            print('HOME %s:' % tag, pg.evaluate(JS_HOME))
            pg.screenshot(path=OUT + '/yh-studio-v801-home-%s.png' % tag)
            pg.evaluate("() => { if (window.YHProfile) YHProfile.open(); }")
            pg.wait_for_timeout(900)
            print('HERO %s:' % tag, pg.evaluate(JS_HERO))
            if tag == 'fold':
                pg.screenshot(path=OUT + '/yh-studio-v801-fold-hero.png')
                pg.screenshot(path=OUT + '/x-v801-fold-hero-crop.png',
                              clip={'x': 0, 'y': 100, 'width': 768, 'height': 420})
            ctx.close()
        b.close()
    print('ERRORS:', len(errs))
    for e in errs[:15]:
        print(' ', e)


if __name__ == '__main__':
    main()
