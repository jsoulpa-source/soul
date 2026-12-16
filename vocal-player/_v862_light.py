#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.62 라이트 테마 확인 + 데일리 화면 진입 확인"""
import os, threading, functools
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.cache/debdeps/lib:" + os.environ.get("LD_LIBRARY_PATH", ""))
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

ROOT = "/workspace/work/soul"; OUT = "/workspace/work/shots/v862"
srv = ThreadingHTTPServer(('127.0.0.1', 8890), functools.partial(SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()

with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required",
                                "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True,
                        locale="ko-KR", permissions=["microphone"])
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto("http://127.0.0.1:8890/vocal-player/", wait_until="load", timeout=120000)
    pg.wait_for_timeout(2400)
    # 라이트로
    pg.evaluate("()=>{var t=document.querySelector('#themeTog'); if(t) t.click();}")
    pg.wait_for_timeout(700)
    print("theme:", pg.evaluate("()=>document.documentElement.getAttribute('data-theme')"))

    pg.evaluate("()=>{window.VP.harmony.open(); window.VP.harmony.step(6);}")
    pg.wait_for_timeout(900)
    pg.evaluate("()=>document.querySelector('#v862VibCard').scrollIntoView({block:'start'})")
    pg.wait_for_timeout(300)
    pg.screenshot(path=f"{OUT}/390x844_12_vibrato_light.png")

    pg.evaluate("()=>{window.VP.harmony.hide(); window.VP.produce.open(); window.VP.produce.part('compose'); window.VP.produce.step(3);}")
    pg.wait_for_timeout(900)
    pg.evaluate("()=>document.querySelector('#v862MelCard').scrollIntoView({block:'start'})")
    pg.wait_for_timeout(300)
    pg.screenshot(path=f"{OUT}/390x844_14_mel_light.png")
    pg.evaluate("()=>window.VP.produce.step(4)")
    pg.wait_for_timeout(700)
    pg.evaluate("()=>document.querySelector('#v862MixCard').scrollIntoView({block:'start'})")
    pg.wait_for_timeout(300)
    pg.screenshot(path=f"{OUT}/390x844_13_mix_light.png")

    # 데일리 — 화면 진입
    pg.evaluate("()=>{window.VP.produce.hide(); document.querySelector('#homeScreen').hidden=false;}")
    pg.wait_for_timeout(400)
    pg.evaluate("()=>{var d=document.querySelector('#modeDaily'); if(d) d.click();}")
    pg.wait_for_timeout(1200)
    pg.screenshot(path=f"{OUT}/390x844_15_daily.png")
    print("daily open:", pg.evaluate("()=>({root:!document.querySelector('#dailyRoot').hidden, txt:document.querySelector('#dailyRoot').innerText.slice(0,60)})"))
    print("errs:", errs[:5])
    b.close()
