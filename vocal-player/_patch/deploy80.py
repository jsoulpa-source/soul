#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.0 배포 — vocal-player/index.html + sw.js + img/artists/*.webp 를
   main / gh-pages 두 브랜치에 같은 blob 으로 올린다 (다른 파일은 건드리지 않음)."""
import subprocess, os, glob, tempfile, sys

REPO = '/workspace/work/soul'
MSG_MAIN = '연호 스튜디오 v8.0 — 🥁 랩 박자 훈련소(민정 님)·사전 레벨 테스트·힙합 세계관·레전드 아티스트 (2026-12-01)'
MSG_PAGES = '연호 스튜디오 v8.0 배포 — main 최신과 같은 내용'


def sh(args, env=None):
    r = subprocess.run(args, cwd=REPO, capture_output=True, text=True, env=env)
    if r.returncode:
        raise SystemExit('FAIL %s\n%s\n%s' % (' '.join(args), r.stdout[:400], r.stderr[:500]))
    return r.stdout.strip()


# 올릴 파일 (경로 → blob)
FILES = ['vocal-player/index.html', 'vocal-player/sw.js']
FILES += sorted(p.replace(REPO + '/', '') for p in glob.glob(REPO + '/vocal-player/img/artists/*.webp'))
print('files:', len(FILES))

blobs = {}
for f in FILES:
    blobs[f] = sh(['git', 'hash-object', '-w', f])


def remote(branch):
    return sh(['git', 'ls-remote', 'origin', branch]).split()[0]


def make_commit(branch, msg):
    base = remote(branch)
    idx = tempfile.mktemp()
    env = dict(os.environ, GIT_INDEX_FILE=idx)
    sh(['git', 'read-tree', base], env)
    for path, sha in blobs.items():
        exec_mode = '100644'
        sh(['git', 'update-index', '--add', '--cacheinfo', '%s,%s,%s' % (exec_mode, sha, path)], env)
    tree = sh(['git', 'write-tree'], env)
    os.unlink(idx)
    return sh(['git', 'commit-tree', tree, '-p', base, '-m', msg])


c1 = make_commit('main', MSG_MAIN)
sh(['git', 'push', 'origin', c1 + ':main'])
c2 = make_commit('gh-pages', MSG_PAGES)
sh(['git', 'push', 'origin', c2 + ':gh-pages'])

# 워크스페이스의 local main 도 새 커밋으로 (origin/main 과 같게)
head = sh(['git', 'rev-parse', 'HEAD'])
if head == sh(['git', 'rev-parse', 'origin/main']) or True:
    try:
        sh(['git', 'update-ref', 'refs/heads/main', c1])
    except SystemExit as e:
        print('update-ref skip:', e)

print('main', remote('main'))
print('gh-pages', remote('gh-pages'))
print('index  main:', sh(['git', 'ls-tree', '-r', remote('main'), '--', 'vocal-player/index.html']))
print('index  pages:', sh(['git', 'ls-tree', '-r', remote('gh-pages'), '--', 'vocal-player/index.html']))
print('sw     main:', sh(['git', 'ls-tree', '-r', remote('main'), '--', 'vocal-player/sw.js']))
print('sw     pages:', sh(['git', 'ls-tree', '-r', remote('gh-pages'), '--', 'vocal-player/sw.js']))
print('nas    main:', sh(['git', 'ls-tree', '-r', remote('main'), '--', 'vocal-player/img/artists/nas.webp']))
print('nas    pages:', sh(['git', 'ls-tree', '-r', remote('gh-pages'), '--', 'vocal-player/img/artists/nas.webp']))
