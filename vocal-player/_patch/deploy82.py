#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v8.2 배포 — vocal-player/index.html + sw.js + img/stages/*.webp 를
   main / gh-pages 에 같은 blob 으로 올린다."""
import subprocess, os, tempfile

REPO = '/workspace/work/soul'
MSG_MAIN = ('연호 스튜디오 v8.2 — 🏟️ KOF 리얼 무대 8종 · 🎥 무대 카메라 3종(가까이/전체/드론샷) · '
            '🏠 홈 아치 제거·직선 타이틀·YH STUDIO/태그라인/?go=player 팁 정리 · 🧹 레슨 기록판 OTL 제거 (2026-12-02)')
MSG_PAGES = '연호 스튜디오 v8.2 배포 — main 최신과 같은 내용'

STAGES = ['yeonnam', 'hongdae', 'yonsei', 'mnet', 'haeundae', 'songdo', 'gocheok', 'mars']
FILES = ['vocal-player/index.html', 'vocal-player/sw.js']
FILES += ['vocal-player/img/stages/%s.webp' % s for s in STAGES]
FILES += ['vocal-player/img/stages/th/%s.webp' % s for s in STAGES]


def sh(args, env=None):
    r = subprocess.run(args, cwd=REPO, capture_output=True, text=True, env=env)
    if r.returncode:
        raise SystemExit('FAIL %s\n%s\n%s' % (' '.join(args), r.stdout[:400], r.stderr[:500]))
    return r.stdout.strip()


def blob(path):
    return sh(['git', 'hash-object', '-w', '--', path])


for f in FILES:
    if not os.path.exists(os.path.join(REPO, f)):
        raise SystemExit('MISSING ' + f)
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
