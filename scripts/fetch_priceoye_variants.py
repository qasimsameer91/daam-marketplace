#!/usr/bin/env python3
"""Fetch colour swatches and storage/RAM variants from priceoye.pk product pages.

Input : /tmp/daam-dump.json-style data is not needed; reads the PriceOye market file
        (data/market-prices/priceoye-*.json) for the product URL of each Daam phone and the
        Daam catalogue names passed via --names (one per line).
Output: data/store-variants/priceoye-variants-<date>.json
        { daamName: { url, title, colors: [{name, hex|null}], variants: [label], fetchedAt } }

Only values a page states are recorded. A page whose product title doesn't match the PriceOye
name recorded for that phone is skipped. Run with `python3 -I`.
Usage:
  python3 -I scripts/fetch_priceoye_variants.py --names names.txt --cache /tmp/po-cache \
      --out data/store-variants/priceoye-variants-2026-12-29.json
"""
import argparse
import hashlib
import html
import json
import os
import re
import subprocess
import sys
import time
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def fetch(url: str, cache: str) -> str | None:
    key = hashlib.sha1(url.encode()).hexdigest()
    path = os.path.join(cache, key + ".html")
    if os.path.exists(path) and os.path.getsize(path) > 1000:
        with open(path, encoding="utf-8", errors="replace") as f:
            return f.read()
    for attempt in range(3):
        r = subprocess.run(
            ["curl", "-s", "-L", "--max-time", "30", "-o", path, "-w", "%{http_code}", url],
            capture_output=True,
            text=True,
        )
        code = r.stdout.strip()
        if code == "200":
            time.sleep(0.4)
            with open(path, encoding="utf-8", errors="replace") as f:
                return f.read()
        if code == "404":
            break
        time.sleep(2 + attempt * 3)
    if os.path.exists(path):
        os.remove(path)
    return None


def clean(s: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def parse(page: str) -> dict:
    title_m = re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S)
    title = clean(re.sub(r"<[^>]+>", "", title_m.group(1))) if title_m else ""
    title = re.sub(r"^Buy\s+", "", title)
    title = re.sub(r"\s+Price in Pakistan.*$", "", title)
    # Swatch colours from the page's own inline style: .product-color-image-thumbnail.<key> ... {background-color: #hex}
    hex_by_key: dict[str, str] = {}
    for m in re.finditer(
        r"\.product-color-image-thumbnail\.([A-Za-z0-9_\-]+)\s+\.product-color-image\s+\.color-box\{background-color:([^}]*)\}",
        page,
    ):
        hx = re.search(r"#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})\b", m.group(2))
        if hx:
            hex_by_key[m.group(1)] = "#" + hx.group(1).upper()
    colors = []
    seen = set()
    color_block = re.search(r'<div class="h4">Colors</div>\s*<ul class="colors">(.*?)</ul>', page, re.S)
    if color_block:
        for m in re.finditer(
            r'data-vars-location="flavorColor" data-vars-value="([^"]*)".*?<div class="color-name">([^<]*)</div>',
            color_block.group(1),
            re.S,
        ):
            key, name = m.group(1), clean(m.group(2))
            if not name or name.lower() in seen:
                continue
            seen.add(name.lower())
            colors.append({"name": name, "hex": hex_by_key.get(key)})
    variants = []
    size_block = re.search(r'<div class="h4">Storage</div>\s*<ul class="sizes colors">(.*?)</ul>', page, re.S)
    if size_block:
        for m in re.finditer(r'data-vars-location="storage"[^>]*>(?:<!---->)*<span[^>]*>([^<]*)</span>', size_block.group(1)):
            label = clean(m.group(1))
            if label and label not in variants:
                variants.append(label)
    return {"title": title, "colors": colors, "variants": variants}


def norm(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", s.lower())


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--names", required=True)
    ap.add_argument("--market", default=os.path.join(ROOT, "data/market-prices/priceoye-2026-12-26.json"))
    ap.add_argument("--cache", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    os.makedirs(a.cache, exist_ok=True)
    with open(a.market, encoding="utf-8") as f:
        market = {x["daamName"]: x for x in json.load(f)}
    with open(a.names, encoding="utf-8") as f:
        names = [line.rstrip("\n") for line in f if line.strip()]
    out: dict = {}
    if os.path.exists(a.out):
        with open(a.out, encoding="utf-8") as f:
            out = json.load(f)
    skipped = []
    for i, name in enumerate(names):
        if name in out:
            continue
        m = market.get(name)
        if not m or not m.get("url"):
            skipped.append((name, "no PriceOye URL on record"))
            continue
        page = fetch(m["url"], a.cache)
        if page is None:
            skipped.append((name, "page not fetched"))
            continue
        p = parse(page)
        if norm(p["title"]) != norm(m.get("priceoyeName", "")):
            skipped.append((name, f"title {p['title']!r} != {m.get('priceoyeName')!r}"))
            continue
        out[name] = {
            "url": m["url"],
            "title": p["title"],
            "colors": p["colors"],
            "variants": p["variants"],
            "fetchedAt": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
        }
        if i % 25 == 0:
            print(f"{i}/{len(names)} {name}: {len(p['colors'])} colours, {len(p['variants'])} variants", flush=True)
            with open(a.out, "w", encoding="utf-8") as f:
                json.dump(out, f, ensure_ascii=False, indent=1, sort_keys=True)
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1, sort_keys=True)
    print(f"done: {len(out)} pages; skipped {len(skipped)}")
    for s in skipped:
        print("  skip:", s[0], "-", s[1])
    return 0


if __name__ == "__main__":
    sys.exit(main())
