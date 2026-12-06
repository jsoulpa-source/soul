#!/usr/bin/env python3
"""v8.19 패처 — vocal-player/index.html 과 yh-vocal-lab/index.html 에
실시간 3D 비교 팝업(가수 소리 듣기 · 비교표 가독성) + 성악 정석 스튜디오 정리
(중복 문구·장문 설명 제거, 듣기 버튼 5쌍, 🎵 플레이어에 추가)를 넣는다.

· yh-vocal-lab/app.enc.js(암호문)는 건드리지 않는다. 연구실은 런타임 주입 패치로만.
· 여러 번 실행해도 같은 결과가 되도록 v819 표식으로 검사한다.

사용:
  python3 vocal-player/_patch/v819/apply819.py [vocal-player/index.html] [yh-vocal-lab/index.html]
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PLAYER = sys.argv[1] if len(sys.argv) > 1 else 'vocal-player/index.html'
LAB = sys.argv[2] if len(sys.argv) > 2 else 'yh-vocal-lab/index.html'

css = open(os.path.join(HERE, 'lab819.css'), encoding='utf-8').read()
js = open(os.path.join(HERE, 'lab819.js'), encoding='utf-8').read()
pl_js = open(os.path.join(HERE, 'v819.js'), encoding='utf-8').read()

LAB819 = ('<style id="labVip819">\n' + css + '\n</style>\n'
          '<script id="labPatch819">\n' + js + '\n</script>')
LAB819_JSON = json.dumps(LAB819, ensure_ascii=False).replace('</', '<\\/')


def patch_player():
    s = open(PLAYER, encoding='utf-8').read()
    if 'labVip819' in s:
        print('player: already patched – nothing to do')
        return

    def rep(old, new, label, count=1):
        nonlocal s
        n = s.count(old)
        if n < count:
            raise SystemExit(f'[FAIL] {label}: not found ({n}) -> {old[:100]!r}')
        s = s.replace(old, new, count)
        print(f'  ✓ {label}')

    # 1. 빌드 표식
    rep('<meta name="build" content="v8.18-2026-12-05-darkmode-ux">',
        '<meta name="build" content="v8.19-2026-12-05-compare-table-studio">', 'build meta')
    rep('<span class="buildtag" id="buildTag">v8.18</span>',
        '<span class="buildtag" id="buildTag">v8.19</span>', '플레이어 버전 표식')
    rep('<div class="hm-foot">v8.18 · 🌙 다크모드 기본 · 🎨 자켓 · 🎤 싱어 10종</div>',
        '<div class="hm-foot">v8.19 · 🌙 다크모드 · 🎨 자켓 · 🎤 싱어 10종</div>',
        '홈 푸터 버전')

    # 2. 플레이어 안 연구실(iframe)에도 v8.19 패치 주입
    rep('    if (window.__LAB818PATCH) html = html + window.__LAB818PATCH;',
        '    if (window.__LAB818PATCH) html = html + window.__LAB818PATCH;\n'
        '    if (window.__LAB819PATCH) html = html + window.__LAB819PATCH;',
        '플레이어 → 연구실 · v8.19 패치 주입')

    # 3. 플레이어 쪽 연결 스크립트 · 연구실 패치 문자열
    rep('</body>',
        '<script id="v819player">\n' + pl_js + '\n</script>\n'
        '<script id="lab819patch">window.__LAB819PATCH = ' + LAB819_JSON + ';</script>\n</body>',
        '플레이어 v8.19 스크립트 · 연구실 패치 문자열')

    open(PLAYER, 'w', encoding='utf-8').write(s)
    print('wrote', PLAYER, len(s))


def patch_lab():
    s = open(LAB, encoding='utf-8').read()
    if 'labPatch819' in s:
        print('lab: already patched – nothing to do')
        return
    old = '    if (window.__LAB818PATCH) html = html + window.__LAB818PATCH;'
    if s.count(old) != 1:
        raise SystemExit('[FAIL] lab showApp 패치 지점 못 찾음')
    s = s.replace(old,
                  '    if (window.__LAB818PATCH) html = html + window.__LAB818PATCH;\n'
                  '    if (window.__LAB819PATCH) html = html + window.__LAB819PATCH;')
    marker = '<script src="app.enc.js?v=8.18"></script>'
    if marker not in s:
        raise SystemExit('[FAIL] lab app.enc.js 태그 못 찾음')
    s = s.replace(marker, '<script src="app.enc.js?v=8.19"></script>', 1)
    anchor = '</body>'
    s = s.replace(anchor,
                  '<script id="lab819Patch">window.__LAB819PATCH = ' + LAB819_JSON + ';</script>\n</body>', 1)
    open(LAB, 'w', encoding='utf-8').write(s)
    print('wrote', LAB, len(s))


patch_player()
patch_lab()
