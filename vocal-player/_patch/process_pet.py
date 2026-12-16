from PIL import Image, ImageFilter
from collections import deque
import sys, os
import numpy as np


def white_to_alpha(im, thr=238):
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    seen = bytearray(w * h)
    dq = deque()

    def near_white(p):
        return p[0] >= thr and p[1] >= thr and p[2] >= thr

    for x in range(w):
        for y in (0, h - 1):
            if not seen[y * w + x] and near_white(px[x, y]):
                seen[y * w + x] = 1
                dq.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not seen[y * w + x] and near_white(px[x, y]):
                seen[y * w + x] = 1
                dq.append((x, y))
    while dq:
        x, y = dq.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and near_white(px[nx, ny]):
                seen[ny * w + nx] = 1
                dq.append((nx, ny))
    a = np.frombuffer(bytes(seen), dtype=np.uint8).reshape(h, w)
    m = Image.fromarray(((1 - a) * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(0.8))
    im.putalpha(m)
    return im


def square(im, size=256, pad_ratio=0.04):
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
    w, h = im.size
    side = int(max(w, h) * (1 + pad_ratio * 2))
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(im, ((side - w) // 2, (side - h) // 2), im)
    return canvas.resize((size, size), Image.LANCZOS)


src, dst = sys.argv[1], sys.argv[2]
size = int(sys.argv[3]) if len(sys.argv) > 3 else 256
im = white_to_alpha(Image.open(src))
im = square(im, size)
im.save(dst, "WEBP", quality=85, method=6)
print(dst, im.size, os.path.getsize(dst))
