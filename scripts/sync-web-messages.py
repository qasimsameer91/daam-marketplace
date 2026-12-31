#!/usr/bin/env python3
"""Copies the website's own copy (next-intl messages) into the app, so every heading, label and
button reads exactly as on the website. Dev-only; run after the website's copy changes.

    python3 scripts/sync-web-messages.py <pakfon website repo> [<older repo for missing namespaces>]

Writes src/lib/i18n/web.en.json and web.ur.json (used as `w.<Namespace>.<key>` in t()).
"""
import json
import os
import re
import sys

NAMESPACES = [
    "Landing", "DaamStore", "StoreMotion", "StoreLaptops", "StorePc", "Sections", "SectionFilters",
    "SectionProduct", "LaptopsHome", "PcHome", "Redesign", "Shell", "Market", "Home", "Common",
    "Pta", "Condition", "Battery", "DaamMeter", "Verified", "Price", "ListingCard", "Listing",
    "Spec", "DaamHome", "BoxPacked", "Brands", "Ap", "Empty", "Offer", "StoreCompare",
]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def rebrand(v):
    if isinstance(v, dict):
        return {k: rebrand(x) for k, x in v.items()}
    if isinstance(v, str):
        v = re.sub(r"\bDaam\b", "Pakfon", v)
        v = v.replace("دام سٹور", "پاکفون سٹور").replace("دام اسٹور", "پاکفون اسٹور")
        return v
    return v


def main():
    src = sys.argv[1]
    old = sys.argv[2] if len(sys.argv) > 2 else None
    for loc in ("en", "ur"):
        new = json.load(open(os.path.join(src, "messages", f"{loc}.json"), encoding="utf-8"))
        prev = json.load(open(os.path.join(old, "messages", f"{loc}.json"), encoding="utf-8")) if old else {}
        out = {}
        for ns in NAMESPACES:
            if ns in new:
                out[ns] = new[ns]
            elif ns in prev:
                out[ns] = prev[ns]
        out = rebrand(out)
        path = os.path.join(ROOT, "src", "lib", "i18n", f"web.{loc}.json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump(out, f, ensure_ascii=False, indent=1, sort_keys=True)
            f.write("\n")
        print(path, sum(len(v) for v in out.values()), "strings")


if __name__ == "__main__":
    main()
