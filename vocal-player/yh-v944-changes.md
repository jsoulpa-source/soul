# v9.44 — 🛋️ 내 연습실 꾸미기 (2026-12-28)

정현호 님(`@junghyeonho62`, 3B 보컬 경유) 요청 · **`vocal-player/` 만** 수정 ·
`js/v943-groove-bounce.js` · `css/v943-groove-bounce.css` · `data/worldpop-chart.json` ·
`data/*.json`(12/28 데일리 5종) · `yh-vocal-lab/` · `dance-daily/` · `ai-pulse/` 는 **무변경**.

## 무엇을 더했나
- 다크·골드 연습실(`practice-room/room_base.webp`, 1080×1920) 위에 **고정 자리 11곳 × 3단계**
  (기본 0P · 스튜디오 · 시그니처) 아이템을 갈아 끼우는 **「내 연습실 꾸미기」** 전체 화면(`#roomRoot`).
  - 11곳: 마이크 · 건반 · 기타 · 소파 · LP 벽 · 바닥재 · 카펫 · 화분 · 스피커 · 턴테이블 · 조명
  - 33개 아이템(`practice-room/shop_items.json`) · T2 합계 480P · T3 합계 2,800P · 전체 3,280P
  - 조작: 슬롯 칩 탭 → 그 자리 3단계 카드 → 미보유면 **구매 후 즉시 장착**(포인트 차감),
    보유면 **장착**, 장착 중인 카드를 다시 탭하면 **해제**(빈 자리)
  - 저장: `localStorage 'ys_practice_room_v1'` — 새로고침해도 포인트·보유·장착·음소거 유지
- **연습 포인트**
  - 첫 입장 축하 보너스 **500P** (기본 T1 11곳 0P 지급 — 500P로 11곳을 모두 T2로 한 번에 업그레이드 가능)
  - 일일 연습 완료 **+15P** (하루 1회) ← `yh:daily-home` 이벤트 + `yhDailyV9` 로그/출석 확인
  - 리듬 트레이닝 완주(PASS·ALL PERFECT) **+20P** (하루 3회) ← `VP.rap.recordGroove` 래핑(v943 코드 무수정)
  - 7일 연속 출석 **+50P** (7일마다 1회) ← `yhDailyV9` 연속일
  - 데모용 `+100P` 충전·초기화 버튼은 운영 앱에서 뺐다 — 포인트 알약(500P)을 누르면 적립 안내가 뜬다.
- **슬롯별 Web Audio 탭 사운드** (합성 · 외부 라이브러리 0) — 기타 아르페지오 · 건반 로즈 피아노 ·
  턴테이블 바늘·크래클 · 마이크 차임 · 스피커 스위치 클릭 · 나머지 우드 틱.
  우측 상단 **🔊/🔇 음소거 토글**(`state.sound` 저장).
- **캐릭터 키우기(스튜디오 꾸미기) 숨김 — 비삭제**
  - 플래그: `const CHARACTER_GROWTH_HIDDEN = localStorage.getItem('ys_character_growth_hidden') !== '0';`
  - 기본 숨김: 홈 무대의 「스튜디오 꾸미기」 버튼(`#hmProfBtn`) · 플레이어 상단 「꾸미기」(`#profBtn`) ·
    캐릭터 두 번 탭 → 프로필 이동(`YHProfile.open`) 이 **「내 연습실 꾸미기」**로 바뀐다.
  - 프로필 안의 성장 위젯(`.pf-evo`·`.pf-evotx`·실력 오각형 카드)도 `html.ys-char-hidden` 에서 숨김.
  - 기존 캐릭터 데이터·코드·state 는 하나도 지우지 않았다. `localStorage.setItem('ys_character_growth_hidden','0')`
    → 새로고침이면 원래 화면·버튼·진행도가 그대로 돌아오고, 「내 연습실 꾸미기」 버튼은 그 위에 나란히 남는다.
- 홈 무대 오른쪽 아래 **「🛋️ 내 연습실 꾸미기」** 버튼(`#hmRoomBtn`) — 캐릭터 키우기 버튼 자리.
- 안드로이드 뒤로가기: `#roomRoot` 이 열려 있으면 뒤로가기 한 번에 닫힌다(`key()/depth()/goTo()/hideRoots()`).

## 파일
- `practice-room/shop_items.json` · `room_base.webp` · `assets/*.png` 36장(스프라이트 33 + floor 썸네일 3)
  — 바닥재 3장(1080×1920)은 알파·화소 그대로 256색 PNG로 최적화(8.4MB → 0.43MB, 연습실 전체 3.5MB)
- `css/v944-practice-room.css` (신규) — `#roomRoot` 아래로만 좁힌 스타일 + `html.ys-char-hidden` + `#hmRoomBtn`
- `js/v944-practice-room.js` (신규) — 화면·저장·Web Audio·포인트 적립·진입점 연결. `window.YHPracticeRoom` 공개
- `index.html` — css/js 두 줄 추가, `meta build` → `v9.44-2026-12-28-practice-room`, `#buildTag`·홈 푸터 v9.44,
  뒤로가기 스택 4곳에 `room` 추가 (그 밖의 기존 코드 무수정)
- `sw.js` — 캐시 `...-chart28-room-v1`, `V944` 사전 캐시(css·js·shop_items.json 만),
  `practice-room/` 요청은 캐시 우선 + 첫 수신 시 런타임 캐시(큰 이미지는 첫 화면을 막지 않음)

## 추후 연결용 API — `window.addRoomPoints(points, ruleId)`
```js
window.addRoomPoints(20, 'rhythmOrVocal');   // → { ok:true, added:20, total:540, ruleId:'rhythmOrVocal' }
```
- 하루 제한: `dailyPractice` 1회 · `rhythmOrVocal` 3회 · `streak7` 1회 · `firstVisit` 1회
  — 한도가 차면 `{ ok:false, reason:'limit', used, limit }`, 적립 없음.
- 그 밖의 이름은 하루 제한 없이 적립. 다른 화면에서 부르면 `YHProfile.toast` 로 `🛋️ 연습실 포인트 +nP — …` 안내.
- 발성 트레이닝 완주 지점처럼 아직 훅이 없는 곳에 한 줄로 붙이면 된다 (`window.addRoomPoints(20, 'rhythmOrVocal')`).
- 그 밖의 공개 창구: `window.YHPracticeRoom = { open, close, isOpen, addPoints, getState, getPack, audio, evaluateDaily }`

## 확인 (390×844 · DPR 2 · Playwright)
- 콘솔 오류 0 · pageerror 0 · 실패 요청 0 · 깨진 이미지 0
- 기본(T1) 11곳 장착 → 칩 탭 사운드(`AudioContext.state = running`) → T2 11곳 구매·장착 즉시 반영(500→20P)
  → 새로고침 유지 → 장착 해제·재장착(무과금) → 잔액 부족 안내(240P 더 필요) → 음소거 토글
- 숨김: `#hmProfBtn`·`#profBtn` 숨김 · 캐릭터 두 번 탭 → 연습실 · 복원('0') → 프로필·성장 위젯 정상
- 뒤로가기 한 번에 연습실 닫힘 → 홈 · 홈 버튼 닫힘
- 적립: `addRoomPoints` 일일 한도 · `recordGroove` 래핑(+20P×3) · `yh:daily-home`(+15P) · 7일 연속(+50P)
