"""Placeholder Daam app icon + splash (ink background, lime price-tag mark with an ink "D").

The owner will supply final artwork; regenerate with:  python3 scripts/make-placeholder-icons.py
Uses Geist Bold from the bundled @expo-google-fonts/geist package (SIL OFL).
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
FONT = ROOT / "node_modules/@expo-google-fonts/geist/800ExtraBold/Geist_800ExtraBold.ttf"
INK = (29, 29, 31, 255)  # --color-ink #1d1d1f
LIME = (216, 245, 0, 255)  # --color-lime #d8f500


def tag(size: int, scale: float, fg=LIME, letter=INK, bg=None) -> Image.Image:
    """A price tag: rounded body with a clipped (cut) top-left corner and a hole, plus "D"."""
    img = Image.new("RGBA", (size, size), bg or (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    w = size * scale
    x0 = (size - w) / 2
    y0 = (size - w) / 2
    x1, y1 = x0 + w, y0 + w
    cut = w * 0.30
    r = w * 0.10
    d.rounded_rectangle([x0, y0, x1, y1], radius=r, fill=fg)
    # Clipped corner = brand motif.
    d.polygon([(x0 - 2, y0 - 2), (x0 + cut, y0 - 2), (x0 - 2, y0 + cut)], fill=bg or (0, 0, 0, 0))
    d.line([(x0 + cut, y0), (x0, y0 + cut)], fill=fg, width=1)
    hole = w * 0.075
    hx, hy = x0 + w * 0.30, y0 + w * 0.30
    d.ellipse([hx - hole, hy - hole, hx + hole, hy + hole], fill=bg or (0, 0, 0, 0))
    font = ImageFont.truetype(str(FONT), int(w * 0.62))
    tx, ty = x0 + w * 0.56, y0 + w * 0.58
    d.text((tx, ty), "D", font=font, fill=letter, anchor="mm")
    return img


def main() -> None:
    tag(1024, 0.62, bg=INK).save(ASSETS / "icon.png")
    # Android adaptive icon: foreground inside the 66% safe zone, solid ink background layer.
    tag(1024, 0.50).save(ASSETS / "android-icon-foreground.png")
    Image.new("RGBA", (1024, 1024), INK).save(ASSETS / "android-icon-background.png")
    tag(1024, 0.50, fg=(255, 255, 255, 255), letter=(0, 0, 0, 0)).save(
        ASSETS / "android-icon-monochrome.png"
    )
    tag(1024, 0.70).save(ASSETS / "splash-icon.png")
    tag(48, 0.80, bg=INK).save(ASSETS / "favicon.png")


if __name__ == "__main__":
    main()
