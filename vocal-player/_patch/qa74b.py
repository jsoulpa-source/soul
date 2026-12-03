#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v7.4 QA 2 — 실기능: 랩 완주 → 다이아몬드 확장 / OTL 실제 음원 / keepAlive 스트림 / 뒤로가기 경로"""
import os, threading, http.server, socketserver, functools, time

ROOT = '/workspace/work/soul/vocal-player'
OUT = '/workspace/browser'
PORT = 8832
MP3 = '/workspace/downloads/otl/otl_vocal.mp3'
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')


def main():
    from playwright.sync_api import sync_playwright
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    errs = []
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('PAGEERROR: ' + str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE %s: %s' % (m.type, m.text)) if m.type == 'error' else None)
        pg.goto('http://127.0.0.1:%d/index.html?v=qa2' % PORT, wait_until='load')
        pg.wait_for_timeout(600)

        # ---------------- 1) keepAlive 스트림 라우팅
        print('== keepAlive')
        info = pg.evaluate("""(() => {
          const el = document.getElementById('keepAlive');
          const VPw = window.VP;
          let routed = null;
          try {
            if (VPw && VPw.engine && VPw.engine.ensureCtx) { VPw.engine.ensureCtx(); }
          } catch(e) {}
          return { type: el.tagName, hasStream: !!el.srcObject, streamTracks: el.srcObject ? el.srcObject.getAudioTracks().length : 0,
                   volume: el.volume, muted: el.muted, loop: el.loop, route: el.getAttribute('data-route'),
                   ctxState: VPw && VPw.engine && VPw.engine.ctx ? VPw.engine.ctx.state : 'none' };
        })()""")
        print(' keepAlive', info)

        # ---------------- 2) 랩 LV1 손 터치 완주 → 다이아몬드
        print('== rap run')
        axes0 = pg.evaluate("JSON.stringify(YHProfile.axes())")
        print(' axes before', axes0)
        pg.evaluate("VP.rap.open(); VP.rap.stage(1)")
        pg.wait_for_timeout(600)
        pg.click('[data-rap="tapstart"]')
        # 탭 그리드에 맞춰 대충 16번
        for i in range(18):
            pg.mouse.click(195, 770)
            pg.wait_for_timeout(320)
        pg.wait_for_timeout(14000)
        print(' tap score text:', pg.inner_text('#rapTapScore')[:80].replace('\n', ' / '))
        sc = pg.evaluate("JSON.parse(localStorage.getItem('yhRapV73')||'{}').sc")
        print(' rap sc', sc)
        axes1 = pg.evaluate("JSON.stringify(YHProfile.axes())")
        print(' axes after', axes1)

        # 프로필로 확인
        pg.evaluate("VP.rap.close(); YHNav.go('home')")
        pg.wait_for_timeout(600)
        pg.click('#hmProf')
        pg.wait_for_timeout(600)
        print(' badge', pg.inner_text('.pf-badge'))
        print(' polys', pg.evaluate("[...document.querySelectorAll('#profBody .pf-dia svg polygon')].map(e=>e.getAttribute('stroke')||e.getAttribute('fill'))"))
        pg.screenshot(path=os.path.join(OUT, 'qa2-profile-after-rap.png'))
        pg.click('#profClose')
        pg.wait_for_timeout(400)

        # ---------------- 3) OTL 실제 음원
        print('== otl music')
        pg.evaluate("VP.rap.open(); VP.rap.view('otl')")
        pg.wait_for_timeout(600)
        with pg.expect_file_chooser() as fc:
            pg.click('[data-otl="file"]')
        fc.value.set_files(MP3)
        pg.wait_for_timeout(800)
        print(' state', pg.evaluate("JSON.stringify({music:YHOtl.state().music})"))
        pg.click('.otl-ln')
        pg.wait_for_timeout(1500)
        print(' audio', pg.evaluate("JSON.stringify({t:YHOtl.state().audioTime, rate:YHOtl.state().audioRate, paused:YHOtl.state().audioPaused})"))
        pg.screenshot(path=os.path.join(OUT, 'qa2-otl-music.png'))
        pg.wait_for_timeout(2500)

        # 파트2 실제 음원으로 시작
        pg.click('[data-otl="part"][data-p="2"]')
        pg.wait_for_timeout(500)
        pg.click('[data-otl="start"]')
        pg.wait_for_timeout(3500)
        print(' music running', pg.evaluate("JSON.stringify({run:YHOtl.state().running, i:YHOtl.state().i, music:YHOtl.state().music, t:YHOtl.state().audioTime, paused:YHOtl.state().audioPaused})"))
        for i in range(10):
            pg.mouse.click(195, 770)
            pg.wait_for_timeout(300)
        pg.screenshot(path=os.path.join(OUT, 'qa2-otl-music-play.png'))
        pg.click('[data-otl="stop"]')
        pg.wait_for_timeout(500)

        # ---------------- 4) 뒤로가기 경로 (데일리 → 리듬)
        print('== back routes')
        pg.evaluate("VP.rap.close(); document.getElementById('modeDaily').click()")
        pg.wait_for_timeout(600)
        print(' key', pg.evaluate("YHNav.key()"), 'stack', pg.evaluate("JSON.stringify(YHNav.state().stack)"))
        pg.evaluate("history.back()")
        pg.wait_for_timeout(500)
        print(' back1', pg.evaluate("YHNav.key()"))
        pg.evaluate("history.back()")
        pg.wait_for_timeout(500)
        print(' back2', pg.evaluate("YHNav.key()"))

        # 리듬 (자유 연습실)
        pg.evaluate("document.getElementById('modeStudio').click()")
        pg.wait_for_timeout(300)
        pg.evaluate("document.getElementById('modeRhythm').click()")
        pg.wait_for_timeout(600)
        print(' rhythm key', pg.evaluate("YHNav.key()"))
        pg.evaluate("history.back()")
        pg.wait_for_timeout(500)
        print(' back ->', pg.evaluate("YHNav.key()"))
        pg.evaluate("history.back()")
        pg.wait_for_timeout(500)
        print(' back ->', pg.evaluate("YHNav.key()"))

        # ---------------- 5) 긴 세션 오류 확인
        print('== errors', len(errs))
        for e in errs[:15]:
            print('  ', e)
        b.close()
    srv.shutdown()


if __name__ == '__main__':
    main()
