#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.62 화면 캡처 — 390×844 · 673×673 (검증용)"""
import os, sys, threading, functools
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.cache/debdeps/lib:" + os.environ.get("LD_LIBRARY_PATH", ""))
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

ROOT = "/workspace/work/soul"
OUT = "/workspace/work/shots/v862"
os.makedirs(OUT, exist_ok=True)
srv = ThreadingHTTPServer(('127.0.0.1', 8893), functools.partial(SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()

SHOTS = sys.argv[1:] or ["all"]


def run(w, h, tag):
    with sync_playwright() as p:
        b = p.chromium.launch(args=[
            "--autoplay-policy=no-user-gesture-required",
            "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
        ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True,
                            locale="ko-KR", permissions=["microphone"])
        pg = ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto("http://127.0.0.1:8893/vocal-player/", wait_until="load", timeout=120000)
        pg.wait_for_timeout(2600)

        # ① 홈 — 내 곡 토글
        pg.screenshot(path=f"{OUT}/{tag}_01_home.png")

        # ② 작곡 3단계
        pg.evaluate("()=>{window.VP.produce.open(); window.VP.produce.part('compose'); window.VP.produce.step(3);}")
        pg.wait_for_timeout(1000)
        pg.evaluate("()=>{var c=document.querySelector('#v862MelCard'); c.scrollIntoView({block:'start'});}")
        pg.wait_for_timeout(400)
        pg.screenshot(path=f"{OUT}/{tag}_02_compose3_mel.png")
        pg.evaluate("()=>{window.YH862C.harmony('third','vowel'); document.querySelector('#v862MelDone').click();}")
        pg.wait_for_timeout(1500)
        pg.evaluate("()=>{var c=document.querySelector('#v862HarmCard'); c.scrollIntoView({block:'center'});}")
        pg.wait_for_timeout(300)
        pg.screenshot(path=f"{OUT}/{tag}_03_compose3_harmony.png")

        # ③ 작곡 4단계
        pg.evaluate("()=>window.VP.produce.step(4)")
        pg.wait_for_timeout(900)
        pg.evaluate("()=>{var c=document.querySelector('#v862MixCard'); c.scrollIntoView({block:'start'});}")
        pg.wait_for_timeout(300)
        pg.screenshot(path=f"{OUT}/{tag}_04_compose4_mix.png")
        pg.evaluate("()=>{var d=document.querySelector('#v862MixDetail'); d.open=true; d.scrollIntoView({block:'start'});}")
        pg.wait_for_timeout(300)
        pg.screenshot(path=f"{OUT}/{tag}_05_compose4_detail.png")

        # ④ 비브라토 카드 + 카운트다운
        pg.evaluate("()=>{window.VP.produce.hide(); window.VP.harmony.open(); window.VP.harmony.step(6);}")
        pg.wait_for_timeout(1100)
        pg.evaluate("()=>{var c=document.querySelector('#v862VibCard'); c.scrollIntoView({block:'start'});}")
        pg.wait_for_timeout(300)
        pg.screenshot(path=f"{OUT}/{tag}_06_vibrato.png")
        pg.evaluate("()=>window.YH862VIB.countdown(250)")
        pg.wait_for_timeout(320)
        pg.screenshot(path=f"{OUT}/{tag}_07_countdown.png")
        pg.wait_for_timeout(1500)

        # ⑤ 목소리 보관함
        pg.evaluate("()=>{window.YHVOICE.saveRef({t:'vib',note:'sol5',speed:'mid',mode:'speed'},'솔5 · 중간 비브라토 시범','직선음·속도 샘플','시범'); window.YHVOICE.open();}")
        pg.wait_for_timeout(500)
        pg.screenshot(path=f"{OUT}/{tag}_08_voice_lib.png")
        pg.evaluate("()=>window.YHVOICE.close()")

        # ⑥ 피치 노트 (마이크 가짜 장치로 테이크)
        pg.evaluate("()=>{window.VP.harmony.hide(); document.querySelector('#homeScreen').hidden=false; document.querySelector('#modePitch').click();}")
        pg.wait_for_timeout(1400)
        pg.evaluate("()=>document.querySelector('#ptRec').click()")
        pg.wait_for_timeout(2600)
        pg.evaluate("()=>document.querySelector('#ptRec').click()")
        pg.wait_for_timeout(900)
        pg.evaluate("()=>{var r=document.querySelector('#ptCv'); r.scrollIntoView({block:'center'});}")
        pg.wait_for_timeout(300)
        pg.screenshot(path=f"{OUT}/{tag}_09_pitch.png")
        print(tag, "pitch debug:", pg.evaluate("()=>window.YHPitch.debug()"))
        n = pg.evaluate("()=>window.YHPitch.segCount()")
        if n:
            print(tag, "tapSeg:", pg.evaluate("()=>window.YHPitch.tapSeg(0)"))
        pg.wait_for_timeout(600)
        pg.screenshot(path=f"{OUT}/{tag}_10_pitch_sel.png")
        print(tag, "errors:", errs[:5])
        b.close()


for size in [(390, 844), (673, 673)]:
    run(size[0], size[1], "%dx%d" % size)
print("done")
