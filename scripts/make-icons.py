#!/usr/bin/env python3
"""App icon, Android adaptive icon (foreground/background/monochrome), splash and favicon from
the approved Pakfon "P" symbol (assets/brand/pakfon-icon-1024.png, copied from the website's
public/brand/). Do not redesign the symbol.

    python3 scripts/make-icons.py
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
A = ROOT / "assets"
src = Image.open(A / "brand" / "pakfon-icon-1024.png").convert("RGB")
bg = src.getpixel((10, 10))  # the symbol's own black ground (#090909)

src.save(A / "icon.png")
src.resize((48, 48), Image.LANCZOS).save(A / "favicon.png")
Image.new("RGB", (1024, 1024), bg).save(A / "android-icon-background.png")

# Adaptive foreground: the symbol inside the 66% safe zone; its black square blends into the ground.
fg = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
fg.paste(src.resize((680, 680), Image.LANCZOS).convert("RGBA"), (172, 172))
fg.save(A / "android-icon-foreground.png")

# Monochrome (themed icons): the light parts of the symbol as a white silhouette.
mask = src.convert("L").point(lambda v: 255 if v > 60 else 0)
mono = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
mono.paste(Image.new("RGBA", (1024, 1024), (255, 255, 255, 255)), (0, 0), mask)
mono = mono.resize((680, 680), Image.LANCZOS)
out = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
out.paste(mono, (172, 172), mono)
out.save(A / "android-icon-monochrome.png")

src.resize((512, 512), Image.LANCZOS).save(A / "splash-icon.png")
print("ground", "#%02X%02X%02X" % bg)
