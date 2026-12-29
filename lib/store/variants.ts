/**
 * Phone colour + RAM/storage variant parsing for the Daam Store product page.
 *
 * Pure functions, no imports at runtime: `scripts/generate-store-variants.mjs` runs this file
 * with Node's type stripping to build `lib/mock/daam-store-variants.ts`, and the store reads
 * the generated data through the helpers at the bottom.
 *
 * Sizes are in GB (512 MB = 0.5, 1 TB = 1024). Parsers are conservative: a string that can be
 * read two ways gives nothing rather than a guess.
 */

export interface StoreVariant {
  /** Physical RAM in GB; null when the source names only the storage. */
  ram: number | null;
  /** Built-in storage in GB. */
  storage: number;
}

export interface StoreColor {
  name: string;
  /** Swatch colour (#RRGGBB) or null for a neutral dot. */
  hex: string | null;
}

/** RAM sizes phones ship with (GB). Anything else is treated as a misread. */
const RAM_SIZES = new Set([0.5, 1, 1.5, 2, 3, 4, 6, 8, 10, 12, 16, 18, 24]);
/** Storage sizes phones ship with (GB). */
const STORAGE_SIZES = new Set([1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048]);

/** Words that mark virtual / extended RAM ("8GB + 8GB Extended"). */
const EXTENDED_RE =
  /extend|extand|expan|dynamic|virtual|fusion|turbo|boost|upgrade|up\s*to|upto|ota|\+/i;

function toGb(n: number, unit: string | undefined): number {
  const u = (unit ?? "gb").toLowerCase();
  if (u.startsWith("t")) return n * 1024;
  if (u.startsWith("m")) return n / 1024;
  return n;
}

/** "64GB" → 64, "1 TB" → 1024, "512 MB" → 0.5. Null when there's no size. */
export function parseSize(text: string): number | null {
  const m = text.trim().match(/^(\d+(?:\.\d+)?)\s*(tb|gb|mb|g|t)?\b/i);
  if (!m) return null;
  return toGb(Number(m[1]), m[2]);
}

/**
 * All sizes in a list such as "64/128/256 GB", "256GB , 512GB ,1TB", "64GB and 128GB",
 * "256/ 512 GB/ 1 TB". A number without a unit takes the next unit to its right (or GB).
 */
export function parseSizeList(text: string): number[] {
  const tokens = [...text.matchAll(/(\d+(?:\.\d+)?)\s*(tb|gb|mb|g(?![a-z])|t(?![a-z]))?/gi)];
  const out: number[] = [];
  tokens.forEach((m, i) => {
    const n = Number(m[1]);
    let unit = m[2];
    if (!unit) {
      unit = tokens.slice(i + 1).find((x) => x[2])?.[2];
      // "128/256/512/1TB": the bare numbers are GB, only the last one is TB.
      if (unit && unit.toLowerCase().startsWith("t") && n > 4) unit = "gb";
    }
    out.push(toGb(n, unit));
  });
  return out;
}

const uniqSorted = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);

/** Drop the "- Global", "(India only)", "(V30+)" style qualifiers that name another model. */
function stripQualifiers(s: string): string {
  return s
    .replace(/\s+-\s+.*$/, "")
    .replace(
      /\((?:[^()]*?(?:only|china|india|global|edition|version|v\d+\+?|[a-z]\d+)[^()]*)\)/gi,
      "",
    )
    .replace(/lpddr\w*|ddr\d\w*|ufs\s*[\d.]+|built-?in|\brom\b|storage|memory|physical/gi, " ");
}

/**
 * Physical RAM options from a spec "RAM" field, plus any explicit storage+RAM pairs
 * ("128GB 6GB RAM 256GB 8GB RAM", "32/64 GB 3 GB RAM").
 *
 *   "4GB (Upto 8GB)"                   → ram [4]
 *   "16 GB (8GB + 8GB Extended)"       → ram [8]   (physical + virtual)
 *   "6GB+12GB Extendable (Upto 18GB)"  → ram [6]
 *   "4/6 GB"                           → ram [4, 6]
 *   "12GB RAM (8GB Extended)"          → ram []    (total or physical? unclear → nothing)
 */
export function parseRamSpec(raw: string | undefined): { ram: number[]; pairs: StoreVariant[] } {
  if (!raw) return { ram: [], pairs: [] };
  const pairs: StoreVariant[] = [];
  const ram: number[] = [];
  const segments = stripQualifiers(raw.toLowerCase())
    .split(/\s+or\s+|;|,(?!\d)|\s\.\s/)
    .map((s) => s.trim())
    .filter(Boolean);

  for (let seg of segments) {
    if (/standard/.test(seg)) continue;
    // Explicit "storage RAM" groups: "64gb 4gb ram", "32/64 gb 3 gb ram", "128 gb 6/8 gb ram".
    const groupRe =
      /(\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)*)\s*(gb|tb|mb)\s+(\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)*)\s*(gb|mb)?\s*ram/g;
    let grouped = false;
    for (const g of seg.matchAll(groupRe)) {
      const storages = parseSizeList(`${g[1]} ${g[2]}`);
      const rams = parseSizeList(`${g[3]} ${g[4] ?? "gb"}`);
      // Only a group whose first number is clearly storage (larger than every RAM value).
      if (storages.every((s) => rams.every((r) => s > r))) {
        for (const s of storages) for (const r of rams) pairs.push({ ram: r, storage: s });
        grouped = true;
      }
    }
    if (grouped) {
      seg = seg.replace(groupRe, " ").trim();
      if (!/\d/.test(seg)) continue;
    }

    // Phrases about the maximum ("upto 8gb", "expandable up to 24gb") say nothing about physical RAM.
    seg = seg
      .replace(/\(\s*(?:expandable\s+)?(?:up\s*to|upto)[^)]*\)?/g, " ")
      .replace(/(?:expandable\s+)?(?:up\s*to|upto)\s*\d+(?:\.\d+)?\s*(?:gb|mb)?[^,]*/g, " ")
      .trim();
    if (!/\d/.test(seg)) continue;

    if (seg.includes("+")) {
      // "a + b": the number right before the first "+" is the physical RAM.
      const m = seg.match(/(\d+(?:\.\d+)?)\s*(gb|mb)?\s*(?:ram\s*)?[([]?\s*\+/);
      const v = m ? toGb(Number(m[1]), m[2]) : null;
      if (v !== null && RAM_SIZES.has(v)) ram.push(v);
      continue;
    }
    if (EXTENDED_RE.test(seg)) continue; // e.g. "12gb ram (8gb extended)": ambiguous

    const values = parseSizeList(seg.replace(/\([^)]*\)/g, " "));
    if (values.length > 0 && values.every((v) => RAM_SIZES.has(v))) ram.push(...values);
  }
  return { ram: uniqSorted(ram), pairs: dedupeVariants(pairs) };
}

/**
 * Built-in storage options from a spec "Storage" field ("64/128/256 GB", "256GB , 512GB ,1TB",
 * "64GB/128GB Storage"). Memory-card limits and RAM look-alikes are dropped; MB values (feature
 * phones) give nothing.
 */
export function parseStorageSpec(raw: string | undefined): {
  storage: number[];
  pairs: StoreVariant[];
} {
  if (!raw) return { storage: [], pairs: [] };
  let s = raw.toLowerCase();
  if (/standard/.test(s)) return { storage: [], pairs: [] };
  s = s.replace(/\([^)]*(?:expand|card|sd|up\s*to|upto)[^)]*\)/g, " ");
  if (s.includes("+") || /extend|expand/.test(s)) return { storage: [], pairs: [] };
  // "256GB 8GB RAM" written in the storage field.
  const pair = s.match(/^\s*(\d+)\s*(gb|tb)\s+(\d+(?:\.\d+)?)\s*gb\s*ram\s*$/);
  if (pair) {
    const storage = toGb(Number(pair[1]), pair[2]);
    const ram = Number(pair[3]);
    if (STORAGE_SIZES.has(storage) && RAM_SIZES.has(ram) && storage > ram)
      return { storage: [storage], pairs: [{ ram, storage }] };
  }
  s = stripQualifiers(s).replace(/\bram\b/g, " ");
  if (/\d\s*mb/.test(s)) return { storage: [], pairs: [] };
  let values = parseSizeList(s);
  // A size no phone ships with ("34/64", "256GB/12GB") means the field is garbled: use nothing.
  if (values.some((v) => !STORAGE_SIZES.has(v))) return { storage: [], pairs: [] };
  // "8/128 GB": a value 16× smaller than the largest is a RAM figure, not storage.
  const max = Math.max(...values);
  values = values.filter((v) => !(v <= 12 && max / v >= 16));
  return { storage: uniqSorted(values), pairs: [] };
}

/**
 * One PriceOye variant label → RAM/storage. "64GB - 4GB RAM", "1TB-12GB", "16GB-1TB",
 * "128GB-3GBram", "64GB". "standard" / "only variant" → null.
 */
export function parseVariantLabel(label: string): StoreVariant | null {
  const s = label.toLowerCase().trim();
  if (!/\d/.test(s)) return null;
  const parts = [...s.matchAll(/(\d+(?:\.\d+)?)\s*(tb|gb|mb)\s*(ram)?/g)].map((m) => ({
    gb: toGb(Number(m[1]), m[2]),
    ram: Boolean(m[3]),
  }));
  if (parts.length === 0) return null;
  if (parts.length === 1) {
    const only = parts[0]!;
    if (only.ram) return null;
    return STORAGE_SIZES.has(only.gb) ? { ram: null, storage: only.gb } : null;
  }
  if (parts.length > 2) return null;
  const [a, b] = parts as [(typeof parts)[0], (typeof parts)[0]];
  let ram: number;
  let storage: number;
  if (a.ram !== b.ram) {
    ram = a.ram ? a.gb : b.gb;
    storage = a.ram ? b.gb : a.gb;
  } else {
    ram = Math.min(a.gb, b.gb);
    storage = Math.max(a.gb, b.gb);
  }
  if (!RAM_SIZES.has(ram) || !STORAGE_SIZES.has(storage) || storage <= ram) return null;
  return { ram, storage };
}

/** "Galaxy S24 Ultra (12GB-1TB)" → { ram: 12, storage: 1024 }; no RAM/storage in brackets → null. */
export function parseNameVariant(name: string): StoreVariant | null {
  const m = name.match(/\(([^()]+)\)\s*$/);
  if (!m) return null;
  const inner = m[1]!;
  if (!/^\s*\d+(?:\.\d+)?\s*(?:gb|tb)\s*[-/ ]\s*\d+(?:\.\d+)?\s*(?:gb|tb)\s*$/i.test(inner))
    return null;
  return parseVariantLabel(inner);
}

/** The phone name without a trailing "(8GB-256GB)" variant. */
export function familyName(name: string): string {
  return parseNameVariant(name) ? name.replace(/\s*\([^()]+\)\s*$/, "").trim() : name.trim();
}

export function variantKey(v: StoreVariant): string {
  return `${v.ram ?? "x"}-${v.storage}`;
}

/** Sort by storage, then RAM; drop duplicates and storage-only rows that a paired row covers. */
export function dedupeVariants(list: StoreVariant[]): StoreVariant[] {
  const byKey = new Map<string, StoreVariant>();
  for (const v of list) byKey.set(variantKey(v), v);
  const all = [...byKey.values()];
  return all
    .filter((v) => v.ram !== null || !all.some((o) => o.ram !== null && o.storage === v.storage))
    .sort((a, b) => a.storage - b.storage || (a.ram ?? 0) - (b.ram ?? 0));
}

/**
 * Variants stated by a spec page: explicit pairs; one RAM × each storage; each RAM × one
 * storage. Several RAM sizes with several storage sizes don't say which go together, so only
 * the storage sizes are given (RAM unknown).
 */
export function variantsFromSpec(ramRaw?: string, storageRaw?: string): StoreVariant[] {
  const r = parseRamSpec(ramRaw);
  const s = parseStorageSpec(storageRaw);
  const pairs = [...r.pairs, ...s.pairs];
  const out: StoreVariant[] = [...pairs];
  if (pairs.length > 0) {
    // Explicit pairs given: loose RAM sizes belong to some other storage, so they aren't paired.
    for (const st of s.storage)
      if (!pairs.some((p) => p.storage === st)) out.push({ ram: null, storage: st });
  } else if (s.storage.length > 0) {
    if (r.ram.length <= 1) {
      for (const st of s.storage) out.push({ ram: r.ram[0] ?? null, storage: st });
    } else if (s.storage.length === 1) {
      for (const ram of r.ram) out.push({ ram, storage: s.storage[0]! });
    } else {
      for (const st of s.storage) out.push({ ram: null, storage: st });
    }
  }
  return dedupeVariants(out.filter((v) => v.ram === null || v.storage > v.ram));
}

/** Short label: "8GB / 256GB", "1TB", "512MB / 8GB". */
export function formatSize(gb: number): string {
  if (gb >= 1024 && gb % 1024 === 0) return `${gb / 1024}TB`;
  if (gb < 1) return `${Math.round(gb * 1024)}MB`;
  return `${gb}GB`;
}

export function variantLabel(v: StoreVariant): string {
  return v.ram === null ? formatSize(v.storage) : `${formatSize(v.ram)} / ${formatSize(v.storage)}`;
}

/* ---- Price matching ---- */

export interface PricedVariant extends StoreVariant {
  /** PriceOye market price for this variant (reference only, never a store price). */
  market?: number;
}

/**
 * Which variant the store's single listed price belongs to: the variant in the phone's name
 * if it has one; otherwise the cheapest variant by market price when every variant has one,
 * else the smallest (storage, then RAM). Null when there are no variants.
 */
export function matchPricedVariant(name: string, variants: PricedVariant[]): string | null {
  if (variants.length === 0) return null;
  const named = parseNameVariant(name);
  if (named) {
    const key = variantKey(named);
    if (variants.some((v) => variantKey(v) === key)) return key;
  }
  const sorted = [...variants].sort((a, b) => a.storage - b.storage || (a.ram ?? 0) - (b.ram ?? 0));
  if (sorted.every((v) => typeof v.market === "number" && v.market > 0)) {
    let best = sorted[0]!;
    for (const v of sorted) if (v.market! < best.market!) best = v;
    return variantKey(best);
  }
  return variantKey(sorted[0]!);
}

/* ---- Colours ---- */

const colorKey = (name: string) =>
  name
    .toLowerCase()
    .replace(/grey/g, "gray")
    .replace(/colou?r/g, "")
    .replace(/[^a-z0-9]+/g, "");

/** "Black, White, Sage" → names, trimmed, duplicates (Grey/Gray) dropped, order kept. */
export function parseColors(raw: string | undefined): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/\s*[,;]\s*|\s+\|\s+/)) {
    const name = part
      .replace(/\s+/g, " ")
      .replace(/^[-–•\s]+|[.\s]+$/g, "")
      .trim();
    if (!name || name.length > 40 || /^\d+$/.test(name) || /standard/i.test(name)) continue;
    const key = colorKey(name);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(name);
  }
  return out;
}

export function sameColor(a: string, b: string): boolean {
  return colorKey(a) === colorKey(b);
}

/**
 * Swatch colour for a colour name from its common colour word ("Midnight Black" → black).
 * Two-word names are checked first ("Rose Gold", "Sky Blue"); otherwise the last colour word
 * in the name wins. Null → the UI shows a neutral dot with the name.
 */
const COLOR_WORDS: [RegExp, string][] = [
  [/rose\s*gold|pink\s*gold/, "#E8B4A6"],
  [/space\s*gr[ae]y/, "#5B5E63"],
  [/sky\s*blue|light\s*blue|ice\s*blue|baby\s*blue/, "#8EC5EA"],
  [/navy|dark\s*blue|deep\s*blue|midnight\s*blue|indigo|ultramarine/, "#1F3A68"],
  [/light\s*green|mint/, "#A8DCC0"],
  [/dark\s*green|forest|deep\s*green/, "#2F5D45"],
  [/light\s*purple|lilac|lavender/, "#C7B6E6"],
  [/dark\s*gr[ae]y|graphite|charcoal|charcol|titanium\s*gr[ae]y/, "#4A4D52"],
  [/black|obsidian|onyx|ink|jet|midnight|carbon|noir/, "#1F1F22"],
  [/white|pearl|ivory|snow|frost|cloud|starlight|cream|porcelain/, "#F4F3EF"],
  [/silver|platinum|chrome/, "#C9CCD1"],
  [/gr[ae]y|titanium|slate|ash|stone|steel|gunmetal/, "#8C8F94"],
  [/gold|golden|champagne|sand|beige|amber/, "#D8B76A"],
  [/bronze|copper|brown|coffee|mocha|chocolate|tan/, "#8A5A3C"],
  [/red|crimson|ruby|wine|maroon|burgundy|cherry/, "#C6283A"],
  [/orange|sunset|coral|peach|apricot/, "#F08A3C"],
  [/yellow|lemon|lime/, "#F2D544"],
  [/pink|rose|blush|magenta/, "#F0A3BE"],
  [/purple|violet|plum|amethyst|grape|mauve/, "#7A4FA6"],
  [/cyan|aqua|teal|turquoise|lagoon/, "#3BB4B9"],
  [/green|jade|emerald|olive|sage|matcha|aurora/, "#3E8E5E"],
  [/blue|sapphire|cobalt|ocean|azure|denim|glacier/, "#2F6FCF"],
];

/** Match colour words at the start of a word only ("Peach Pink" is not "ink"). */
const wordRe = (re: RegExp) => new RegExp(`\\b(?:${re.source})`, "g");

export function colorHexFor(name: string): string | null {
  const s = name.toLowerCase();
  // Two-word shades first.
  for (const [re, hex] of COLOR_WORDS.slice(0, 8)) if (wordRe(re).test(s)) return hex;
  // Otherwise the colour word that appears last in the name ("Blue Black" → black).
  let best: { at: number; hex: string } | null = null;
  for (const [re, hex] of COLOR_WORDS.slice(8)) {
    for (const m of s.matchAll(wordRe(re))) {
      if (!best || m.index! >= best.at) best = { at: m.index!, hex };
    }
  }
  return best?.hex ?? null;
}

/* ---- Product page options ---- */

export interface VariantOption {
  key: string;
  label: string;
  /** The store's listed price belongs to this variant. */
  priced: boolean;
  /** Another store listing that is this variant (in stock, priced): the pill opens it. */
  href: string | null;
}

/**
 * Picker options for one store phone from its generated data. `resolveSibling` turns a sibling
 * listing's name into its page link, or null when that listing can't be bought.
 */
export function variantOptions(
  data:
    | {
        variants?: { ram: number | null; storage: number; sibling?: string }[];
        priced?: string | null;
      }
    | undefined,
  resolveSibling: (name: string) => string | null,
): VariantOption[] {
  return (data?.variants ?? []).map((v) => {
    const key = variantKey(v);
    return {
      key,
      label: variantLabel(v),
      priced: key === data?.priced,
      href: v.sibling ? resolveSibling(v.sibling) : null,
    };
  });
}

/** Cart line id: one line per phone + variant + colour. Without options it's the phone id. */
export function cartLineId(
  phoneId: string,
  variant?: string | null,
  color?: string | null,
): string {
  const parts = [phoneId];
  if (variant) parts.push(`v:${variant}`);
  if (color) parts.push(`c:${colorKey(color)}`);
  return parts.join("|");
}
