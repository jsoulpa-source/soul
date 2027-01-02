# 연호 업로드 런처 (YH Upload Launcher)

연호 스튜디오 숏폼(순자 보컬 트레이닝 시리즈)을 당근 스토리·네이버 클립에 매일 아침 원터치로 올리기 위한 PWA.
- 라이브: https://jsoulpa-source.github.io/soul/upload-launcher/
- 저장소: `jsoulpa-source/soul` 의 `main` + `gh-pages` 두 브랜치 모두에 같은 파일이 들어 있다.

## 화면과 기능 (v11 — 1번 카드에 오늘 블로그 통합 · 2027-01-02)

첫 화면 `📤 오늘 업로드` 한 장에 오늘 할 일이 모두 들어간다: **1) 멘트 복사 → 바로 가기(네이버 클립 · 당근 스토리 · 📝 오늘 블로그) → 📌 고정 댓글 (확정) → 2) 영상·9:16 썸네일 받기**.

- 1) **멘트 복사 → 바로 가기** — 플랫폼별 한 줄씩, 위에서부터 **네이버 클립 → 당근 스토리** 순서. 왼쪽 골드 버튼(`네이버 클립용 멘트 복사` · `당근 스토리용 멘트 복사`)을 누르면 캡션이 바로 복사되고, 같은 줄 오른쪽의 바로 가기 아이콘 버튼(초록 `네이버 클립` · 주황 `당근 스토리`)을 누르면 앱이 열린다(네이버 `links.naver_clip_profile`, 당근 `links.karrot_deeplink`).
- 1-2) **📝 오늘 블로그 (v11 · 1번 카드 맨 아래에 통합)** — 당근 스토리 줄 아래 구분선 다음에 `📝 오늘 블로그` 라벨(오른쪽에 `보컬 QnA · 2027. 1. 1. (금)` 작은 메타)과 **초안 제목 한 줄**(넘치면 말줄임)만 보이고, 바로 아래 같은 줄 구조로 **왼쪽 `제목+본문 복사`(골드) · 오른쪽 `✏️ 블로그 앱`(초록 아이콘 버튼)** 이 있다. 제목 아래 `초안 미리보기 · 제목만 복사 · 본문만 복사 ▾` 접기(`<details>`)를 열면 카테고리·날짜·제목·본문 전체와 `제목 복사` · `본문 복사` 버튼, `드라이브 원본 초안 보기 ↗` 링크가 나온다(기본은 접힘). 초안이 없는 날에는 `오늘 블로그 초안 없음` + `다음 초안 · 1월 4일 (월) 07:05 · 보컬 QnA` 안내와 `✏️ 블로그 앱` 버튼 하나만 가로로 꽉 차게 보인다.
  - **블로그 앱 실행 (v10)** — Android에서는 `✏️ 블로그 앱` 버튼이 `intent://write?version=1#Intent;scheme=naverblog;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;package=com.nhn.android.blog;S.browser_fallback_url=<웹 글쓰기 주소>;end` 를 열어 네이버 블로그 앱 글쓰기 화면을 직접 실행한다(앱 미설치·미지원이면 Chrome이 `S.browser_fallback_url`의 기존 웹 글쓰기 주소로 폴백). iOS·PC에서는 기존 웹 글쓰기 주소(`blog.write_url`)를 그대로 연다.
- 1-3) **앱이 안 열리면** — 1번 카드 맨 아래 작은 링크 줄 한 곳에 모았다: `당근 비즈프로필 웹`(`links.karrot_web_fallback`) · `크리에이터 스튜디오 웹 ↗`(`links.naver_clip_studio`) · `블로그 글쓰기 웹 ↗`(`blog.write_url`). 그 아래 `멘트 내용 미리보기` 접기/펼치기.
- 1-1) **📌 고정 댓글 (확정) 복사** — 유튜브·인스타에 붙여 넣는 고정 댓글 2종(`유튜브용` / `인스타용` 탭)을 미리보기와 함께 한 번에 복사한다. 문구는 `app.js`의 `PIN_TEXTS`에 고정되어 있고 `data.json`과 무관하다(2027-01-02 정현호 님 최종 확정 — `하루에 1명씩 추첨`, `보컬 지도·연구 경력 20년 이상`, 등록특허 제10-2519216호 · 특허 출원 제10-2026-0263892호). 1번 카드 바로 아래에 그대로 있다.
- 2) **영상 · 썸네일 받기** — 58초 스토리용·86초 풀버전 영상 드라이브 버튼 + `🖼️ 9:16 썸네일` 카드(미리보기 이미지 · `이미지 저장` 다운로드 버튼 · `드라이브 원본 ↗` 링크 · 길게 눌러 저장 안내). `videos.thumbnail` 이 없거나 `null` 이면 썸네일 카드는 깔끔히 숨겨진다.
- **v11 정리 (2027-01-02)** — 하단 3번 `📝 오늘 블로그 초안` 큰 카드(본문 전체 펼침 + 큰 버튼 3개)를 없애고, 블로그를 1번 카드 맨 아래로 합쳤다. 제목만 한 줄 보이고 본문·`제목 복사`·`본문 복사`·`드라이브 원본 초안 보기 ↗` 는 `초안 미리보기` 접기 안에만 있어 첫 화면 스크롤이 크게 줄었다(390 기준 전체 높이 2409px → 1953px). 1번 카드 아래 `📌 고정 댓글 (확정)` 카드는 그대로. 기준 `sw.js v11`.
- **v10 정리 (2027-01-02)** — 3번 「바로 올리기」 카드를 없애고 `네이버 클립 바로 올리기`·`당근 스토리 바로 열기` 버튼을 1번 카드의 각 줄 오른쪽 아이콘 버튼으로 옮겼다(왼쪽 복사 → 오른쪽 바로 가기, 위에서부터 네이버 → 당근). 앱이 안 열릴 때 쓰는 보조 링크 2개는 1번 카드 아래 `앱이 안 열리면 …` 한 줄로 합쳤다. 블로그 카드도 맨 아래 큰 버튼 2개(`네이버 블로그 글쓰기`·`네이버 블로그 바로가기`)를 없애고 `제목+본문 한번에 복사 | 블로그 앱` 한 줄 + `앱이 안 열리면 · 글쓰기 웹 · 블로그 홈` 작은 링크 줄로 바꿨다. 기준 `sw.js v10`.
- `[📊 채널 성과]` 탭(`#stats`) — YouTube·인스타·틱톡·당근 4곳 자동 수치 + 네이버 클립 수동/바로가기. 채널 바로가기 카드는 이 탭에 모여 있고, 첫 화면의 `↗ 채널 바로가기` 섹션은 v6 에서 삭제했다.
- `[🤖 AI 추천]` 탭(`#ai`) — **v7 신규(2026-12-31)**. `upload-launcher/ai-tracking.json`(네트워크 우선)을 읽어 ① 오늘의 AI별 추천 현황 카드(ChatGPT·Gemini·Claude·Brave AI·Google AI 개요) ② 일자별 노출 추이(12/19~12/31, CSS 그리드 · 회색 점선=미확인) ③ 노출·이탈·재등장 분석 타임라인(사실/추정 구분) ④ 오늘의 대응 우선순위·경쟁사 체크를 그린다. 피클·뮤즈는 자동 직접 질의가 불가해 넣지 않는다.
- **v6 정리 (2026-12-30)** — 별도 `📝 블로그` 탭을 없애고 첫 화면 4번 섹션으로 통합, `#blog` 해시로 들어오면 첫 화면의 블로그 섹션으로 스크롤. 기준 `sw.js v6`.

## 매일 새벽 4:20 스케줄이 바꾸는 곳

**오직 `upload-launcher/data.json` 파일 하나만 교체하면 된다.** 나머지 파일(html/css/js/아이콘/서비스워커)은 건드리지 않는다.
앱은 열릴 때마다 `data.json`을 네트워크에서 새로 읽는다(서비스워커도 `data.json`만은 네트워크 우선).

### data.json 필드

| 경로 | 설명 | 예시 (5편) |
|---|---|---|
| `updated_at` | 데이터 갱신 시각 (ISO 8601, +09:00) | `2026-12-28T04:20:00+09:00` |
| `episode.number` | 편 번호 (숫자) | `5` |
| `episode.label` | 편수 표기 | `5편` |
| `episode.short_title` | 배지용 짧은 제목 | `박치 탈출` |
| `episode.title` | 전체 제목(부제 포함) | `박치 탈출 — 타이밍과 강약` |
| `episode.badge` | 상단 큰 배지 문구 (없으면 `label + short_title`) | `5편 박치 탈출` |
| `videos.story.badge` | 스토리용 영상 길이 표기 — 버튼 앞에 붙는다 | `58초` |
| `videos.story.drive_url` | 당근 스토리용 압축 영상 드라이브 링크 (`drivesdk`) | `https://drive.google.com/file/d/<ID>/view?usp=drivesdk` |
| `videos.full.badge` | 네이버 클립용 영상 길이 표기 (참고용 · 버튼 문구는 `button_label`) | `88초` |
| `videos.full.drive_url` | 네이버 클립용 영상 드라이브 링크 (네이버 클립 90초 제한 → 88초 이내 사본) | `https://drive.google.com/file/d/<ID>/view?usp=drivesdk` |
| `videos.story.button_label` / `videos.full.button_label` | (선택) 버튼 문구를 직접 지정하고 싶을 때 | 없으면 자동 문구 |
| `videos.thumbnail` | (선택) **9:16 썸네일 카드**. 없거나 `null` 이면 카드가 숨겨진다 | 아래 필드 참고 |
| `videos.thumbnail.badge` | 썸네일 카드 배지 문구 | `9:16` |
| `videos.thumbnail.label` | 썸네일 카드 설명 문구 | `9:16 썸네일 (인스타·틱톡 커버용)` |
| `videos.thumbnail.image_url` | 미리보기·`이미지 저장` 버튼이 쓰는 이미지 경로. 저장소 내 정적 파일 권장(상대경로) | `assets/thumb_ep07.png` |
| `videos.thumbnail.drive_url` | `드라이브 원본 ↗` 링크 · 미리보기 클릭 시 여는 링크 | `https://drive.google.com/file/d/<ID>/view?usp=drivesdk` |
| `videos.thumbnail.file_id` | 드라이브 파일 ID. `image_url` 이 없으면 `https://drive.google.com/thumbnail?id=<file_id>&sz=1080` 로 미리보기를 대체한다 | `<ID>` |
| `videos.thumbnail.file_name` | (선택) `이미지 저장` 시 저장될 파일명. 없으면 `<N편>_<제목>_썸네일.png` 자동 | `7편_발음치탈출_썸네일.png` |
| `captions.naver_clip.text` | **복사 버튼·미리보기가 쓰는 최종 멘트 전문** (제목+본문+마무리+해시태그) | — |
| `captions.naver_clip.title/body/hashtags` | 참고용 구조화 필드 | — |
| `captions.daangn_story.text` | **당근 스토리 복사 버튼이 쓰는 최종 멘트 전문** | — |
| `captions.daangn_story.title/body/hashtags` | 참고용 구조화 필드 | — |
| `links.karrot_deeplink` | 당근 스토리 작성 딥링크 | `karrot://shortform/new?itemType=LOCAL_PROFILE&itemId=41275&itemTitle=...` |
| `links.karrot_web_fallback` | 딥링크가 안 열릴 때 여는 당근 비즈프로필 웹 | `https://bizprofile.daangn.com/biz_accounts/40162` |
| `links.naver_clip_studio` | 네이버 클립 크리에이터 스튜디오 — 1번 카드의 **보조 링크** `크리에이터 스튜디오 웹 ↗` | `https://clipcreators.naver.com/web` |
| `links.naver_clip_profile` | 네이버 클립 프로필(앱 열기) — 1번 카드 네이버 줄 **오른쪽 바로 가기 아이콘 버튼** `네이버 클립` 이 여는 링크 | `https://naver.me/GYDQrsfB` |

> **네이버 클립 길이**: 네이버 클립은 90초(1분 30초) 제한이 있어 `videos.full`은 88초 이내 클립용 사본을 가리킨다(원본 영상은 드라이브 「완성된 영상」에 그대로 보존).

> **9:16 썸네일 자산 (v6 · 2026-12-30 ~)**: 편별 썸네일은 `upload-launcher/assets/thumb_epNN.png`(1080×1920 PNG)로 저장소에 두고, 같은 파일을 드라이브 `완성된 영상` 폴더(`1mLK0t7WKsTyZzhrBXjJdiOOHZkC4Vf4i`)에 `N편_제목_썸네일.png` 로 올려 `file_id`·`drive_url` 을 받는다. `data.json` 의 `videos.thumbnail` 에 `image_url`·`drive_url`·`file_id`·`file_name` 을 채운다(7편: `assets/thumb_ep07.png`, 드라이브 `1QQC1n-KGEUUlekRsT0Oh00DXJ37Ipmkp`). 새 `assets/thumb_epNN.png` 은 서비스워커가 처음 요청 때 자동으로 캐시하므로 편마다 `sw.js` 를 고칠 필요는 없고(7편만 `SHELL_FILES` 에 선캐시 등록), `sw.js` 의 `VERSION` 도 화면/스크립트를 바꿀 때만 올린다.

> **중요**: 앱이 복사하는 멘트는 오직 `captions.*.text` 하나다. 새 편으로 바꿀 때 `text`를 반드시 새 멘트 전문으로 통째로 넣는다(`title/body/hashtags`만 바꾸고 `text`를 안 바꾸면 옛 멘트가 복사된다).

### 갱신 절차 (main + gh-pages 둘 다)

```bash
# 1) 두 브랜치에 data.json 만 갱신해서 푸시 (기존 폴더 vocal-player/·yh-vocal-lab/ 등은 건드리지 않는다)
#    gh-pages:  upload-launcher/data.json
#    main:      upload-launcher/data.json (같은 바이트)
# 2) 라이브 확인
curl -s "https://jsoulpa-source.github.io/soul/upload-launcher/data.json?t=$(date +%s)" | head
```

## [📊 채널 성과] 탭 (v2 추가)

상단 세그먼트 탭 `📤 오늘 업로드` / `📊 채널 성과` 로 전환한다. 성과 탭은 전부 `data.json` 의 `stats` 만 읽어서 그린다(앱 코드는 수정할 필요 없음).

### stats 필드

| 경로 | 설명 |
|---|---|
| `stats.collected_at` | 기준 시각 (ISO 8601, +09:00) → 화면에 `2026-12-28 13:56 기준` 으로 표시 |
| `stats.summary_label` | 기준 시각 카드 아래 한 줄 설명 |
| `stats.note` | 대시보드 맨 아래 안내 문구 |
| `stats.channels.<key>` | 채널 카드 현재값. key 는 `youtube` · `instagram` · `tiktok` · `daangn` · `naver_clip` |
| `stats.channels.<key>.name` / `handle` | 카드 제목 · 핸들 |
| `stats.channels.<key>.icon` / `icon_class` | 아이콘 이모지 · 색 클래스(`ch-ico-yt` · `ch-ico-ig` · `ch-ico-tt` · `ch-ico-dg` · `ch-ico-nv`) |
| `stats.channels.<key>.kind` | `auto`(자동 수집) 또는 `manual`(수동 확인 — 네이버 클립) |
| `stats.channels.<key>.url` / `url_label` | 카드 오른쪽 `바로가기 ↗` 버튼의 링크 · 문구 |
| `stats.channels.<key>.shortcut_url` | (선택) `오늘 업로드` 탭의 채널 바로가기 칩에 쓸 링크. 없으면 `url` 사용 |
| `stats.channels.<key>.metric_label` | 큰 숫자 옆 단위 — `구독자` · `팔로워` · `단골` |
| `stats.channels.<key>.followers` | 구독자/팔로워/단골 수 (숫자, 모르면 `null` → `확인 대기`) |
| `stats.channels.<key>.views_total` | 총 조회수 (모르면 `null`) |
| `stats.channels.<key>.recent_label` | 최근 게시물 조회수 칸 이름 (기본 `최근 게시물 조회수`, 당근은 `최근 소식 조회수`) |
| `stats.channels.<key>.views_recent` | 최근 게시물(최근 올린 편) 조회수 합 |
| `stats.channels.<key>.likes` | 좋아요 수 |
| `stats.channels.<key>.posts_recent` | 최근 올린 편수 (숫자 → `3편`) |
| `stats.channels.<key>.posts[]` | (선택) 최근 게시물 목록 `{label, title, url, views, likes, meta}` — `meta` 는 조회·좋아요 뒤에 덧붙는 보조 문구 |
| `stats.channels.<key>.metrics[]` | (선택) 지표 칸을 직접 지정 `{label, value, unit?, empty_text?}` — 있으면 기본 4칸(총 조회수·최근 게시물 조회수·좋아요·최근 올린 편수) 대신 이 목록을 그린다. `value` 숫자는 콤마 표기, 문자열은 그대로(예: `"4 / 5"`) |
| `stats.channels.<key>.links[]` | (선택) 카드 안 눈에 띄는 버튼 `{label, url, style}` — style: `naver` · `daangn` · `alt` · 생략(골드) |
| `stats.channels.<key>.note` | 카드 아래 안내 문구 (자동 수집 불가 안내 등) |
| `stats.channels.naver_clip.manual_updated_at` | 네이버 클립 수동 입력 시각(ISO). 넣으면 `마지막 수동 입력 …` 표시 |
| `stats.history[]` | 일별 기록. **하루에 한 칸씩 쌓는다** `{date: "YYYY-MM-DD", collected_at, note, channels: {<key>: {followers, views_total, views_recent, likes, posts_recent}}}` |

### 자동 계산 규칙 (app.js)

- **증감 뱃지** — `history` 의 마지막 칸과 그 앞 칸의 `followers` 를 비교해 `▲ +N` / `▼ -N` / `변동 없음`. 앞 칸이 없으면 `첫 기록`, 값이 `null` 이면 `첫 수집 대기`. 날짜 차이가 1일이면 `전일 대비`, 아니면 `직전 대비`.
- **요약 카드** — `history` 마지막 칸의 자동 채널 4개(`youtube`·`instagram`·`tiktok`·`daangn`)를 합산. 값이 모두 `null` 인 지표는 `확인 대기`.
- **최근 7일** — 마지막 기록 날짜 기준 7일 창의 `views_recent`·`likes` 합산 + 일별 막대 7개(기록 없는 날은 회색).
- 숫자 칸을 채우려면 `stats.channels.<key>`(현재값)와 `stats.history` 의 그 날 칸을 **함께** 갱신한다.
- 네이버 클립은 자동 수집 불가 — 카드에 `클립 스튜디오 ↗`·`내 프로필 ↗` 버튼만 두고, 수동으로 적은 값이 있으면 표시한다. 지표 칸은 `metrics[]` 로 직접 채운다. 아래 「네이버 클립 수동 지표」 참고.
- 당근 카드에는 `소식/스토리 관리 ↗`(비즈프로필) · `공개 프로필 ↗` 버튼을 함께 둔다.

### 네이버 클립 수동 지표 (`stats.channels.naver_clip`)

네이버 클립은 자동 수집이 안 되므로 클립 크리에이터 대시보드(`https://clipcreators.naver.com`)에서 확인한 값을 직접 적는다. **4채널 자동 갱신(유튜브·인스타·틱톡·당근)은 `naver_clip`(카드 값·history 칸·manual_updated_at·metrics·posts·links·note)을 절대 지우거나 `null` 로 덮어쓰지 않는다.**

- 수동 입력 때 함께 바꿀 곳 3개: `stats.channels.naver_clip`(현재값) · `stats.history[오늘].channels.naver_clip`(`followers`·`views_recent`) · `stats.channels.naver_clip.manual_updated_at`(적은 시각, ISO)
- `stats.collected_at` 은 4채널 자동 수집 시각을 그대로 둔다. 네이버 클립 시각은 카드 아래 `마지막 수동 입력 …`(`manual_updated_at`)으로만 보인다.
- 필드
  - `followers` → 카드 큰 숫자 (팔로워/팔로우 6)
  - `views_recent` → 최근 7일 클립 조회수 40 · `recent_label` = `최근 7일 클립 조회수` (요약 합산은 자동 4채널만 — `AUTO_KEYS`, 네이버 클립은 합산에 안 들어감)
  - `metrics[]` → 지표 4칸: `최근 7일 클립 조회수` 40 · `최근 7일 프로필 조회수` 4 · `최신 영상 조회수` 3 · `최신 영상 순위` `"4 / 5"`
  - `posts[0]` → 최신 영상 한 줄 (`label` `12.28 · 2일차` · `title` · `meta` `평균 대비 21.1%↓`, 조회수는 `metrics[]` 의 `최신 영상 조회수` 3)
  - `note` → 카드 아래 안내 문구
- 2026-12-29 12:24 기준값: 팔로우 6 · 최근 7일 클립 조회수 40 · 프로필 조회수 4 · 최신 영상(12.28 게시·2일차) 조회수 3 (순위 4/5 · 평균 대비 21.1%↓).

### 참고
- 앱 주소(바뀌지 않음): https://jsoulpa-source.github.io/soul/upload-launcher/
- 홈 화면 추가(안드로이드 크롬): 주소 열기 → 메뉴 ⋮ → 「홈 화면에 추가」 → 「설치」. 아이콘 이름 `연호 업로드`.
- 당근 스토리 딥링크(`karrot://`)가 안 열리는 폰에서는 1번 카드 아래 「앱이 안 열리면」 줄의 「당근 비즈프로필 웹」 링크를 쓴다.
- 서비스워커/아이콘/화면을 바꿀 때만 `sw.js`의 `VERSION`을 올린다(예: `yh-upload-launcher-v3`).

## 첫 화면 「📝 오늘 블로그」 블록 (v3 추가 · v6 첫 화면 통합 · v11 1번 카드 안으로)

v3 에서 `📝 블로그` 탭으로 추가했던 블로그 초안을 **v6 에서 첫 화면으로 합쳤고**, **v11 에서는 1번 「멘트 복사 → 바로 가기」 카드 맨 아래**로 옮겨 제목 한 줄만 보이게 했다. 블로그 블록은 전부 `data.json` 의 `blog` 만 읽어서 그린다(앱 코드는 수정할 필요 없음). `#blog` 해시로 들어오면 첫 화면의 이 블록(`#blogSection`)으로 스크롤된다.

- **네이버 블로그 바로가기** — `https://blog.naver.com/shoutleader` (`blog.url`)
- **네이버 블로그 글쓰기** — `https://blog.naver.com/PostWriteForm.naver?blogId=shoutleader` (`blog.write_url`) — 1번 카드 `✏️ 블로그 앱` 버튼과 `블로그 글쓰기 웹 ↗` 보조 링크가 쓴다.
- 초안이 있으면: `📝 오늘 블로그` 라벨 옆에 `카테고리 · 날짜`, 그 아래 **제목 한 줄**(길면 말줄임) → `제목+본문 복사` | `✏️ 블로그 앱` 한 줄 → 접힌 `초안 미리보기 · 제목만 복사 · 본문만 복사 ▾`
  - `제목+본문 복사` → `제목\n\n본문`
  - 접기 안: 카테고리 · 날짜 · 제목 · 본문 미리보기 + `제목 복사` → `blog.draft.title`, `본문 복사` → `blog.draft.body`, `드라이브 원본 초안 보기 ↗` → `blog.draft.drive_url`
- 초안이 없으면(`blog.draft: null`): `오늘 블로그 초안 없음` 안내 + `다음 초안 · 1월 4일 (월) 07:05 · 보컬 QnA`(`blog.schedule` 기준으로 계산) + `✏️ 블로그 앱` 버튼 하나만 가로로 꽉 차게. 미리보기 접기는 숨긴다.

### blog 필드

| 경로 | 설명 |
|---|---|
| `blog.updated_at` | blog 값 마지막 동기화 시각 (ISO 8601, +09:00) |
| `blog.url` | 네이버 블로그 홈 — `https://blog.naver.com/shoutleader` |
| `blog.write_url` | 네이버 블로그 글쓰기 — `https://blog.naver.com/PostWriteForm.naver?blogId=shoutleader` |
| `blog.schedule_text` | 일정 한 줄 문구 (표시·참고용) |
| `blog.schedule[]` | 초안 도착 일정 `{category, days:[1,3,5], time:"07:05"}` — `days` 는 0=일 … 6=토. 빈 상태의 "다음 초안" 계산에 쓰인다 |
| `blog.draft_folder` | 드라이브 「블로그 초안」 폴더 정보 `{name, id, url}` (참고용) |
| `blog.draft` | **최신 초안**. 초안이 없으면 `null` |
| `blog.draft.date` | 글 날짜 `YYYY-MM-DD` (파일명 앞 10자리) |
| `blog.draft.category` | `보컬 QnA` 또는 `실제 후기 모음` |
| `blog.draft.title` | 제목 (파일 첫 줄) |
| `blog.draft.body` | 본문 전체 (빈 줄 아래 ~ 끝. 하단 고정 정보·태그 포함, 그대로 복사됨) |
| `blog.draft.file_name` | (선택) 드라이브 파일명 `YYYY-MM-DD_제목.txt` |
| `blog.draft.file_id` | (선택) 드라이브 파일 ID |
| `blog.draft.drive_url` | (선택) 드라이브 파일 링크 — 있으면 초안 카드 아래 `드라이브 원본 초안 보기 ↗` 표시 |
| `blog.draft.synced_at` | (선택) 초안을 data.json 에 반영한 시각 |

### 드라이브 「블로그 초안」 → data.json 동기화 (블로그 동기화 스케줄이 하는 일)

- 원본: 구글 드라이브 폴더 「블로그 초안」 — ID `11kAAQmfNYYOHfW92JZA4r0cTfsbs3cPb`
- 이비(김민정 님 측 비서)가 초안을 `YYYY-MM-DD_제목.txt` (UTF-8 플레인 텍스트)로 저장: 첫 줄 제목, 빈 줄, 본문 전체 + 하단 고정 정보 + 추천 태그
- 파싱: **제목** = 첫 줄(`trim`), **본문** = 첫 빈 줄 뒤 전체(`trim`). **카테고리** = 파일명 날짜(YYYY-MM-DD)의 요일 기준 — 월·수·금 `보컬 QnA`, 토 `실제 후기 모음`. 첫 줄이나 파일 안에 `[보컬 QnA]` · `[실제 후기 모음]` 처럼 카테고리가 적혀 있으면 그 값을 우선한다.
- 폴더에서 파일명 날짜가 가장 최신인 파일 1개를 골라 `blog.draft` 를 채우고 `blog.updated_at`·`blog.draft.synced_at` 을 지금 시각(+09:00)으로 바꾼 뒤, `main`·`gh-pages` 두 브랜치의 `upload-launcher/data.json` 만 갱신해 푸시한다.
- **주의**: `data.json` 을 통째로 다시 쓰는 다른 스케줄(매일 새벽 4:20 편수·성과 갱신)은 **`blog` 키를 지우지 말고 지금 값을 그대로 유지**해야 한다. `blog` 를 바꾸는 건 블로그 동기화만이다.
- 초안 파일이 없는 날(예: 일요일·평일 오전 7시 전)에는 `blog.draft` 를 건드리지 않는다(이미 최신 초안이 있으면 그대로 보인다).


## 📌 고정 댓글 (확정) 카드 (v9 · 2027-01-02)

- 첫 화면 `📤 오늘 업로드` 탭의 1번 「멘트 복사 → 바로 가기」 카드 바로 아래에 `📌 고정 댓글 (확정)` 카드가 있다.
- 카드 상단 배지 `📌 고정 댓글 (확정)` — 정현호 님 최종 확정 문구(2027-01-02).
- `유튜브용` / `인스타용` 탭을 고르면 미리보기와 아래 골드 버튼 문구(`유튜브 고정 댓글 복사` / `인스타 고정 댓글 복사`)가 바뀌고, 버튼을 누르면 클립보드에 복사되며 `📋 … 고정 댓글 복사 완료!` 토스트가 뜬다.
- 고정 댓글 문구는 `upload-launcher/app.js`의 `PIN_TEXTS` 객체에만 있다(data.json 무관). 문구를 고칠 때는 `app.js`를 고치고 `index.html`·`sw.js`의 `?v=` 쿼리와 `sw.js` `VERSION`을 올린다.
- 유튜브용: 구독·좋아요·댓글 + 인스타그램(@yeonhostudio) 팔로우 후 DM 링크 안내 포함. 인스타용: `팔로우 후 @yeonhostudio DM으로 보내기`로 간결하게.
- 두 문구 모두 `하루에 1명씩 추첨` · `연호 스튜디오 (서울 마포구 연남동) · 보컬 지도·연구 경력 20년 이상` · `등록특허 제10-2519216호 · 특허 출원 제10-2026-0263892호` · `www.yeonhostudio.com` 고정.

## [🤖 AI 추천] 탭 (v8 깔끔 개편 · 2027-01-01)

- 상단 탭: `📤 오늘 업로드` / `📊 채널 성과` / `🤖 AI 추천` 3개. `#ai` 해시로 바로 열 수 있다.
- **v8 화면 (v7 → v8)**: 첫 화면은 ① 날짜(`1/1 금`) + 상태 숫자 한 줄(`노출 0 · 미표시 3 · 미확인 2`) ② 오늘 결과 5줄 목록(이모지·이름 + 한 줄 메모 + 상태 배지, 행을 누르면 detail·경쟁사·how 펼침) ③ 일자별 추이 히트맵(범례 `● 노출 · ◐ 일부 · · 미표시 · ? 미확인` 한 줄)만. 우선 할 일·주요 변동 이력(최근 5건)·경쟁사·측정 기준은 `▸` 접기(`<details>`) 안에 있다. 데이터(`ai-tracking.json`) 구조와 스케줄 호환은 그대로다.
- 데이터: `upload-launcher/ai-tracking.json` 하나만 읽는다(서비스워커 `DATA_CACHE`에서 `data.json`과 함께 **네트워크 우선**). `data.json` 은 건드리지 않는다.
- 필드: `today.items[]`(key·name·emoji·status·badge·detail·competitors·how·signal) / `history.dates[]`·`history.series[]`(points: `exposed|partial|hidden|unknown`) / `timeline[]`(date·kind·type `fact|infer`·title·body) / `priorities[]` / `competitors{today[],watch[]}` / `note`.
- 상태 4종: `exposed` 노출 · `partial` 일부 노출 · `hidden` 미표시 · `unknown` 미확인(기록 없음/직접 질의 불가). 기록이 없는 날은 추측해서 채우지 않는다.
- 매일 아침 AI 픽 점검 뒤 `ai-tracking.json` 의 `date`·`today`·`history`(오늘 칸 추가)·`timeline`·`priorities` 만 갱신하면 된다. 화면 스크립트를 바꿀 때만 `sw.js` `VERSION`(현재 `yh-upload-launcher-v11`)을 올린다.
