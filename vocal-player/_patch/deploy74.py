#!/usr/bin/env python3
"""v7.4 배포 도우미 — vocal-player/index.html + sw.js 만 골라
   main / gh-pages 두 브랜치에 같은 blob 으로 올린다 (다른 파일은 건드리지 않음)."""
import subprocess, os, tempfile, sys

REPO = '/workspace/work/soul'
MSG_MAIN = sys.argv[1] if len(sys.argv) > 1 else '연호 스튜디오 v7.4 — 👤 내 프로필·4축 다이아몬드·🏆 OTL 실전 미션·👍 엄지 탭 바·뒤로가기 한 칸 (2026-12-01)'
MSG_PAGES = sys.argv[2] if len(sys.argv) > 2 else '연호 스튜디오 v7.4 배포 — main 최신과 같은 내용'


def sh(args, env=None):
    r = subprocess.run(args, cwd=REPO, capture_output=True, text=True, env=env)
    if r.returncode:
        raise SystemExit('FAIL %s\n%s' % (' '.join(args), r.stderr[:500]))
    return r.stdout.strip()


b1 = sh(['git', 'hash-object', '-w', 'vocal-player/index.html'])
b2 = sh(['git', 'hash-object', '-w', 'vocal-player/sw.js'])


def remote(branch):
    return sh(['git', 'ls-remote', 'origin', branch]).split()[0]


def make_commit(branch, msg):
    base = remote(branch)
    idx = tempfile.mktemp()
    env = dict(os.environ, GIT_INDEX_FILE=idx)
    sh(['git', 'read-tree', base], env)
    sh(['git', 'update-index', '--add', '--cacheinfo', '100644,%s,vocal-player/index.html' % b1], env)
    sh(['git', 'update-index', '--add', '--cacheinfo', '100644,%s,vocal-player/sw.js' % b2], env)
    tree = sh(['git', 'write-tree'], env)
    os.unlink(idx)
    return sh(['git', 'commit-tree', tree, '-p', base, '-m', msg])


c1 = make_commit('main', MSG_MAIN)
sh(['git', 'push', 'origin', c1 + ':main'])
c2 = make_commit('gh-pages', MSG_PAGES)
sh(['git', 'push', 'origin', c2 + ':gh-pages'])
print('main', remote('main'), 'gh-pages', remote('gh-pages'))
print('index blob', sh(['git', 'ls-tree', '-r', remote('main'), '--', 'vocal-player/index.html']))
print('pages blob', sh(['git', 'ls-tree', '-r', remote('gh-pages'), '--', 'vocal-player/index.html']))
