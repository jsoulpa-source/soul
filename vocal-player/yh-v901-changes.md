# 연호 스튜디오 v9.01 — 정현호 님 실기기 제보 2건 + 만화 요청 3건

`ff3f872`(`v9.00`) 위에 반영했습니다. `yh-vocal-lab/`은 건드리지 않았습니다(임시 워크트리에서 작업).
서비스워커 캐시 `yh-studio-v9.01-2026-12-14-news-ink-comic-back`, 새 자산 쿼리 `901a`.

## ① 🎤 캐릭터 선택 상세 카드 — 아리(roa2) 목 위(머리) 잘림
- **원인**: `css/v889.css` 의 키 균형 규칙
  `img[src*="/roa2"]{scale:calc(var(--dlz,1)*1.15); transform-origin:50% 100%}` 이
  무대(`.pf-stage`) 밖의 **선택 팝업 미리보기 그림까지** 잡았다. 발끝 기준 15% 확대라
  머리만 상자 위로 솟아 `overflow:hidden` 에 잘렸다(실측: 상자 위로 31px 초과).
  v9.00 의 `contain` 은 맞았지만 이 `scale` 이 남아 있었다.
- **고침**: `css/v901.css` — `#chrPick .cpick-fig img{scale/translate/rotate/transform:none;
  object-fit:contain; object-position:50% 100%}`. 실측 `overflowTop 0 · overflowBottom 0`,
  머리끝~발끝이 상자 안에 그대로 들어온다. (아리·에이스·쿼카·도깨비·나나세 5종 확인)
- 아리 원본(`roa2-smile@2x.webp` 1280×1600)은 인물이 가로 35%(449px)만 차지해
  전신을 넣으면 다른 캐릭터보다 가늘게 보인다(잘림 아님). 더 크게 보이길 원하면
  그림 상자 높이(`.cpick-fig`)를 키우는 별도 조정이 필요하다.

## ② 📰 신문 지면 제호·기사 제목 가독성
- **원인**: `css/v896.css` 의 `html[data-grf="1"] h1, html[data-grf="1"] h2{color:#fbf6ec}` —
  그래피티 모드에서 제호(`h1.yhnp-name`)·기사 제목(`h2.yhnp-headline`)이 크림 지면 위에서
  거의 흰색(`rgb(251,246,236)`)이 됐다. (연구실 VIP 패치 `html[data-theme="vip"]:not(#vh817) h1{color:#f6e7bf}` 도 같은 위험)
- **고침**: `css/worldpop-newspaper.css` 끝에 지면 전용 규칙 — `.yhnp-paper`(0,1,0) 대신
  `.yhnp-paper .yhnp-name`·`.yhnp-paper .yhnp-headline`(0,2,0) + `!important` 로
  잉크 `#1b140d`, 부제·바이라인은 `#3f3021`, 본문·인용은 `#1b140d`.
  `-webkit-text-fill-color` 도 같이 못 박아 테마의 글자 채우기 규칙을 막는다.
- 실측: 그래피티에서 `rgb(27,20,13)` (전: `rgb(251,246,236)`), 라이트·vip·코냑에서도 동일.
- 링크에 `?v=901a` 를 붙여 브라우저 캐시도 갈아 끼운다.

## ③ 📚 만화 — 갤럭시 뒤로가기 한 번에 만화만 닫고 홈으로
- 만화 뷰어(`js/v846.js`)는 `YHNav`(v7.4 뒤로가기 스택)의 화면 목록에 없어서,
  뒤로가기가 만화를 못 보고 «홈에서 한 번 더 → 종료» 로 넘어갔다.
- `window.YHComics.isOpen/close/closeCard` 를 열고, `index.html` YHNav 에
  `key()` → `'comic:card'` / `'comic'`, `depth()` 9·10, `goTo()`, popstate 분기에 추가.
  인물 카드 팝업(`.mc-flipmask`)이 떠 있으면 카드부터 닫는다.
- 검증(로컬): `history.back()` 1회 → 만화 닫힘·홈 표시·URL 그대로, 카드 겹침이면
  카드 → 만화 순서로 한 겹씩. (기존 `arm()` 가드 한 칸 방식 그대로 — 별도 pushState 없음)

## ④ 👆 만화 좌우 스와이프 = 한 번에 한 컷
- **원인**: `wire()` 가 `paint()` 마다 같은 `#mcBody` 에 touch 리스너를 **또** 붙였다.
  컷을 넘길 때마다 리스너가 1개씩 늘어 한 번 밀면 +2, +3 … 컷씩 건너뛰었다.
  실측(수정 전 라이브): 1 → 2 → 4 → 8 → 12 컷(두 배씩).
- **고침**: 리스너는 뷰어를 열 때 **한 번만**(`body._mcSwipe`) 붙이고, 컷 수·탭은
  이벤트 시점에 읽는다. 한 제스처 = ±1 컷.
- 검증(로컬): 1 → 2 → 3 → 4 → (오른쪽으로 밀면) 3 컷.

## ⑤ 🇰🇷 만화책 화면 영어 제거
- 컷 아래 영문 번역(`p.en` → `.mc-en`)과 카드 팝업의 영문 이름(`x.name_en`) 출력을 뺐다.
  이제 만화 뷰어의 모든 탭(만화·인물 도감·관계도·지역·추천곡·카드)이 한국어만 보여 준다.
  JSON 데이터는 그대로 두었다(다른 화면에서 쓸 수 있게).
