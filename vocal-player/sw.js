/* 연호 스튜디오 — 서비스워커 (v9.46 · 2026-12-29 — 🔊 백그라운드 재생 2차 수정: 유지용 keepAlive WAV 를 1초·±2(짧은 소리로 분류돼 화면 꺼지면 미디어 알림·오디오 포커스 없음) → 20초·25Hz 사인(-51 dBFS) 으로 교체해 안드로이드 크롬이 MediaSession Content(5초 이상)로 인정하게 함 · volume 1 · 1초 생존 감시(keepAlive 재생·ctx.resume) · sw.js updateViaCache none·자동 새로고침 · 홈 버전칩 v9.46 · 캐시 ...-bg946)
   서비스워커 (v9.47 · 2026-12-30 — 🎶 데일리 화음 5문제 · 오답 노트 정합성 수정: 문항 번호 단일 상태(q.__no · 다시 보기는 「다시 보기 n/m」) · 다음 문항 260ms 중복 탭 잠금 + 「이전 문제」 위임 리스너 1개(한 번에 두 문항 넘어가던 문제) · 재시도 정답은 100점·최초 정답률·좋은 점수에서 빼고 「재시도 후 맞힘」으로 분리 · 결과 「최초 정답률」/「복습 완료 수」 분리 · 「어제 틀린 문제」 배지는 복습 슬롯에만 · index.html 만 · 캐시 ...-daily-1230 → ...-daily-1230-hqfix)
   서비스워커 (v9.44e · 2026-12-29 — 🙈 「내 연습실 꾸미기」 완성 전까지 일반 학생 화면에서 숨김(PRACTICE_ROOM_HIDDEN=true · 진입 버튼·첫 화면 자동 오픈·프로필 대체 진입 없음 · 기존 홈 복원 · ?unlock=all 들어온 같은 세션만 테스트 모드) · js/css ?v=944e · shop_items.json ?v=944e(내용 무변경 10슬롯 30개) · 오리지널 로고 유지 · 캐시 ...-room-v5-hide)\n   서비스워커 (v9.44d · 2026-12-29 — 🛋️ 내 연습실 소파 슬롯(sofa_1~3) 완전 제외: 10슬롯 30개 · 기존 저장 sofa 보유/장착 무시·정리 · js ?v=944d · shop_items.json ?v=944d · 🎨 오리지널 보라 원형 로고로 엠블럼·파비콘·PWA 아이콘·OG 교체(?v=20261229-orig) · 캐시 ...-room-v4-origlogo)
   서비스워커 (v9.44c · 2026-12-29 — 🛋️ 내 연습실 소파 3종 오른쪽 벽 밀착 보정: sofa_1~3 x 0.5333→0.5778 (+48px · 624px, y·w·h 유지) · js ?v=944c · shop_items.json ?v=944c · 캐시 ...-room-v2 → ...-room-v3)\n   서비스워커 (v9.44b · 2026-12-29 — 🛋️ 내 연습실 꾸미기 수정 3건: ① 앱 첫 화면 = 연습실 꾸미기 (?go= 직행 링크 예외) ② 정현호 님 테스트 전 아이템 열림 ?unlock=all (localStorage ys_practice_room_owner · 헤더 🧪 두 번 탭 해제) ③ 소파 3종 확대 + 오른쪽 벽 밀착 · css/js ?v=944b · shop_items.json ?v=944b · 캐시 ...-room-v2)\n   서비스워커 (v9.44 · 2026-12-28 — 🛋️ 내 연습실 꾸미기: 다크·골드 연습실 11슬롯 교체 샵(기본·스튜디오·시그니처) + Web Audio 슬롯 사운드 + 연습 포인트(첫 입장 500P · 일일 연습 +15P · 리듬 완주 +20P · 7일 연속 +50P) · css/v944-practice-room.css · js/v944-practice-room.js · practice-room/ 대용량 에셋은 런타임 캐싱 · 캐릭터 키우기 진입점 숨김(비삭제, ys_character_growth_hidden) · 캐시 ...-room-v1)
   서비스워커 (v9.43 · 2026-12-27 — 🥁 연호 그루브 바운스: 리듬 훈련소(랩 박자 훈련소 94 + 심화 8 = 102패턴)를 미니앱 그루브 바운스 엔진으로 전면 교체 · css/v943-groove-bounce.css · js/v943-groove-bounce.js · 캐시 ...-v943groove)
   서비스워커 (v9.42 · 2026-12-26 — 🔁 플레이어를 열면 직전에 연 곡(음원+LRC) 자동 복원: 홈 「플레이어」·#modeVocal 클릭(showVocal)과 ?go=player(openPlayerDirect) 모두 VP.autoRestoreLast() 로 IndexedDB 최근 곡을 바로 연다 · index.html 만 · 캐시 ...-v942restore)
   서비스워커 (v9.41 · 2026-12-26 — 🎶 데일리 화음 5문제: 코드 색깔 듣기(1타→2타→아르페지오) 2 + 흐름 속 오답 찾기 1 + 다음 해결 코드 1 + 내 목으로 3음·7음 꺼내기(2초 허밍 · 보기 폴백) 1 · js/v894.js?v=941a · 캐시 ...-v941chord5)
   서비스워커 (v9.40 · 2026-12-25 — 🥁 데일리 리듬 5문제: 장르 3 + 랩 2 · 캐시 ...-v940daily)
   서비스워커 (v9.37 · 2026-12-25 — 🎯 흐름 속 오답 찾기(4코드 진행 실전 퀴즈) · css/v937-flow.css · js/v937-flow.js · 캐시 ...-flowodd)
   서비스워커 (v9.36 · 2026-12-25 — 리듬 퀴즈 6장르 드럼 음색·그루브 분리(팝·발라드/댄스·하우스/힙합·붐뱁/록·밴드/R&B·펑크/로파이·트랩) · 캐시 ...-rhy6tone)
   서비스워커 (v9.35 · 2026-12-22 — 데일리 레슨 무대 발 뒤 골드 2줄(바닥선·발밑 타원 빛무리) 제거 · css/v935.css · 캐시 yh-studio-v9.35-2026-12-22-stage-floor-clean)
   서비스워커 (v9.33 · 2026-12-22 — 리듬 게임 진입 시 메트로놈(비트) 기본 ON · LP 판 위 음표 타이밍 직선(눈금선) 제거 · 데일리 무대 하단 어두운 띠 제거·모든 캐릭터 무대 안에 비율 맞춤 · 데일리 상단 「데일리 레슨」 타이틀 · 그래피티 «DAILY · MIC CHECK 1,2» 태그 제거 · 아래 v9.32b~ 포함)
   서비스워커 (v9.32b · 2026-12-22 — 리듬 카운트·시범 «딱» 소리 + 하단 범례/막대줄 제거 + 데일리 상단 개편 + 플레이어 피치 노트 + 첫 페인트 보호 · 아래 v9.32 설정 컬러 모드·샴페인 골드 엠블럼 포함)
   서비스워커 (v9.32 · 2026-12-22 — 홈 YH 엠블럼 1번 샴페인 골드 각인 교체 · 컬러 모드 알약을 ⚙ 설정 시트 안으로 이동 · 홈 상단 당김(hm-in 46px) · css/v932.css · js/v882.js?v=932a · img/brand/yh-emblem-gold.png?v=932gold)
   서비스워커 (v9.31 · 2026-12-22 — 1안 딥 네이비 #101E38 볼드 YH + 골드 음파 앱 아이콘 5종 교체: 스퀴클(n=3.6) 투명 512/192/favicon · maskable 풀 블리드 86% 안전 수납 · apple-touch 180 풀 블리드 · 아이콘 캐시 ?v=931navy)
   서비스워커 (v9.30 · 2026-12-22 — 새 YH 로고(아이콘·홈 엠블럼) + PC UI 2건: 화음 탭 4열 꽉 채움 · 데일리 레슨 무대 비율)
   서비스워커 (v9.29.2 · 2026-12-21 — 심화 과정 세로 균형 + 하단 VOICE ART · 연호 스튜디오 시그니처 · 라이트 테마 헤더 가독성)
   서비스워커 (v9.28 · 2026-12-21 — 🎤 보컬 전문 다이어트: 숨김·이동만 · 🎧 음악 인사이트 · 설정 홈 한 곳 · 무대 정리 · 차트인 요일 중복 수정)
   (v9.28 — css/v928.css 추가 · js/v928.js 추가 · js/v882.js?v=928a · js/v844.js?v=928a · js/v858.js?v=928a · js/worldpop-newspaper.js?v=928a
    · 캐시 ...-v928-diet)
   서비스워커 (v9.27 · 2026-12-19 — 홈 오늘 학습 진도 배지 · 넓은 화면 홈 2단 · 버전 통일 · VIP 코드 안내)
   (v9.27 · 2026-12-19 — 정현호 님 요청 3건 + VIP 코드 안내 1건
    · ① 홈 「데일리 레슨」 배지 0/18 → 오늘 학습 진도 (오늘 완료한 문제 수 / 25 · 데일리 시작 팝업과 같은 값)
    · ② 넓은 화면(데스크톱)에서 홈이 430px 로 눌려 「데일리 레/슨」처럼 글자가 꺾이던 문제
      → css/v927.css 로 넓은 화면 홈 2단(최대 980px) 복구 · 모바일 430px 한 칸은 그대로
    · ③ 버전 표기 v9.27 · 2026-12-19 로 통일 (배너·설정·앱 정보·홈 하단) · 랩 박자 훈련소 94단계 · 진행률 0 / 94 완료(패턴 94개 기준)
      · 기타 심화 연습 소개문을 실제 강 수(리듬 10 · 화음 9 · 세계관 10)로
    · ④ 「특허 발성」 카드·VIP 코드 입력 창에 「1:1 레슨생 전용 · 원장님께 문의」 안내 한 줄
    · css/v927.css 추가 · js/v882.js?v=927a · 캐시 yh-studio-v9.27-2026-12-19-home-progress-wide-version)
   서비스워커 (v9.26 · 2026-12-18 — 심화 과정 스크롤 복구 + 첫 페인트 다크)
   (v9.26 · 2026-12-18 — 민정 님 실사용 녹화·스크린샷 신고 2건
    · ① 「심화 과정」 목록 위에서 세로 스크롤이 전혀 먹지 않던 문제
      원인: css/v851.css 의 `.home .hm-studio{overflow-y:auto; overscroll-behavior:contain}`
      → 내용과 함께 늘어나 scrollHeight==clientHeight 인 '빈 스크롤 상자' + 부모로의 스크롤 연결 차단
      → css/v926.css 에서 상자를 풀고 .home(studio-open) 하나가 스크롤 · 아래 여백 36px+safe-area
    · ② 첫 진입 흰 화면: manifest background_color #fbfaff(흰색) → #0e0b1a(미드나잇 퍼플),
      theme_color #f7f5fc → #151029 · html 캔버스도 첫 페인트부터 다크 + 브랜드 베일(#bootVeil)
    · css/v926.css 추가 · 캐시 yh-studio-v9.26-2026-12-18-deep-scroll-boot-dark)
   서비스워커 (v9.25 · 2026-12-18 — 첫 화면 단순화 + 하프물범 전수 점검)
   (v9.25 · 2026-12-18 — 정현호 님(이비) 요청
    · ① 첫 진입 화면을 «데일리 레슨(취미반 추천) · 심화 과정 · 오른쪽 아래 플레이어» 세 가지로 단순화
      (월드팝·게시판 안내·차트인 분석·푸터는 홈에서만 감춤 · 기능은 그대로 · 비밀 발성 연구실은 심화 과정 안으로)
    · ② 🦭 하프물범(seal) 전수 점검 — 프로필에서 고른 캐릭터를 정답으로 두고 yhDailyV9.char·yhCharId 를
      같은 값으로 맞춰(harden) 홈·데일리·플레이어·듀엣 엔딩이 같은 캐릭터를 보여 준다.
      낡은 값 하나로 호랭이(mask)로 떨어지던 charId·fixMascot 폴백 수정,
      듀엣 엔딩(v892)·프로필 무대(v864-ui)·듀엣 무대(v838) 표에 빠져 있던 seal 추가,
      홈 무대도 «한 겹» 불변식(남은 루프 영상 전부 제거 + data-loop-on)
    · 캐시 yh-studio-v9.25-2026-12-18-home-simplify-seal-audit)
   서비스워커 (v9.24 · 2026-12-17 — 데일리 무대 하프물범 표시·캐릭터 두 겹 겹침 수정)
   (v9.24 · 2026-12-17 — ① CHAR_IDS 에 하프물범(seal) 누락 → 선택하면 호랭이(mask)로 바뀌던 문제
    · ② 데일리 무대 정지 그림+루프 영상 두 겹 겹침: loopOff 가 .loopvid 를 전부 걷어내고,
      영상 재생 중에는 :has()·data-loop-on 으로 정지 그림을 확실히 숨김
    · js/v898.js 표정 컷(-smile/-wink) 실루엣 인식 · 캐시 yh-studio-v9.24-2026-12-17-daily-seal-single-layer)
   서비스워커 (v9.23 · 2026-12-17 — 데일리 레슨 모바일 클릭·레이아웃 긴급 수정)
   (v9.23 · 2026-12-17 — 정현호 님(민정 님 모바일 녹화) 신고 3건
    · ① 좁은 화면에서 시작 버튼(#v9nStart)이 v9.00 overflow:hidden 에 잘려 레슨이 시작되지 않던 문제
    · ② 안내 문구(#dlV9Tip) flex 로 단어가 쪼개지던 문제 → 인라인 문장
    · ③ 「오늘의 읽을거리」 카드 가로 넘침 → minmax(0,1fr)·min-width:0
    · css/v923.css 추가 · 캐시 yh-studio-v9.23-2026-12-17-daily-mobile-fix)
   (v9.22 · 2026-12-17 — 🎄 정현호 님 요청: vocal-player 에만 「🎄 크리스마스」 테마 추가
    · 딥 포레스트/에메랄드 + 버건디·크림슨 포인트 + 샴페인 골드 + 아이보리 글자
    · 은은한 눈 내리기(#xmSnow · pointer-events:none · reduced-motion 존중)
    · 상단 바·데일리 진행 바·포인트에 캔디케인 스트라이프 · 미니 트리·눈사람 장식
    · yh-vocal-lab·오디오·박자 싱크 로직은 건드리지 않음 · 캐시 yh-studio-v9.22-2026-12-17-xmas-theme)
   (v9.20 · 2026-12-16 — 비밀 발성 연구실 새 5단계 실사 영상)
   (v9.20 · 2026-12-16 — 🎬 민정님 새 5단계 발성 실사 영상 6종 반영
    · 실전 탭에 「5단계 발성 실사 영상」 카드 — 271 배 내밀며 숨 마시기 → 270 연구개 → 269 혀뿌리 → 268 턱(+기존 3D) → 267 배 당기며 소리내기 + 272 전체 연속(36.5초)
    · 네 가지 방법 팝업: 연구개 270 · 혀뿌리 269 · 턱 268+3-jaw-forward 2종 · 복식호흡 271+267 · 연속 272
    · 비밀 연구실 번들(4321) 교체 — app.enc.js · vocal-player 내장 페이로드 동일 salt·iv·ct
    · 서비스워커 캐시 yh-studio-v9.20-2026-12-16-lab5step)
   (v9.19 · 2026-12-16 — 정현호 님 QA 8건 일괄 반영)
   (v9.19 · 2026-12-16 — ① 음정 퀴즈 답지 「멜로디 다시 듣기」 ② 리듬 답지 소리·그래픽 두 마디 일치
    ③ 답지 킥·스네어·하이햇 재생/정지 버튼 ④ 킥 «뾱» 소리 제거 ⑤ 시범 연주 음표·소리 싱크
    ⑥ 재도전 두 마디·실패 시 오늘 패스·비트 격자·중앙 네 박 카운트 ⑦ 엔딩 캐릭터 @2x 화질
    ⑧ 홈 무대 캐릭터 그림자 제거 · 비밀 연구실 v8.67 번들)
   ⓐ 🎤 js/v898.js 실루엣 표 — 28명 루프 영상 «실제 재생 16프레임» 중앙값으로 전수 재실측
   ⓑ 🎶 js/v892.js 듀엣 엔딩 — 같은 표·같은 몸 높이·같은 발끝으로 앉히고, 두 사람을 무대 가운데 나란히
   ⓒ 🧹 서비스워커 캐시 v9.11 · 바뀐 스크립트 쿼리 ?v=911
   (v9.10 · 2026-12-15 — 정현호 님 QA 11건 일괄 반영)
   ⓐ 💃 이든 · 노아 · 줄리안 · 레오 · 프레드 · 마커스 · 렌 · 소울 — 864×1080 알파 WebM + MP4 판
      크로마 원본이 없어 기존 루프를 고화질 리샘플(경계 1px·색 번짐 8px 정리 · 프레임 수·24fps 그대로)
   ⓑ 🎤 js/v898.js 실루엣 표 8명 재실측 — 키·눈높이·좌우 여백(영상 기준) 갱신
   ⓒ 🦭 하프물범 확정 보이스 «뀨우우~ 뀨~!» (정현호 님 최종 확정 음원)
   ⓓ 🧊 비밀 연구실 v8.58 내장 번들(4321) 교체 — 🎯 3대 소리 처방
   ⓔ 🧹 서비스워커 캐시 v9.10 · 바뀐 스크립트·CSS 쿼리 ?v=910
   (v9.08 · 2026-12-14 — 🎬 600×750 캐릭터 7명 864×1080 업그레이드(2차 배치 · 경계·화질 정리))
   (v9.08 ⓐ 💃 미코 · 마스크 · 기타 아저씨 · 구미호 · 노바 · 도깨비(홍총망총) · CRT — 864×1080 알파 WebM + MP4 판)
   (v9.08 ⓑ 🎤 js/v898.js 실루엣 표 7명 재실측 — 키·눈높이·좌우 여백(영상 기준) 갱신)
   (v9.08 ⓒ 🧹 서비스워커 캐시 v9.08 · 영상 쿼리 ?v=908 (옛 600×750 캐시를 잡지 않게))
   (v9.07 · 2026-12-14 — 🎬 1080 미만 캐릭터 8명 864×1080 업그레이드(경계·화질 정리) · 🎤 홈 무대 발끝을 바닥 조명 한가운데로)
   (v9.07 ⓐ 💃 새 누끼 4명의 춤 모션 영상(864×1080 · 알파 WebM + MP4 판) — 무대·듀엣·데일리·프로필에서 재생)
   (v9.07 ⓑ 🎶 데일리 음정 5문제 중 5번은 늘 멜리즈마 — 쉬움→어려움 순 하루 1패턴 · 천천히/중간/빠르게(성공 3회 해금))
   (v9.07 ⓒ 🎤 캐릭터 목록에만 있던 시안(cyan)을 CHAR_IDS 에 등록(데일리 무대에서 고른 캐릭터 유지))
   ⓐ 📂 폰 녹음(mp3·m4a·wav)을 <input type=file> 로 받아 이 기기 안에서만 디코딩
   ⓑ 🧊 연구실과 같은 엔진(voicedSpanOf → detectPitchStable · voicedFrameStats)로 4동굴 % · 기본음 · 성량
   ⓒ 🎧 앱 안 목소리 샘플 22종 중 4동굴·음역이 가장 가까운 하나와 6면체 2개 · 유사도 % · cent 비교표
   (v9.02 · 캐릭터 3종 새 누끼 · 새 캐릭터 시안(Cyan) · 🎼 악보 팝업 에디터)
   (v9.01 — 정현호 님 실기기 제보 2건 + 만화 요청 3건)
   ⓐ 🎤 캐릭터 선택 상세(아리) 목 위 잘림 — v8.89 키 균형 확대가 미리보기까지 잡던 것 (css/v901.css)
   ⓑ 📰 신문 지면 제호·기사 제목 잉크색 — 그래피티 테마의 전역 h1·h2 색이 새어 들어옴
   ⓒ 📚 만화 뷰어 — 갤럭시 뒤로가기 한 번에 만화만 닫기 · 스와이프 1회 = 1컷 · 영어 제거
   ① 데일리 무대 + 줌 상한 · ② 믹스 「⏹ 멈췄어요」 다크 대비 · ③ 🎧 블루투스 첫 재생 원키·끊김 수정
   · ④ 컬러 모드 시트 2열(그래피티 나란히) · ⑤ 캐릭터 팔·손끝 · ⑥ 홈 듀엣 춤(밝은 테마 포함)
   · ⑦ 아리 카드 목 잘림 · ⑧ 소울 누끼 흰 점 · ⑨ 연희 누끼 · ⑩ 만화 카드 고대비 + ✓ 완독
   · ⑪ 발성 결과 슬림 · ⑫ 데일리 리듬 3·4·5 = LP 훈련소 바로 · ⑬ 리듬 결과 진행 바
   · ⑭ 시범 전 4박 카운트 · ⑮ 킥·스네어 실제 드럼 · ⑯ 화음 3 코드 세로·멜리즈마 설명 정리
   · ⑰ 특허 발성 첫 화면 깜빡임 제거
   (v8.98 · 🎤 26명 캐릭터 키·눈높이 정규화(실측 표) · 머리/팔 잘림 0 · 홈 「가까이」= 무대 전체 카메라 줌 · 🎨 그래피티 모드 독립 테마 + 표면 질감 3종 가독성 · 리듬 상단 메트로놈 배지 제거 · 화음 쌓기 탭 세로 정중앙)
   (v8.97 · 🖊️ 94개 리듬 악보를 민정 님 1번 레퍼런스 «스트릿 코믹 잉크» 음표·쉼표로 — 굵은 블랙 외곽선 + 3D 두께 + 비비드 2톤(골드·시안·마젠타·코랄) + 크림 하이라이트 + 모션 틱)
   (v8.96 · 🎨 그래피티 모드 풀 리스킨(홈·플레이어·데일리·캐릭터·프로필·연습실) · 🖌️ 94개 리듬 악보 스프레이 음표·쉼표)
   (v8.95 · C코드 통일(Lv1~3) · 전위/기본 전환 · 듀엣 완료 잘림 0건 · 「Two voices, one chord.」 음원 · 정확도 100% 오표시 수정)
   (v8.94 · 🎶 화음 이론 1장 위→아래 개편(8화음 외우기 → 터치패드 → 퀴즈) · 영어 표기 · 중복 버튼 제거 · 터치패드 무음 버그·'뾱' 수정)
   (v8.93 · 🥁 랩 박자 훈련소 딥 그린·딥 레드 + ⚙️ 설정 시트 · ⏭ 시범 스킵 · 👀 다음 마디 미리보기 · 🎉 성공 YEAH!/실패 SHAKE IT OFF 효과음·스탬프 · 🎨 그래피티 무대 썸네일 · 🎤 나나세·아리 키·가까이 · 🎧 플레이어 원키·끊김 수정)
   (v8.92 · 🎤 랩 박자 훈련소·데일리 리듬 시작 «Drop the beat!» 인트로(민정 님 녹음) · 🎶 데일리 화음 완료 듀엣 «Two voices, one chord.» 풀 화면 엔딩 · v8.91 리듬 완료 에이스 «Nailed the pocket!» · 🥁 LP 회전 눈금선 · 신문지 악보)
   (v8.90.4 · 4인조 보이그룹 칼군무 무대 · 피치 노트 핀치 줌·옥타브 이동)
   (v8.90 · 💿 랩 박자 훈련소 «그래피티 LP» · 신문지 악보 · 회전 LP·톤암 바늘 · 음표 밑 타임라인 마커 · 2연속 성공 · 비트 ON/OFF 4장르 · 바이닐 스크래치 타격음 · 내 박자 한 줄 진단)
   (v8.87까지: 🎙️ 데일리 발성 5문제 = 실제 가수 샘플 클립 랜덤 5개 · 📒 오답 노트 제목 대비 · 숨은 넉넉히/공명 자리 문구 정리)
   (v8.86까지: 🎛️ 데일리 무대 조명 5쌍(10등)·오답 노트 풋라이트 · 🎵 5축 피날레(장르 BPM·4마디 화음) · 🏆 홈 완료 보상)
   (v8.85까지: 🎤 4동굴 순수/믹스 소리만 · 🎹 화음 성질만 · 🥁 리듬 7문제(5~7 랩 훈련소 인라인) · 📒 오답 노트 · 3D 큐브 결과지 · 피치 노트 30초·핀치 줌)
   (v8.83까지: 🎨 그래피티 모드·골목길 무대 · 🦭 하프물범 · 🥁 크림 아이보리 악보 · 🏅 100% 축하 · 한 곡 반복 아이콘 · 녹음실 ON/OFF)
   (v8.82까지: ⚙ 설정(옵션) · 🎉 고득점 폭죽·팡파레 · 🎨 스튜디오 꾸미기 · 🫧 발성·공명 · 음각·양각 아이콘 · 🎤 나나세 새 보이스)
   (v8.81까지: 박자 싱크 · 낙하 레인 제거 · 음표 밑 실시간 판정 · 통과까지 무한 반복 · 힙합 드럼 탭 · 데일리 리듬 7문제 · 비브라토 게이트/판정/음질)
   캐시를 오래 쌓아 두지 않고, 버전이 올라가면 예전 캐시를 지운다.
   → 아이콘·매니페스트·3D 동물 아바타·싱어/밴드 캐릭터·레전드 아티스트 사진을 바꿔도 다음 실행에 바로 새 것으로 뜬다. */
const CACHE = 'yh-studio-v9.35-2026-12-22-stage-floor-clean-comic-ep16-chart25-oricon28-daily-1224-lab930-diet1-daily-1225-rhy6tone-flowodd-whitri-v938fan-whipct-v939next-v940daily-daily-1226-v941chord5-v942restore-uk1225-daily-1227-v943groove-daily-1228-chart28-room-v3-daily-1229-room-v4-origlogo-room-v5-hide-bb0102-bg946-daily-1230-hqfix-daily-1231-circle52-daily-0102-uk0101-lab930f';

/* v7.4.1 · 3D 동물 아바타 11종 (256×256 webp · 합계 약 150KB) 미리 받아 두기 */
const PETS = [
  'img/pet-tiger.webp',
  'img/pet-cat.webp',
  'img/pet-dog.webp',
  'img/pet-bunny.webp',
  'img/pet-capybara.webp',
  'img/pet-panda.webp',
  'img/pet-quokka.webp',
  'img/pet-redpanda.webp',
  'img/pet-otter.webp',
  'img/pet-penguin.webp',
  'img/pet-alpaca.webp'
];

/* v8.0 · 🎤 레전드 아티스트 사진 (360×420 webp · 합계 약 260KB) */
const ARTISTS = [
  'img/artists/nas.webp',
  'img/artists/tupac.webp',
  'img/artists/eminem.webp',
  'img/artists/kendrick.webp',
  'img/artists/jayz.webp',
  'img/artists/snoop.webp',
  'img/artists/drdre.webp',
  'img/artists/laurynhill.webp',
  'img/artists/jcole.webp',
  'img/artists/rakim.webp',
  'img/artists/tigerjk.webp',
  'img/artists/dynamicduo.webp',
  'img/artists/beenzino.webp',
  'img/artists/loopy.webp'
];

/* v8.1 · 🎤 오리지널 싱어 10종 (640×800 webp · 합계 약 400KB) */
const SINGERS = [
  'img/singers/noah.webp',
  'img/singers/roa.webp',
  'img/singers/leo.webp',
  'img/singers/sera.webp',
  'img/singers/fred.webp',
  'img/singers/julian.webp',
  'img/singers/soul.webp',
  'img/singers/eden.webp',
  'img/singers/seoyeon.webp',
  'img/singers/ren.webp',
  /* v8.35 — 새 싱어 3종 (표정 컷 포함) */
  'img/singers/nagi.webp',
  'img/singers/marcus.webp',
  'img/singers/ace.webp',
  'img/singers/nagi-smile.webp',
  'img/singers/nagi-wink.webp',
  'img/singers/marcus-smile.webp',
  'img/singers/marcus-wink.webp',
  'img/singers/ace-smile.webp',
  'img/singers/ace-wink.webp',
  /* v8.43 — 새 싱어 3종 (쿼카 · 미코 · 마크) + 표정 컷 */
  'img/singers/quokka.webp',
  'img/singers/quokka-smile.webp',
  'img/singers/quokka-wink.webp',
  'img/singers/miko.webp',
  'img/singers/miko-smile.webp',
  'img/singers/miko-wink.webp',
  'img/singers/mask.webp?v=871',
  'img/singers/mask-smile.webp?v=871',
  'img/singers/mask-wink.webp?v=871',
  /* v8.43 — 앉아서 기타 치는 그랜트 */
  'img/singers/guitar.webp',
  'img/singers/guitar-smile.webp',
  'img/singers/guitar-wink.webp',
  /* v8.50 — 새 싱어 4종 (화성 외계인 디바·레트로 브라운관 로봇·한복 구미호·도깨비 록커) + 표정 컷 */
  'img/singers/nova.webp',
  'img/singers/nova-smile.webp',
  'img/singers/nova-wink.webp',
  'img/singers/crt.webp',
  'img/singers/crt-smile.webp',
  'img/singers/crt-wink.webp',
  'img/singers/gumiho.webp',
  'img/singers/gumiho-smile.webp',
  'img/singers/gumiho-wink.webp',
  'img/singers/dokkaebi.webp',
  'img/singers/dokkaebi-smile.webp',
  'img/singers/dokkaebi-wink.webp',
  /* v8.54 — 여자 쿼카(커플 듀엣) · 눈사람 탈 쿼카 */
  'img/singers/quokkaf.webp?v=902',
  'img/singers/quokkaf-smile.webp?v=902',
  'img/singers/quokkaf-wink.webp?v=902',
  'img/singers/snowquokka.webp?v=902',
  'img/singers/snowquokka-smile.webp?v=902',
  'img/singers/snowquokka-wink.webp?v=902',
  /* v8.61 — 이비 · 스페셜 걸그룹/보이그룹 (캐릭터) */
  'img/singers/ebi.webp',
  'img/singers/ebi-smile.webp',
  'img/singers/ebi-wink.webp',
  /* v8.63 — 로아 Roa (댄서) : v8.61 이비 춤 캐릭터를 독립 등록 */
  'img/singers/roa2.webp?v=902',
  'img/singers/roa2-smile.webp?v=902',
  'img/singers/roa2-wink.webp?v=902',
  'img/singers/girlgroup.webp',
  'img/singers/girlgroup-smile.webp',
  'img/singers/girlgroup-wink.webp',
  'img/singers/boygroup.webp',
  'img/singers/boygroup-smile.webp',
  'img/singers/boygroup-wink.webp',
  /* v9.02 — 새 캐릭터 시안 (Cyan) */
  'img/singers/cyan.webp',
  'img/singers/cyan-smile.webp',
  'img/singers/cyan-wink.webp'
];

/* v8.52 · 🎬 새 루프 영상 5종 (나기·노바·씨알티·구미호·꼬마 도깨비 콤비) — 알파 WebM 만 미리
   v8.53 — 나기(코드 제작 호흡)·꼬마 도깨비(콤비 좌우 여백) 재제작, 노바·씨알티·구미호는 발끝 착지로 재정렬 */
const V852 = [
  'img/motion/nagi-loop.webm?v=907',
  'img/motion/nova-loop.webm?v=908',
  'img/motion/crt-loop.webm?v=908',
  'img/motion/gumiho-loop.webm?v=908',
  'img/motion/dokkaebi-loop.webm?v=908',
  /* v8.54 — 새 쿼카 2종 루프 */
  /* v8.61 — 이비 · 그룹 루프 (v9.07 — ebi-loop 은 lumi-loop 사본이라 목록에서 뺐다) */
  'img/motion/girlgroup-loop.webm',
  'img/motion/boygroup-loop.webm'
];

/* v8.35 · 🎬 새 캐릭터 루프 영상 (알파 WebM + Safari용 MP4 · 약 1.8MB) + 📚 읽을거리 데이터 4종 */
const V835 = [
  'img/motion/marcus-loop.webm?v=909',
  'img/motion/marcus-loop.mp4?v=909',
  'img/motion/ace-loop.webm?v=907',
  'img/motion/ace-loop.mp4?v=907',
  /* v8.36 — 렌 루프 영상 (나기 영상은 v8.38 에서 내렸다 — v8.35 얼굴과 달라서) */
  'img/motion/ren-loop.webm?v=909',
  'img/motion/ren-loop.mp4?v=909',
  /* v8.43 — 새 싱어 3종 알파 루프 (webm 만 미리 / mp4 는 필요할 때) */
  'img/motion/quokka-loop.webm?v=907',
  'img/motion/miko-loop.webm?v=908',
  'img/motion/mask-loop.webm?v=908',
  'img/motion/guitar-loop.webm?v=908',
  /* v8.38 — 이든·세라 루프 재제작본과 로아·연희 새 루프는 캐릭터를 고를 때 받는다
     (설치 때 4MB 를 더 받지 않게 미리 받기 목록에는 넣지 않는다) */
  'data/worldpop-newspaper.json',
  'data/music-history-series.json',
  'data/rhythm-advanced-patterns.json',
  /* v8.43 — 이비가 파일만 갈아 끼우면 바로 반영되는 데이터 3종 */
  'data/worldpop-chart.json',
  'data/worldpop-column.json',
  'data/daily-reading.json',
  /* v8.61 — 🎶 오늘의 가사 (하루 한 곡 · oEmbed 확인 링크) */
  'data/daily-lyrics.json',
  /* v8.46 — 📚 음악 역사 연재 만화 (데이터 + 카드 그림 + 1화 첫 세 컷) */
  'data/music-comics.json',
  'img/comic/cards/herc.webp',
  'img/comic/cards/cokelarock.webp',
  'img/comic/cards/flash.webp',
  'img/comic/cards/sedgwick.webp',
  'img/comic/ep01/p01.webp',
  'img/comic/ep01/p02.webp',
  'img/comic/ep01/p03.webp',
  /* v8.56 — 📚 2화 첫 세 컷 + 새 인물 카드 (할리우드·시어도어·밤바타) */
  'img/comic/ep02/p01.webp',
  'img/comic/ep02/p02.webp',
  'img/comic/ep02/p03.webp',
  'img/comic/cards/hollywood.webp',
  'img/comic/cards/theodore.webp',
  'img/comic/cards/bambaataa.webp',
  /* v8.62 — 📚 3화 첫 세 컷 + 새 인물 카드 (멜레 멜·카우보이·키드 크리올) */
  'img/comic/ep03/p01.webp',
  'img/comic/ep03/p02.webp',
  'img/comic/ep03/p03.webp',
  'img/comic/cards/mellemel.webp',
  'img/comic/cards/cowboy.webp',
  'img/comic/cards/kidcreole.webp',
  /* v8.77 데이터 — 📚 4화 첫 세 컷 + 새 인물 카드 (실비아 로빈슨·슈가힐 갱·그랜드마스터 카즈) */
  'img/comic/ep04/p01.webp',
  'img/comic/ep04/p02.webp',
  'img/comic/ep04/p03.webp',
  'img/comic/cards/sylvia.webp',
  'img/comic/cards/sugarhill.webp',
  'img/comic/cards/caz.webp',
  /* v8.87 데이터 — 📚 5화 첫 세 컷 + 새 인물 카드 (커티스 블로우·포드와 무어·래리 스미스) */
  'img/comic/ep05/p01.webp',
  'img/comic/ep05/p02.webp',
  'img/comic/ep05/p03.webp',
  'img/comic/cards/kurtis.webp',
  'img/comic/cards/fordmoore.webp',
  'img/comic/cards/larrysmith.webp',
  /* 12-13 데이터 — 📚 6화 첫 세 컷 + 새 인물 카드 (듀크 부티·지그스 체이스·스킵 맥도널드) */
  'img/comic/ep06/p01.webp',
  'img/comic/ep06/p02.webp',
  'img/comic/ep06/p03.webp',
  'img/comic/cards/duke.webp',
  'img/comic/cards/jiggs.webp',
  'img/comic/cards/skip.webp',
  /* 12-14 데이터 — 📚 7화 첫 세 컷 + 새 인물 카드 (런·디엠씨·잼 마스터 제이) */
  'img/comic/ep07/p01.webp',
  'img/comic/ep07/p02.webp',
  'img/comic/ep07/p03.webp',
  'img/comic/cards/run.webp',
  'img/comic/cards/dmc.webp',
  'img/comic/cards/jmj.webp',
  /* 12-15 데이터 — 📚 8화 첫 세 컷 + 새 인물 카드 (릭 루빈·엘엘 쿨 제이·에디 마르티네즈) */
  'img/comic/ep08/p01.webp',
  'img/comic/ep08/p02.webp',
  'img/comic/ep08/p03.webp',
  'img/comic/cards/rickrubin.webp',
  'img/comic/cards/llcoolj.webp',
  'img/comic/cards/eddie.webp',
  /* 12-16 데이터 - 9화 첫 세 컷 + 새 인물 카드 (더그 이. 프레시 / 슬릭 릭 / 살트-엔-페파) */
  'img/comic/ep09/p01.webp',
  'img/comic/ep09/p02.webp',
  'img/comic/ep09/p03.webp',
  'img/comic/cards/dougefresh.webp',
  'img/comic/cards/slickrick.webp',
  'img/comic/cards/saltnpepa.webp',
  /* 12-17 데이터 — 📚 10화 첫 세 컷 + 새 인물 카드 (스티븐 타일러·조 페리·비스티 보이즈) */
  'img/comic/ep10/p01.webp',
  'img/comic/ep10/p02.webp',
  'img/comic/ep10/p03.webp',
  'img/comic/cards/steventyler.webp',
  'img/comic/cards/joeperry.webp',
  'img/comic/cards/beastieboys.webp',
  /* 12-18 데이터 — 📚 11화 첫 세 컷 + 새 인물 카드 (말리 말·에릭 B. & 라킴·공공의 적) */
  'img/comic/ep11/p01.webp',
  'img/comic/ep11/p02.webp',
  'img/comic/ep11/p03.webp',
  'img/comic/cards/marleymarl.webp',
  'img/comic/cards/ericbrakim.webp',
  'img/comic/cards/publicenemy.webp',
  /* 12-19 데이터 — 📚 12화 첫 세 컷 + 새 인물 카드 (N.W.A·팹 파이브 프레디·빅 대디 케인) */
  'img/comic/ep12/p01.webp',
  'img/comic/ep12/p02.webp',
  'img/comic/ep12/p03.webp',
  'img/comic/cards/nwa.webp',
  'img/comic/cards/fab5freddy.webp',
  'img/comic/cards/bigdaddykane.webp',
  /* 12-20 데이터 — 📚 13화 첫 세 컷 + 새 인물 카드 (디 라 솔·퀸 라티파·스파이크 리) */
  'img/comic/ep13/p01.webp',
  'img/comic/ep13/p02.webp',
  'img/comic/ep13/p03.webp',
  'img/comic/cards/delasoul.webp',
  'img/comic/cards/queenlatifah.webp',
  'img/comic/cards/spikelee.webp',
  /* 12-21 데이터 — 📚 14화 첫 세 컷 + 새 인물 카드 (어 트라이브 콜드 퀘스트·MC 해머·바닐라 아이스) */
  'img/comic/ep14/p01.webp',
  'img/comic/ep14/p02.webp',
  'img/comic/ep14/p03.webp',
  'img/comic/cards/atcq.webp',
  'img/comic/cards/mchammer.webp',
  'img/comic/cards/vanillaice.webp',
  /* 12-22 데이터 — 📚 15화 첫 세 컷 + 새 인물 카드 (론 카터·버스타 라임스·비즈 마키) */
  'img/comic/ep15/p01.webp',
  'img/comic/ep15/p02.webp',
  'img/comic/ep15/p03.webp',
  'img/comic/cards/roncarter.webp',
  'img/comic/cards/busta.webp',
  'img/comic/cards/bizmarkie.webp',
  /* 12-23 데이터 — 📚 16화(시리즈 1 완결) 첫 세 컷 + 새 인물 카드 (닥터 드레·스눕 독·아이스 큐브) */
  'img/comic/ep16/p01.webp',
  'img/comic/ep16/p02.webp',
  'img/comic/ep16/p03.webp',
  'img/comic/cards/drdre.webp',
  'img/comic/cards/snoop.webp',
  'img/comic/cards/icecube.webp'
];

/* v8.1 · 🎸 밴드 멤버 5명 (320×400 webp · 합계 약 110KB) */
const BAND = [
  'img/band/drummer.webp',
  'img/band/guitarist.webp',
  'img/band/bassist.webp',
  'img/band/keyboardist.webp',
  'img/band/chorus.webp'
];

/* v8.23 · 🎙️ 실제 가수 보컬 클립 40개 (base64 MP3 · 약 660KB) — 오프라인에서도 들리게 미리 받아 둔다 */
/* v8.28 · 🔔 미리 렌더링한 UI 효과음(base64 MP3 · 약 100KB) — 첫 버튼부터 늦지 않게 미리 받아 둔다 */
const CLIPS = ['audio/singer-clips.js', 'audio/ui-sfx.js',
  /* v8.54 — 새 UI 팩(질감·아이콘·읽을거리 장식) */
  'css/v854.css', 'js/v854.js',
  /* v8.45 — 실제 사람 목소리 3종 + 비브라토 시범(바리톤) + 그 스크립트 */
  'js/v845-real.js',
  'audio/real-baritone.mp3', 'audio/real-tenor.mp3', 'audio/real-soprano.mp3',
  'audio/vib-baritone.mp3',
  /* v8.55 — 전두동 원음 비브라토 시범 · 아날로그(종이·연필) 효과음 · 새 UI */
  'audio/vib-jeondoo.mp3', 'audio/paper1.mp3', 'audio/paper2.mp3', 'audio/page.mp3', 'audio/pencil.mp3',
  'css/v855.css', 'js/v855.js',
  /* v8.58 — 데일리 완료 차임 2종 · 전두동 원음 일직선(3.05초) · 미국 지도 경로 · 후속 개편 UI */
  'audio/chime-major-vibraphone.mp3', 'audio/chime-major-acoustic.mp3', 'audio/jeondoo-flat.mp3',
  'js/us-map-paths.js', 'css/v858.css', 'js/v858.js',
  /* v8.58 — 손본 스크립트는 쿼리 버전을 올려 기기 캐시도 새로 받게 (처럼 ?v=858) */
  'js/v845-real.js', 'js/v846.js?v=876e', 'js/v851.js?v=885a',
  /* v8.61 — 새 개편 UI/동작 */
  'css/v861.css', 'js/v861.js', 'js/v861-lyrics.js',
  /* v8.62 — 비브라토 시범 음원 18종 · 목소리 저장 · 작곡 3·4단계 · 내 곡 배경음 · MP3 인코더 */
  'css/v862.css', 'js/v862-compose.js', 'js/v862-vibrato.js', 'js/v862-voice.js', 'js/v862-home.js',
  'js/lame.min.js',
  /* v8.63 — 무대 캐릭터 여백(안내 띠 높이만큼 띄우기) */
  'js/v863.js',
  'audio/vibrato/straight_mi5.mp3', 'audio/vibrato/straight_sol5.mp3', 'audio/vibrato/straight_do6.mp3',
  'audio/vibrato/vib_mi5_slow.mp3', 'audio/vibrato/vib_mi5_mid.mp3', 'audio/vibrato/vib_mi5_fast.mp3',
  'audio/vibrato/vib_sol5_slow.mp3', 'audio/vibrato/vib_sol5_mid.mp3', 'audio/vibrato/vib_sol5_fast.mp3',
  'audio/vibrato/vib_do6_slow.mp3', 'audio/vibrato/vib_do6_mid.mp3', 'audio/vibrato/vib_do6_fast.mp3',
  'audio/vibrato/count4_60bpm.mp3', 'audio/vibrato/count4_80bpm.mp3', 'audio/vibrato/count4_100bpm.mp3',
  'audio/vibrato/demo_slow.mp3', 'audio/vibrato/demo_mid.mp3', 'audio/vibrato/demo_fast.mp3'];


/* v8.65 · 🎧 캐릭터 등장 보이스 25종(각국 언어 1~1.5초 mp3 · 합계 약 275KB) + 새 화면/스크립트
   · 💗 새 스페셜 걸그룹 4인조 무대 영상(소리 포함)은 처음 열 때 받는다(약 3.8MB) */
const V865 = [
  'css/v865.css',
  'js/v865.js',
  'css/v870.css',
  'js/v870.js',
  'css/v873.css',
  'js/v838.js',
  /* v8.74 — 📋 연호 게시판 (Q&A 비밀글 · 학생 피드백 · 쇼츠) 화면/동작 */
  'css/v874.css?v=874a',
  'js/v874.js?v=874a',
  'audio/voice/ace.mp3?v=870',
  'audio/voice/crt.mp3?v=870',
  'audio/voice/dokkaebi.mp3?v=870',
  'audio/voice/ebi.mp3?v=902',
  'audio/voice/eden.mp3?v=870',
  'audio/voice/fred.mp3?v=875',
  'audio/voice/guitar.mp3?v=875',
  'audio/voice/gumiho.mp3?v=870',
  'audio/voice/julian.mp3?v=870',
  'audio/voice/leo.mp3?v=870',
  'audio/voice/marcus.mp3?v=870',
  'audio/voice/mask.mp3?v=870',
  'audio/voice/miko.mp3?v=876',
  'audio/voice/nagi.mp3?v=882',
  'audio/voice/noah.mp3?v=870',
  'audio/voice/nova.mp3?v=870',
  'audio/voice/quokka.mp3?v=870',
  'audio/voice/quokkaf.mp3?v=870',
  'audio/voice/ren.mp3?v=870',
  'audio/voice/roa.mp3?v=870',
  'audio/voice/roa2.mp3?v=870',
  'audio/voice/seoyeon.mp3?v=870',
  'audio/voice/sera.mp3?v=870',
  'audio/voice/snowquokka.mp3?v=870',
  'audio/voice/soul.mp3?v=872',
  /* v9.02 — 시안 새 보이스 · 하프물범 첫 보이스 */
  'audio/voice/cyan.mp3?v=902',
  'audio/voice/seal.mp3?v=909',
  /* v9.02 — 🎼 멜로디 악보 팝업 에디터 */
  'css/v902.css?v=902a',
  /* v8.76 — 🔇 소리 정지 스위치 · 🥁 리듬 2장르 · 🎵 화음 보기 4개 · 🃏 카드 뒤집기 · 🗺️ 지도 핑 */
  'css/v876.css?v=876c',
  'js/v876.js?v=876b',
  'img/artists/esens.webp',
  'img/artists/dynamicduo.webp'
];

/* v8.77 · 🎨 캐릭터 발끝 정렬 · 🥁 랩 박자 훈련소 그래피티 스킨 (새 파일) */
const V877 = [
  'css/v877.css?v=878a',
  'js/v877.js?v=877a'
];

/* v8.78 · 🎬 듀엣 0/2 · 🖼️ 잔상 제거 · 🔊 걸그룹 무대 비트 · ✂️ 캐릭터 잘림 복구 · ⏹ 화음 정지 */
const V878 = [
  'css/v878.css?v=878a',
  'js/v878.js?v=878a',
  'js/v865.js?v=878a',
  'js/v876.js?v=878a',
  'js/v838.js?v=925a',
  'audio/bgm/girlgroup-bgm.mp3'
];

/* v8.82 · ⚙ 설정(옵션) · 🎉 고득점 축하 · 🎨 스튜디오 꾸미기 · 🫧 발성·공명 · 음각·양각 아이콘 */
const V882 = [
  'css/v882.css?v=882a',
  'js/v882.js?v=882a',
  'audio/voice/nagi.mp3?v=882'
];

/* v8.83 · 🎨 그래피티 · 🦭 하프물범 · 크림 악보 · 100% 축하 */
const V883 = [
  'css/v883.css?v=883a',
  'js/v883.js?v=883a',
  'img/singers/seal.webp',
  'img/singers/seal@2x.webp',
  'img/singers/seal-smile.webp',
  'img/singers/seal-smile@2x.webp',
  'img/singers/seal-wink.webp',
  'img/singers/seal-face.webp',
  'img/motion/seal-loop.webm',
  'img/graffiti/rap-wall.webp',
  'img/graffiti/rap-icon.webp',
  'img/stages/graffiti.webp',
  'img/stages/graffiti-drone.webp'
];

/* v8.84 · 🎀 루미(구 이비) C안 — 전신·표정 컷·루프 새로 만듦 + 여백을 넣은 캐릭터들
   (그림 안 투명 여백이 넉넉해 머리·손·폼폼이 가장자리에 닿지 않는다) */
const V884 = [
  'css/v884.css?v=884a',
  'css/v885.css?v=910',
  'js/v885.js?v=885a',
  'img/singers/ebi.webp',
  'img/singers/ebi@2x.webp',
  'img/singers/ebi-smile.webp',
  'img/singers/ebi-smile@2x.webp',
  'img/singers/ebi-wink.webp',
  'img/singers/ebi-wink@2x.webp',
  'img/singers/ebi-face.webp',
  'img/singers/lumi.webp',
  'img/singers/lumi@2x.webp',
  'img/singers/lumi-smile.webp',
  'img/singers/lumi-smile@2x.webp',
  'img/singers/lumi-wink.webp',
  'img/singers/lumi-wink@2x.webp',
  'img/motion/lumi-loop.webm?v=907',
  /* v9.07 — ebi-loop 은 lumi-loop 와 바이트까지 같은 사본(8.6MB)이라 미리 받지 않는다.
     옛 경로로 여는 화면은 그때 그때 받아 쓴다. */
  'img/singers/quokka.webp',
  'img/singers/quokka@2x.webp',
  'img/singers/quokka-smile.webp',
  'img/singers/quokka-smile@2x.webp',
  'img/singers/quokka-wink.webp',
  'img/singers/quokkaf.webp?v=902',
  'img/singers/quokkaf@2x.webp?v=902',
  'img/singers/snowquokka.webp?v=902',
  'img/singers/snowquokka@2x.webp?v=902',
  'img/singers/seal.webp',
  'img/singers/seal@2x.webp',
  'img/motion/quokka-loop.webm?v=907',
  'img/motion/seal-loop.webm',
  'img/singers/miko.webp',
  'img/singers/miko@2x.webp',
  'img/singers/miko-smile.webp',
  'img/singers/miko-smile@2x.webp',
  'img/singers/miko-wink.webp',
  'img/singers/miko-wink@2x.webp',
  'img/motion/miko-loop.webm?v=908'
];

/* v8.80 · 치어리더 「루미 Lumi」 (표정 컷 6종 · 새 루프 영상) + 새 화면/스크립트 */
const V880 = [
  'img/singers/lumi.webp',
  'img/singers/lumi-smile.webp',
  'img/singers/lumi-wink.webp',
  'img/singers/lumi@2x.webp',
  'img/singers/lumi-smile@2x.webp',
  'img/singers/lumi-wink@2x.webp',
  /* 저장 ID 가 ebi 인 곳(쇼츠 얼굴·선택 카드)도 같은 그림을 쓴다 */
  'img/singers/ebi.webp',
  'img/singers/ebi-smile.webp',
  'img/singers/ebi-wink.webp',
  'css/v880.css?v=880b',
  'js/v880.js?v=880b',
  'js/v846.js?v=880a',
  'js/v874.js?v=880a',
  'js/v875.js?v=880a',
  'js/v838.js?v=925a',
  'img/motion/lumi-loop.webm?v=907',
  'img/stages/girlgroup.webp'
];

/* v8.86 · 🎛️ 데일리 무대 조명 5쌍(10등) · 📒 오답 노트 풋라이트 · 🎵 피날레 · 🏆 홈 완료 보상 */
const V886 = [
  'css/v886.css?v=886a',
  'js/v886.js?v=886a'
];

/* v8.87 · 🎙️ 데일리 발성 5문제 = 실제 가수 샘플 클립 랜덤 5개 · 📒 오답 노트 제목 대비 */
const V887 = [
  'css/v887.css?v=887a'
];

/* v8.88 · 정현호 님 19건 — 무대 조명 이미지 · 「오늘도 끝」 mp3 · 화음 터치패드 · 랩 훈련소 그래피티/MPC/카운트 음성 */
const V888 = [
  'css/v888.css?v=888a',
  'js/v888.js?v=888a',
  'css/v886.css?v=888a',
  'js/v886.js?v=888a',
  'img/stage/lights-on.webp',
  'img/stage/lights-off.webp',
  'img/graffiti/rap-wall.webp',
  'img/graffiti/legend-wall.webp',
  'img/graffiti/world-wall.webp',
  'img/graffiti/rap-icon-turntable.webp',
  'img/graffiti/rap-lv-badge.webp',
  'audio/alldone.mp3?v=902',
  'audio/cnt_1.mp3',
  'audio/cnt_2.mp3',
  'audio/cnt_3.mp3',
  'audio/cnt_4.mp3'
];

/* v8.91 · 리듬 완료 에이스 엔딩 + LP 회전 눈금선 */
const V891 = [
  'css/v891.css?v=891a',
  'js/v891.js?v=907',
  'js/v890.js?v=891a',
  'img/singers/ace.webp',
  'img/singers/ace@2x.webp',
  'img/motion/ace-loop.webm?v=907',
  'img/graffiti/rap-wall.webp'
];

/* v8.92 · 「Drop the beat!」 인트로 + 화음 완료 듀엣 엔딩 */
const V892 = [
  'css/v892.css?v=911',
  'js/v892.js?v=925a',
  'js/v890.js?v=892a',
  'audio/rap_drop_beat.mp3',
  'img/stages/mnet.webp',
  'img/motion/eden-loop.webm?v=909',
  'img/motion/eden-loop.mp4?v=909',
  'img/motion/nagi-loop.webm?v=907',
  'img/motion/nagi-loop.mp4?v=907'
];

/* v8.93 · 랩 훈련소 딥 그린·딥 레드 + 설정 시트 · 시범 스킵 · 미리보기 · 성공/실패 효과음 */
const V893 = [
  'css/v893.css?v=893a',
  'js/v893.js?v=893a',
  'js/v890.js?v=893a',
  'audio/sfx/sfx-yeah-cheer.mp3',
  'audio/sfx/sfx-retry-buzz.mp3',
  'img/stages/th/graffiti.webp'
];

/* v8.94 · 🎶 화음 이론 1장 카드(위: 8화음 외우기 → 아래: 터치패드) */
const V894 = [
  'css/v894.css?v=894a',
  'js/v894.js?v=941a'
];

/* v8.98 · 🎤 캐릭터 키 통일·잘림 0 (전원 실측 표) · 홈 「가까이」 카메라 줌 · 그래피티 독립 테마 */
const V898 = [
  'css/v898.css?v=898a',
  'js/v898.js?v=924a'
];

/* v8.95 · C코드 통일(Lv1~3) · 전위/기본 전환 · 듀엣 완료 캐릭터 잘림 0건 · 두 목소리 음원 · 데일리 상단 */
const V895 = [
  'css/v895.css?v=895a',
  'css/v896.css?v=896a',
  'js/v896.js?v=896a',
  'css/v892.css?v=895a',
  'js/v892.js?v=925a',
  'js/v891.js?v=907',
  'js/v838.js?v=925a',
  'audio/two_voices_chord.mp3'
];

/* v9.00 — 새 화면/스크립트 */
const V900 = [
  'css/v900.css?v=900a',
  'js/v900.js?v=900a',
  'js/v838.js?v=925a',
  'js/v836.js?v=907',
  'js/v846.js?v=900a',
  'js/v890.js?v=900a',
  'img/singers/soul.webp', 'img/singers/soul@2x.webp',
  'img/singers/soul-smile.webp', 'img/singers/soul-smile@2x.webp',
  'img/singers/soul-wink.webp', 'img/singers/soul-wink@2x.webp',
  'img/singers/seoyeon.webp', 'img/singers/seoyeon@2x.webp',
  'img/singers/seoyeon-smile.webp', 'img/singers/seoyeon-smile@2x.webp',
  'img/singers/seoyeon-wink.webp', 'img/singers/seoyeon-wink@2x.webp'
];

/* v9.01 — 아리 카드 목·신문 잉크 · 만화 뒤로가기/스와이프/한국어만 */
const V901 = [
  'css/v901.css?v=901a',
  'css/worldpop-newspaper.css?v=901a',
  'js/v846.js?v=901a'
];

/* v9.03 — 📂 자유 연습실 「내 파일 6면체 분석기」 */
const V903 = [
  'css/v903.css?v=903b',
  'js/v903.js?v=903a'
];

/* v9.04 — 💃 춤 모션 영상(용량이 커서 미리 받지 않고 열 때 받는다) + 🎶 데일리 멜리즈마
   · 영상은 img/motion/{roa2,cyan,snowquokka,quokkaf}-loop.webm|mp4 — warmMotion 이 그때그때 받는다 */
const V904 = [
  'css/v904.css?v=904a'
];

/* v9.22 — 🎄 크리스마스 테마 (딥 포레스트 · 버건디 · 샴페인 골드 · 아이보리 · 은은한 눈) */
const V922 = [
  'css/v922-xmas.css?v=922a',
  'js/v922.js?v=922a'
];

/* v9.23 — 데일리 레슨 모바일 클릭·레이아웃 긴급 수정 */
const V923 = [
  'css/v923.css?v=923a'
];

/* v9.25 — 🏠 첫 화면 단순화(데일리·심화·플레이어) + 🦭 하프물범 전수 점검 */
const V925 = [
  'js/v892.js?v=925a',
  'js/v864-ui.js?v=925a',
  'js/v838.js?v=925a',
  'js/v898.js?v=924a'
];

/* v9.26 — 「심화 과정」 세로 스크롤 복구 · 첫 페인트 다크 캔버스 */
const V926 = [
  'css/v926.css?v=929a'
];

/* v9.27 — 홈 오늘 학습 진도 배지 · 넓은 화면 홈 2단 · 버전 v9.27 통일 · VIP 코드 안내 */
const V927 = [
  'css/v927.css?v=927b',
  'js/v882.js?v=927a'
];

/* v9.28 — 🎤 보컬 전문 다이어트 (숨김·이동만) · 🎧 음악 인사이트 · 차트인 요일 중복 수정 */
const V928 = [
  'css/v928.css?v=928a',
  'js/v928.js?v=928a',
  'js/v882.js?v=928a',
  'js/v883.js?v=928a',
  'js/v893.js?v=928a',
  'js/v889.js?v=928a',
  'js/v888.js?v=928a',
  'js/v836.js?v=928a',
  'js/v838.js?v=929a',
  'js/v840.js?v=928a',
  'js/v857.js?v=928a',
  'js/v861.js?v=928a',
  'js/v877.js?v=928a',
  'js/v892.js?v=928a',
  'js/v844.js?v=928a',
  'js/v858.js?v=928a',
  'js/worldpop-newspaper.js?v=928a'
];

/* v9.29 — 첫 화면 보라 베일 제거 · 심화 2×2 · 음악 인사이트 컴팩트 · 무대 모달 헤더/탭 정리 · 실력 오각형 전체 화면 · 발밑 그림자 제거 · 듀엣 임시 닫기 */
const V929 = [
  'css/v929.css?v=929b',
  'js/v838.js?v=929a'
];

/* v9.30 — 새 YH 로고(앱 아이콘 · 홈 엠블럼) + PC UI 2건(화음 탭 4열 · 데일리 무대 비율) */
const V930 = [
  'css/v930.css?v=930a',
  'img/brand/yeonho-logo.png?v=20261229-orig',
  'img/brand/yeonho-og-1200x630.png?v=20261229-orig',
  'favicon.png?v=20261229-orig',
  'favicon.ico?v=20261229-orig',
  'icon-192.png?v=20261229-orig',
  'icon-512.png?v=20261229-orig',
  'icon-maskable-512.png?v=20261229-orig',
  'apple-touch-icon.png?v=20261229-orig'
];

/* v9.32 — 홈 YH 엠블럼 샴페인 골드 교체 · 컬러 모드 ⚙ 설정 이동 · 홈 상단 당김 */
const V932 = [
  'css/v932.css?v=932a',
  'js/v882.js?v=932b'
];

/* v9.31 — 리듬 카운트·시범 «딱» 소리 · 하단 범례/막대줄 제거 · 데일리 상단(오늘·요일·무대) · 플레이어 피치 노트 · 첫 페인트 보호 */
const V931 = [
  'css/v931.css?v=931a',
  'js/v931.js?v=931a',
  'js/v890.js?v=931a',
  'js/v862-home.js?v=931a'
];

/* v9.33 — 리듬 메트로놈 기본 ON · LP 타이밍 직선 제거 · 데일리 무대 하단 띠 제거·캐릭터 비율 · 데일리 레슨 타이틀 · MIC CHECK 1,2 태그 제거 */
const V933 = [
  'css/v933.css?v=933a',
  'js/v933.js?v=933a',
  'js/v890.js?v=933a',
  'js/v898.js?v=933a',
  'js/v896.js?v=933a'
];

/* v9.34 — 데일리 레슨 무대(좁은·넓은) 캐릭터 비율 축소(0.86 → 0.70) */
const V934 = [
  'js/v898.js?v=934a'
];

/* v9.35 — 데일리 레슨 무대 발 뒤 골드 2줄(바닥 수평선·발밑 타원 빛무리) 제거 */
const V935 = [
  'css/v935.css?v=935a'
];

/* v9.37 — 🎯 흐름 속 오답 찾기 (4코드 진행 위 대선율 보기 4개 중 오답 1개 찾기) */
const V937 = [
  'css/v937-flow.css?v=937a',
  'js/v937-flow.js?v=937a'
];

/* v9.40 — 🥁 데일리 리듬 5문제: 장르 듣기 3 + 랩 훈련소 패턴 2 (하루 몫을 다른 축처럼 5문제로) */
/* v9.39 — 예고 마디 다음 리듬 동기화(다음 리듬이 안 바뀌던 버그) · 4·3·2·1 카운트 맨 앞 · GO! 배너 정리 · 화면 아무 데나 탭 · 데일리 리듬 킥·스네어 따라 치기 제거(장르 6 + 랩 1) */
/* v9.38 — 🥁 노래방식 2줄 예고 악보 + 부채꼴 가이드 → 중앙 원 착지 탭 · 🎧 리듬 장르 퀴즈 강조 */
const V938 = [
  'css/v938-fan-rhythm.css?v=939a',
  'js/v938-fan-rhythm.js?v=939a',
  'js/v890.js?v=943a'
];

/* v9.43 — 🥁 연호 그루브 바운스 — 리듬 훈련소(랩 박자 훈련소 94 + 심화 8 = 102패턴) 새 엔진 */
const V943 = [
  'css/v943-groove-bounce.css?v=943a',
  'js/v943-groove-bounce.js?v=943a'
];

/* v9.44 — 🛋️ 내 연습실 꾸미기 — 모듈 + 샵 데이터만 미리 받는다.
   practice-room/ 이미지 36장(약 3.5MB)은 첫 화면을 막지 않게 미리 받지 않고,
   연습실을 처음 열 때 fetch 핸들러가 런타임 캐시에 담는다 */
const V944 = [
  'css/v944-practice-room.css?v=944e',
  'js/v944-practice-room.js?v=944e',
  'practice-room/shop_items.json?v=944e'
];

/* v8.3 · 🌫️ 은은한 무대 배경 6종 (620×1040 webp · 합계 약 25KB) */
const BACKDROPS = [
  'img/backdrops/lesson.webp',
  'img/backdrops/rhythm.webp',
  'img/backdrops/harmony.webp',
  'img/backdrops/world.webp',
  'img/backdrops/produce.webp',
  'img/backdrops/rap.webp'
];

/* v8.6 · 🛸 무대 8종 드론샷 원경 배경 — 무대 중심으로 다시 잘라 정렬 (합계 약 540KB) */
const DRONES = [
  'img/stages/yeonnam-drone.webp',
  'img/stages/hongdae-drone.webp',
  'img/stages/yonsei-drone.webp',
  'img/stages/mnet-drone.webp',
  'img/stages/haeundae-drone.webp',
  'img/stages/songdo-drone.webp',
  'img/stages/gocheok-drone.webp',
  'img/stages/mars-drone.webp'
];

/* v8.2 · 🏟️ KOF 리얼 콘서트 무대 8종 (960×600 webp · 합계 약 900KB) */
const STAGES = [
  'img/stages/yeonnam.webp',
  'img/stages/hongdae.webp',
  'img/stages/yonsei.webp',
  'img/stages/mnet.webp',
  'img/stages/haeundae.webp',
  'img/stages/songdo.webp',
  'img/stages/gocheok.webp',
  'img/stages/mars.webp',
  /* v8.40 — 화성 '가까이' 새 배경 (우주복 관객) */
  'img/stages/mars-close.webp',
  /* v8.57 — 스페셜 보이·걸그룹 무대 썸네일 */
  'img/stages/boygroup.webp',
  'img/stages/girlgroup.webp',
  'img/stages/th/girlgroup.webp'
];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil((async function () {
    try {
      const c = await caches.open(CACHE);
      /* 하나가 실패해도 설치가 멈추지 않게 */
      await Promise.all(PETS.concat(SINGERS, BAND, ARTISTS, STAGES, DRONES, BACKDROPS, CLIPS, V835, V852, V865, V877, V878, V880, V882, V883, V884, V886, V887, V888, V891, V892, V893, V894, V895, V898, V900, V901, V903, V904, V922, V923, V925, V926, V927, V928, V929, V930, V932, V931, V933, V934, V935, V937, V938, V943, V944).map(function (p) {
        return c.add(new Request(p, { cache: 'reload' })).catch(function () { /* noop */ });
      }));
    } catch (err) { /* noop */ }
  })());
});
self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    } catch (err) { /* noop */ }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', function (e) {
  /* v9.44 — 🛋️ 내 연습실 꾸미기: 연습실 데이터·이미지는 캐시 우선 + 처음 받을 때 런타임 캐시에 담는다.
     (버전 ?v=944e 쿼리를 바꾸거나 CACHE 이름이 바뀌면 activate 에서 옛 캐시를 지워 새로 받는다) */
  var req = e.request;
  /* v9.45 — 문서(HTML)는 HTTP 캐시(깃허브 페이지 max-age=600)를 건너뛰고 항상 새로 확인한다
     → 백그라운드 재생 수정 같은 긴급 패치가 새로고침 한 번에 바로 적용된다 */
  if (req && req.mode === 'navigate') {
    e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).catch(function () { return caches.match(req); }));
    return;
  }
  if (req && req.method === 'GET' && req.url && req.url.indexOf('/practice-room/') >= 0) {
    e.respondWith(caches.open(CACHE).then(function (c) {
      return c.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.ok) { try { c.put(req, res.clone()); } catch (err) { /* noop */ } }
          return res;
        });
      });
    }).catch(function () { return fetch(req); }));
    return;
  }
  /* 오프라인이면 미리 받아 둔 그림·화면을, 온라인이면 최신을 그대로 */
  if (self.navigator && self.navigator.onLine === false) {
    e.respondWith(caches.match(e.request).then(function (hit) { return hit || fetch(e.request); }));
  }
});
