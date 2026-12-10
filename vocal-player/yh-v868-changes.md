# 연호 스튜디오 v8.68 — 변경 요약 (2026-12-10)

정현호 님 확정 사항을 한 판에 담았습니다. (푸딩이 v8.67 `a2c78a7` 위에서 작업 · `yh-vocal-lab/` 무수정)

## 1. 🎯 작업실 방 무대 — 캐릭터가 사진 **정중앙**에

정현호 님: "작업실 방 배경에서 캐릭터가 오른쪽 창가로 치우쳐 서 있다."

- **원인 두 가지** (무대 자리 `--st-x` 는 원래 50% 로 맞았습니다. 값이 아니라 정렬 방식이 문제였습니다)
  1. `index.html` 의 홈 무대 등장 애니메이션 `@keyframes leadSpring` 이 마지막 프레임을 `transform:none` 으로,
     `animation-fill-mode:both` 로 **영구히** 덮고 있어 `.pf-lead img{transform:translateX(-50%)}` 가 지워졌습니다.
     → 그림이 `left:50%` 에서 시작해 **자기 폭의 절반(390px 화면 16.3%, 673px 11.8%)만큼 오른쪽**에 섰습니다.
  2. `css/v844.css` 의 `.pf-lead > video.pf-loopvid{transform:translateZ(0) !important}` 가 v8.64 에서 바뀐
     `left:50%` 정렬과 충돌해 **영상도 똑같이 오른쪽으로** 밀렸습니다(그림·영상 모두 치우침).
- **고침**
  · `leadSpring` 모든 프레임에 `translateX(-50%)` 를 함께 넣음(100% 프레임 포함)
  · `css/v844.css` → `transform:translateX(-50%) translateZ(0) !important` (합성 분리는 그대로)
  · `css/v865.css` 에 `.pf-lead > img, .pf-lead > video{--m-base:translateX(-50%) !important}`
    — CSS 모션(`mBounce`·`mSway`…)이 도는 동안에도 중심을 지킴
- **실측** (390×844 · 673×673 · 아이보리/미드나잇 퍼플, 무대 전체·가까이·완전 가까이)
  | 화면 | 이전 | 지금 |
  |---|---|---|
  | 홈 무대 전체 (390) | 66.3% | **50.0%** |
  | 홈 가까이 (390) | 70.9% | **50.0%** |
  | 홈 완전 가까이 (390) | 92.4% | **50.0%** |
  | 홈 무대 전체 (673) | 61.8% | **50.0%** |
  | 내 프로필 무대 | 50% (영상) / 어긋남(그림) | **50.0%** |
  → 홈·내 프로필 모두 작업실 방 **가운데(앰프와 기타 랙 사이)** 에 섭니다. 데일리 무대(`.dlv9-char`)는 손대지 않았습니다.

## 2. 🎤 캐릭터 바꾸기 — 카드 아래에는 **이름만, 한 줄 크게**

정현호 님: **"리듬 보컬 이런 거 다 빼자. 이름만 넣자."** (아이보리 테마에서 부제가 배경에 묻혀 안 보임)

- 카드 안 `리듬 보컬`·`감성 팝 보컬` 같은 **부제(span)를 마크업에서 제거** (`charModalBody`) — 25장 전부.
- 이름은 **한 줄**(`nowrap`)에, 카드 폭보다 길면 `js/v864-ui.js` 의 `fitNames()` 가 0.5px 씩 줄여 **끝까지 보이게** 합니다
  (390px: 기본 12.5px · '쿼카 리아 Quokka Lia' 만 10.5px / 673px: 14px 그대로).
  → 25명 이름 **넘침 0건**.
- **테마별 대비** (이름 글자 ↔ 카드 바탕, WCAG AA 4.5:1 기준)

  | 테마 | 이전 | 지금 |
  |---|---|---|
  | 아이보리(라이트) | 부제가 묻힘 · 이름 2.1:1 | **8.85:1** (`#241a3a`, 선택 카드 `#5b21b6`) |
  | 미드나잇 퍼플(vip) | 선택 카드 이름이 어두운 보라 2.1:1 | **5.14:1** (`#f7f2ff`, 선택 `#e9d8ff`) |
  | 코냑·테라코타(cm) | 2.34:1 | `--cm-ink` / 선택 `--cm-acc` |
  | 종이(paper) | — | `#241f16` / 선택 `#7a4a0a` |

## 3. 👤 캐릭터 이름 변경

- **`roa2`  로아 Roa (댄서) → 「아리 Ari」** (CHAR · 상세 카드 · 캐릭터 목록)
- **`leo`  레오 Leo → 「카이 Kai」**, 국적/출신지 🇧🇷 브라질·상파울루 → **🇹🇼 대만 · 타이베이**
  (발성 화면의 가수 목록 `SINGERS` 표기까지 함께)

## 4. 🎧 등장 보이스 — **25명 전원 재생(100%)**, 목소리도 클릭 즉시

`audio/voice/` 에 아래 파일을 넣고 `VOICE_ON` 을 **25명 전부**로 넓혔습니다. (모두 HTTP 200)

| 캐릭터 | 파일 | 원본 | 길이 |
|---|---|---|---|
| 이비 | ebi.mp3 | `work/mvoice/came.mp3` (민정 님 "왔어?") | 2.41s |
| 로아 | roa.mp3 | `work/roa_voice.mp3` | 0.85s |
| **아리** | roa2.mp3 | `work/ari_voice.mp3` | 0.70s |
| 미코 | miko.mp3 | `work/miko_voice.mp3` | 1.47s |
| 에이스 | ace.mp3 | `work/ace_voice2.mp3` (새 녹음) | 1.37s |
| 연희 | seoyeon.mp3 | `work/yeonhee_gayageum2.mp3` (가야금 은은) | 1.40s |
| 노바 | nova.mp3 | `work/nova_final.mp3` (민정 님 + 외계음) | 1.45s |
| 구미호 | gumiho.mp3 | `work/gumiho_guitar4.mp3` (일렉 1초 리프) | 1.08s |
| 줄리안 | julian.mp3 | `work/julian_smooth.mp3` | 1.14s |
| 나기 | nagi.mp3 | `work/nagi_smooth.mp3` | 1.46s |
| 쿼카 | quokka.mp3 | `work/quokka_smooth.mp3` | 1.06s |
| 쿼카 리아 | quokkaf.mp3 | `work/quokkaf_smooth.mp3` | 1.10s |
| 눈쿼카 | snowquokka.mp3 | `work/snowquokka_smooth.mp3` | 1.31s |
| 연남동 호랭이 | mask.mp3 | `work/mask_voice3.mp3` (4.08초 전체본) | 4.08s |
| 꼬마 도깨비 | dokkaebi.mp3 | `work/dokkaebi_voice.mp3` | 1.70s |
| 마커스 | marcus.mp3 | `downloads/marcus_gb_female.mp3` | 3.00s |
| 렌 | ren.mp3 | `work/ren_keita2_dry.mp3` (에코 0% 일본 소년 미성) | 2.04s |
| **카이** | leo.mp3 | `work/leo_tw.mp3` (타이완 버전) | 3.58s |
| 노아 | noah.mp3 | `work/noah_voice.mp3` | 1.05s |
| 이든 | eden.mp3 | `work/eden_orig_clean.mp3` | 0.85s |
| 소울 | soul.mp3 | `work/soul_voice.mp3` | 0.80s |
| 세라 · 씨알티 · 그랜트 · 프레드 | sera · crt · guitar · fred | v8.66 그대로 | — |

→ **25명 전원 ON.** 요청 확인은 네트워크가 아니라 실제 재생 이벤트로 쟀습니다 — 25명 모두 누른 순간 **0~1ms** 에 재생.

### 언제 울리는가 — **카드를 누르는 그 순간** (춤과 동시에)
정현호 님: "1.3초 춤이 끝나고 상세 카드가 열릴 때 소리가 나는데, 누르자마자 나야 한다."
- 예전: `armVoice()` 로 음소거 재생 → 1.32초 뒤 `pose()` 에서 `fireVoice()` — **1.3초 늦게** 울렸다.
- 지금: 클릭 핸들러 안에서 `playVoiceNow()` — 사용자 제스처 안이라 자동재생 차단도 없고 **0ms** 에 울린다.
  · 화면이 뜬 뒤 1.2초에 목소리 25개를 `preload` 로 미리 받아 두어 첫 클릭도 늦지 않다(합계 약 0.5MB, 서비스워커 미리 받기 목록과 동일).
  · 춤 1.3초 → 포즈 → 상세 카드 순서는 그대로.
- 실측(390×844): 25명 × (클릭 → `play()` 이벤트) = **0~1ms**, 실패 0명.

## 5. 🔧 빌드 · 캐시

- `#buildTag` → **v8.68**
- `sw.js` 캐시 → `yh-studio-v8.68-r2-2026-12-10-room-center-nameonly-ari-voices-all25`
- 쿼리 버전 올림 — `css/v844.css?v=868a` · `css/v865.css?v=868a` · `js/v864-ui.js?v=868a`

## 6. ✅ 검증 (390×844 · 673×673, 아이보리 · 미드나잇 퍼플)

- 작업실 방 무대 정중앙 — 홈·내 프로필 × 무대 전체/가까이/완전 가까이 = **50.0%**
- 캐릭터 목록 25장 — 이름만 · 한 줄 · 넘침 0건 · 최저 대비 5.14:1 (AA 통과)
- 아리 Ari · 카이 Kai 상세 카드 표기 확인
- 등장 보이스 25개 파일 HTTP **200** (`audio/mpeg`) · **25명 전원 클릭 즉시(0~1ms) 재생**
- **콘솔 오류 0건 · 4xx/실패 요청 0건**
- 스크린샷: `work/soul/shots/v868/final_*` · `qa2_*` · `zoom_*` · `light_*`
