# v8.29 미디어 인계 — 다음 실행이 이어받을 4가지

이번 실행은 **코드만** 끝냈다(오답 노트·시작 팝업·적응 레벨·정답 화면·비교 청취·5축 도장·캐릭터 모션 성격).
아래 4개는 **손대지 않았다**. 코드는 모두 `-wink`/`-smile`/`@2x` 가 없어도 기본 이미지로 폴백하도록 되어 있다.

---

## (a) 현재 상태 (2026-12-06 09:xx 기준, 전부 실제 측정값)

### `vocal-player/img/singers/` — 10명, 전부 **640×800 RGBA webp**
| 파일 | 크기 | 비고 |
|---|---|---|
| eden.webp | 41.4KB | 기본(이든, 무대·연출 기본 캐릭터) |
| **eden-smile.webp** | 50.0KB | 있음 — 유일하게 표정 파일이 있는 캐릭터 |
| **eden-wink.webp** | 54.0KB | 있음 |
| roa.webp | 30.9KB | |
| sera.webp | 55.7KB | |
| noah.webp | 43.3KB | |
| leo.webp | 35.0KB | |
| fred.webp | 42.4KB | |
| julian.webp | 46.5KB | |
| soul.webp | 31.0KB | |
| seoyeon.webp | 66.6KB | |
| ren.webp | 65.4KB | |

→ **없는 것**: `noah·roa·leo·sera·fred·julian·soul·seoyeon·ren` 의 `-wink.webp`, `-smile.webp` (18장)

### `vocal-player/img/band/` — 5명
| 파일 | 크기 | 비고 |
|---|---|---|
| drummer.webp | **960×1200**, 163.0KB | 나머지보다 1.5배 크고, 계단현상·딱 떨어지는 알파 경계·심벌 위 잔여선 있음 |
| bassist.webp | 640×800, 42.3KB | |
| guitarist.webp | 640×800, 37.4KB | |
| keyboardist.webp | 640×800, 45.2KB | |
| chorus.webp | 640×800, 41.3KB | |

### 없는 것
- `@2x` 자산: `img/singers/<id>@2x.webp`, `img/band/<id>@2x.webp` **0개**
- 영상: `img/motion/` 폴더 **없음**

### 코드 쪽 폴백(이미 동작 확인)
- `faceTag(kind, sid)` → `img/singers/<sid>-<kind>.webp` 를 먼저 시도하고 `onerror` 로 `img/singers/<sid>.webp` 로 떨어진다.
  (검증: v8.29 스윕에서 404 4건이 났고 화면은 기본 이미지로 정상 표시 = 폴백 정상)
- 무대 캐릭터는 `faceFile(kind, charId())`. `charId()` = `S.char`(기본 `eden`). `__DLV9.setChar('roa')` 로 바꿀 수 있다.
- 모션은 `MOTION` 표(index.html, `v8.29 · 캐릭터별 모션 성격`) + `applyMotion(el, id)`.

---

## (a-2) 다음 버전(v8.30) 기능 후보 — 보컬 마일스톤 / 보이스 컬렉션 (구현 X, 기록만)

사용자 발언(2026-12-06): "발성 연습하다 보면 내 실력이 점점 늘거든. 그러면 내가 예전에 리스펙트했던 보컬들 목소리를 내가 어느 순간부터 낼 수 있는 날이 와. 참 재밌어. 그게 있잖아, 마일스톤처럼 느껴지거든."

- **보컬 마일스톤 / 보이스 컬렉션 화면**
  - 4동굴 레시피(파바로티·휘슬·믹스 등)나 가수 보이스 컬러별로 `이 소리를 낼 수 있게 됐어요` 체크
  - 체크하면 날짜와 함께 컬렉션 카드로 쌓임 (예: `아리아나 휘슬 — 2027.03.14`)
  - 처음 낸 날은 기존 완료 연출(골드 광선 `.celeb2`)을 재사용해 짧게 축하
  - 프로필에 `낼 수 있게 된 목소리 N개` 표시
- **저장**: `localStorage['yhVoiceMilestones']` (v9 저장소 `yhDailyV9` 와 분리)
- 항목 모양(제안): `{ id, kind:'cave'|'singer', name, color/cave, gotAt, note }`
- 참고: 판정은 이미 있는 `judgeVoiceAcc` / `judgeSingerAcc` 결과(4동굴 비중·dB·센트)를 임계값으로 재사용하면 새 마이크 로직 없이 붙는다.

---

## (b) 만들 파일의 정확한 경로·규격

| 대상 | 경로 | 규격 |
|---|---|---|
| 윙크 9장 | `img/singers/<id>-wink.webp` | 640×800, RGBA(투명), webp q82, 50KB 내외 |
| 웃는 얼굴 9장 | `img/singers/<id>-smile.webp` | 위와 같음 |
| 드러머 재생성 | `img/band/drummer.webp` | **640×800** 로 통일, RGBA, q82 |
| 밴드 4명 알파 페더 | `img/band/{bassist,guitarist,keyboardist,chorus}.webp` | 해상도 그대로, 알파만 다듬어 덮어쓰기 |
| 2배 자산 | `img/singers/<id>@2x.webp`, `img/band/<id>@2x.webp` | 1280×1600, q78, 장당 ≤150KB |
| 영상(무대) | `img/motion/<id>-loop.mp4` (+`.webm` 선택) | 720×900, 3~6초, 무음, ≤1.5MB, 첫=끝 프레임 |

---

## (c) 요구 스펙 (사용자가 확정한 것)

### 1) 윙크·웃는 얼굴 9명
- `images --edit <기본이미지>` 로 **같은 인물·같은 옷·같은 조명·같은 포즈**, **표정만** 바꾼다.
- 프롬프트에 반드시: `same person, same outfit, same lighting, same pose; change only the facial expression; transparent background (real alpha, no checkerboard), smooth edges, no stray lines, do not crop neck or head`.
- ⚠️ 이번 실행에서 `roa` 로 1장 시험 생성해 본 결과: **배경이 체크무늬로 이미지에 박혀 나왔다(RGB, 알파 없음)** → 그대로 쓰면 안 된다.
  `work/_cutout.py` (테두리에서 이어진 배경만 지우고 알파 페더 0.5px 침식 + 1px 블러)로 누끼를 따서 저장할 것.
  시험 산출물: `work/wink_raw/roa-wink.png`(1126×1397 RGB), `work/wink_raw/roa-wink-cut.webp`(640×800 RGBA).
- 검수: (a) 같은 인물인가 (b) 윙크가 명확한가(한쪽 눈이 확실히 감김) (c) 알파가 깨끗한가. 실패 1회 재생성 → 그래도 실패면 `실패: <id>` 로 보고하고 기본 이미지 유지.

### 2) 드러머
- 640×800, 같은 인물·같은 드럼 세트, `full drum kit, seated drummer, both sticks raised, clean transparent background, no stray lines or artifacts`.
- 모든 밴드 이미지에 같은 알파 후처리(0.5px 침식 → 1px 가우시안 → 반투명 잔여 제거 → q82).
- 밝은 테마에서 흰/회색 헤일로가 없는지 확인.

### 3) @2x
- 밴드 5명 + 주요 싱어 3~4명(eden·roa·sera 권장)은 `images` 로 1280×1600 재생성.
- 나머지 싱어는 **Lanczos 2배 업스케일 + 언샤프(amount 40%, radius 1)**. 업스케일임을 보고에 명시.
- 장당 ≤150KB(넘으면 q72), 총 3MB 이내.
- 코드: `srcset` 또는 화면 배율에 따라 `@2x` 우선(미지원 시 기존 경로). 스테이지 핀치 줌 상한 **1.8배**.
  현재 줌 구현 위치: `index.html` 의 스테이지(무대) 줌 코드 — 상한 값이 1.8보다 크면 1.8로 낮출 것.

### 4) 영상 루프 (B단계)
- 대표 3명 `eden·roa·sera`부터. 4~6초, 상체 중심, 어깨 스웨이 + 고개 끄덕임 + **입 벌였다 닫힘**, 표정 자연스럽게. 무음, 배경은 무대 톤 일치, 720×900, ≤1.5MB, 첫/끝 프레임 일치.
- 적용 위치는 **무대(홈 캐릭터 영역)만**. 완료 연출·결과 카드는 스틸 유지.
- **성능 게이트**: 390 시뮬레이션에서 영상 재생 중 rAF 프레임 간격 평균 **20ms 이내**면 사용, 넘으면 영상 자동 off + `MOTION` 포즈 크로스페이드 폴백. `prefers-reduced-motion`·`navigator.connection.saveData`·배터리 절약에서도 off.
- 폴백용 포즈 3~4장(서기·웅크리기·팔 들기·갸웃) 같은 캐릭터로 `img/motion/<id>-pose1..4.webp`.
- 영상이 어색하면(입 일그러짐·팔다리 뒤틀림) **쓰지 말고** 폴백 + 그 사실을 보고.

---

## (d) 검증 방법

1. **윙크/웃는 얼굴**: `__DLV9.setChar('<id>')` 후
   `__DLV9.start('chord')` → 정답 화면의 피드백 얼굴이 `<id>-smile` 인지,
   `__DLV9.celebrate()` → 완료 연출 얼굴이 `<id>-wink` 인지 확인.
   콘솔 404 가 0인지도 확인(지금은 없는 파일 18장 때문에 404가 난다).
2. **드러머/밴드**: 드럼 파트 진입 화면 스크린샷 390/717 + 밝은 테마(아이보리) 1장 + 어두운 테마 1장. 알파 경계 확대 캡처.
3. **@2x**: `document.querySelector('#v9nFace').currentSrc` 가 `@2x` 인지, 네트워크 총량 ≤3MB, 1배/1.8배 확대 스크린샷 비교.
4. **영상**: `performance.now()` 기반 rAF 120프레임 평균/95퍼센타일 기록. 폴백 조건 3종(`reduced-motion`, `saveData=true`, 프레임 초과) 각각에서 `<video>` 가 `display:none`/미재생인지 확인.

### 데이터 시드(검증용, 그대로 붙여 쓸 것)
```js
// 오늘 2축 완료 + 1축 진행 중
(()=>{var q=window.__DLV9,t=new Date();
var k=t.getFullYear()+'-'+('0'+(t.getMonth()+1)).slice(-2)+'-'+('0'+t.getDate()).slice(-2);
var d={};d[k]={axis:{pitch:92,chord:78,rhythm:45},done:false,celebrated:false,first:{}};q.setDays(d);})()
// 5축 전부 완료
(()=>{var q=window.__DLV9,t=new Date();
var k=t.getFullYear()+'-'+('0'+(t.getMonth()+1)).slice(-2)+'-'+('0'+t.getDate()).slice(-2);
var d={};d[k]={axis:{pitch:92,chord:78,rhythm:88,voice:74,world:81},done:false,celebrated:false,first:{}};q.setDays(d);})()
```
