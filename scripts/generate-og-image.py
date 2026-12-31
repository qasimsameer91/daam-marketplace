#!/usr/bin/env python3
"""Generate public/og-image.png (1200x630), the default social share card for Pakfon.

Dark brand ground (--color-night from app/globals.css), the Pakfon icon
(public/brand/pakfon-icon-1024.png), the wordmark "Pakfon" and the tagline
"Sahi phone. Sahi daam.". Colours are read from the design tokens in app/globals.css so
the card follows the site. Fonts: the site's display face (Bricolage Grotesque) and UI face
(Inter) when PIL can find them, else a clean system sans.

Usage (from the repo root):
    python3 scripts/generate-og-image.py [--out public/og-image.png]
    python3 scripts/generate-og-image.py --display-font /path/BricolageGrotesque-Bold.ttf

Needs Pillow only (no npm dependency).
"""

from __future__ import annotations

import argparse
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
WIDTH, HEIGHT = 1200, 630
WORDMARK = "Pakfon"
TAGLINE = "Sahi phone. Sahi daam."
SUBLINE = "New & used phones in Pakistan, PTA status upfront"

# Searched in order; the first one PIL can open is used.
DISPLAY_FONTS = [
    "/usr/share/fonts/truetype/bricolage/BricolageGrotesque-Bold.ttf",
    "/mnt/skills/examples/canvas-design/canvas-fonts/BricolageGrotesque-Bold.ttf",
    "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]
TEXT_FONTS = [
    "/usr/share/fonts/opentype/inter/Inter-Medium.otf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]

FALLBACK_TOKENS = {
    "night": "#1a0912",
    "night-surface": "#3a1826",
    "night-text": "#f4efe4",
    "lime": "#d8f500",
}


def read_tokens() -> dict[str, str]:
    """Colour tokens from app/globals.css (`--color-<name>: #hex`), with safe fallbacks."""
    tokens = dict(FALLBACK_TOKENS)
    css = ROOT / "app" / "globals.css"
    if css.exists():
        for name, value in re.findall(r"--color-([a-z-]+):\s*(#[0-9a-fA-F]{6})", css.read_text()):
            if name in tokens:
                tokens[name] = value
    return tokens


def hex_rgb(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    return int(value[0:2], 16), int(value[2:4], 16), int(value[4:6], 16)


def load_font(candidates: list[str], size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for path in candidates:
        if Path(path).exists():
            try:
                return ImageFont.truetype(path, size)
            except OSError:
                continue
    return ImageFont.load_default(size=size)


def rounded_icon(src: Path, size: int, radius: int) -> Image.Image:
    icon = Image.open(src).convert("RGBA").resize((size, size), Image.Resampling.LANCZOS)
    mask = Image.new("L", (size * 4, size * 4), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, size * 4 - 1, size * 4 - 1), radius=radius * 4, fill=255
    )
    mask = mask.resize((size, size), Image.Resampling.LANCZOS)
    icon.putalpha(mask)
    return icon


def build(out: Path, display_font: str | None, text_font: str | None) -> None:
    tokens = read_tokens()
    night = hex_rgb(tokens["night"])
    surface = hex_rgb(tokens["night-surface"])
    text = hex_rgb(tokens["night-text"])
    lime = hex_rgb(tokens["lime"])

    # Ground: night, with a soft night-surface glow behind the icon (drawn at 1/4 and scaled up).
    card = Image.new("RGB", (WIDTH, HEIGHT), night)
    glow = Image.new("L", (WIDTH // 4, HEIGHT // 4), 0)
    gd = ImageDraw.Draw(glow)
    cx, cy, r = 236 // 4, HEIGHT // 8, 150
    for i in range(r, 0, -1):
        gd.ellipse((cx - i, cy - i, cx + i, cy + i), fill=int(150 * (1 - i / r) ** 1.6))
    glow = glow.resize((WIDTH, HEIGHT), Image.Resampling.BICUBIC)
    card = Image.composite(Image.new("RGB", (WIDTH, HEIGHT), surface), card, glow)

    # Icon tile.
    icon_size = 280
    icon = rounded_icon(ROOT / "public" / "brand" / "pakfon-icon-1024.png", icon_size, 56)
    icon_x, icon_y = 96, (HEIGHT - icon_size) // 2
    card.paste(icon, (icon_x, icon_y), icon)

    draw = ImageDraw.Draw(card)
    display = [display_font] if display_font else DISPLAY_FONTS
    body = [text_font] if text_font else TEXT_FONTS
    f_word = load_font(display, 132)
    f_tag = load_font(display, 50)
    f_sub = load_font(body, 26)

    x = icon_x + icon_size + 64
    # Vertical layout: wordmark, lime rule, tagline, subline — centred on the icon.
    word_box = draw.textbbox((0, 0), WORDMARK, font=f_word)
    tag_box = draw.textbbox((0, 0), TAGLINE, font=f_tag)
    sub_box = draw.textbbox((0, 0), SUBLINE, font=f_sub)
    word_h = word_box[3] - word_box[1]
    tag_h = tag_box[3] - tag_box[1]
    sub_h = sub_box[3] - sub_box[1]
    gap_rule, rule_h, gap_tag, gap_sub = 26, 8, 30, 22
    total = word_h + gap_rule + rule_h + gap_tag + tag_h + gap_sub + sub_h
    y = (HEIGHT - total) // 2

    draw.text((x, y - word_box[1]), WORDMARK, font=f_word, fill=text)
    y += word_h + gap_rule
    draw.rounded_rectangle((x + 4, y, x + 4 + 96, y + rule_h), radius=4, fill=lime)
    y += rule_h + gap_tag
    draw.text((x, y - tag_box[1]), TAGLINE, font=f_tag, fill=text)
    y += tag_h + gap_sub
    muted = tuple(int(t * 0.72 + n * 0.28) for t, n in zip(text, night))
    draw.text((x, y - sub_box[1]), SUBLINE, font=f_sub, fill=muted)

    right = x + max(word_box[2], tag_box[2], sub_box[2])
    if right > WIDTH - 40:
        raise SystemExit(f"text overflows the card ({right}px > {WIDTH - 40}px); use smaller fonts")

    out.parent.mkdir(parents=True, exist_ok=True)
    card.save(out, "PNG", optimize=True)
    print(f"wrote {out.relative_to(ROOT) if out.is_relative_to(ROOT) else out} ({WIDTH}x{HEIGHT})")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--out", type=Path, default=ROOT / "public" / "og-image.png")
    parser.add_argument("--display-font", help="TTF/OTF for the wordmark and tagline")
    parser.add_argument("--text-font", help="TTF/OTF for the subline")
    args = parser.parse_args()
    build(args.out.resolve(), args.display_font, args.text_font)


if __name__ == "__main__":
    main()
