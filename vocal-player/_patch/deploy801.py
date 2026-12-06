#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.0.1 배포 — vocal-player/index.html + sw.js 만 main / gh-pages 에 같은 blob 으로."""
import subprocess, os, tempfile

REPO = '/workspace/work/soul'
MSG_MAIN = '연호 스튜디오 v8.0.1 — 폴드·QA 6종 수정 (히어로 아이템 고정·홈 접기/잘림·리듬 하단바 제거·4강 이름·곡연습 머리 정리·테스트 다시 하기) (2026-12-02)'
MSG_PAGES = '연호 스튜디오 v8.0.1 배포 — main 최신과 같은 내용'
FILES = ['vocal-player/index.html', 'vocal-player/sw.js']


def sh(args, env=None):
    r = subprocess.run(args, cwd=REPO, capture_output=True, text=True, env=env)
    if r.returncode:
        raise SystemExit('FAIL %s\n%s\n%s' % (' '.join(args), r.stdout[:400], r.stderr[:500]))
    return r.stdout.strip()


blobs = {f: sh(['git', 'hash-object', '-w', f]) for f in FILES}
print('blobs:', blobs)


def remote(branch):
    return sh(['git', 'ls-remote', 'origin', branch]).split()[0]


def make_commit(branch, msg):
    base = remote(branch)
    idx = tempfile.mktemp()
    env = dict(os.environ, GIT_INDEX_FILE=idx)
    sh(['git', 'read-tree', base], env)
    for path, sha in blobs.items():
        sh(['git', 'update-index', '--add', '--cacheinfo', '100644,%s,%s' % (sha, path)], env)
    tree = sh(['git', 'write-tree'], env)
    os.unlink(idx)
    return sh(['git', 'commit-tree', tree, '-p', base, '-m', msg])


c1 = make_commit('main', MSG_MAIN)
sh(['git', 'push', 'origin', c1 + ':main'])
c2 = make_commit('gh-pages', MSG_PAGES)
sh(['git', 'push', 'origin', c2 + ':gh-pages'])
try:
    sh(['git', 'update-ref', 'refs/heads/main', c1])
except SystemExit as e:
    print('update-ref skip:', e)

print('main', remote('main'))
print('gh-pages', remote('gh-pages'))
for f in FILES:
    m = sh(['git', 'ls-tree', '-r', remote('main'), '--', f])
    pg = sh(['git', 'ls-tree', '-r', remote('gh-pages'), '--', f])
    print(f, '\n  main :', m, '\n  pages:', pg, '\n  match:', m.split()[2] == pg.split()[2] == blobs[f])
