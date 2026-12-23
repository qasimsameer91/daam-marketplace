// Client-side catalog overrides: lets the admin edit phones (name/price/brand/
// availability) and delete entries without touching code. Overrides are kept in
// localStorage so they survive reloads in the admin's browser. A later patch
// will sync these to Supabase so edits go live for every visitor.

import type { DaamPhone } from "@/lib/mock/daam-catalog";

export const CATALOG_OVERRIDES_KEY = "daam-catalog-overrides";

export type PhoneOverride = Partial<DaamPhone> & { deleted?: boolean };
export type OverrideMap = Record<string, PhoneOverride>;

export function phoneKey(brand: string, name: string): string {
  return `${brand}::${name}`;
}

export function readOverrides(): OverrideMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(CATALOG_OVERRIDES_KEY);
    return raw ? (JSON.parse(raw) as OverrideMap) : {};
  } catch {
    return {};
  }
}

export function writeOverrides(map: OverrideMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CATALOG_OVERRIDES_KEY, JSON.stringify(map));
  } catch {
    /* quota or disabled storage */
  }
}

/** Apply an override map to a static DAAM_PHONES list. Deleted phones are removed. */
export function applyOverrides(phones: DaamPhone[], overrides: OverrideMap): DaamPhone[] {
  const result: DaamPhone[] = [];
  for (const p of phones) {
    const k = phoneKey(p.brand, p.name);
    const o = overrides[k];
    if (o?.deleted) continue;
    if (!o) {
      result.push(p);
      continue;
    }
    result.push({
      name: o.name ?? p.name,
      price: o.price ?? p.price,
      brand: o.brand ?? p.brand,
      available: o.available ?? p.available,
    });
  }
  return result;
}
