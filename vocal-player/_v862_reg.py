#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.62 회귀 + 피치노트 음 하나 터치 + 라이트 테마 캡처"""
import os, json, threading, functools
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.cache/debdeps/lib:" + os.environ.get("LD_LIBRARY_PATH", ""))
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

ROOT = "/workspace/work/soul"
OUT = "/workspace/work/shots/v862"
srv = ThreadingHTTPServer(('127.0.0.1', 8891), functools.partial(SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()

with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required",
                                "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True,
                        locale="ko-KR", permissions=["microphone"])
    pg = ctx.new_page()
    errs = []
    pg.on("console", lambda m: errs.append(m.type + ': ' + m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errs.append('pageerror: ' + str(e)))
    pg.goto("http://127.0.0.1:8891/vocal-player/", wait_until="load", timeout=120000)
    pg.wait_for_timeout(2600)

    # A. 홈 — 무대·캐릭터·새 버튼
    print("A home:", pg.evaluate("()=>({stage:!!document.querySelector('#hmStage'),mascot:(document.querySelector('#hmMascot')||{}).src?'y':'n',bgm:!!document.querySelector('#v862BgmBtn'),foot:document.querySelector('.hm-foot').textContent.slice(0,40)})"))

    # B. 데일리 레슨 — 리듬 세션 1문제
    pg.evaluate("()=>{try{window.__DLV9.openStart()}catch(e){}; window.__DLV9.start('rhythm')}")
    pg.wait_for_timeout(1500)
    print("B daily:", pg.evaluate("()=>{var s=window.__DLV9.state();return {on:s.on,solved:s.solved,type:window.__DLV9.curType&&window.__DLV9.curType()}}"))
    try:
        pg.evaluate("()=>{var a=window.__DLV9.ans&&window.__DLV9.ans(); if(a!=null) window.__DLV9.choice(a);}")
    except Exception as e:
        print("  answer skip", str(e)[:60])
    pg.wait_for_timeout(900)
    print("B after answer:", pg.evaluate("()=>window.__DLV9.state().solved"))
    pg.evaluate("()=>{try{window.__DLV9.close&&window.__DLV9.close()}catch(e){}; document.querySelector('#homeScreen').hidden=false;}")

    # C. 작곡 체험 1~5단계 렌더 + 2단계 프리셋
    pg.evaluate("()=>{window.VP.produce.open(); window.VP.produce.part('compose');}")
    for st in (1, 2, 3, 4, 5):
        pg.evaluate("(n)=>window.VP.produce.step(n)", st)
        pg.wait_for_timeout(320)
        print("C step", st, pg.evaluate("()=>({pg:!!document.querySelector('#pdPages .pd-pg.on'),extra:!!document.querySelector('#v862MelCard')||!!document.querySelector('#v862MixCard')})"))
    pg.evaluate("()=>{window.VP.produce.step(2); document.querySelector('[data-prog=\"soul9\"]').click();}")
    pg.wait_for_timeout(400)
    print("C prog preset:", pg.evaluate("()=>document.querySelector('#pdChordNote').textContent.slice(0,50)"))

    # D. 피치 노트 — 녹음 → 찍힌 음 터치
    pg.evaluate("()=>{window.VP.produce.hide(); document.querySelector('#homeScreen').hidden=false; document.querySelector('#modePitch').click();}")
    pg.wait_for_timeout(1200)
    pg.evaluate("()=>document.querySelector('#ptRec').click()")
    pg.wait_for_timeout(3200)
    pg.evaluate("()=>document.querySelector('#ptRec').click()")
    pg.wait_for_timeout(900)
    dbg = pg.evaluate("()=>window.YHPitch.debug()")
    print("D pitch:", {k: dbg[k] for k in ('st', 'dur', 'segs', 'range')})
    if dbg['segs']:
        info = pg.evaluate("()=>{var s=window.YHPitch.segCount?null:null; return null;}")
        # 세그먼트 시간·음 → 캔버스 좌표 (같은 계산식)
        seg = pg.evaluate("()=>{var d=window.YHPitch.debug(); return d;}")
        # tapSeg 로 첫 음의 시간/음높이만 얻는다 (재생은 실제 터치 테스트 뒤에)
        got = pg.evaluate("()=>window.YHPitch.tapSeg(0)")
        print("D seg0:", got)
        box = pg.evaluate("()=>{var c=document.querySelector('#ptCv');var r=c.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height};}")
        dur = dbg['dur']
        lo, hi = dbg['range']
        rowH = (box['h'] - 9 - 15) / max(1, hi - lo + 1)
        plotW = box['w'] - 54 - 4
        tmid = (got['t0'] + got['end']) / 2
        cx = box['x'] + 54 + (tmid / dur) * plotW
        cy = box['y'] + 9 + (hi - got['midi'] + 0.5) * rowH
        pg.evaluate("()=>{var st=document.querySelector('#ptStatus');window.__prevSt=st?st.textContent:'';}")
        pg.mouse.click(cx, cy)
        pg.wait_for_timeout(700)
        print("D tapped status:", pg.evaluate("()=>document.querySelector('#ptStatus').textContent"))
        pg.screenshot(path=f"{OUT}/390x844_11_pitch_tap.png")

    # E. 라이트 테마 캡처
    pg.evaluate("()=>{try{localStorage.setItem('yh-theme','light')}catch(e){}}")
    pg.reload(wait_until="load")
    pg.wait_for_timeout(2600)
    print("E theme:", pg.evaluate("()=>document.documentElement.getAttribute('data-theme')"))
    pg.evaluate("()=>{window.VP.harmony.open(); window.VP.harmony.step(6);}")
    pg.wait_for_timeout(900)
    pg.evaluate("()=>document.querySelector('#v862VibCard').scrollIntoView({block:'start'})")
    pg.wait_for_timeout(300)
    pg.screenshot(path=f"{OUT}/390x844_12_vibrato_light.png")
    pg.evaluate("()=>{window.VP.harmony.hide(); window.VP.produce.open(); window.VP.produce.part('compose'); window.VP.produce.step(4);}")
    pg.wait_for_timeout(900)
    pg.evaluate("()=>document.querySelector('#v862MixCard').scrollIntoView({block:'start'})")
    pg.wait_for_timeout(300)
    pg.screenshot(path=f"{OUT}/390x844_13_mix_light.png")

    print("errors:", len(errs))
    for e in errs[:10]:
        print("  ", e[:200])
    b.close()
