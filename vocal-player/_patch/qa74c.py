#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v7.4 QA 3 — 프로필 추가/전환(데이터 분리) · OTL 정지 · 최종 스크린샷"""
import os, threading, http.server, socketserver, functools
ROOT='/workspace/work/soul/vocal-player'; OUT='/workspace/browser'; PORT=8833
os.environ.setdefault('LD_LIBRARY_PATH','/workspace/.cache/.dl/libs/usr/lib/x86_64-linux-gnu:/workspace/.cache/debdeps/lib')
from playwright.sync_api import sync_playwright
h=functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',PORT),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx=b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2)
    pg=ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('PAGEERROR: '+str(e)))
    pg.on('console', lambda m: errs.append('CONSOLE %s: %s'%(m.type,m.text)) if m.type=='error' else None)
    pg.goto('http://127.0.0.1:%d/index.html?v=qa3'%PORT, wait_until='load'); pg.wait_for_timeout(600)
    # 연호 프로필에 기록
    pg.evaluate("""()=>{
      localStorage.setItem('yhDailyV6', JSON.stringify({rhythm:{1:1,2:1,3:1},harmony:{1:1},world:{1:1},notes:{},last:{}}));
      localStorage.setItem('yhRapV73', JSON.stringify({lv:3,unlocked:4,done:{1:{tap:1,lyric:1,ear:1},2:{tap:1,lyric:1}},place:{lv:3,ms:74,hit:82,eng:70,at:Date.now()},tempo:0.85,sc:{1:{tap:88}}}));
      localStorage.setItem('yhOtlV74', JSON.stringify({best:82,runs:3,sec:{hook:82}}));
    }""")
    pg.reload(wait_until='load'); pg.wait_for_timeout(600)
    print('axes 연호', pg.evaluate("JSON.stringify(YHProfile.axes())"))
    pg.click('#hmProf'); pg.wait_for_timeout(500)
    pg.screenshot(path=os.path.join(OUT,'yh-studio-v74-profile-390.png'))
    # 새 프로필
    pg.click('[data-pf="add"]'); pg.wait_for_timeout(300)
    pg.fill('#pfNewName','민정')
    pg.click('[data-pf="addgo"]'); pg.wait_for_timeout(1200)
    print('after add reload -> keys', pg.evaluate("JSON.stringify({daily:localStorage.getItem('yhDailyV6'), rap:localStorage.getItem('yhRapV73'), otl:localStorage.getItem('yhOtlV74')})"))
    print('profiles', pg.evaluate("JSON.stringify(YHProfile.state().list)"))
    pg.click('#hmProf'); pg.wait_for_timeout(500)
    print('민정 axes', pg.evaluate("JSON.stringify(YHProfile.axes())"))
    pg.screenshot(path=os.path.join(OUT,'qa3-profile-minjung.png'))
    # 다시 연호로
    first = pg.evaluate("YHProfile.state().list[0].id")
    pg.click('[data-pf="pick"][data-id="%s"]'%first); pg.wait_for_timeout(1200)
    print('back to 연호 -> daily', pg.evaluate("localStorage.getItem('yhDailyV6')"))
    print('axes 연호', pg.evaluate("JSON.stringify(YHProfile.axes())"))
    # OTL 화면에서 뒤로 → 소리 정지
    pg.evaluate("VP.rap.open(); VP.rap.view('otl')"); pg.wait_for_timeout(500)
    pg.click('[data-otl="part"][data-p="2"]'); pg.wait_for_timeout(400)
    pg.click('[data-otl="start"]'); pg.wait_for_timeout(1500)
    print('running', pg.evaluate("YHOtl.state().running"))
    pg.evaluate("history.back()"); pg.wait_for_timeout(800)
    print('after back key', pg.evaluate("YHNav.key()"), 'otl running', pg.evaluate("YHOtl.state().running"))
    pg.screenshot(path=os.path.join(OUT,'qa3-otl-back.png'))
    # OTL 최종 스크린샷 (해부 파트)
    pg.evaluate("VP.rap.open(); VP.rap.view('otl')"); pg.wait_for_timeout(700)
    pg.screenshot(path=os.path.join(OUT,'yh-studio-v74-otl-390.png'))
    print('errors', len(errs))
    for e in errs[:12]: print(' ', e)
    b.close()
srv.shutdown()
