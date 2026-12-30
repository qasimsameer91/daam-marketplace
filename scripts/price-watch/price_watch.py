#!/usr/bin/env python3
"""Daam PC parts price watch.

Reads every shop link in data/pc-parts/catalogue.json, takes the lowest in-stock shop price as
the market price, adds Daam's margin and rewrites lib/mock/daam-pc-parts.ts.

Margin (data/pc-parts/config.json):
  margin_percent = null  -> owner's fixed margin tiers (TIERS below)
  margin_percent = 30    -> market price + 30%, rounded up to `round_to`

Safety:
  - A price that moves more than `max_jump_percent` in one run is NOT applied; it is listed in the
    report for a person to check (it is usually a shop typo or a page that changed layout).
  - An item with no in-stock shop is marked out of stock, never deleted.
  - Shops that fail to load keep their last price for this run.

Usage:
  python3 scripts/price-watch/price_watch.py            # check shops, update files, write report
  python3 scripts/price-watch/price_watch.py --dry-run  # check shops, print report only
  python3 scripts/price-watch/price_watch.py --offline  # no network: only re-apply margin + rebuild

Standard library only.
"""

from __future__ import annotations

import argparse
import html
import json
import math
import re
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CATALOGUE = ROOT / "data/pc-parts/catalogue.json"
CONFIG = ROOT / "data/pc-parts/config.json"
REPORT = ROOT / "data/pc-parts/last-report.md"
TS_OUT = ROOT / "lib/mock/daam-pc-parts.ts"

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"

# Owner's margin tiers (25 Dec 2026): (from this market price, add Rs).
TIERS = [
    (600000, 37500), (500000, 30000), (400000, 25000), (300000, 22000), (250000, 16000),
    (200000, 14000), (150000, 12500), (90000, 11000), (60000, 7000), (50000, 6000),
    (40000, 5000), (30000, 4000), (20000, 3000), (10000, 2000), (0, 1500),
]


def tier_margin(market: int) -> int:
    for limit, add in TIERS:
        if market >= limit:
            return add
    return TIERS[-1][1]


def daam_price(market: int, cfg: dict) -> int:
    step = int(cfg.get("round_to") or 100)

    def up(value: float) -> int:
        return int(math.ceil(value / step) * step)

    pct = cfg.get("margin_percent")
    if pct is not None:
        return up(market * (1 + float(pct) / 100))
    # Percentage bands for pricier parts (owner, 30 Dec 2026); below the first band, fixed tiers.
    for band in sorted(cfg.get("percent_tiers") or [], key=lambda b: -b["from"]):
        if market >= band["from"]:
            return up(market * (1 + float(band["percent"]) / 100))
    return market + tier_margin(market)


# ---------- reading a shop page ----------

def fetch(url: str, tries: int = 2) -> str | None:
    for attempt in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en"})
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read().decode("utf-8", "ignore")
        except Exception:
            time.sleep(2 * (attempt + 1))
    return None


def _offers_from_ld(node, out: list):
    if isinstance(node, list):
        for n in node:
            _offers_from_ld(n, out)
    elif isinstance(node, dict):
        t = node.get("@type")
        types = t if isinstance(t, list) else [t]
        if "Offer" in types or "AggregateOffer" in types:
            out.append(node)
        for v in node.values():
            if isinstance(v, (dict, list)):
                _offers_from_ld(v, out)


def read_offer(page: str) -> tuple[int | None, bool | None]:
    """(price, in_stock) from the page's schema.org JSON-LD. (None, None) if unreadable."""
    offers: list = []
    for block in re.findall(r'<script[^>]+application/ld\+json[^>]*>(.*?)</script>', page, re.S | re.I):
        try:
            _offers_from_ld(json.loads(html.unescape(block.strip())), offers)
        except Exception:
            continue
    best: tuple[int | None, bool | None] = (None, None)
    for o in offers:
        raw = o.get("price") or o.get("lowPrice")
        if raw in (None, ""):
            continue
        try:
            price = int(round(float(str(raw).replace(",", ""))))
        except ValueError:
            continue
        if price < 500:
            continue
        avail = str(o.get("availability", "")).lower()
        in_stock = None if not avail else ("instock" in avail or "in_stock" in avail or "limitedavailability" in avail)
        if best[0] is None or (in_stock and not best[1]):
            best = (price, in_stock)
    return best


# ---------- main ----------

def check_item(item: dict) -> list[dict]:
    results = []
    for o in item["offers"]:
        page = fetch(o["url"])
        price, stock = read_offer(page) if page else (None, None)
        results.append({**o, "price": price, "in_stock": stock, "ok": page is not None and price is not None})
    return results


def ts_file(items: list[dict], updated: str) -> str:
    public = [
        {
            "slug": i["slug"], "name": i["name"], "brand": i["brand"], "category": i["category"],
            "series": i.get("series"), "price": i["price"], "available": i["available"], "specs": i["specs"],
        }
        for i in items
    ]
    return "\n".join([
        f"// Generated by scripts/price-watch/price_watch.py on {updated}. Do not edit by hand:",
        "// change data/pc-parts/catalogue.json or config.json and run the script.",
        "// Price = lowest in-stock price at Pakistani shops (Czone, eezepc, RB Tech) + Daam margin.",
        'export type PartCategory = "gpu" | "cpu" | "ram" | "ssd" | "motherboard" | "psu" | "monitor";',
        "export type StorePart = {",
        "  slug: string;",
        "  name: string;",
        "  brand: string;",
        "  category: PartCategory;",
        "  series: string | null;",
        "  price: number;",
        "  available: boolean;",
        "  specs: [string, string][];",
        "};",
        "export const DAAM_PC_PARTS: StorePart[] = " + json.dumps(public, ensure_ascii=False, indent=1) + ";",
        "",
    ])


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--offline", action="store_true")
    ap.add_argument("--limit", type=int, default=0, help="check only the first N items (testing)")
    args = ap.parse_args()

    cfg = json.loads(CONFIG.read_text())
    data = json.loads(CATALOGUE.read_text())
    items = data["items"]
    todo = items[: args.limit] if args.limit else items
    max_jump = float(cfg.get("max_jump_percent") or 30)

    checked: dict[str, list[dict]] = {}
    if not args.offline:
        with ThreadPoolExecutor(max_workers=6) as pool:
            for item, res in zip(todo, pool.map(check_item, todo)):
                checked[item["slug"]] = res

    changes, held, stock_changes, failed = [], [], [], 0
    for item in items:
        res = checked.get(item["slug"])
        if res is not None:
            failed += sum(1 for r in res if not r["ok"])
            readable = [r for r in res if r["ok"]]
            in_stock = [r["price"] for r in readable if r["in_stock"] is not False]
            if readable:
                available = bool(in_stock)
                if available != item["available"]:
                    stock_changes.append((item, available))
                item["available"] = available
                if in_stock:
                    market = min(in_stock)
                    old = item["market_price"]
                    jump = abs(market - old) / old * 100 if old else 0
                    if jump > max_jump:
                        held.append((item, old, market, jump))
                    elif market != old:
                        changes.append((item, old, market))
                        item["market_price"] = market
        new_price = daam_price(item["market_price"], cfg)
        item["price"] = new_price

    today = date.today().isoformat()
    lines = [f"# PC parts price watch — {today}", ""]
    if cfg.get("margin_percent") is not None:
        mode = f"market + {cfg['margin_percent']}%"
    elif cfg.get("percent_tiers"):
        bands = ", ".join(f"from Rs {b['from']:,} +{b['percent']}%" for b in cfg["percent_tiers"])
        mode = f"fixed tiers below the first band; {bands}"
    else:
        mode = "owner's margin tiers"
    lines += [f"Margin: {mode}. Items checked: {len(checked)} of {len(items)}. Shop pages that failed: {failed}.", ""]
    lines += [f"## Market price changes applied ({len(changes)})", ""]
    lines += [f"- {i['name']}: Rs {o:,} → Rs {n:,} (Daam Rs {i['price']:,})" for i, o, n in changes] or ["- none"]
    lines += ["", f"## Held for a person to check: jumped more than {max_jump:g}% ({len(held)})", ""]
    lines += [f"- {i['name']}: Rs {o:,} → Rs {n:,} ({j:.0f}%)" for i, o, n, j in held] or ["- none"]
    lines += ["", f"## Stock changes ({len(stock_changes)})", ""]
    lines += [f"- {i['name']}: {'back in stock' if a else 'out of stock'}" for i, a in stock_changes] or ["- none"]
    report = "\n".join(lines) + "\n"
    print(report)

    if args.dry_run:
        return 0
    data["updated"] = today
    CATALOGUE.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
    TS_OUT.write_text(ts_file(items, today))
    REPORT.write_text(report)
    return 0


if __name__ == "__main__":
    sys.exit(main())
