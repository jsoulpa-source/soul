#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.62 라이브 검증 (GitHub Pages) — 390×844 · 673×673
   · v8.61 기존 기능(캐릭터·오늘의 가사·작곡 풀화면) 유지 확인
   · v8.62 새 기능(비브라토 세트·카운트 · 목소리 저장 · 피치 노트 음 하나 · 작곡 3·4단계 · WAV/MP3 · 배경음 토글)
   · 콘솔 오류 0 · HTTP 404 0 · 스크린샷 work/shots/v862/
"""
import os, sys, json, time
os.environ.setdefault("LD_LIBRARY_PATH", "/workspace/.cache/debdeps/lib:" + os.environ.get("LD_LIBRARY_PATH", ""))
from playwright.sync_api import sync_playwright

BASE = os.environ.get("YHLIVE", "https://jsoulpa-source.github.io/soul/vocal-player/")
OUT = "/workspace/work/shots/v862"
os.makedirs(OUT, exist_ok=True)
STAMP = time.strftime("%H%M%S")


def run(w, h, tag):
    rep = {"size": tag, "errors": [], "bad": [], "checks": {}}
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required",
                                    "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
        ctx = b.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True,
                            locale="ko-KR", permissions=["microphone"])
        pg = ctx.new_page()
        pg.on("console", lambda m: rep["errors"].append(m.type + ': ' + m.text[:200]) if m.type == "error" else None)
        pg.on("pageerror", lambda e: rep["errors"].append('pageerror: ' + str(e)[:200]))
        pg.on("response", lambda r: rep["bad"].append('%d %s' % (r.status, r.url)) if r.status >= 400 else None)
        pg.goto(BASE + "?cb=" + STAMP + tag, wait_until="load", timeout=180000)
        pg.wait_for_timeout(3500)
        ck = rep["checks"]
        ck["build"] = pg.evaluate("()=>{var e=document.querySelector('#buildTag');return e?e.textContent:'?'}")
        ck["modules"] = pg.evaluate("()=>({c:!!window.YH862C,v:!!window.YH862VIB,o:!!window.YHVOICE,h:!!window.YH862HOME,lame:typeof window.lamejs})")
        # v8.61 유지
        ck["v861_home"] = pg.evaluate("()=>({stage:!!document.querySelector('#hmStage'),mascot:!!document.querySelector('#hmMascot'),ebi:!!document.querySelector('#modeDaily')})")
        ck["v861_lyrics"] = pg.evaluate("()=>({btn:!!document.querySelector('#yh35ReadLyrics'), tx:(document.querySelector('#yh35ReadLyricsT')||{}).textContent||'', meta:(document.querySelector('#yh35ReadLyricsMeta')||{}).textContent||''})")
        ck["v861_groups"] = pg.evaluate("()=>!!document.querySelector('#v862BgmBtn')")

        # 비브라토
        pg.evaluate("()=>{window.VP.harmony.open(); window.VP.harmony.step(6);}")
        pg.wait_for_timeout(1200)
        ck["vib_card"] = pg.evaluate("()=>({notes:document.querySelectorAll('#v862VibNotes button').length,speeds:document.querySelectorAll('#v862VibSpeeds button').length,save:!!document.querySelector('#v862SaveVib')})")
        pg.evaluate("()=>document.querySelector('#v862VibStraight').click()")
        pg.wait_for_timeout(400)
        pg.evaluate("()=>document.querySelector('#v862VibFlow').click()")
        pg.wait_for_timeout(3800)
        ck["vib_cd"] = pg.evaluate("()=>({on:!!document.querySelector('#v862Cd.on'),dots:document.querySelectorAll('#v862Dots .v862-dot').length})")
        pg.screenshot(path=f"{OUT}/live_{tag}_01_countdown.png")
        pg.wait_for_timeout(2200)

        # 목소리 저장
        pg.evaluate("()=>document.querySelector('#v862SaveVib').click()")
        pg.wait_for_timeout(300)
        pg.evaluate("()=>window.YHVOICE.open()")
        pg.wait_for_timeout(400)
        ck["voice"] = pg.evaluate("()=>({n:window.YHVOICE.state().n,sheet:document.querySelector('#v862Sheet').classList.contains('on'),items:document.querySelectorAll('#v862LibList .v862-libitem').length})")
        pg.screenshot(path=f"{OUT}/live_{tag}_02_voicelib.png")
        pg.evaluate("()=>window.YHVOICE.close()")

        # 피치 노트 — 녹음 → 찍힌 음 하나
        pg.evaluate("()=>{document.querySelector('#homeScreen').hidden=false; document.querySelector('#modePitch').click();}")
        pg.wait_for_timeout(1300)
        pg.evaluate("()=>document.querySelector('#ptRec').click()")
        pg.wait_for_timeout(3200)
        pg.evaluate("()=>document.querySelector('#ptRec').click()")
        pg.wait_for_timeout(800)
        dbg = pg.evaluate("()=>window.YHPitch.debug()")
        ck["pitch"] = {"segs": dbg["segs"], "dur": round(dbg["dur"], 2)}
        if dbg["segs"]:
            got = pg.evaluate("()=>window.YHPitch.tapSeg(0)")
            pg.wait_for_timeout(500)
            ck["pitch_tap"] = {"seg": got, "status": pg.evaluate("()=>document.querySelector('#ptStatus').textContent")}
            pg.screenshot(path=f"{OUT}/live_{tag}_03_pitch.png")

        # 작곡 3·4단계 (피치 노트는 닫고)
        pg.evaluate("()=>{try{window.YHPitch.close()}catch(e){}; window.VP.produce.open(); window.VP.produce.part('compose'); window.VP.produce.step(3);}")
        pg.wait_for_timeout(1000)
        ck["compose3"] = pg.evaluate("()=>({card:!!document.querySelector('#v862MelCard'),notes:document.querySelectorAll('#v862MelNotes .v862-notechip').length})")
        pg.screenshot(path=f"{OUT}/live_{tag}_04_compose3.png")
        pg.evaluate("()=>document.querySelector('#v862MelDone').click()")
        pg.wait_for_timeout(1600)
        ck["compose3_harm"] = pg.evaluate("()=>({card:!document.querySelector('#v862HarmCard').hidden,items:document.querySelectorAll('#v862HarmList .pre').length})")
        pg.evaluate("()=>document.querySelector('[data-harm=\"third\"]').click()")
        pg.wait_for_timeout(1200)
        pg.evaluate("()=>window.VP.produce.step(4)")
        pg.wait_for_timeout(900)
        ck["compose4"] = pg.evaluate("()=>({card:!!document.querySelector('#v862MixCard'),pres:document.querySelectorAll('#v862MixPresets .pre').length,sliders:document.querySelectorAll('#v862MixCard [data-v862sl]').length})")
        pg.screenshot(path=f"{OUT}/live_{tag}_05_compose4.png")
        try:
            with pg.expect_download(timeout=30000) as dl:
                pg.click("#v862SaveWav")
            d = dl.value
            ck["wav"] = {"name": d.suggested_filename, "bytes": os.path.getsize(d.path()) if d.path() else 0}
        except Exception as e:
            ck["wav"] = "FAIL " + str(e)[:100]
        try:
            with pg.expect_download(timeout=40000) as dl2:
                pg.click("#v862SaveMp3")
            d2 = dl2.value
            ck["mp3"] = {"name": d2.suggested_filename, "bytes": os.path.getsize(d2.path()) if d2.path() else 0}
        except Exception as e:
            ck["mp3"] = "FAIL " + str(e)[:100]

        # 배경음
        pg.evaluate("()=>document.querySelector('#v862SaveBgm').click()")
        pg.wait_for_timeout(300)
        pg.evaluate("()=>{window.VP.produce.hide(); document.querySelector('#homeScreen').hidden=false;}")
        pg.wait_for_timeout(500)
        ck["bgm_btn"] = pg.evaluate("()=>{var b=document.querySelector('#v862BgmBtn');return b?{dis:b.disabled,on:b.classList.contains('on')}:'none'}")
        pg.evaluate("()=>document.querySelector('#v862BgmBtn').click()")
        pg.wait_for_timeout(4200)
        ck["bgm_on"] = pg.evaluate("()=>window.YH862HOME.on()")
        pg.screenshot(path=f"{OUT}/live_{tag}_06_home_bgm.png")
        # 기본값 OFF 확인용: 새로 열었을 때 꺼져 있어야 한다
        pg.reload(wait_until="load")
        pg.wait_for_timeout(2500)
        ck["bgm_default_off_after_reload"] = pg.evaluate("()=>window.YH862HOME ? window.YH862HOME.on() : 'none'")
        pg.evaluate("()=>{try{localStorage.setItem('yhBgm862','0')}catch(e){}}")

        b.close()
    return rep


res = []
for (w, h) in [(390, 844), (673, 673)]:
    r = run(w, h, "%dx%d" % (w, h))
    res.append(r)
    print(json.dumps(r, ensure_ascii=False, indent=1)[:2600])

ok = all(len(r["errors"]) == 0 and len(r["bad"]) == 0 for r in res)
print("LIVE RESULT:", "PASS" if ok else "CHECK")
