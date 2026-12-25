/**
 * Finds Daam's own current price for a new unit of a catalogue model. Pure: the caller passes the
 * price lists (Daam Store catalogue first, then coming-soon market prices). Names in those lists
 * carry the brand ("Samsung Galaxy S23") and sometimes a variant ("(12GB-256GB)"); catalogue
 * model names usually don't ("Galaxy S23"), so we try a few spellings.
 */
import type { ReferencePrice, ReferenceSource } from "./estimate";

export interface PricedPhone {
  name: string;
  price: number | null;
  source: ReferenceSource;
}

interface Entry {
  amount: number;
  source: ReferenceSource;
}

export interface PriceIndex {
  /** Entries without a variant in the name. */
  base: Map<string, Entry>;
  /** Cheapest variant entry per model, used when no plain entry exists. */
  cheapestVariant: Map<string, Entry>;
  /** `${key}|${storageGb}` → entry. */
  variant: Map<string, Entry>;
}

const SOURCE_RANK: Record<ReferenceSource, number> = { daam_store: 0, coming_soon: 1 };

/** "Galaxy S23+ (8GB-256GB)" → "galaxys23plus". */
export function priceKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\([^)]*\)/g, "")
    .replace(/\+/g, "plus")
    .replace(/[^a-z0-9]/g, "");
}

/** Storage from a variant in brackets: "(12GB-256GB)" → 256, "(1TB)" → 1024, none → null. */
export function variantStorage(name: string): number | null {
  const bracket = name.match(/\(([^)]*)\)/);
  if (!bracket?.[1]) return null;
  const sizes = [...bracket[1].matchAll(/(\d+(?:\.\d+)?)\s*(tb|gb)/gi)].map((m) =>
    m[2]!.toLowerCase() === "tb" ? Math.round(Number(m[1]) * 1024) : Math.round(Number(m[1])),
  );
  if (!sizes.length) return null;
  // "(12GB-256GB)": RAM first, storage last.
  return sizes[sizes.length - 1]!;
}

function better(current: Entry | undefined, next: Entry): boolean {
  if (!current) return true;
  if (SOURCE_RANK[next.source] !== SOURCE_RANK[current.source]) {
    return SOURCE_RANK[next.source] < SOURCE_RANK[current.source];
  }
  // Same list twice: keep the lower price (the more careful estimate).
  return next.amount < current.amount;
}

export function buildPriceIndex(phones: readonly PricedPhone[]): PriceIndex {
  const index: PriceIndex = { base: new Map(), cheapestVariant: new Map(), variant: new Map() };
  for (const phone of phones) {
    if (phone.price === null || !Number.isInteger(phone.price) || phone.price <= 0) continue;
    const key = priceKey(phone.name);
    if (!key) continue;
    const entry: Entry = { amount: phone.price, source: phone.source };
    const storage = variantStorage(phone.name);
    if (storage === null) {
      if (better(index.base.get(key), entry)) index.base.set(key, entry);
      continue;
    }
    const vKey = `${key}|${storage}`;
    if (better(index.variant.get(vKey), entry)) index.variant.set(vKey, entry);
    if (better(index.cheapestVariant.get(key), entry)) index.cheapestVariant.set(key, entry);
  }
  return index;
}

/** Spellings to try for a catalogue model, most specific first. */
export function candidateNames(model: {
  name: string;
  brandName: string;
  parentBrandName?: string | null;
}): string[] {
  const names = [`${model.brandName} ${model.name}`];
  const firstWord = model.brandName.split(/\s+/)[0];
  if (firstWord && firstWord !== model.brandName) names.push(`${firstWord} ${model.name}`);
  if (model.parentBrandName) names.push(`${model.parentBrandName} ${model.name}`);
  names.push(model.name);
  return [...new Set(names)];
}

export function lookupReferencePrice(
  index: PriceIndex,
  names: readonly string[],
  storageGb: number | null,
): ReferencePrice | null {
  const keys = [...new Set(names.map(priceKey).filter(Boolean))];
  if (storageGb !== null) {
    for (const key of keys) {
      const hit = index.variant.get(`${key}|${storageGb}`);
      if (hit) return { ...hit, variantMatched: true };
    }
  }
  for (const key of keys) {
    const hit = index.base.get(key) ?? index.cheapestVariant.get(key);
    if (hit) return { ...hit, variantMatched: false };
  }
  return null;
}
