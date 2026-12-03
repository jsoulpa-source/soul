#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.1 — 리듬 1~3페이지 정리, 2페이지 2단계 분리, 하단 이전/다음 카드"""
import re, io

P = '/workspace/work/soul/vocal-player/index.html'
src = open(P, encoding='utf-8').read()
lines = src.split('\n')

# --- nb-kit 안의 드럼 그림(base64) 줄을 그대로 가져온다
kit_line = None
for l in lines:
    if 'class="nb-kit" id="nbKit"' in l:
        kit_line = l
        break
assert kit_line, 'nb-kit not found'
# nb-kit 블록 (img + 3 spots) 통째로
m = re.search(r'<div class="nb-kit" id="nbKit">.*?</div>\n', src, re.S)
assert m
KIT = m.group(0).rstrip('\n')

start = src.index('<div class="rt-pg on" id="rtP1" data-pg="1">')
end = src.index('<div class="rt-pg" id="rtP4" data-pg="4">')
old = src[start:end]
assert 'nbPillar' in old and 'nbKickGrid' in old

NEW = '''<div class="rt-pg on" id="rtP1" data-pg="1">
      <div class="rt-pghd"><span class="num">1</span><div class="tx"><b>🐯 왕초보 드럼 입문</b><span>드럼 소리부터 — 쿵 · 짝 · 치</span></div></div>
      ''' + KIT + '''
      <div class="nb-say" id="nbSay"><span class="nbs-i">👆</span><span>드럼 그림의 <b>킥 · 스네어 · 하이햇</b>을 콕 눌러 보세요.</span></div>
      <div class="rt-big-say"><span class="em">👂</span><span>소리 <b>3개만</b> 구분하면 시작! <b>쿵 · 짝 · 치</b></span></div>
      <div class="nb-step" id="nbS1">
          <div class="nb-sh"><b>소리 구분 · 3문제</b><span class="nb-score" id="nbQuizScore">0 / 0</span></div>
          <button class="nb-btn primary" id="nbQuizPlay" type="button" data-nopop>🔊 소리 듣기</button>
          <div class="nb-q" id="nbQuizQ">방금 들린 소리는 뭘까요?</div>
          <div class="nb-choices" id="nbChoices">
            <button class="nb-choice" type="button" data-ans="kick" data-nopop>🔴 킥<em>쿵! · 오른발</em></button>
            <button class="nb-choice" type="button" data-ans="snare" data-nopop>🟣 스네어<em>짝! · 왼손</em></button>
            <button class="nb-choice" type="button" data-ans="hat" data-nopop>🟡 하이햇<em>치! · 오른손</em></button>
          </div>
          <div class="nb-fb" id="nbQuizFb"></div>
          <button class="nb-btn primary" id="nbQuizNext" type="button" data-goto="2" hidden>② 리듬의 기둥 세우기 →</button>

          <!-- v3.1 — 🤝 동시 타격 귀 열기 -->
          <div class="nb-sim" id="nbSim">
            <div class="nb-sim-h">
              <span class="em">🤝</span>
              <div><b>동시 타격 귀 열기</b><span>단독 <b>쿵·짝·치</b> · 동시 <b>충·착</b></span></div>
              <span class="nb-score" id="nbSimScore">0 / 0</span>
            </div>
            <div class="nb-simrow" id="nbSimPick">
              <button class="nb-simpill" type="button" data-sim="solo" data-nopop><b>단독</b><span>하나만 · 쿵·짝·치</span></button>
              <button class="nb-simpill" type="button" data-sim="kickhat" data-nopop><b>충</b><span>🔴🟡 킥+하이햇</span></button>
              <button class="nb-simpill" type="button" data-sim="snarehat" data-nopop><b>착</b><span>🟣🟡 스네어+하이햇</span></button>
            </div>
            <div class="nb-simrow">
              <button class="nb-btn primary" id="nbSimPlay" type="button" data-nopop>🔊 문제 듣기</button>
              <button class="nb-btn" id="nbSimAgain" type="button" data-nopop>🔁 다시 듣기</button>
            </div>
            <div class="nb-q" id="nbSimQ">버튼을 누르면 두 소리가 겹친 소리를 들려줘요</div>
            <div class="nb-pad" id="nbPad" role="group" aria-label="동시 타격 패드 — 두 손가락으로 같이 누르면 두 소리가 함께 울려요">
              <button class="nb-padbtn" type="button" data-pad="kickhat" data-nopop aria-label="충 — 킥과 하이햇을 동시에"><b>충</b><span>🔴🟡<br>킥+하이햇</span></button>
              <button class="nb-padbtn" type="button" data-pad="snarehat" data-nopop aria-label="착 — 스네어와 하이햇을 동시에"><b>착</b><span>🟣🟡<br>스네어+하이햇</span></button>
              <button class="nb-padbtn" type="button" data-pad="kicksnare" data-nopop aria-label="퍽 — 킥과 스네어를 동시에"><b>퍽</b><span>🔴🟣<br>킥+스네어</span></button>
              <button class="nb-padbtn" type="button" data-pad="all" data-nopop aria-label="쾅 — 셋 다 동시에"><b>쾅</b><span>🔴🟣🟡<br>셋 다</span></button>
            </div>
            <div class="nb-fb" id="nbSimFb"></div>
          </div>
        </div>
      <button class="rt-infobtn" type="button" data-rtinfo="1">📖 자세히 알아보기 — 드럼 소리와 자세<i>›</i></button>
      <div class="rt-nextrow"><button class="rt-navcard next only" id="rtP1Next" type="button"><b>다음 →</b><span>② 리듬의 기둥 세우기</span></button></div>
    </div>

    <div class="rt-pg" id="rtP2" data-pg="2">
      <div class="rt-pghd"><span class="num">2</span><div class="tx"><b>🧱 리듬의 기둥 세우기</b><span>하이햇 + 스네어 — 두 줄이 곡을 떠받쳐요</span></div></div>

      <div class="rt-substeps" id="rtP2Steps" role="tablist" aria-label="기둥 2단계">
        <button class="rt-substep on" type="button" role="tab" aria-selected="true" data-sub="1"><span>2-1</span>🌱 한 글자씩 워밍업</button>
        <button class="rt-substep" type="button" role="tab" aria-selected="false" data-sub="2"><span>2-2</span>🧱 기둥 겹쳐서 치기</button>
      </div>

      <div class="rt-sub" id="rtP2A">
        <div class="rt-big-say"><span class="em">🌱</span><span>한 번에 <b>하나씩만</b> — <b>쿵 · 치 · 짝 · 치</b></span></div>
        <div class="nb-warm" id="nbWarm">
          <div class="grv" id="grvWarm"></div>
          <button class="nb-btn primary" id="nbWarmPlay" type="button" data-nopop>▶ 워밍업 듣기</button>
        </div>
        <button class="rt-infobtn" type="button" data-rtinfo="2">📖 자세히 알아보기 — 기둥이 뭐예요?<i>›</i></button>
        <div class="rt-nextrow"><button class="rt-navcard next only" id="rtP2ToB" type="button"><b>다음 →</b><span>2-2 · 기둥 겹쳐서 치기</span></button></div>
      </div>

      <div class="rt-sub" id="rtP2B" hidden>
        <div class="rt-big-say"><span class="em">🧱</span><span>하이햇은 <b>계속 치</b>, 스네어는 <b>2·4박에 짝!</b></span></div>
        <div class="nb-step" id="nbS2">
          <div class="nb-speed" id="nbSpeed2" role="group" aria-label="기초 2 속도">
            <span class="nbs-l">🐢 속도</span>
            <button class="nb-spd" type="button" data-spd="0.5" data-nopop>0.5x</button>
            <button class="nb-spd on" type="button" data-spd="0.7" data-nopop>0.7x</button>
            <button class="nb-spd" type="button" data-spd="1" data-nopop>1.0x</button>
            <span class="nbs-hint">처음엔 0.7배로 천천히!</span>
          </div>
          <div class="nb-grid" id="nbPillar"></div>
          <div class="nb-beats beats-strong" id="nbPillarBeats"></div>
          <div class="grv" id="grvPillar"></div>
          <div class="nb-row">
            <button class="nb-btn" id="nbPillarPlay" type="button" data-nopop>▶ 기둥 듣기</button>
            <button class="nb-btn primary" id="nbPillarCheck" type="button">✅ 확인하기</button>
          </div>
          <div class="nb-fb" id="nbPillarFb">스네어 줄의 2·4박 자리를 톡톡 찍고 확인해 보세요</div>
        </div>
        <div class="rt-nextrow"><button class="rt-navcard" id="rtP2ToA" type="button"><b>← 이전</b><span>2-1 · 한 글자씩 워밍업</span></button></div>
      </div>

      <button class="rt-infobtn" type="button" data-rtinfo="2">📖 자세히 알아보기 — 기둥이 뭐예요?<i>›</i></button>
      <div class="rt-nextrow"><button class="rt-navcard" id="rtP2Prev" type="button"><b>← 이전</b><span>① 왕초보 입문</span></button><button class="rt-navcard next" id="rtP2Next" type="button"><b>다음 →</b><span>③ 킥으로 장르 바꾸기</span></button></div>
    </div>

    <div class="rt-pg" id="rtP3" data-pg="3">
      <div class="rt-pghd"><span class="num">3</span><div class="tx"><b>🦶 킥 위치로 장르 바꾸기</b><span>기둥은 그대로 — 킥만 옮기면 팝 · 힙합 · 하우스</span></div></div>
      <div class="rt-big-say"><span class="em">🦶</span><span>기둥은 고정! <b>킥만</b> 옮기면 장르가 바뀝니다</span></div>
      <div class="nb-step" id="nbS3">
          <div class="nb-speed" id="nbSpeed3" role="group" aria-label="기초 3 속도">
            <span class="nbs-l">🐢 속도</span>
            <button class="nb-spd" type="button" data-spd="0.5" data-nopop>0.5x</button>
            <button class="nb-spd on" type="button" data-spd="0.7" data-nopop>0.7x</button>
            <button class="nb-spd" type="button" data-spd="1" data-nopop>1.0x</button>
            <span class="nbs-hint">하우스도 0.7배면 편해요</span>
          </div>
          <div class="nb-chips" id="nbKickChips">
            <button class="nb-chip on" type="button" data-kick="pop">🎵 팝</button>
            <button class="nb-chip" type="button" data-kick="boom">🎧 힙합</button>
            <button class="nb-chip" type="button" data-kick="house">💃 하우스</button>
          </div>
          <div class="nb-kgrid" id="nbKickGrid"></div>
          <div class="grv" id="grvKick"></div>
          <div class="nb-kdesc" id="nbKickDesc"></div>
          <button class="nb-btn primary" id="nbKickPlay" type="button" data-nopop>▶ 들어 보기</button>
        </div>
      <button class="rt-infobtn" type="button" data-rtinfo="3">📖 자세히 알아보기 — 킥 위치와 장르<i>›</i></button>
      <div class="rt-nextrow"><button class="rt-navcard" id="rtP3Prev" type="button"><b>← 이전</b><span>② 리듬의 기둥 세우기</span></button><button class="rt-navcard next" id="rtP3Next" type="button"><b>다음 →</b><span>④ 장르별 6종 곡 연습</span></button></div>
    </div>
    '''

src = src[:start] + NEW + src[end:]

# --- 4·5페이지 하단 버튼도 카드형으로
src = src.replace(
    '<div class="rt-nextrow"><button class="rt-btn ghost" id="rtP4Prev" type="button">← ③ 킥 장르</button><button class="rt-btn wide primary" id="rtP4Next" type="button">⑤ 필수 필인 →</button></div>',
    '<div class="rt-nextrow"><button class="rt-navcard" id="rtP4Prev" type="button"><b>← 이전</b><span>③ 킥으로 장르 바꾸기</span></button><button class="rt-navcard next" id="rtP4Next" type="button"><b>다음 →</b><span>⑤ 필수 필인</span></button></div>')
src = src.replace(
    '<div class="rt-nextrow"><button class="rt-btn ghost" id="rtP5Prev" type="button">← ④ 곡 연습</button></div>',
    '<div class="rt-nextrow"><button class="rt-navcard only" id="rtP5Prev" type="button"><b>← 이전</b><span>④ 장르별 6종 곡 연습</span></button></div>')

open(P, 'w', encoding='utf-8').write(src)
print('rhythm pages replaced; len', len(src))
for k in ['rtP2A', 'rtP2B', 'data-rtinfo="2"', 'nbPillarBeats', 'rtP4Prev', 'rtP5Prev']:
    print(k, src.count(k))
