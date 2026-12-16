#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""레전드 아티스트 사진 — 위키백과 대표 사진(위키미디어 공용)을 받아 img/artists/*.webp 로 저장."""
import json, os, sys, urllib.parse, urllib.request, io
from PIL import Image

OUT = '/workspace/work/soul/vocal-player/img/artists'
os.makedirs(OUT, exist_ok=True)
UA = 'YHStudioBot/1.0 (personal practice app; contact: jsoulpa@gmail.com)'

# id: (lang, 위키백과 문서 제목)
ART = {
    'nas':        ('en', 'Nas'),
    'tupac':      ('en', 'Tupac Shakur'),
    'biggie':     ('en', 'The Notorious B.I.G.'),
    'eminem':     ('en', 'Eminem'),
    'kendrick':   ('en', 'Kendrick Lamar'),
    'jayz':       ('en', 'Jay-Z'),
    'snoop':      ('en', 'Snoop Dogg'),
    'drdre':      ('en', 'Dr. Dre'),
    'laurynhill': ('en', 'Lauryn Hill'),
    'jcole':      ('en', 'J. Cole'),
    'rakim':      ('en', 'Rakim'),
    'tigerjk':    ('ko', '타이거 JK'),
    'dynamicduo': ('ko', '다이나믹 듀오'),
    'beenzino':   ('ko', '빈지노'),
    'loopy':      ('ko', '루피 (가수)'),
}


def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read()


def thumb_url(lang, title):
    q = urllib.parse.urlencode({
        'action': 'query', 'titles': title, 'prop': 'pageimages',
        'pithumbsize': '480', 'format': 'json', 'redirects': '1'
    })
    data = json.loads(get('https://%s.wikipedia.org/w/api.php?%s' % (lang, q)).decode('utf-8'))
    pages = data.get('query', {}).get('pages', {})
    for pid, p in pages.items():
        th = p.get('thumbnail', {})
        if th.get('source'):
            return th['source'], p.get('title')
    return None, None


def to_webp(raw, path, box=(480, 480)):
    im = Image.open(io.BytesIO(raw)).convert('RGB')
    w, h = im.size
    # 가운데 정사각형으로 잘라 4:5 비율(인물 사진)로
    tw, th = 360, 420
    scale = max(tw / w, th / h)
    im = im.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.LANCZOS)
    w, h = im.size
    left = (w - tw) // 2
    top = max(0, int((h - th) * 0.28))
    im = im.crop((left, top, left + tw, min(h, top + th)))
    im.save(path, 'WEBP', quality=82, method=6)
    return os.path.getsize(path)


ok = []
fail = []
for aid, (lang, title) in ART.items():
    try:
        url, t = thumb_url(lang, title)
        if not url:
            fail.append((aid, 'no pageimage'))
            continue
        raw = get(url)
        n = to_webp(raw, os.path.join(OUT, aid + '.webp'))
        ok.append((aid, t, url, n))
        print('OK  %-11s %-28s %6dB  %s' % (aid, str(t)[:28], n, url[:90]))
    except Exception as e:
        fail.append((aid, repr(e)[:120]))
        print('FAIL', aid, repr(e)[:120])

print('---- ok %d / fail %d' % (len(ok), len(fail)))
for f in fail:
    print('  ', f)
