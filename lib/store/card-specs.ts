/**
 * The three key specs on a Daam Store phone card: storage, battery and screen size.
 *
 * `parseCardSpecs` is pure: it reads the messy priceoye.pk strings (`DAAM_STORE_SPECS`) and the
 * parsed variants (`DAAM_STORE_VARIANTS`) passed to it. A value that can't be read cleanly is
 * left out, never guessed. `cardSpecsFor` looks a phone up in the generated data; call it on the
 * server only (the spec table is large). Client components import the `CardSpecs` type only.
 */
import { DAAM_STORE_SPECS, type StoreSpecs } from "@/lib/mock/daam-store-specs";
import { DAAM_STORE_VARIANTS, type StoreVariantData } from "@/lib/mock/daam-store-variants";
import { formatSize, parseNameVariant, parseStorageSpec, variantKey } from "./variants";

export interface CardSpecs {
  /** "256GB", "1TB". */
  storage?: string;
  /** "5000 mAh". */
  battery?: string;
  /** `6.7"`. */
  screen?: string;
}

/**
 * Storage for the card: the variant the store's price belongs to, else the variant in the
 * phone's name, else the smallest variant, else the smallest size the spec page lists.
 */
export function cardStorage(
  name: string,
  storageRaw: string | undefined,
  variantData?: StoreVariantData,
): string | undefined {
  const rows = variantData?.variants ?? [];
  const priced = variantData?.priced
    ? rows.find((v) => variantKey(v) === variantData.priced)
    : undefined;
  if (priced) return formatSize(priced.storage);
  const named = parseNameVariant(name);
  if (named) return formatSize(named.storage);
  if (rows.length > 0) return formatSize(Math.min(...rows.map((v) => v.storage)));
  const listed = parseStorageSpec(storageRaw).storage;
  if (listed.length > 0) return formatSize(listed[0]!);
  // Feature phones: one plain size in MB ("16 MB", "4MB"), nothing else in the field.
  const mb = storageRaw?.trim().match(/^(\d{1,4})\s*mb$/i);
  return mb ? `${Number(mb[1])}MB` : undefined;
}

const MAH_RE = /(\d{1,2},\d{3}|\d{3,5})\s*mah/gi;

/**
 * "Non-removable Li-Po 5000 mAh battery", "3,000 mAh", "6000mAh (typ) 33W", "1750" → "5000 mAh".
 * Two capacities (rated + typical) → the typical one; "4000/5050 mAh" → nothing.
 */
export function cardBattery(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const s = raw.trim();
  if (/\d\s*\/\s*\d[\d,]*\s*mah/i.test(s)) return undefined;
  const matches = [...s.matchAll(MAH_RE)];
  // A capacity is "typical" when that word follows it before the next capacity.
  const found = matches.map((m, i) => ({
    mah: Number(m[1]!.replace(",", "")),
    typical: /typ/i.test(s.slice(m.index! + m[0].length, matches[i + 1]?.index ?? s.length)),
  }));
  let mah: number | undefined;
  const distinct = new Set(found.map((f) => f.mah));
  if (distinct.size === 1) mah = found[0]!.mah;
  else if (distinct.size > 1) {
    const typical = new Set(found.filter((f) => f.typical).map((f) => f.mah));
    if (typical.size === 1) mah = [...typical][0];
  } else if (/^\d{3,5}$/.test(s)) {
    // The battery field holding a bare number ("1750") is a capacity in mAh.
    mah = Number(s);
  }
  if (mah === undefined || mah < 300 || mah > 30000) return undefined;
  return `${mah} mAh`;
}

const INCH_RE = /(?<![\d.])(\d{1,2}(?:\.\d+)?)\s*[-‑]?\s*(?:inches|inch|in\b|''|['"”″])/i;

/**
 * Screen size in inches: `6.7 inches, AMOLED…` → `6.7"`. Reads a number marked as inches
 * anywhere, else a bare leading number ("6.6, 720 x 1612", "1.8 LCD"); a size in cm or mm
 * with no inch figure gives nothing.
 */
export function cardScreen(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const s = raw.trim();
  let inches: number | undefined;
  const marked = s.match(INCH_RE);
  if (marked) inches = Number(marked[1]);
  else {
    // "170.1mm (6.7), Super AMOLED…", "6.1cm(2.4), QVGA": the inches in brackets after mm/cm.
    const metric = s.match(/^\d+(?:\.\d+)?\s*(?:mm|cm)\s*\((\d{1,2}(?:\.\d+)?)\s*[,)]/i);
    // "Main display: 6.9, LTPO Foldable AMOLED…": the main screen.
    const main = s.match(/^main\s+display\s*:\s*(\d{1,2}(?:\.\d+)?)(?![\d.])/i);
    if (metric) inches = Number(metric[1]);
    else if (main) inches = Number(main[1]);
    else {
      const lead = s.match(/^(\d{1,2}(?:\.\d+)?)(?![\d.]|\s*(?:cm|mm|x|×|\*))/i);
      if (lead) inches = Number(lead[1]);
    }
  }
  if (inches === undefined || !Number.isFinite(inches) || inches < 1 || inches > 14)
    return undefined;
  return `${inches}"`;
}

export function parseCardSpecs(
  name: string,
  specs: StoreSpecs | undefined,
  variantData?: StoreVariantData,
): CardSpecs {
  const out: CardSpecs = {};
  const storage = cardStorage(name, specs?.storage, variantData);
  const battery = cardBattery(specs?.battery);
  const screen = cardScreen(specs?.display);
  if (storage) out.storage = storage;
  if (battery) out.battery = battery;
  if (screen) out.screen = screen;
  return out;
}

/** Card specs for a store phone by its exact name; undefined when none are known. */
export function cardSpecsFor(name: string): CardSpecs | undefined {
  const specs = parseCardSpecs(name, DAAM_STORE_SPECS[name], DAAM_STORE_VARIANTS[name]);
  return Object.keys(specs).length > 0 ? specs : undefined;
}
