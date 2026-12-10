# v8.72 — 🎬 홈 무대에서도 스페셜 보이·걸그룹 통짜 영상 (메인 캐릭터 겹침 수정) · 🎧 소울 보이스 교체

정현호 님 측 요청. `v8.71`(`main acfeeb9` / `gh-pages c5a1774`) 위에 작업했다. `yh-vocal-lab/`과 v8.71 연남동 호랭이, v8.70 기능은 건드리지 않았다.

## 1. 고친 것 — 홈 무대(#hmStage)에 그룹 무대를 장착하면 메인 캐릭터가 같이 서 있던 오류
- 원인: 프로필 무대(`#pfStage`)만 `sd.sp`('boy' | 'girl')일 때 `.pf-sp` 를 붙여 통짜 영상 무대로 바꿨고(`css/v857.css` 가 캐릭터·밴드·배경·조명·카메라 토글을 `display:none`), 홈 무대를 그리는 `syncHomeStage()` 에는 그 분기가 없었다. 그래서 `boygroup.webp` / `girlgroup.webp` 사진 위에 `#hmLead`(메인 캐릭터)와 `#hmBandFigs`(밴드)가 그대로 겹쳐 나왔다.
- 고침: `syncHomeStage()` 가 `syncHomeSpecial()` 을 먼저 부른다.
  - `#hmStage` 에 `.pf-sp` 토글 + `data-sp`(`boy`/`girl`) 설정, 일반 무대면 둘 다 제거.
  - `#hmStage .pf-stagewin-in` 안에 `<video class="pf-spvid" autoplay muted loop playsinline preload="auto">` 와 `<button class="pf-sp-snd">`(🔇/🔊 소리)을 한 번만 만들어 두고 무대에 따라 켜고 끈다 → 홈에서도 4인조 통짜 영상이 재생되고 메인 캐릭터·밴드·배경·조명·카메라 토글은 완전히 가려진다.
  - 일반 무대로 돌아오면 영상을 pause 하고 소스(`data-src`·`<source>`)를 비우고 소리 버튼을 지운다 → 잔상·소리 없이 바로 복구.
  - 끝에서 `window.YH857.afterPaint()` · `window.YH865SP.sweep()` 를 불러 영상 소스가 즉시 걸리고 소리 버튼 상태가 동기화된다.
- 버튼 겹침: 홈 무대 우측 하단에는 이미 `#hmProfBtn`(👤 프로필), 좌측 하단에는 `#v862BgmBtn`(🎵 내 곡)이 있다. 소리 버튼은 **프로필 버튼 바로 왼쪽**(`right:58px; bottom:7px`)에 앉혀 겹침 0건(390·900·320px 모두 확인). 320px 이하에서는 소리 버튼 글자를 숨겨 아이콘만 남긴다.
- 무대 이름: v8.36 이 `#hmStageCapTx` 의 이모지를 지우고 `.hm-stagecap span:first-child` 를 숨기므로, 실제로 보이는 `<em>` 쪽 글자를 그룹 무대일 때 `💜 스페셜 보이그룹` / `💗 스페셜 걸그룹` 으로, 일반 무대면 `풀 밴드` 로 되돌린다.
- 무대 틀: 그룹 영상은 16:9 그대로 네 명이 잘리지 않게 홈 무대 상자도 16:9(`aspect-ratio:16/9`)로 두고 `object-fit:contain`.
- 캐릭터 말풍선·두 번 탭 힌트는 그룹 무대에서 감춘다(`css/v872.css`).
- `js/v872.js` — 홈이 프로필·다른 화면·다른 탭으로 가려지거나, 풀 밴드 무대·샵 같은 팝업이 무대 위를 덮으면 그룹 영상을 잠재운다(일시정지 + DOM 밖으로 잠시 내려 두기 + `.pf-sp` 해제). v8.57(영상 걸기)·v8.65(소리 sweep)·v8.57 `visibilitychange` 세 경로가 모두 `.pf-sp` 안의 영상을 찾으므로, 잠재운 동안에는 소리도 새지 않고 팝업과 홈에서 같은 영상이 두 번 들리지 않는다. 가려짐이 풀리면 그대로 되살리고 소리 설정은 v8.65 가 기억한 값대로.

## 2. 🎧 소울(soul) 등장 보이스 교체
- 새 녹음 `attachments/2026-12-10/소울야르-….m4a`(2.07초) → `audio/voice/soul.mp3`.
- 다른 보이스와 같은 형식: MP3 · 48kHz · 모노 · 128kbps. 음량은 기존 soul.mp3(−15.45 LUFS)와 같은 수준(−16.05 LUFS).
- 앞머리 무음 0.57초를 잘라 바로 들리게 했다(기존 보이스들도 앞무음 없이 시작). 뒤쪽 무음은 그대로 둠(1.50초).
- 캐시 무효화: `voiceSrc()` 에 `VOICE_V = { soul: '872' }` 를 두어 **소울만** `audio/voice/soul.mp3?v=872` 로 부른다(나머지 24명은 `?v=870` 그대로). `sw.js` 미리 받기 목록의 소울 항목도 `?v=872` 로 맞췄다.
- 코드 경로 확인: `VOICE_ON.soul = 1` · 캐릭터 카드를 누르면 `playVoiceNow('soul')` 이 `soul.mp3?v=872`(무음 아님) + `soul-loop.webm` 을 재생 — 실제 클릭으로 확인.
- **도깨비 형제(dokkaebi) 보이스는 교체 보류** — `main` 의 파일 그대로 두었다(원본 음성이 깨졌다는 판단).

## 3. 캐시·배포
- `sw.js` 캐시: `yh-studio-v8.72-r1-2026-12-10-home-special-group-stage-no-lead`.
- `buildTag` v8.72, `main` 과 `gh-pages` 같은 바이트로 푸시.
