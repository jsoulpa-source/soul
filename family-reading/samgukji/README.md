# 🍑 삼국지 만화 — 어린이 삼국지 만화 웹앱

아이들이 매일 한 편씩 읽는 세로 스크롤 만화입니다.
50권 분량의 삼국지를 약 150일에 나누어, 하루 12~15컷씩 이어서 올리는 것을 목표로 만들었어요.

- 주소: https://whykiki7982-cloud.github.io/Recipe/samgukji/
- 홈 화면에 추가하면 앱처럼 열립니다 (PWA).

## 가족 독서 앱 안에서도 읽힙니다
`https://jsoulpa-source.github.io/soul/family-reading/` 의 `오늘의 읽기 → 🍑 오늘의 삼국지` 가 이 폴더의 그림과 대사를 그대로 씁니다.

- `sg-merge.js` — `episodes-data.js` 의 회차에 가족 Firebase(`family_reading_soul-eden-family/samgukji_episodes`)에 올라온 새 회차를 읽어 와 화수 순으로 합칩니다. **읽기 전용**입니다.
- `cover-app.webp` — 가족 앱 표지용으로 줄인 표지(900×600, 72KB). 원본은 `cover.webp`.
- 새 회차는 `episodes-data.js` 를 고치지 않고 Firebase `samgukji_episodes` 에 올리기만 해도 가족 앱에 나타납니다.

## 지금 들어 있는 회차

| 회차 | 제목 | 컷 | 파일 |
|---|---|---|---|
| 1화 | 난세의 시작과 복숭아밭의 맹세 | 12컷 | `ep01/panel01.webp` ~ `panel12.webp` |

## 새 회차 올리는 방법 (약 15분)

1. **그림 준비** — `ep02/` 폴더를 만들고 컷 그림을 `panel01.webp`, `panel02.webp` … 순서로 넣습니다.
   (PNG로 만들었다면 WebP로 바꾸면 훨씬 가볍습니다. 1024×1536 세로 그림 권장)
2. **이야기 쓰기** — `episodes-data.js` 의 `episodes` 배열 맨 끝에 회차 객체를 하나 복사해 붙이고
   `no`, `volume`, `arc`, `title`, `subtitle`, `minutes`, `panels`, `people`, `next` 를 채웁니다.
   - `panels[].narration` : 컷 아래에 들어가는 해설 (두세 문장)
   - `panels[].bubbles[]` : 말풍선 — `{ who: "유비", text: "대사" }` (`side: "right"` 를 주면 오른쪽 정렬)
   - `panels[].note` : 있으면 💡 알아두기 상자가 붙습니다
   - `people` : 오늘의 인물 돋보기 3명
   - `next` : 다음 화 예고
3. **캐시 갱신** — `sw.js` 첫 줄의 `CACHE = 'samgukji-날짜-번호'` 를 새 값으로 바꾸고,
   같은 파일 아래쪽 `EP1` 목록 옆에 새 회차 그림 목록을 추가합니다.
4. **올리기** — `git add docs/samgukji && git commit -m "2화 ..." && git push`
   몇 분 뒤 GitHub Pages 가 새로 빌드되면 바로 볼 수 있어요.

## 파일 구성

```
docs/samgukji/
├─ index.html          만화 뷰어 (디자인·동작 전부 여기)
├─ episodes-data.js    회차 데이터 (이야기·대사는 여기만 고치면 됩니다)
├─ manifest.json       PWA 설정 (이름·색·아이콘)
├─ sw.js               오프라인 캐시
├─ cover.webp          표지 그림
├─ icon-180/192/512.png 앱 아이콘
└─ ep01/panel01~12.webp 1화 컷 그림
```

## 아이들을 위한 장치

- 컷마다 **컷 번호**와 **내레이션 → 말풍선 대사** 순서라 흐름을 놓치지 않아요.
- 마지막 컷을 지나면 **오늘의 인물 돋보기**와 **다음 화 예고**가 나옵니다.
- **📌 책갈피**와 **읽던 자리 자동 저장** — 앱을 껐다 켜도 그 자리에서 이어 읽어요.
- **🔍 글씨 크게** — 8살 동생이 읽기 편하게 글씨를 키울 수 있어요.
- 그림은 전부 미리 받아 두어(서비스 워커) 인터넷이 느려도 다음 컷이 바로 뜹니다.
