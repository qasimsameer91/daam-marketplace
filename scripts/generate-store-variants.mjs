#!/usr/bin/env node
/**
 * Build lib/mock/daam-store-variants.ts (colours + RAM/storage variants for every Daam Store
 * phone) and VARIANT-PRICES-REPORT.md.
 *
 * Sources, all already on disk (nothing is fetched here):
 *   - lib/mock/daam-store-specs.ts           spec "colors", "ram", "storage" (priceoye.pk)
 *   - data/market-prices/priceoye-*.json     PriceOye variants + market price per variant
 *   - data/store-variants/priceoye-variants-*.json  colour swatches + variant labels read from
 *                                            the PriceOye product pages (fetch_priceoye_variants.py)
 *   - the phone's own name ("Galaxy S24 Ultra (12GB-1TB)")
 *
 * Nothing is guessed: a phone with no stated colour or variant gets none. No store price is
 * changed or created; the report only lists PriceOye market prices for the owner.
 *
 * Run: node --experimental-strip-types scripts/generate-store-variants.mjs && pnpm exec prettier --write lib/mock/daam-store-variants.ts VARIANT-PRICES-REPORT.md
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DAAM_PHONES } from "../lib/mock/daam-catalog.ts";
import { DAAM_COMING_SOON } from "../lib/mock/daam-coming-soon.ts";
import { DAAM_STORE_SPECS } from "../lib/mock/daam-store-specs.ts";
import {
  colorHexFor,
  dedupeVariants,
  familyName,
  matchPricedVariant,
  parseColors,
  parseNameVariant,
  parseRamSpec,
  parseStorageSpec,
  parseVariantLabel,
  sameColor,
  variantKey,
  variantLabel,
  variantsFromSpec,
} from "../lib/store/variants.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MARKET_FILE = "data/market-prices/priceoye-2026-12-26.json";
const PAGES_FILE = "data/store-variants/priceoye-variants-2026-12-29.json";

const market = new Map(
  JSON.parse(readFileSync(join(ROOT, MARKET_FILE), "utf8")).map((m) => [m.daamName, m]),
);
const pages = JSON.parse(readFileSync(join(ROOT, PAGES_FILE), "utf8"));

/** @type {{name: string, price: number, status: "in_stock" | "coming_soon" | "discontinued"}[]} */
const phones = [
  ...DAAM_PHONES.map((p) => ({
    name: p.name,
    price: p.price,
    status: p.available ? "in_stock" : "discontinued",
  })),
  ...DAAM_COMING_SOON.map((p) => ({ name: p.name, price: p.price ?? 0, status: "coming_soon" })),
];

/** Variants a single phone's own sources state, with PriceOye market prices by key. */
function ownVariants(name) {
  const spec = DAAM_STORE_SPECS[name] ?? {};
  const m = market.get(name);
  const page = pages[name];
  const marketByKey = new Map();
  const po = [];
  for (const v of m?.allVariants ?? []) {
    const parsed = parseVariantLabel(v.variant);
    if (!parsed) continue;
    po.push(parsed);
    if (v.pricePkr > 0) marketByKey.set(variantKey(parsed), v.pricePkr);
  }
  for (const label of page?.variants ?? []) {
    const parsed = parseVariantLabel(label);
    if (parsed) po.push(parsed);
  }
  const named = parseNameVariant(name);
  if (named) po.push(named);

  // A PriceOye label without RAM ("64GB") takes the spec's RAM when the spec names exactly one.
  const specRam = parseRamSpec(spec.ram);
  const singleRam = specRam.pairs.length === 0 && specRam.ram.length === 1 ? specRam.ram[0] : null;
  const filled = po.map((v) =>
    v.ram === null && singleRam !== null && v.storage > singleRam ? { ...v, ram: singleRam } : v,
  );
  for (const v of filled) {
    const bare = variantKey({ ram: null, storage: v.storage });
    if (v.ram !== null && marketByKey.has(bare) && !marketByKey.has(variantKey(v)))
      marketByKey.set(variantKey(v), marketByKey.get(bare));
  }

  // Spec rows add storage sizes PriceOye doesn't list. At a storage PriceOye already pairs, a
  // spec row is added only when the spec names several RAM sizes for that one storage.
  const fromSpec = variantsFromSpec(spec.ram, spec.storage);
  const specStorages = parseStorageSpec(spec.storage).storage;
  const multiRamOneStorage = specRam.ram.length > 1 && specStorages.length === 1;
  const covered = new Set(filled.filter((v) => v.ram !== null).map((v) => v.storage));
  const extra = fromSpec.filter(
    (v) => !covered.has(v.storage) || (multiRamOneStorage && v.ram !== null),
  );

  const variants = dedupeVariants([...filled, ...extra]).map((v) => {
    const price = marketByKey.get(variantKey(v));
    return price ? { ...v, market: price } : { ...v };
  });
  return variants;
}

function colorsFor(name) {
  const spec = DAAM_STORE_SPECS[name] ?? {};
  const page = pages[name];
  const names = parseColors(spec.colors);
  for (const c of page?.colors ?? []) {
    if (!names.some((n) => sameColor(n, c.name))) names.push(...parseColors(c.name));
  }
  return names.map((n) => {
    const fromPage = page?.colors?.find((c) => sameColor(c.name, n))?.hex ?? null;
    return { name: n, hex: fromPage ?? colorHexFor(n) };
  });
}

/* ---- Build ---- */

const own = new Map(phones.map((p) => [p.name, ownVariants(p.name)]));
const priced = new Map(
  phones.map((p) => [p.name, matchPricedVariant(p.name, own.get(p.name) ?? [])]),
);

// Families: "Galaxy S24 Ultra", "Galaxy S24 Ultra (12GB-1TB)", … share one picker; each variant
// that is its own store listing points at that listing.
const families = new Map();
for (const p of phones) {
  const fam = familyName(p.name).toLowerCase();
  if (!families.has(fam)) families.set(fam, []);
  families.get(fam).push(p.name);
}

const out = {};
for (const p of phones) {
  const members = families.get(familyName(p.name).toLowerCase()) ?? [p.name];
  const isFamily = members.length > 1 && members.some((n) => parseNameVariant(n));
  let variants = own.get(p.name) ?? [];
  let colors = colorsFor(p.name);
  if (isFamily) {
    const byKey = new Map();
    for (const n of [p.name, ...members.filter((x) => x !== p.name)]) {
      for (const v of own.get(n) ?? []) {
        const k = variantKey(v);
        const prev = byKey.get(k);
        if (!prev) byKey.set(k, { ...v });
        else if (prev.market === undefined && v.market !== undefined) prev.market = v.market;
      }
      for (const c of colorsFor(n))
        if (!colors.some((x) => sameColor(x.name, c.name))) colors.push(c);
    }
    variants = dedupeVariants([...byKey.values()]);
    const claimed = new Map();
    for (const n of members) {
      const k = priced.get(n);
      if (!k) continue;
      claimed.set(k, claimed.has(k) ? null : n);
    }
    variants = variants.map((v) => {
      const owner = claimed.get(variantKey(v));
      return owner && owner !== p.name ? { ...v, sibling: owner } : v;
    });
  }
  const pricedKey = priced.get(p.name) ?? null;
  const entry = {};
  if (colors.length > 0) entry.colors = colors;
  if (variants.length > 0) {
    entry.variants = variants.map((v) => {
      const row = { ram: v.ram, storage: v.storage };
      if (v.market !== undefined) row.market = v.market;
      if (v.sibling) row.sibling = v.sibling;
      return row;
    });
    entry.priced = pricedKey;
  }
  if (entry.colors || entry.variants) out[p.name] = entry;
}

/* ---- Write the data file ---- */

const header = `// AUTO-GENERATED by scripts/generate-store-variants.mjs; regenerate, don't hand-edit.
// Colours and RAM/storage variants for each Daam Store phone, keyed by the exact phone name.
// Sources: priceoye.pk product pages (spec colours/RAM/storage, colour swatches, variant list)
// and the phone's own name. Values are copied as stated, never guessed; a phone with no stated
// colour or variant has none. \`market\` is the PriceOye market price for that variant
// (${MARKET_FILE}): reference only, never a store price. \`priced\` is the variant the store's
// single listed price belongs to. \`sibling\` names another store listing that is that variant.
export interface StoreVariantRow {
  ram: number | null;
  storage: number;
  market?: number;
  sibling?: string;
}

export interface StoreVariantData {
  colors?: { name: string; hex: string | null }[];
  variants?: StoreVariantRow[];
  priced?: string | null;
}

export const DAAM_STORE_VARIANTS: Record<string, StoreVariantData> = ${JSON.stringify(out, null, 2)};
`;
writeFileSync(join(ROOT, "lib/mock/daam-store-variants.ts"), header);

/* ---- Coverage + report ---- */

const pct = (n, d) => `${n}/${d}`;
const stats = {};
for (const status of ["in_stock", "coming_soon", "discontinued"]) {
  const list = phones.filter((p) => p.status === status);
  stats[status] = {
    total: list.length,
    colors: list.filter((p) => out[p.name]?.colors?.length).length,
    variants: list.filter((p) => out[p.name]?.variants?.length).length,
    multi: list.filter((p) => (out[p.name]?.variants?.length ?? 0) > 1).length,
  };
}
console.log(JSON.stringify(stats, null, 2));

const fmt = (n) => `Rs ${n.toLocaleString("en-US")}`;
const multi = phones.filter(
  (p) => p.status === "in_stock" && (out[p.name]?.variants?.length ?? 0) > 1,
);
const storePrice = new Map(phones.map((p) => [p.name, p]));
const lines = [
  "# Daam Store: variant prices report",
  "",
  `Generated by \`scripts/generate-store-variants.mjs\` on 2026-12-29. Nothing in this report has been applied to the store.`,
  "",
  "Each in-stock store phone that has more than one RAM/storage variant is listed below. The store has one price per phone; it was matched to one variant by this rule: the variant named in the phone name if there is one, otherwise the cheapest variant by PriceOye market price (or the smallest variant when PriceOye doesn't price every variant). On the product page the other variants show 'price for this variant coming soon' and can't be added to the cart, unless the variant is its own store listing (then the pill opens that listing).",
  "",
  `Market prices are PriceOye's (${MARKET_FILE}, fetched 26 Dec 2026). They are for reference only: setting per-variant store prices is the owner's call.`,
  "",
  `Coverage: ${pct(stats.in_stock.colors, stats.in_stock.total)} in-stock phones have colours, ${pct(stats.in_stock.variants, stats.in_stock.total)} have at least one variant, ${multi.length} have more than one. Coming soon: ${stats.coming_soon.colors} colours, ${stats.coming_soon.multi} with more than one variant (of ${stats.coming_soon.total}).`,
  "",
  `Phones flagged with ⚠ have another variant whose market price is closer to the current store price than the matched variant's. Worth a look.`,
  "",
];
for (const p of multi) {
  const e = out[p.name];
  const matched = e.variants.find((v) => variantKey(v) === e.priced);
  let closest = null;
  for (const v of e.variants) {
    if (v.market === undefined) continue;
    if (!closest || Math.abs(v.market - p.price) < Math.abs(closest.market - p.price)) closest = v;
  }
  const warn =
    closest && matched && variantKey(closest) !== e.priced && matched.market !== undefined
      ? ` ⚠ closest market price: ${variantLabel(closest)}`
      : "";
  lines.push(`## ${p.name}`, "");
  lines.push(
    `Store price ${fmt(p.price)} matched to **${matched ? variantLabel(matched) : "?"}**.${warn}`,
    "",
  );
  lines.push("| Variant | PriceOye market price | Store |", "| --- | --- | --- |");
  for (const v of e.variants) {
    const k = variantKey(v);
    let store = "price coming soon";
    if (k === e.priced) store = `${fmt(p.price)} (current price)`;
    else if (v.sibling) {
      const s = storePrice.get(v.sibling);
      store =
        s && s.status === "in_stock"
          ? `own listing: ${v.sibling}, ${fmt(s.price)}`
          : `own listing: ${v.sibling} (not in stock)`;
    }
    lines.push(
      `| ${variantLabel(v)} | ${v.market !== undefined ? fmt(v.market) : "not listed"} | ${store} |`,
    );
  }
  lines.push("");
}

const noData = phones.filter((p) => p.status === "in_stock" && !out[p.name]);
lines.push(
  "## In-stock phones with no colour or variant source",
  "",
  "No PriceOye page matches these names (gsmarena and whatmobile were not reachable), so they show no picker:",
  "",
  ...noData.map((p) => `- ${p.name}`),
  "",
);
writeFileSync(join(ROOT, "VARIANT-PRICES-REPORT.md"), lines.join("\n"));
console.log(`report: ${multi.length} phones; no data: ${noData.length}`);
