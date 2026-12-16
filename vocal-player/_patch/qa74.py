#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v7.4 390x844 QA — 로컬 서버 + Playwright.
   스크린샷은 browser/ 에, 수치는 stdout 에."""
import os, subprocess, sys, time, json, threading, http.server, socketserver, functools

ROOT = '/workspace/work/soul/vocal-player'
OUT = '/workspace/browser'
PORT = 8831

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(('127.0.0.1', PORT), h)
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    return srv


def main():
    from playwright.sync_api import sync_playwright
    srv = serve()
    time.sleep(0.5)
    errs = []
    shots = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE %s: %s' % (m.type, m.text)) if m.type == 'error' else None)

        def shot(name):
            path = os.path.join(OUT, name)
            pg.screenshot(path=path)
            shots.append(path)

        def gap(sel_body, sel_last):
            """화면 아래 여백(px) — 스크롤 영역의 보이는 바닥과 마지막 카드 사이"""
            return pg.evaluate("""([b,l])=>{
              const bd=document.querySelector(b), ls=document.querySelector(l);
              if(!bd||!ls) return null;
              const br=bd.getBoundingClientRect(), lr=ls.getBoundingClientRect();
              return Math.round(br.bottom-lr.bottom);
            }""", [sel_body, sel_last])

        def rect(sel):
            return pg.evaluate("""(s)=>{const e=document.querySelector(s); if(!e) return null;
              const r=e.getBoundingClientRect(); return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),bottom:Math.round(r.bottom),hidden:!!e.hidden};}""", sel)

        pg.goto('http://127.0.0.1:%d/index.html?v=qa' % PORT, wait_until='load')
        pg.wait_for_timeout(600)
        print('== home', pg.title())
        print('build', pg.inner_text('#buildTag'))
        shot('qa-01-home.png')

        # ---- 기록 심기 (다이아몬드 확인용)
        pg.evaluate('''() => {
          const favs=[]; for (let i=1;i<=4;i++) favs.push({id:'r'+i,kind:i<=2?'rhythm':'harmony',title:'t'+i,sub:'s',spec:{},at:Date.now()});
          localStorage.setItem('yhDailyV6', JSON.stringify({rhythm:{1:1,2:1,3:1},harmony:{1:1,2:1},world:{1:1},notes:{},last:{}}));
          localStorage.setItem('yhRapV73', JSON.stringify({lv:3,unlocked:4,done:{1:{tap:1,lyric:1,ear:1},2:{tap:1,lyric:1},3:{tap:1}},place:{lv:3,ms:74,hit:82,eng:70,at:Date.now()},tempo:0.85,sc:{1:{tap:88},2:{tap:71},3:{ear:64}}}));
          localStorage.setItem('yhFavV72', JSON.stringify(favs));
          localStorage.setItem('vpRhythmV24', JSON.stringify({p1:{s1:1,s2:2,s3:0},p2:{s1:1,s2:0,s3:0}}));
          localStorage.setItem('yhOtlV74', JSON.stringify({best:82,runs:3,sec:{hook:82},at:Date.now()}));
          localStorage.removeItem('yhProfV74');
        }''')
        pg.reload(wait_until='load')
        pg.wait_for_timeout(700)
        print('seeded axes', pg.evaluate("JSON.stringify(YHProfile.axes())"))
        pg.screenshot(path=os.path.join(OUT,'qa-01b-home-seeded.png'))

        # ---- 프로필
        pg.click('#hmProf')
        pg.wait_for_timeout(500)
        print('prof key', pg.evaluate("YHNav.key()"))
        print('profile gap', gap('#profBody', '#profBody > *:last-child'))
        shot('qa-02-profile.png')
        print('poly count', pg.evaluate("document.querySelectorAll('#profBody svg polygon').length"))
        print('svg text', pg.evaluate("[...document.querySelectorAll('#profBody .pf-legend span')].map(x=>x.textContent).join('|')"))

        # 아바타 바꾸기
        pg.click('[data-pf="av"][data-av="rabbit"]')
        pg.wait_for_timeout(350)
        shot('qa-03-profile-rabbit.png')
        print('hero avatar', pg.evaluate("document.querySelector('.pf-hero .pf-av svg rect').getAttribute('fill')"))

        # 성장 확인: 기록을 더 쌓고 다시 그리기
        pg.evaluate('''() => {
          localStorage.setItem('yhDailyV6', JSON.stringify({rhythm:{1:1,2:1,3:1,4:1,5:1,6:1},harmony:{1:1,2:1,3:1,4:1},world:{1:1,2:1},notes:{},last:{}}));
          localStorage.setItem('yhRapV73', JSON.stringify({lv:4,unlocked:5,done:{1:{tap:1,lyric:1,ear:1},2:{tap:1,lyric:1,ear:1},3:{tap:1,lyric:1,ear:1},4:{tap:1}},place:{lv:4,ms:58,hit:90,eng:80,at:Date.now()},tempo:0.85,sc:{1:{tap:88},2:{tap:71},3:{ear:64},4:{tap:81}}}));
          localStorage.setItem('yhOtlV74', JSON.stringify({best:91,runs:6,sec:{hook:91},at:Date.now()}));
          YHProfile.paint();
        }''')
        pg.wait_for_timeout(900)
        print('badge after grow', pg.inner_text('.pf-badge'))
        print('axes now', pg.evaluate("JSON.stringify(YHProfile.axes())"))
        shot('qa-03b-profile-growth.png')

        # 기준점 저장
        pg.click('[data-pf="base"]')
        pg.wait_for_timeout(400)
        print('badge', pg.inner_text('.pf-badge'))
        shot('qa-04-profile-base.png')

        # ---- 랩 아카데미
        pg.click('#profClose')
        pg.wait_for_timeout(500)
        print('after prof close key', pg.evaluate("YHNav.key()"))
        print('homeMain', pg.evaluate("getComputedStyle(document.getElementById('homeMain')).display"))
        pg.click('#modeStudio')
        pg.wait_for_timeout(300)
        pg.click('#modeRap')
        pg.wait_for_timeout(500)
        print('rap key', pg.evaluate("YHNav.key()"))
        print('dock hidden on rap home', rect('#rapDock')['hidden'])
        print('rap home gap', gap('#rapBody', '#rapBody #rapHome > *:last-child'))
        shot('qa-05-rap-home.png')

        # LV.1
        pg.click('[data-rap="open"][data-st="1"]')
        pg.wait_for_timeout(500)
        print('stage key', pg.evaluate("YHNav.key()"))
        print('dock rect', rect('#rapDock'))
        print('pad rect', rect('#rapThumbPad'))
        print('tap pane gap', gap('#rapBody', '#rapTapScore'))
        shot('qa-06-rap-lv1.png')

        # 시작 + 탭
        pg.click('[data-rap="tapstart"]')
        pg.wait_for_timeout(2600)
        for i in range(8):
            pg.mouse.click(195, 780)
            pg.wait_for_timeout(230)
        shot('qa-07-rap-lv1-play.png')
        print('pad fb', pg.evaluate("document.querySelector('#rapThumbPad').dataset.fb||''"))
        pg.wait_for_timeout(4000)

        # 귀로만
        pg.click('[data-rap="mode"][data-m="ear"]')
        pg.wait_for_timeout(400)
        print('ear dock', rect('#rapDock')['hidden'])
        shot('qa-08-rap-ear.png')

        # 가사 탭 (dock 숨김 확인)
        pg.click('[data-rap="mode"][data-m="lyric"]')
        pg.wait_for_timeout(400)
        print('lyric dock hidden', rect('#rapDock')['hidden'])
        shot('qa-09-rap-lyric.png')

        # ---- 테스트 화면 (dock)
        pg.click('[data-rap="back"]')
        pg.wait_for_timeout(400)
        pg.click('[data-rap="test"]')
        pg.wait_for_timeout(500)
        shot('qa-10-rap-test-intro.png')
        print('test intro gap', gap('#rapBody', '#rapTest .rap-tcard'))
        pg.click('[data-rap="testgo"]')
        pg.wait_for_timeout(500)
        print('test rhythm dock', rect('#rapDock'))
        shot('qa-11-rap-test-rhythm.png')

        # ---- OTL (테스트 화면 → 안드로이드 back 으로 랩 홈)
        pg.evaluate("history.back()")
        pg.wait_for_timeout(600)
        print('back from test ->', pg.evaluate("YHNav.key()"))
        pg.click('[data-rap="otl"]')
        pg.wait_for_timeout(600)
        print('otl key', pg.evaluate("YHNav.key()"))
        print('otl section lines', pg.evaluate("document.querySelectorAll('.otl-ln').length"))
        print('otl gap p1', gap('#rapBody', '#rapBody #rapOtl > *:last-child'))
        shot('qa-12-otl-part1.png')
        pg.click('.otl-ln')
        pg.wait_for_timeout(1200)
        shot('qa-13-otl-line-play.png')
        pg.wait_for_timeout(1500)

        pg.click('[data-otl="part"][data-p="2"]')
        pg.wait_for_timeout(500)
        print('otl part2 dock', rect('#rapDock'))
        print('otl gap p2', gap('#rapBody', '#rapBody #rapOtl > *:last-child'))
        shot('qa-14-otl-part2.png')

        pg.click('[data-otl="start"]')
        pg.wait_for_timeout(2400)
        print('otl running', pg.evaluate("JSON.stringify(YHOtl.state())"))
        for i in range(12):
            pg.mouse.click(195, 780)
            pg.wait_for_timeout(260)
        shot('qa-15-otl-playing.png')
        print('otl stats', pg.evaluate("JSON.stringify(YHOtl.state().stats)"))
        pg.click('[data-otl="stop"]')
        pg.wait_for_timeout(600)
        shot('qa-16-otl-stopped.png')

        # ---- 뒤로가기 체인
        print('---- back chain')
        pg.evaluate("history.back()")
        pg.wait_for_timeout(500)
        print('after 1 back:', pg.evaluate("YHNav.key()"))
        pg.evaluate("history.back()")
        pg.wait_for_timeout(500)
        print('after 2 back:', pg.evaluate("YHNav.key()"))
        pg.evaluate("history.back()")
        pg.wait_for_timeout(500)
        print('after 3 back:', pg.evaluate("YHNav.key()"))
        shot('qa-17-back-studio.png')
        pg.evaluate("history.back()")
        pg.wait_for_timeout(600)
        print('after 4 back:', pg.evaluate("YHNav.key()"))
        print('toast:', pg.evaluate("(()=>{const t=document.getElementById('yhToast');return t?t.textContent+'|'+(t.classList.contains('on')):'none';})()"))
        print('url still app:', pg.evaluate("location.pathname"))
        shot('qa-18-exit-guard.png')

        # 두 번째 back → 종료 시도
        pg.evaluate("history.back()")
        pg.wait_for_timeout(900)
        print('after exit back url:', pg.url)
        print('toast2:', pg.evaluate("(()=>{const t=document.getElementById('yhToast');return t?t.textContent:'none';})()"))

        b.close()
    srv.shutdown()
    print('---- shots')
    for s in shots:
        print(' ', s)
    print('---- errors', len(errs))
    for e in errs[:20]:
        print(' ', e)


if __name__ == '__main__':
    main()
