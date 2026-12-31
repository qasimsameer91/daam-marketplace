#!/usr/bin/env python3
"""Side-by-side comparison images: website (left) vs app (right), dev-only.

    python3 scripts/compare.py [name ...]

Reads screenshots/web-ref/<name>.png and screenshots/app-long/<name>.png (both 2x, 390 CSS px
wide), scales them to 1x and writes screenshots/compare/<name>-NN.png, each covering SEG CSS px
of page height, with a header row naming each side.
"""
import os
import sys

from PIL import Image, ImageDraw

Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(ROOT, "screenshots", "web-ref")
APP = os.path.join(ROOT, "screenshots", "app-long")
OUT = os.path.join(ROOT, "screenshots", "compare")
SEG = int(os.environ.get("SEG", "1600"))
GAP = 16
HEAD = 28


def load(p):
    im = Image.open(p).convert("RGB")
    return im.resize((im.width // 2, im.height // 2), Image.LANCZOS)


def main(names):
    os.makedirs(OUT, exist_ok=True)
    if not names:
        names = sorted(f[:-4] for f in os.listdir(APP) if f.endswith(".png") and not f.endswith("-top.png"))
    for name in names:
        wp, ap = os.path.join(WEB, name + ".png"), os.path.join(APP, name + ".png")
        if not (os.path.exists(wp) and os.path.exists(ap)):
            print("skip", name)
            continue
        for old in os.listdir(OUT):
            if old.startswith(name + "-"):
                os.remove(os.path.join(OUT, old))
        w, a = load(wp), load(ap)
        h = max(w.height, a.height)
        n = (h + SEG - 1) // SEG
        for i in range(n):
            y0 = i * SEG
            canvas = Image.new("RGB", (390 * 2 + GAP, SEG + HEAD), (255, 0, 80))
            d = ImageDraw.Draw(canvas)
            d.rectangle((0, 0, canvas.width, HEAD), fill=(20, 20, 20))
            d.text((8, 8), f"WEBSITE  {name}  y={y0}", fill=(255, 255, 255))
            d.text((390 + GAP + 8, 8), f"APP  {name}  y={y0}", fill=(216, 245, 0))
            for k, im in enumerate((w, a)):
                if y0 < im.height:
                    part = im.crop((0, y0, 390, min(im.height, y0 + SEG)))
                    canvas.paste(part, (k * (390 + GAP), HEAD))
            canvas.save(os.path.join(OUT, f"{name}-{i + 1:02d}.png"))
        print(f"{name}: {n} images (web {w.height}px, app {a.height}px)")


if __name__ == "__main__":
    main(sys.argv[1:])
