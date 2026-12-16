# 연호 스튜디오 v8.78 — 7종 통합 수정 (2026-12-11)

정현호 님 요청 7가지. `work/soul/yh-vocal-lab/`은 손대지 않았다.

## 1. 🎬 듀엣 버튼 — 기존 선택 전부 취소 (0/2부터)
- `js/v838.js` — 팝업 상단 `듀엣` 버튼을 켤 때 `setPair([])`로 비우고, 예전처럼 지금 캐릭터를
  자동으로 1/2에 넣지 않는다. 켜는 순간 열려 있던 듀엣 미리보기 카드도 닫는다.
- 확인: 켠 직후 `0/2`, `localStorage.yhDuetV838 = []`.

## 2. 🖼️ 듀엣 미리보기 카드 잔상 제거
- 원인: 카드 안에 `-smile@2x` 상체 그림과 루프 영상이 **동시에** 쌓여 있어,
  영상이 뜬 뒤에도 그 아래 상체 그림이 ‘다른 사람’처럼 비쳐 보였다(1번 카드).
- `index.html` — 영상 `playing` 이벤트에서 `.dpr-fig`에 `has-vid`를 붙인다.
- `css/v878.css` — `.dpr-fig.has-vid > img { opacity: 0 }`. 영상이 없는 캐릭터는 그대로 정지 그림.

## 3. 🔊 스페셜 걸그룹 무대 [소리 켜기] 복구
- 원인: v8.70에서 부팅 자동재생(161 BPM)을 막으려고 영상 오디오를 `-an`으로 지웠고,
  `js/v865.js`는 `<video>.muted`만 풀어 아무 소리도 나지 않았다.
- `work/kling_chk/girlgroup-loop.mp4`의 원본 AAC 트랙을 영상과 같은 길이(5.0417초)로 잘라
  `audio/bgm/girlgroup-bgm.mp3`(160 kbps, 102KB)로 뽑았다.
- `js/v865.js` 전면 교체: 영상은 **끝까지 무음** 그대로 두고, `🔊 소리 켜기`를 눌렀을 때만
  Web Audio `BufferSource(loop)`로 뽑아 둔 비트를 튼다(게인 0.85). 
  - 부팅 때는 절대 울리지 않는다(자동재생 시도 없음).
  - `[소리 끄기]`, 다른 화면으로 이동, 화면 가림, 걸그룹 무대가 사라지면 즉시 정지.
  - 프로필↔홈은 같은 무대라 소리가 이어진다(1.2초 유예).
  - `YH_AUDIO_KILL()`이 이 소리도 함께 끈다.

## 4. 🎤 일반 캐릭터를 고르면 스페셜 무대 자동 해제
- `index.html` — `setChar()`에서 현재 무대가 `sp`(걸그룹/보이그룹)면 무대를 되돌린다.
- 돌아갈 무대는 새 키 `yhPrevStageV878`에 기억해 둔다(스페셜 무대로 갈 때 `shopBuy`/`shopEquip`이 저장).
  기억이 없으면 `연남동 작업실(yeonnam)`.

## 5. ✂️ 쿼카 리아 · 눈쿼카 · 아리 잘림 복구
- 원인 ①: `css/v877.css`가 이 셋을 `scale:1.13; translate:0 -4%`로 **확대**해 카드 위/좌우를 더 잘랐다.
  → v8.78에서 그 규칙을 걷어내고 `.ci`·`.sc-av`를 `overflow: visible` + `object-fit: contain`,
  세 캐릭터 카드에는 안쪽 여유(2px/3px)만 줬다.
- 원인 ②(아리 상세 카드): `css/v865.css`의 확대(190%) 목록에 아리만 빠져 있어 머리끝·발이 잘렸다.
  → `css/v878.css`에서 아리도 ‘상자 안에 통째로 넣기(contain)’로 바꿨다.
- 확인: 선택창 카드 · 상세 카드 · 홈 무대 · 프로필 무대 · 듀엣 미리보기까지 390px 스크린샷으로 확인.

## 6. ⏹ 「화음 및 기교」 전 구간 정지 버튼
- `js/v878.js` — 화음 화면(`#harmonyRoot`)에
  - 상단 고정 `⏹ 정지`(`#hxStopTop`)
  - 단계별 `⏹ 정지` — 기준음(`#hxStopP1`) · 3·5도(`#hxStopP2`) · 코드(`#hxStopP3`) ·
    멜리즈마(`#hxStopP5`) · 비브라토(`#hxStopP6`)
  - 재생 중인 그 버튼을 한 번 더 누르면 그 자리에서 정지(토글 정지) — `#hxP1Play`·`#hxP1Hold`·
    `#hxP2Both`·`#hxP2Hold`·`#hxP3Arp`·`#hxP3All`·멜리즈마 `듣기`·`#v864Demo`·`[data-vbx]` 등.
- 정지 동작은 `VP.harmony.stop()`(신설) → `stopAll()`(holdStop·backStop·recStop·micStop·clearSeq·stopHarmonyAudio)
  + `YH_AUDIO_KILL()`.

## 7. 🔇 단계·화면 이동 시 즉시 정지
- `index.html` — `setStep()` 앞머리에서 `clearSeq()` + `stopHarmonyAudio()` + `YH_AUDIO_KILL()`.
  (3·5도 → 코드 → 멜리즈마 → 비브라토로 넘어가도 예약된 타이머까지 죽는다.)
- `js/v878.js` — 화음 화면이 hidden으로 닫히거나 다른 모드로 나가면 `YH_AUDIO_KILL()`.

## 배포
- `sw.js` 캐시 `yh-studio-v8.78-2026-12-11-duet-sound-cut-stop`, `<meta name="build">` v8.78.
- `main` + `gh-pages` 동시 배포. `data/worldpop-*.json`(12-11)과 `yh-vocal-lab/`은 그대로 보존.
