# v8.73 — 🎬 듀엣 2장 카드(좌우 · 순차 보이스 · [이 듀엣으로]) · 👤 내 프로필 듀엣 2명 표시 수정

민정 님 요청. `v8.72`(`main ae1375b`) 위에 작업했다. `yh-vocal-lab/`은 건드리지 않았다.

## 1. 🐞 내 프로필(#pfAv)에서 두 명이 안 나오던 문제 — 원인과 고침

### 원인 (재현으로 확인)
- `js/v864-ui.js` 의 `sweepProfile()` 이 `#profRoot .pf-lead img` 를 **전부** `video.v864-mv` 로 바꾼다.
  듀엣 슬롯(`.duet-slot > img`)의 그림까지 바꾸면서 그림은 `display:none`,
  새로 붙은 영상은 `css/v838.css` 의 `.duet-slot > video{opacity:0}` 규칙 때문에 `.on` 클래스를 못 받아 **opacity 0** → 두 사람이 통째로 사라졌다.
- 같은 이유로 `#pfAv` 의 바탕 그림(`#pfAv > img`)도 영상으로 바뀌었는데,
  `.pf-lead.duet-on > img` 숨김 규칙에는 `video.v864-mv` 가 빠져 있어 **한 명짜리 영상이 무대 전체 폭으로 남았다** → "2명을 골랐는데 프로필엔 1명"으로 보였다.

### 고침
- `js/v864-ui.js` `sweepProfile()` — `.pf-lead.duet-on` 이면
  - 바탕 `img` 는 원래대로 되돌리고(`downgrade`), 남아 있는 `video.v864-mv` 는 pause + 제거,
  - `.duet-slot img` 는 손대지 않는다(듀엣 슬롯은 v8.38 엔진이 직접 움직인다).
- `css/v873.css` — `.pf-lead.duet-on > video.v864-mv` 도 숨김 목록에 추가(안전망).
- `js/v838.js` `makeVideo()` — 슬롯 영상에 **webm + mp4 두 소스**를 건다. 전에는 알파 webm 하나만 걸어
  iOS 사파리에서 영상이 안 뜨고 정지 그림으로 남았다(`WEBM_ONLY` 5명은 mp4 대체본이 없어 webm 만).
- `js/v838.js` LOOP / MOT — `CHAR` 25명 전원 반영.
  - LOOP 누락 4명 추가: `ebi` · `roa2` · `quokkaf` · `snowquokka`
  - MOT 누락 8명 추가: `quokka` · `miko` · `mask` · `guitar` · `ebi` · `roa2` · `quokkaf` · `snowquokka`
    (전에는 이들이 이든 모션으로 흔들렸다)

## 2. ↔️ 두 사람 간격 — 겹침 없이 좌우 대칭

- `css/v840.css` 는 `!important` 로 슬롯을 `left:38% / 62%` 에 못 박고 있어, 프로필·홈 무대 폭(342px 기준)에서
  두 사람 중심이 가운데서 60px 남짓 → 어깨가 겹쳤다.
- `css/v873.css` 에서 더 무거운 선택자 + `!important` 로 다시 잡았다.
  - 프로필 무대 `.pf-bandcard`: 27% / 73%, 폭 43%
  - 홈 무대 `.hm-stagewin`: 29% / 71%
  - 데일리 `#dlV9Char`: 28% / 72%, 좁은 화면 `.v9n-main`: 28% / 72%
  - '가까이'·'완전 가까이'(v8.40 `duet-stage`): 39% / 61% → **34% / 66%**
- 결과(390×844): 프로필 중심 138 / 252(화면 중심 195 기준 ±57), 홈 131 / 259, 데일리 94 / 226 — 모두 대칭, 겹침 0.

## 3. 🎬 듀엣에서 2명을 고르면 — 좌우 2장 카드

- 새 팝업 `#yhDuetPick` (`css/v873.css` + `index.html` 의 `openDuetPick()`, `window.YH873`).
- **솔로는 그대로**: 카드 안에서 1.3초 춤 → 상세 카드(v8.65 연출 유지).
- **듀엣은 춤 대기 없음**: 두 번째 캐릭터를 고른 순간(클릭 이벤트 안) `js/v838.js` 가 `YH873.duet()` 를 부른다.
  - 왼쪽(1번째) 카드 70ms → 오른쪽(2번째) 카드 300ms 로 **'딴-딴'** 하고 들어온다(카드별 반짝임 1회).
  - 카드 2장이 다 뜬 뒤(700ms) **1번째 → 2번째 순서로 등장 보이스**(`audio/voice/{id}.mp3`).
    앞사람 `ended`(실패 시 `error`·2.6초 안전장치) 뒤 180ms 쉬고 다음 사람 → 두 소리가 겹치지 않는다.
    말하는 동안 그 카드에 금빛 테두리(`.say`).
  - 카드 내용: 상체(모션 루프 영상, 알파 webm+mp4 · 넓은 캐릭터는 contain) · 이름 · 포지션 태그 ·
    국적·나이·MBTI · 5각 스탯 레이더(`radarSvg`) · 포지션 한 줄 · 한 줄 대사.
  - 모바일 390px: `grid-template-columns:1fr 1fr`, 카드 폭 170px, 팝업 370×516 — 겹침·잘림 없음.
- 하단 버튼: **[닫기]** (팝업만 닫고 캐릭터 바꾸기로 복귀, 다시 고를 수 있다) ·
  **[이 듀엣으로]** (확정 효과음 → 캐릭터 바꾸기 닫기 → `YH_DUET` 확정 저장 → **곧바로 내 프로필 열기** → 두 명이 서 있음).
- 캐릭터 바꾸기 칸의 `[이 캐릭터로]` 는 듀엣 2장 팝업에서는 쓰지 않는다(공용 `[이 듀엣으로]` 하나로 확정).

## 4. 🟣 두 번째 캐릭터 등 뒤의 동그란 보라 원 제거

- 원인: `css/v838.css` 의 `#yhModalBody.duet-mode .chr-cell.duet-sel::after{content:'듀엣'; left:6px; top:6px; border-radius:999px; background:#7c3aed}`
  가 `css/v864.css` 의 `.chr-cell.on::after{inset:0}` 을 물려받아 **칸 전체 크기의 타원**이 됐다.
  (현재 캐릭터 칸 = `.on` + `.duet-sel` 인 칸에서만 나타났다.)
- 고침(`css/v873.css`): `right/bottom:auto` + `width/height:auto` 로 작은 알약 하나만 남기고,
  듀엣 모드에서는 `.chr-cell.on` 의 보라 타원 배경·반짝임·✓ 배지를 끄고 **고른 두 칸이 똑같이** 보이게 했다.

## 5. 캐시·배포
- `sw.js` 캐시: `yh-studio-v8.73-r1-2026-12-10-duet-two-cards-profile-duet-fix` · 미리 받기 목록에 `css/v873.css` 추가.
- `?v=` 갱신: `js/v838.js?v=873` · `css/v838.css?v=873` · `js/v864-ui.js?v=873` · `css/v873.css?v=873a`.
- `buildTag` v8.73, `main` 과 `gh-pages` 같은 바이트로 푸시.
