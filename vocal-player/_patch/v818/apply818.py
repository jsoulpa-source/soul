#!/usr/bin/env python3
"""v8.18 패처 — vocal-player/index.html 과 yh-vocal-lab/index.html 에
🌙 다크모드 기본 · 홈 4타일 가시성 · 아이폰 감성 아이콘 · 프로듀싱 상하 배치 ·
가로 모드 · 연구실(4동굴 한 줄 바 · 표준 목소리 확장/서브문구/골드 듣기) 패치를 넣는다.

· yh-vocal-lab/app.enc.js(암호문)는 건드리지 않는다. 연구실은 런타임 주입 패치로만.
· 여러 번 실행해도 같은 결과가 되도록 v818 표식으로 검사한다.

사용:
  python3 vocal-player/_patch/v818/apply818.py [vocal-player/index.html] [yh-vocal-lab/index.html]
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PLAYER = sys.argv[1] if len(sys.argv) > 1 else 'vocal-player/index.html'
LAB = sys.argv[2] if len(sys.argv) > 2 else 'yh-vocal-lab/index.html'

css = open(os.path.join(HERE, 'v818.css'), encoding='utf-8').read()
js = open(os.path.join(HERE, 'v818.js'), encoding='utf-8').read()
lab_css = open(os.path.join(HERE, 'lab818.css'), encoding='utf-8').read()
lab_js = open(os.path.join(HERE, 'lab818.js'), encoding='utf-8').read()

LAB818 = ('<style id="labVip818">\n' + lab_css + '\n</style>\n'
          '<script id="labPatch818">\n' + lab_js + '\n</script>')
LAB818_JSON = json.dumps(LAB818, ensure_ascii=False).replace('</', '<\\/')


def patch_player():
    s = open(PLAYER, encoding='utf-8').read()
    if 'v818-dark' in s:
        print('player: already patched – nothing to do')
        return

    def rep(old, new, label, count=1):
        nonlocal s
        n = s.count(old)
        if n < count:
            raise SystemExit(f'[FAIL] {label}: not found ({n}) -> {old[:90]!r}')
        s = s.replace(old, new, count)
        print(f'  ✓ {label}')

    # 1. 첫 화면부터 다크모드(기본)
    rep("<script>/* v817-vip · 첫 화면부터 테마가 맞게 */try{if(localStorage.getItem('yh-theme')==='vip')document.documentElement.setAttribute('data-theme','vip');}catch(e){}</script>",
        "<script>/* v818-dark · 첫 화면부터 다크모드(기본) */try{var __t=localStorage.getItem('yh-theme');if(__t!=='light')document.documentElement.setAttribute('data-theme','vip');}catch(e){}</script>",
        'head · 첫 화면 다크모드 기본')

    # 2. 빌드 표식
    rep('<meta name="build" content="v8.17-2026-12-05-vip-theme-cover">',
        '<meta name="build" content="v8.18-2026-12-05-darkmode-ux">', 'build meta')
    rep('<meta name="theme-color" content="#f7f5fc">',
        '<meta name="theme-color" content="#151029">', 'theme-color meta')

    # 3. 테마 토글 — VIP → 다크모드
    rep('<button class="theme-tog" id="themeTog" type="button" aria-pressed="false" aria-label="VIP 다크 테마로 바꾸기">\n     <span class="tt-ico" aria-hidden="true">🌙</span><span class="tt-tx">VIP</span>',
        '<button class="theme-tog" id="themeTog" type="button" aria-pressed="false" aria-label="다크모드로 바꾸기">\n     <span class="tt-ico" aria-hidden="true">🌙</span><span class="tt-tx">다크모드</span>',
        '홈 테마 토글 문구')

    # 4. 테마 상태 함수 — 기본 dark ('vip' 값도 dark 로 인정)
    rep("function cur() { try { return localStorage.getItem(KEY) === 'vip' ? 'vip' : 'light'; } catch (e) { return 'light'; } }",
        "function cur() { try { return localStorage.getItem(KEY) === 'light' ? 'light' : 'vip'; } catch (e) { return 'vip'; } }",
        '테마 기본값 = 다크')

    rep("b.setAttribute('aria-label', v === 'vip' ? '밝은 톤으로 바꾸기' : 'VIP 다크 테마로 바꾸기');",
        "b.setAttribute('aria-label', v === 'vip' ? '라이트 모드로 바꾸기' : '다크모드로 바꾸기');",
        '테마 토글 aria')

    rep("if (t) t.textContent = v === 'vip' ? '라이트' : 'VIP';",
        "if (t) t.textContent = v === 'vip' ? '라이트' : '다크모드';",
        '테마 토글 문구(다크모드)')

    # 5. 자유 연습실 — 발성 연구실 행 · 뮤직 플레이어 바로 열기 제거
    start = s.find('<button class="stu-row vo special" id="modeVocalPrep" type="button">')
    if start < 0:
        raise SystemExit('[FAIL] modeVocalPrep 카드 못 찾음')
    end = s.find('</button>', start) + len('</button>')
    s = s[:start] + s[end:]
    print('  ✓ 자유 연습실 · 발성 보이스 아트 연구실 행 제거')

    rep('    <a class="hm-qlink" href="?go=player" style="align-self:center">🎵 뮤직 플레이어 바로 열기</a>\n',
        '', '자유 연습실 · 뮤직 플레이어 바로 열기 제거')

    # 6-1. 플레이어 상단 버전 표식
    rep('<span class="buildtag" id="buildTag">v8.17</span>',
        '<span class="buildtag" id="buildTag">v8.18</span>', '플레이어 버전 표식')

    # 6. 푸터 버전
    rep('<div class="hm-foot">v8.17 · ☀️🌙 VIP 테마 · 🎨 자켓 · 🎤 싱어 10종</div>',
        '<div class="hm-foot">v8.18 · 🌙 다크모드 기본 · 🎨 자켓 · 🎤 싱어 10종</div>',
        '홈 푸터 버전')

    # 7. 연구실 패치 — v8.18 추가분 주입
    rep('    if (window.__LAB817PATCH) html = html + window.__LAB817PATCH;',
        '    if (window.__LAB817PATCH) html = html + window.__LAB817PATCH;\n'
        '    if (window.__LAB818PATCH) html = html + window.__LAB818PATCH;',
        '연구실 · v8.18 패치 주입')

    # 8. CSS / JS
    rep('</head>', '<style id="v818skin">\n' + css + '\n</style>\n</head>', 'v8.18 CSS')
    rep('</body>',
        '<script id="v818js">\n' + js + '\n</script>\n'
        '<script id="v818labpatch">window.__LAB818PATCH = ' + LAB818_JSON + ';</script>\n</body>',
        'v8.18 JS · 연구실 패치 문자열')

    open(PLAYER, 'w', encoding='utf-8').write(s)
    print('wrote', PLAYER, len(s))


def patch_lab():
    s = open(LAB, encoding='utf-8').read()
    if 'lab818Patch' in s:
        print('lab: already patched – nothing to do')
        return
    old = '    if (window.__LAB817PATCH) html = html + window.__LAB817PATCH;'
    if s.count(old) != 1:
        raise SystemExit('[FAIL] lab showApp 패치 지점 못 찾음')
    s = s.replace(old,
                  '    if (window.__LAB817PATCH) html = html + window.__LAB817PATCH;\n'
                  '    if (window.__LAB818PATCH) html = html + window.__LAB818PATCH;')
    marker = '<script src="app.enc.js?v=8.17"></script>'
    if marker not in s:
        raise SystemExit('[FAIL] lab app.enc.js 태그 못 찾음')
    s = s.replace(marker, '<script src="app.enc.js?v=8.18"></script>', 1)
    anchor = '</body>'
    s = s.replace(anchor,
                  '<script id="lab818Patch">window.__LAB818PATCH = ' + LAB818_JSON + ';</script>\n</body>', 1)
    open(LAB, 'w', encoding='utf-8').write(s)
    print('wrote', LAB, len(s))


patch_player()
patch_lab()
