#!/usr/bin/env python3
"""연호 스튜디오 앱 아이콘 — 연보라/다크라일락 그라데이션 + 샴페인 골드 YH 모노그램
   icon-192.png / icon-512.png (둥근 모서리) · icon-maskable-512.png (풀블리드·안전영역)
"""
import math
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONTS = [
    "/usr/share/fonts/truetype/freefont/FreeSerif.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf",
]
FONT = FONTS[0]
GOLD_TOP = (251, 238, 208)
GOLD_MID = (228, 199, 145)
GOLD_BOT = (186, 146, 76)
OUT = "/workspace/work/soul/vocal-player"


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def bg(size):
    """위 연보라 → 아래 다크라일락 + 왼쪽 위 글로우 + 살짝 비네트"""
    img = Image.new("RGB", (size, size))
    d = ImageDraw.Draw(img)
    top, bot = (108, 82, 158), (26, 17, 46)
    for y in range(size):
        d.line([(0, y), (size, y)], fill=lerp(top, bot, (y / max(1, size - 1)) ** 0.85))
    # 연보라 글로우 (왼쪽 위)
    glow = Image.new("L", (size, size), 0)
    gd = ImageDraw.Draw(glow)
    cx, cy, r = size * 0.30, size * 0.14, size * 0.78
    for i in range(40, 0, -1):
        t = i / 40
        gd.ellipse([cx - r * t, cy - r * t, cx + r * t, cy + r * t], fill=round(56 * (1 - t) ** 2))
    glow = glow.filter(ImageFilter.GaussianBlur(size * 0.05))
    img = Image.composite(Image.new("RGB", (size, size), (206, 188, 245)), img, glow)
    # 아래쪽 비네트로 무게
    vin = Image.new("L", (size, size), 0)
    ImageDraw.Draw(vin).ellipse([-size * 0.35, size * 0.25, size * 1.35, size * 1.7], fill=255)
    vin = vin.filter(ImageFilter.GaussianBlur(size * 0.09))
    img = Image.composite(Image.new("RGB", (size, size), (18, 12, 34)), img, vin.point(lambda v: 255 - v))
    return img


def gold_layer(size, scale=1.0):
    """YH 글자 마스크 + 샴페인 골드 그라데이션. 글자 덩어리를 정확히 가운데로."""
    ss = 4
    W = size * ss
    mask = Image.new("L", (W, W), 0)
    md = ImageDraw.Draw(mask)
    target_h = W * 0.355 * scale
    ref = 1000
    rf = ImageFont.truetype(FONT, ref)
    _, rt, _, rb = md.textbbox((0, 0), "YH", font=rf)
    fs = max(12, round(ref * target_h / max(1, rb - rt)))
    f = ImageFont.truetype(FONT, fs)
    tracking = W * 0.014
    wY = md.textlength("Y", font=f)
    md.text((0, 0), "Y", font=f, fill=255)
    md.text((wY + tracking, 0), "H", font=f, fill=255)
    box = mask.getbbox()
    # bbox 중심을 캔버스 중심에 맞춘다
    ox = (W - (box[2] + box[0])) // 2
    oy = (W - (box[3] + box[1])) // 2
    centred = Image.new("L", (W, W), 0)
    centred.paste(mask, (ox, oy))

    grad = Image.new("RGB", (W, W))
    gd = ImageDraw.Draw(grad)
    for yy in range(W):
        t = yy / max(1, W - 1)
        gd.line([(0, yy), (W, yy)], fill=lerp(GOLD_TOP, GOLD_MID, t * 2) if t < 0.5 else lerp(GOLD_MID, GOLD_BOT, (t - 0.5) * 2))
    out = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    out.paste(grad, (0, 0), centred)
    # 글자 아래 옅은 그림자로 두께감
    sh = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    sh.paste((14, 8, 26, 130), (0, round(W * 0.009)), centred.filter(ImageFilter.GaussianBlur(W * 0.010)))
    out = Image.alpha_composite(sh, out)
    return out.resize((size, size), Image.LANCZOS)


def ring(img, ratio=0.075, width=0.0035, alpha=86, radius=0.155):
    size = img.size[0]
    ss = 4
    ov = Image.new("RGBA", (size * ss, size * ss), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    inset = size * ss * ratio
    d.rounded_rectangle(
        [inset, inset, size * ss - inset - 1, size * ss - inset - 1],
        radius=round(size * ss * radius), outline=(220, 190, 130, alpha),
        width=max(1, round(size * ss * width)),
    )
    return Image.alpha_composite(img.convert("RGBA"), ov.resize((size, size), Image.LANCZOS))


def rounded(img, radius_ratio=0.2225):
    size = img.size[0]
    ss = 4
    m = Image.new("L", (size * ss, size * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle(
        [0, 0, size * ss - 1, size * ss - 1], radius=round(size * ss * radius_ratio), fill=255
    )
    m = m.resize((size, size), Image.LANCZOS)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(img.convert("RGBA"), (0, 0), m)
    return out


def build(size, maskable=False):
    art = bg(size).convert("RGBA")
    art = Image.alpha_composite(art, gold_layer(size, 0.86 if maskable else 1.0))
    if maskable:
        return art      # maskable 은 잘려도 되도록 풀블리드 · 테두리 없이
    art = ring(art, ratio=0.072, radius=0.15, alpha=92)
    return rounded(art)


if __name__ == "__main__":
    build(192).save(f"{OUT}/icon-192.png")
    build(512).save(f"{OUT}/icon-512.png")
    build(512, maskable=True).save(f"{OUT}/icon-maskable-512.png")
    build(180).save(f"{OUT}/apple-touch-icon.png")
    print("ok")
