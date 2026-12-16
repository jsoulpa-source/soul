#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.62 기능 점검 — 실제 흐름(마이크 가짜 장치) 확인"""
import os, json, threading, functools, time
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.cache/debdeps/lib:" + os.environ.get("LD_LIBRARY_PATH", ""))
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

ROOT = "/workspace/work/soul"
srv = ThreadingHTTPServer(('127.0.0.1', 8892), functools.partial(SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()

with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required",
                                "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True,
                        locale="ko-KR", permissions=["microphone"])
    pg = ctx.new_page()
    errs, bad = [], []
    pg.on("console", lambda m: errs.append(m.type + ': ' + m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errs.append('pageerror: ' + str(e)))
    pg.on("response", lambda r: bad.append(str(r.status) + ' ' + r.url) if r.status >= 400 else None)
    pg.goto("http://127.0.0.1:8892/vocal-player/", wait_until="load", timeout=120000)
    pg.wait_for_timeout(2600)

    # ① 비브라토 — 시범 → 카운트 → 내 차례(녹음 시작 확인)
    pg.evaluate("()=>{window.VP.harmony.open(); window.VP.harmony.step(6);}")
    pg.wait_for_timeout(900)
    pg.click("#v862VibSpeed")
    pg.wait_for_timeout(500)
    pg.click("#v862VibFlow")
    pg.wait_for_timeout(1200)
    print("countdown:", pg.evaluate("()=>window.YH862VIB.state()"))
    pg.wait_for_timeout(3200)
    st = pg.evaluate("()=>window.VP.harmony.vibrato.state()")
    print("rec after demo:", st)
    pg.wait_for_timeout(2600)
    print("result:", pg.evaluate("()=>window.VP.harmony.vibrato.result().slice(0,80)"))
    print("mine buf:", pg.evaluate("()=>!!window.VP.harmony.vibrato.mine()"))
    mine = pg.evaluate("()=>!!window.VP.harmony.vibrato.mine()")
    if mine:
        pg.evaluate("()=>{var b=document.querySelector('#v862SaveVbfMine'); if(b) b.click();}")
        pg.wait_for_timeout(400)
        print("voice after mine:", pg.evaluate("()=>window.YHVOICE.state()['n']"))

    # ② 데일리 발성 퀴즈(비브라토) — 따라 부르기 가로채기
    pg.evaluate("""()=>{
      window.__YHQ862={type:'vibrato',bpm:80,reps:8,midi:67,clipId:''};
      var w=document.createElement('div'); w.innerHTML='<div class="qz-listen"><span id="qzNote">테스트</span></div>'+
        '<button id="qzSing" type="button">따라 부르기</button><span id="qzHint"></span>';
      w.id='v862testq'; document.body.appendChild(w);
      window.__clicks=0;
      document.querySelector('#qzSing').addEventListener('click',function(){window.__clicks++;},false);
    }""")
    pg.wait_for_timeout(2200)
    print("quiz save btn:", pg.evaluate("()=>!!document.querySelector('#v862QzSave')"))
    pg.evaluate("()=>document.querySelector('#v862QzSave button').click()")
    pg.wait_for_timeout(300)
    print("quiz save state:", pg.evaluate("()=>window.YHVOICE.state()['items'].slice(-1)"))
    pg.evaluate("()=>document.querySelector('#qzSing').click()")
    pg.wait_for_timeout(700)
    print("quiz countdown:", pg.evaluate("()=>window.YH862VIB.state().cd"))
    pg.wait_for_timeout(3600)
    print("orig click after countdown:", pg.evaluate("()=>window.__clicks"))

    # ③ 화음 집중 모드 — 내 녹음 저장 버튼
    pg.evaluate("()=>{document.querySelector('#v862testq').remove();}")
    pg.evaluate("()=>{window.VP.harmony.step(1); window.VP.harmony.openFocus();}")
    pg.wait_for_timeout(900)
    print("focus mine save:", pg.evaluate("()=>!!document.querySelector('#v862SaveFm')"))

    # ④ 작곡 4단계 — 프리셋 설명 · 세부 · 내 목소리 포함 재생
    pg.evaluate("()=>{window.VP.harmony.hide(); window.VP.produce.open(); window.VP.produce.part('compose'); window.VP.produce.step(4);}")
    pg.wait_for_timeout(800)
    print("presets:", pg.evaluate("()=>window.YH862C.presets()"))
    pg.evaluate("()=>{window.YH862C.usePreset('hall'); window.YH862C.harmony('oct','lyric');}")
    print("state:", pg.evaluate("()=>{var s=window.YH862C.state();return {preset:s.preset,rev:s.rev,revAmt:s.revAmt,harm:s.harm}}"))
    print("snapshot:", pg.evaluate("()=>{var s=window.YH862C.snapshot();return {prog:s.prog.length,mel:s.mel.length,lyr:s.lyrics.length,harm:s.harm}}"))

    # ⑤ 메인 무대 배경음 — 저장 후 토글
    pg.click("#v862SaveBgm")
    pg.wait_for_timeout(300)
    pg.evaluate("()=>{window.VP.produce.hide(); document.querySelector('#homeScreen').hidden=false;}")
    pg.wait_for_timeout(600)
    print("bgm btn:", pg.evaluate("()=>{var b=document.querySelector('#v862BgmBtn');return b?{dis:b.disabled}:'none'}"))
    pg.click("#v862BgmBtn")
    pg.wait_for_timeout(4000)
    print("bgm on:", pg.evaluate("()=>window.YH862HOME.on()"))

    print("errors:", len(errs))
    for e in errs[:10]: print("  ", e[:200])
    print("http bad:", bad[:6])
    b.close()
