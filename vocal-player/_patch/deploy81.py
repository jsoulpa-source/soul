#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.1 배포 — vocal-player/index.html + sw.js + 새 캐릭터 그림 13장을
   main / gh-pages 에 같은 blob 으로 올린다."""
import subprocess, os, tempfile

REPO = '/workspace/work/soul'
MSG_MAIN = '연호 스튜디오 v8.1 — 🎤 오리지널 싱어 8종·🎸 밴드 5명 무대·팝업 프로필·홈 말풍선 (2026-12-02)'
MSG_PAGES = '연호 스튜디오 v8.1 배포 — main 최신과 같은 내용'
IMG = ['noah', 'roa', 'leo', 'sera', 'fred', 'julian', 'soul', 'eden']
BAND = ['drummer', 'guitarist', 'bassist', 'keyboardist', 'chorus']
FILES = ['vocal-player/index.html', 'vocal-player/sw.js']
FILES += ['vocal-player/img/singers/%s.webp' % n for n in IMG]
FILES += ['vocal-player/img/band/%s.webp' % n for n in BAND]


def sh(args, env=None):
    r = subprocess.run(args, cwd=REPO, capture_output=True, text=True, env=env)
    if r.returncode:
        raise SystemExit('FAIL %s\n%s\n%s' % (' '.join(args), r.stdout[:400], r.stderr[:500]))
    return r.stdout.strip()


def blob(path):
    return sh(['git', 'hash-object', '-w', '--', path])


blobs = {f: blob(f) for f in FILES}
print('blobs ok:', len(blobs))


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

m, p = remote('main'), remote('gh-pages')
print('main', m)
print('gh-pages', p)
ok = True
for f in FILES:
    a = sh(['git', 'ls-tree', '-r', m, '--', f])
    b = sh(['git', 'ls-tree', '-r', p, '--', f])
    same = a.split()[2] == b.split()[2] == blobs[f]
    ok = ok and same
    print(('OK  ' if same else 'DIFF') + ' ' + f)
print('ALL MATCH:', ok)
