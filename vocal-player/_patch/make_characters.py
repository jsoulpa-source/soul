#!/usr/bin/env python3
"""v8.1 — 싱어 8종 + 밴드 5명 그림 다듬기
   raw PNG(흰 배경) → 가장자리부터 흰색 flood fill → 투명 배경 → 320×400 webp
"""
import os, sys
import numpy as np
import cv2

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_W, OUT_H = 320, 400


def cutout(path, thresh=244, feather=1.2):
    img = cv2.imread(path, cv2.IMREAD_COLOR)
    if img is None:
        raise SystemExit('cannot read ' + path)
    h, w = img.shape[:2]
    # 흰색에 가까운 픽셀
    near = np.all(img >= thresh, axis=2).astype(np.uint8)
    # 테두리에서 시작하는 flood fill (연결된 흰 영역만 배경)
    ff = near.copy()
    mask = np.zeros((h + 2, w + 2), np.uint8)
    for seed in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1),
                 (w // 2, 0), (0, h // 2), (w - 1, h // 2), (w // 2, h - 1)]:
        if ff[seed[1], seed[0]]:
            cv2.floodFill(ff, mask, seed, 2)
    bg = (ff == 2)
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    if feather > 0:
        k = int(max(3, round(feather * 2) * 2 + 1))
        alpha = cv2.GaussianBlur(alpha, (k, k), feather)
        alpha = np.where(alpha < 8, 0, alpha).astype(np.uint8)
    # 흰 테두리 번짐 제거: 반투명 경계 픽셀의 흰 기운을 살짝 눌러 준다
    af = (alpha.astype(np.float32) / 255.0)[..., None]
    edge = (af > 0.02) & (af < 0.98)
    if edge.any():
        img = img.astype(np.float32)
        # premultiplied 느낌으로 흰색을 빼고 다시 나눈다 (halo 제거)
        img = np.clip((img - (1 - af) * 255.0) / np.maximum(af, 0.35), 0, 255)
        img = img.astype(np.uint8)
    bgra = np.dstack([img, alpha])
    return bgra


def place(bgra, out_w=OUT_W, out_h=OUT_H, margin_x=8, margin_top=6, margin_bottom=2):
    h, w = bgra.shape[:2]
    ys, xs = np.where(bgra[..., 3] > 12)
    if len(ys) == 0:
        raise SystemExit('empty alpha')
    y0, y1 = ys.min(), ys.max() + 1
    x0, x1 = xs.min(), xs.max() + 1
    sub = bgra[y0:y1, x0:x1]
    sh, sw = sub.shape[:2]
    avail_w = out_w - margin_x * 2
    avail_h = out_h - margin_top - margin_bottom
    scale = min(avail_w / sw, avail_h / sh)
    nw, nh = max(1, int(round(sw * scale))), max(1, int(round(sh * scale)))
    interp = cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC
    small = cv2.resize(sub, (nw, nh), interpolation=interp)
    canvas = np.zeros((out_h, out_w, 4), np.uint8)
    x = (out_w - nw) // 2
    y = out_h - margin_bottom - nh
    canvas[y:y + nh, x:x + nw] = small
    return canvas


def main(pairs):
    for src, dst in pairs:
        bgra = cutout(src)
        out = place(bgra)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        cv2.imwrite(dst, out, [cv2.IMWRITE_WEBP_QUALITY, 92])
        print('%-58s %6.1f KB' % (dst, os.path.getsize(dst) / 1024))


if __name__ == '__main__':
    base = ROOT + '/img'
    pairs = []
    for n in ['noah', 'roa', 'leo', 'sera', 'fred', 'julian', 'soul', 'eden']:
        pairs.append((base + '/singers/%s_raw.png' % n, base + '/singers/%s.webp' % n))
    for n in ['drummer', 'guitarist', 'bassist', 'keyboardist', 'chorus']:
        pairs.append((base + '/band/%s_raw.png' % n, base + '/band/%s.webp' % n))
    main(pairs)
