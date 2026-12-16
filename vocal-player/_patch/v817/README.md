# v8.17 화면 패치 빌드 (VIP 테마 · 자켓 · 연구실 정리)

`yh-vocal-lab/app.enc.js`(암호문)는 **건드리지 않는다.** 화면 정리·테마는 두 진입점이 런타임에 붙이는 패치로 들어간다.

## 다시 만들 때

```bash
# 0) v8.16 기준 원본을 꺼내 둔다 (이미 패치된 파일에 덧씌우면 안 된다)
git show 7a9dd2a:vocal-player/index.html      > work/base_player.html
git show 7a9dd2a:yh-vocal-lab/index.html      > work/base_lab_index.html

# 1) 테마 CSS 생성 (라이트 CSS → VIP 쌍둥이 규칙)
python3 vocal-player/_patch/v817/theme817.py work/base_player.html \
        vocal-player/_patch/v817/vip_head.css work/vip817.css vocal-player/_patch/v817/vip_fix.css
python3 vocal-player/_patch/v817/theme817.py yh-vocal-lab/app.src.html \
        vocal-player/_patch/v817/lab_vip_head.css work/lab_vip.css vocal-player/_patch/v817/lab_vip_fix.css

cp work/vip817.css work/lab_vip.css .          # apply 스크립트가 work/ 에서 읽는다

# 2) 패치 적용
python3 vocal-player/_patch/v817/apply817.py     work/base_player.html   vocal-player/index.html
python3 vocal-player/_patch/v817/apply_lab817.py work/base_lab_index.html yh-vocal-lab/index.html

# 3) sw.js 캐시 이름 올리고 main + gh-pages 푸시
```

## 주의
- `apply817.py` / `apply_lab817.py` 는 이미 패치된 파일을 만나면 아무것도 하지 않는다(v817 표식 검사).
- 연구실 패치는 `#mapMixer` · `#mapSine` · `#vsVoice` · `#vsTitle` 같은 **id 를 기준으로** 화면을 정리한다.
  페이로드를 새로 구울 때 이 id 들만 유지되면 패치는 그대로 동작한다.
- VIP 테마 생성기는 `background`/`color`/`border` 선언만 골라 색을 매핑하고 **바뀐 선언만** 내보낸다
  (display 같은 레이아웃 속성을 같이 내보내면 `.x.on{display:block}` 같은 상태 규칙을 덮어써 화면이 사라진다).
