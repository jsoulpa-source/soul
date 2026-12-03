#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""OTL 실전 미션 데이터 생성 — 0-otl-rhythm-lines.json 에서 Intro + Verse 1-A + Hook
   + Verse 1-B + Verse 1-C (24마디) 만 뽑아, 음절 ms 를 그대로 쓰는 압축 JS 로 만든다."""
import json, os, statistics as st

SRC = '/workspace/memory/clones/e6df1956-kimminjeong882/pickle/2026-11-30-1824/received/0-otl-rhythm-lines.json'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'otl_data.js')

BPM = 132
BEAT = 60000.0 / BPM
G16 = BEAT / 4
ANCHOR = 14590          # 첫 음절이 놓인 전역 16분 그리드 기준점

L = json.load(open(SRC, encoding='utf-8'))['lines'][:25]

SECTIONS = [
    ('intro', '🎬', 'Intro', 0, 3,
     '무반주에 가까운 오프닝 — 말하듯 또박또박. 여기서 이미 박자는 시작됐어요.',
     ['LV.1 정박 그루브']),
    ('v1a', '🚪', 'Verse 1-A', 3, 7,
     '8분음표로 한 음절씩 떨어지는 구간 — 어깨로 1·2·3·4를 먼저 느껴요.',
     ['LV.1 정박 그루브', 'LV.5 레이백']),
    ('hook', '🔥', 'Hook', 7, 14,
     '후렴 — 16비트로 쪼개졌다가 끝음절을 늘여요. 가장 많이 듣는 8마디.',
     ['LV.2 16비트 쪼개기', 'LV.3 싱코페이션 엇박']),
    ('v1b', '⚡', 'Verse 1-B', 14, 21,
     '제일 빠른 구간 — 3연음과 16분이 번갈아 나와요. 0.6x부터 천천히.',
     ['LV.4 3연음', 'LV.2 16비트 쪼개기']),
    ('v1c', '🏁', 'Verse 1-C', 21, 25,
     '마무리 4마디 — 다시 또박또박, 다음 마디로 넘기는 숨을 챙겨요.',
     ['LV.1 정박 그루브', 'LV.2 16비트 쪼개기']),
]


def skill(line):
    ns = [n['t_ms'] for n in line['notes']]
    gaps = [b - a for a, b in zip(ns, ns[1:])]
    med = st.median(gaps) if gaps else 999
    mn = min(gaps) if gaps else 999
    devs = []
    for t in ns:
        r = (t - ANCHOR) % G16
        devs.append(r if r < G16 / 2 else r - G16)
    dev = st.mean(devs) if devs else 0
    if len(ns) <= 3:
        return 'LV.1', '정박 그루브', '한 음절씩 또박'
    if mn <= 118 or med <= 130:
        return 'LV.2', '16비트 쪼개기', '16분으로 촘촘히'
    if med <= 158:
        return 'LV.4', '3연음', '셋으로 쪼개는 결'
    if med <= 210:
        return 'LV.2', '16비트 쪼개기', '8분·16분 섞어서'
    if med <= 300:
        return 'LV.1', '정박 그루브', '8분 또박또박'
    return 'LV.5', '레이백 +ms', '길게 늘어지는 결'


def word_gaps(text, notes):
    """원문 띄어쓰기를 살린다 — 음절 앞에 공백이 있었는지 표시(1/0)."""
    pos = 0
    out = []
    for n in notes:
        syl = n['syllable']
        k = text.find(syl, pos)
        if k < 0:
            out.append(0)
            continue
        gap = text[pos:k]
        out.append(1 if (' ' in gap) else 0)
        pos = k + len(syl)
    return out


def accents(notes):
    """길게 잡아 두는 음절(다음 음절과의 간격이 가장 큰 곳) + 첫 음절."""
    if len(notes) < 3:
        return [0]
    gaps = [notes[i + 1]['t_ms'] - notes[i]['t_ms'] for i in range(len(notes) - 1)]
    k = max(range(len(gaps)), key=lambda i: gaps[i])
    out = [0]
    if k not in out:
        out.append(k)
    return sorted(set(out))


out = []
prev_end = 0
for sid, em, name, a, b, tip, tags in SECTIONS:
    lines = []
    for idx in range(a, b):
        line = L[idx]
        ns = line['notes']
        code, label, hint = skill(line)
        br = 1 if line['start_ms'] - prev_end > 620 else 0
        prev_end = max(prev_end, ns[-1]['t_ms'])
        lines.append({
            't': line['start_ms'],
            'x': line['text'],
            'sk': code,
            'skn': label,
            'sh': hint,
            'n': [[n['t_ms'], n['syllable']] for n in ns],
            'g': word_gaps(line['text'], ns),
            'acc': accents(ns),
            'rhy': len(ns) - 1,
            'br': br,
        })
    frm = L[a]['start_ms']
    end = L[b - 1]['notes'][-1]['t_ms'] + 420
    out.append({
        'id': sid, 'em': em, 'name': name, 'from': frm, 'to': end,
        'bars': int(round((end - frm) / BEAT / 4.0)),
        'tip': tip, 'tags': tags, 'lines': lines,
    })

data = {'song': '루피 (Loopy) — OTL', 'bpm': BPM, 'totalBars': sum(x['bars'] for x in out), 'sections': out}
js = 'window.__OTL74=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(OUT, 'w', encoding='utf-8').write(js)

n = sum(len(s['lines']) for s in out)
notes = sum(len(l['n']) for s in out for l in s['lines'])
print('sections', len(out), 'lines', n, 'syllables', notes, 'bytes', len(js.encode()))
for s in out:
    print(' ', s['id'], s['name'], s['from'], s['to'], s['bars'], 'bars', len(s['lines']), 'lines', s['tags'])
