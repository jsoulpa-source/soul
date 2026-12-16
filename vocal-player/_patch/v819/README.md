# v8.19 화면 패치 빌드 (📊 비교표 가독성 · 🔊 녹음 전 가수 소리 듣기 · 🎤 성악 정석 스튜디오 정리)

`yh-vocal-lab/app.enc.js`(암호문)는 **건드리지 않는다.** 연구실 쪽 수정은 런타임에 붙는
`lab819.css` · `lab819.js` 주입 패치로만 들어간다. 플레이어 쪽은 `v819.js`(플레이어 전용).

## 무엇을 바꾸나

| # | 민정 님 요청 | 들어간 곳 |
|---|---|---|
| 1 | 실시간 3D 비교 팝업 — ▶ 시작·⏹ 끄기 **위**에 `🔊 가수 소리 듣기` | `lab819.js` `addListen` · `lab819.css` `.v819-listen` |
| 2 | `내 소리 vs …` 제목 줄 · `📍 분석 구간` 줄 삭제 | `lab819.js` `hideEqTitle` · `hideAnalysis` |
| 3 | `내 기본음 526 Hz` → `내 기본음 3옥 도` | `lab819.js` `fixF0` + `noteOf` |
| 4 | 동굴 이름 색 = 상악 파랑 · 전두 주황 · 나비 노랑 · 휘슬 빨강 | `lab819.js` `markTables` · `lab819.css` `.v819-c0~c3` |
| 5 | `나`/`가수` 칸 배경 구분 + 머리줄 색 칩 | `lab819.css` `.eq-b.me/.sg`, `.v819-hme/.v819-hsg` |
| 6 | 지운 줄만큼 수치·안내·버튼 글씨 확대 (수치 10 → 14.5px) | `lab819.css` `.eq-*`, `.v819-popres` |
| 7 | 성악 정석 스튜디오 — 중복 문구·`합성음 아님`·장문 설명·조합 재생 제거 | `tidyHead` · `lab819.css` `.vs-mycall{display:none}` |
| 8 | 듣기 버튼 가수 1 : 내 1 다섯 줄 | `pairButtons` (기존 버튼을 옮겨 `data-*` 위임 클릭 유지) |
| 9 | `💾 내 목소리 저장` → `🎵 플레이어에 추가` + 저장 후 `🎵 지금 플레이어에서 듣기` | `saveBtn` · `v819.js` `?go=voices` |
| 10 | 서비스워커 v8.19 · `app.enc.js?v=8.19` | `vocal-player/sw.js` · `yh-vocal-lab/index.html` |

## 다시 만들 때

```bash
# v8.18.3 상태의 파일로 되돌린 뒤 (적용 표식이 있으면 아무것도 하지 않는다)
git checkout ded65d0 -- vocal-player/index.html yh-vocal-lab/index.html
python3 vocal-player/_patch/v819/apply819.py
```

- 적용 표식: `labVip819`. 이미 패치된 파일을 만나면 그대로 둔다.
- 연구실 패치는 `.vs-eqhd` · `.eq-head` · `.eq-row` · `.vs-singplay` · `.vs-myplay` · `#vsSave`
  같은 **클래스/id 를 기준으로** 다듬는다. 페이로드를 새로 구울 때 이 이름들만 유지되면 그대로 동작하고,
  이름이 달라도 `동굴/나/가수/차이` 머리줄과 `▶ 시작`·`⏹ 끄기` 글자로 찾는 **대체 경로**가 있다.
- 가수 소리 재생 순서: 팝업 안 `[data-play]` → 화면의 `가수 … 원곡/음원` 버튼 →
  `__LAB.play(__LAB.activeStage().cid)` → `__LAB.play(target.singerId-stageKey)`.
- 검증 하네스: `git show` 없이도 `yh-vocal-lab/app.src.html`(평문, v7.8.1)에 819 패치를 붙여
  `__LAB.studioStage('pavarotti','3',…)` + `__LAB.setMyBuffer(...)` 로 스튜디오를 그대로 띄워 확인한다.
