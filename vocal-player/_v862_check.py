#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.62 로컬 점검 — 콘솔 오류 · 404 · 새 기능 존재/동작 확인 (390×844)"""
import os, json, sys, threading, functools
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.cache/debdeps/lib:" + os.environ.get("LD_LIBRARY_PATH", ""))
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # .../soul
srv = ThreadingHTTPServer(('127.0.0.1', 8899),
                          functools.partial(SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()

BASE = os.environ.get("YHBASE", "http://127.0.0.1:8899/vocal-player/")
errs, bad = [], []

with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, locale="ko-KR")
    page = ctx.new_page()
    page.on("console", lambda m: errs.append(m.type + ': ' + m.text) if m.type in ("error",) else None)
    page.on("pageerror", lambda e: errs.append('pageerror: ' + str(e)))
    page.on("response", lambda r: bad.append(str(r.status) + ' ' + r.url) if r.status >= 400 else None)
    page.goto(BASE + "?cb=" + str(os.getpid()), wait_until="load", timeout=120000)
    page.wait_for_timeout(3000)
    print("tag:", page.evaluate("()=>{var e=document.querySelector('#buildTag');return e?e.textContent:'?'}"))
    print("modules:", page.evaluate("()=>({c:!!window.YH862C,v:!!window.YH862VIB,o:!!window.YHVOICE,h:!!window.YH862HOME,lame:typeof window.lamejs})"))
    print("bgm btn:", page.evaluate("()=>{var b=document.querySelector('#v862BgmBtn');return b?{dis:b.disabled,t:b.textContent.trim()}:'none'}"))

    # 작곡 체험 3단계
    page.evaluate("()=>{window.VP.produce.open(); window.VP.produce.part('compose'); window.VP.produce.step(3);}")
    page.wait_for_timeout(900)
    print("mel card:", page.evaluate("()=>{var c=document.querySelector('#v862MelCard');return c?{notes:document.querySelectorAll('#v862MelNotes .v862-notechip').length,tx:(document.querySelector('#v862MelTx')||{}).textContent.slice(0,60)}:'none'}"))
    page.click("#v862MelGuide")
    page.wait_for_timeout(2500)
    print("mel queue:", page.evaluate("()=>window.YH862C.state()"))
    page.click("#v862MelDone")
    page.wait_for_timeout(2200)
    print("harm:", page.evaluate("()=>{var c=document.querySelector('#v862HarmCard');return {hidden:c.hidden,items:document.querySelectorAll('#v862HarmList .pre').length,state:window.YH862C.state().harm}}"))
    page.click("[data-harm='third']")
    page.wait_for_timeout(2000)
    print("harm pick:", page.evaluate("()=>window.YH862C.state().harm"))

    # 4단계
    page.evaluate("()=>window.VP.produce.step(4)")
    page.wait_for_timeout(900)
    print("mix card:", page.evaluate("()=>{var c=document.querySelector('#v862MixCard');return c?{pres:document.querySelectorAll('#v862MixPresets .pre').length,sliders:document.querySelectorAll('#v862MixCard [data-v862sl]').length}:'none'}"))
    page.click("[data-preuse='vocal']")
    page.wait_for_timeout(400)
    print("preset:", page.evaluate("()=>window.YH862C.state().preset"))
    page.click("#v862MixCard details summary")
    page.wait_for_timeout(200)
    page.evaluate("()=>{var el=document.querySelector('[data-v862sl=\"revAmt\"]');el.value=40;el.dispatchEvent(new Event('input',{bubbles:true}));}")
    print("revAmt:", page.evaluate("()=>window.YH862C.state().revAmt"))

    # WAV 저장 (다운로드)
    try:
        with page.expect_download(timeout=25000) as dl:
            page.click("#v862SaveWav")
        d = dl.value
        path = d.path()
        print("wav:", d.suggested_filename, os.path.getsize(path) if path else '-')
    except Exception as e:
        print("wav FAIL", str(e)[:120])
    try:
        with page.expect_download(timeout=30000) as dl2:
            page.click("#v862SaveMp3")
        d2 = dl2.value
        print("mp3:", d2.suggested_filename, os.path.getsize(d2.path()) if d2.path() else '-')
    except Exception as e:
        print("mp3 FAIL", str(e)[:160])

    # 무대 배경음 저장
    page.click("#v862SaveBgm")
    page.wait_for_timeout(300)
    print("song saved:", page.evaluate("()=>!!localStorage.getItem('yhSong862')"))

    # 비브라토 카드
    page.evaluate("()=>{window.VP.produce.hide(); window.VP.harmony.open(); window.VP.harmony.step(6);}")
    page.wait_for_timeout(1200)
    print("vib card:", page.evaluate("()=>{var c=document.querySelector('#v862VibCard');return c?{notes:document.querySelectorAll('#v862VibNotes button').length,speeds:document.querySelectorAll('#v862VibSpeeds button').length}:'none'}"))
    page.click("#v862VibStraight")
    page.wait_for_timeout(300)
    page.click("#v862VibFlow")
    page.wait_for_timeout(900)
    print("cd on:", page.evaluate("()=>{var d=document.querySelector('#v862Cd');return d?{on:d.classList.contains('on'),dots:document.querySelectorAll('#v862Dots .v862-dot').length}:'none'}"))
    page.wait_for_timeout(5200)
    print("cd after:", page.evaluate("()=>{var d=document.querySelector('#v862Cd');return d?d.classList.contains('on'):'none'}"))

    # 목소리 저장 — 시범 저장
    page.click("#v862SaveVib")
    page.wait_for_timeout(300)
    print("voice:", page.evaluate("()=>window.YHVOICE.state()"))
    page.click("#v862OpenLib1")
    page.wait_for_timeout(400)
    print("sheet:", page.evaluate("()=>{var s=document.querySelector('#v862Sheet');return s?{on:s.classList.contains('on'),items:document.querySelectorAll('#v862LibList .v862libitem').length}:'none'}"))
    page.click("#v862LibClose")

    # 피치 노트
    page.evaluate("()=>{window.VP.harmony.hide(); document.querySelector('#homeScreen').hidden=false; document.querySelector('#modePitch').click();}")
    page.wait_for_timeout(1500)
    print("pitch:", page.evaluate("()=>{var r=document.querySelector('#pitchRoot');return {open:r&&!r.hidden,save:!!document.querySelector('#v862PtSave')}}"))

    page.wait_for_timeout(500)
    print("--- console errors:", len(errs))
    for e in errs[:20]: print("  ", e[:220])
    print("--- http >=400:", len(bad))
    for e in bad[:20]: print("  ", e[:200])
    b.close()
