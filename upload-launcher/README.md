# 연호 업로드 런처 (YH Upload Launcher)

연호 스튜디오 숏폼(순자 보컬 트레이닝 시리즈)을 당근 스토리·네이버 클립에 매일 아침 원터치로 올리기 위한 PWA.
- 라이브: https://jsoulpa-source.github.io/soul/upload-launcher/
- 저장소: `jsoulpa-source/soul` 의 `main` + `gh-pages` 두 브랜치 모두에 같은 파일이 들어 있다.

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
| `videos.full.drive_url` | 풀버전(네이버 클립용) 영상 드라이브 링크 | `https://drive.google.com/file/d/<ID>/view?usp=drivesdk` |
| `videos.story.button_label` / `videos.full.button_label` | (선택) 버튼 문구를 직접 지정하고 싶을 때 | 없으면 자동 문구 |
| `captions.naver_clip.text` | **복사 버튼·미리보기가 쓰는 최종 멘트 전문** (제목+본문+마무리+해시태그) | — |
| `captions.naver_clip.title/body/hashtags` | 참고용 구조화 필드 | — |
| `captions.daangn_story.text` | **당근 스토리 복사 버튼이 쓰는 최종 멘트 전문** | — |
| `captions.daangn_story.title/body/hashtags` | 참고용 구조화 필드 | — |
| `links.karrot_deeplink` | 당근 스토리 작성 딥링크 | `karrot://shortform/new?itemType=LOCAL_PROFILE&itemId=41275&itemTitle=...` |
| `links.karrot_web_fallback` | 딥링크가 안 열릴 때 여는 당근 비즈프로필 웹 | `https://bizprofile.daangn.com/biz_accounts/40162` |
| `links.naver_clip_studio` | 네이버 클립 크리에이터 스튜디오 | `https://clipcreators.naver.com/web` |
| `links.naver_clip_profile` | 네이버 클립 프로필(앱 열기) | `https://naver.me/GYDQrsfB` |

> **중요**: 앱이 복사하는 멘트는 오직 `captions.*.text` 하나다. 새 편으로 바꿀 때 `text`를 반드시 새 멘트 전문으로 통째로 넣는다(`title/body/hashtags`만 바꾸고 `text`를 안 바꾸면 옛 멘트가 복사된다).

### 갱신 절차 (main + gh-pages 둘 다)

```bash
# 1) 두 브랜치에 data.json 만 갱신해서 푸시 (기존 폴더 vocal-player/·yh-vocal-lab/ 등은 건드리지 않는다)
#    gh-pages:  upload-launcher/data.json
#    main:      upload-launcher/data.json (같은 바이트)
# 2) 라이브 확인
curl -s "https://jsoulpa-source.github.io/soul/upload-launcher/data.json?t=$(date +%s)" | head
```

### 참고
- 앱 주소(바뀌지 않음): https://jsoulpa-source.github.io/soul/upload-launcher/
- 홈 화면 추가(안드로이드 크롬): 주소 열기 → 메뉴 ⋮ → 「홈 화면에 추가」 → 「설치」. 아이콘 이름 `연호 업로드`.
- 당근 스토리 딥링크(`karrot://`)가 안 열리는 폰에서는 버튼 아래 「당근 비즈프로필 웹 열기」 링크를 쓴다.
- 서비스워커/아이콘/화면을 바꿀 때만 `sw.js`의 `VERSION`을 올린다(예: `yh-upload-launcher-v2`).
