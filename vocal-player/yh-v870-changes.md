# 연호 스튜디오 v8.70 — 부팅 무음 · 질감 복구 · 5모드 가독성 · @2x · 스티치 · 스타일 고르기 · 보이스 · 반복 버튼

기준: `v8.69` (`main ce74f25` / `gh-pages f90d236`, 푸딩이) 위에 올렸다. `yh-vocal-lab/` 폴더는 건드리지 않았다.

## 1. 🚫 부팅 자동 재생 완전 차단 (최우선)
**원인 (파일·줄)**
- `js/v864-compose.js:683` — 작곡 체험 `mount()` 가 화면을 그릴 때 `VP.produce.beat(S.genre)` 를 호출했다.
- `index.html:22303` (`VP.produce.beat`) → `index.html:21105` `previewBeat()` → `playBeat()` → `index.html:20643` `drum2()`.
- `drum2()` 의 소리: 킥 = 사인파 150→48Hz (≈120Hz 대역), 하이햇 = 0.06초 노이즈 + 하이패스 7000Hz (6.4~7.5kHz 대역). 제보하신 "120Hz 킥 + 6.4~7.5kHz 하이햇" 그 소리다.
- 부팅 1.05초에 `AudioContext` 를 만들고 한 마디(6개 하이햇 + 2개 킥)를 **예약**했다. 브라우저가 페이지 첫 터치에서 컨텍스트를 재개하면 그 예약이 그대로 울려 "열자마자 1.4초" 비트가 났다.
- 추가: `img/motion/girlgroup-loop.mp4/.webm` 에 **오디오 트랙이 들어 있었다** (측정 161 BPM, 30~160Hz 킥 중심). 코드는 `muted` 로 재생하지만, 어떤 경로든 음소거가 풀리면 바로 비트가 새는 자산이라 오디오만 제거했다(영상 바이트는 그대로, `-c copy -an`).

**수정**
- `index.html` — `YH_GESTURED` 게이트 추가. `pointerdown/touchstart/mousedown/keydown` 전에는 `previewBeat()` 가 **아예 소리를 만들지 않는다** (AudioContext 도 만들지 않는다).
- `index.html` — 조용한 세터 `beatSet()` 추가, `js/v864-compose.js` `mount()` 는 `beatSet` 을 쓴다.
- `img/motion/girlgroup-loop.mp4/.webm` — 오디오 트랙 제거.

**검증** (로컬 http, `--autoplay-policy=no-user-gesture-required` 최대 허용 상태)
- 터치 없이 5초: AudioContext **0**, oscillator **0**, buffer source **0**, 소리 나는 미디어 **0**.
- 1.3초에 터치 후: AudioContext 1개(그 터치의 UI 효과음), 비트 **0**.

## 2. 🎨 가죽·신문지 질감 — 무대 안쪽만 비켜 간다
- `css/v864.css:14` 의 `html[data-tex] body::after{ z-index:0 !important }` 탓에 질감이 모든 배경 **뒤로** 가려졌다.
- `css/v870.css` — 오버레이를 다시 맨 위(`z-index:2147483000`)로 올리고, `mask-composite:exclude` 로 **한 칸 구멍**을 뚫었다. 구멍 자리는 `js/v870.js` 가 무대 상자(`#hmStage`, `#pfStage`, `#pfStageFull`, `#dlV9Stage`, `#chrPick .cpick-fig`)의 사각형을 재서 CSS 변수(`--tex-hole-*`)로 넘긴다. 화면 전환·스크롤·회전마다 다시 잰다.
- 결과: 바깥 배경·카드·버튼의 가죽 결/신문지 알갱이가 v8.54 그대로 살아나고, 가수 영상이 서는 무대 상자 안쪽만 결이 앉지 않는다. (실측: 무대 16,118,358,219 → 구멍 19,121,352,213)

## 3. 🔤 5가지 컬러 모드 가독성
- `.chr-cell b` — v8.64 가 카드 바탕을 밝은 종이(`#faf7f2`)로 못 박았는데 v8.65 는 `cm` 테마에서 `--cm-ink`(연한 색)를 그대로 써 이름이 사라졌다. → vip 외 모든 테마에서 **어두운 잉크(#241a3a)**, 선택 카드는 #5b21b6. (측정 대비 8.85)
- 캐릭터 상세 카드 스탯 — `cm`(코냑·에메랄드·테라코타)는 어두운 카드라 `.crs-nm/.crs-vl/.crs-ttl` 을 밝게, 미드나잇·아이보리는 밝은 카드라 어둡게, 신문지는 먹빛으로. (vip 는 카드가 흰색이라 이전 규칙이 오히려 라벨을 지웠다 — 바로잡음)
- 작곡 체험 안내 — `.pd-h`, `.pd-sec > b`, `.pd-sub`, `.pd-note`, `.pd-beginner`, 대리 코드 아코디언: `cm` 에서 남색 글씨가 어두운 바탕에 묻히던 것 → `--cm-ink/--cm-near`.
- 3. 리듬 갈래 제목(`.v864-rhy-h`), 5. 믹스의 가사 줄·KICK/SNARE/HAT 칩·안내 띠(`.pd-lyricline`, `.pd-mixbeat .mb`, `.pd-nowsing`): 어두운 카드에 맞춰 어둡게/밝게 반전. 신문지 모드는 밝은 종이 그대로.
- `cm` 에서 그라데이션을 잃고 크림 바탕에 흰 글씨가 되던 `.pd-btn.pink`(내가 직접 부르기)·`.primary`·`.on` → 원래 색 복구.
- '스타일 다시 고르기' 버튼은 다크/코냑/신문지 각각 고대비로.

## 4. 🖼️ 캐릭터 상세 카드 @2x
- 상세 카드는 이제 `img/singers/{id}-smile@2x.webp` (1280×1600) 를 **직접** 불러온다 (`srcset` 밀도 계산 없이 항상 2배 자산). 실측 `naturalWidth 1280` (이전엔 밀도 보정으로 640). 파일이 없으면 `-smile.webp` 로 자동 대체.
- `?v=870` 쿼리로 예전 캐시를 비웠다.

## 5. 🧵 내 프로필 3버튼 + 5축 카드 스티치
- `.pf-mbtn` 에 `position:relative` 가 없어 `::after{inset:4px}` 가 상위(툴팁 래퍼·섹션) 기준으로 잡혀 버튼 사이로 점선이 넘쳤다.
- `.pf-mbtn{position:relative}` + 가죽 모드에서 버튼마다 `inset:4px` 둥근 점선, 5축 카드(모달)는 `inset:6px`. 실측: 세 버튼 모두 `position:relative`, `dashed 1px`, 각자 179×75 박스 안.

## 6. 🎹 작곡 2. 코드 — 스타일 고르기
- 스타일마다 **`▶` 미리 듣기 / `⏹` 정지 / `✓ 선택`** 세 버튼을 분리했다.
- `▶` 는 그 스타일의 4마디 코드 진행을 들려주기만 하고 **목록을 접지 않는다**. `⏹` 는 소리만 멈춘다. **`✓ 선택` 을 눌렀을 때만** 목록이 접힌다.
- 목록은 처음부터 접혀 있고, 접힌 뒤에는 **`🎹 스타일 다시 고르기`** 버튼(다크/코냑/신문지 각각 고대비)이 남는다. 옆에 `지금 스타일 ✓ 이름` 표시.
- 실측: 11개 스타일 × 3버튼, `▶` 후 목록 높이 808px 유지, `✓ 선택` 후 0px.

## 7. 🎧 등장 보이스 2종 교체
- `audio/voice/mask.mp3` ← `tiger_roar_a.mp3` (호랑이 포효 1.60초)
- `audio/voice/ace.mp3` ← `ace_voice3.mp3` (1.37초, 페이드아웃 없음)
- `voiceSrc()` 에 `?v=870` 을 붙이고 `sw.js` 미리 받기 목록도 같은 쿼리로 맞췄다(오프라인 재생 유지). 캐시 이름도 올려 `cache:'reload'` 로 새 파일을 받는다.

## 8. 🔁 플레이어 반복 버튼 (추가 요청)
- 반복 아이콘 아래 한글 `반복` / `반복 중` 글자를 지웠다. 아이콘 안의 **숫자 1** 만 남는다.
- 상태는 `aria-pressed` 와 `aria-label`(`한 곡 반복 꺼짐/켜짐 …`), 아이콘 색(`.on`, 골드 글로우)으로 알린다. 터치 영역 38×38 유지.

## 배포
- `sw.js` 캐시 `yh-studio-v8.70-r1-2026-12-10-…` (v870.css·v870.js 추가)
- 화면 오른쪽 위 빌드 표시 `v8.70`
