import { DAAM_PC_PARTS, type PartCategory, type StorePart } from "@/lib/mock/daam-pc-parts";

export type PartSort = "default" | "low" | "high";

/** Shown in this order on the PC parts page. */
export const PART_CATEGORIES: PartCategory[] = [
  "gpu",
  "cpu",
  "ram",
  "ssd",
  "motherboard",
  "psu",
  "monitor",
];

export function isPartCategory(v: unknown): v is PartCategory {
  return typeof v === "string" && (PART_CATEGORIES as string[]).includes(v);
}

export function partHref(p: StorePart): string {
  return `/store/pc/${p.slug}`;
}

export function findPart(slug: string): StorePart | undefined {
  return DAAM_PC_PARTS.find((p) => p.slug === slug);
}

export function brandKey(brand: string): string {
  return brand.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export function listParts(category: PartCategory, brand: string, sort: PartSort): StorePart[] {
  const list = DAAM_PC_PARTS.filter(
    (p) => p.category === category && (brand === "all" || brandKey(p.brand) === brand),
  );
  const byPrice = (a: StorePart, b: StorePart) =>
    sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : 0;
  // In-stock first; the price watch marks items out of stock when no shop has them.
  return [...list].sort((a, b) => Number(b.available) - Number(a.available) || byPrice(a, b));
}

/** Brands in a category, most items first. */
export function partBrands(category: PartCategory): { key: string; name: string; count: number }[] {
  const counts = new Map<string, { name: string; count: number }>();
  for (const p of DAAM_PC_PARTS) {
    if (p.category !== category) continue;
    const k = brandKey(p.brand);
    const cur = counts.get(k) ?? { name: p.brand, count: 0 };
    counts.set(k, { name: cur.name, count: cur.count + 1 });
  }
  return [...counts]
    .map(([key, v]) => ({ key, ...v }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function partCounts(): Record<PartCategory, number> {
  const c = Object.fromEntries(PART_CATEGORIES.map((k) => [k, 0])) as Record<PartCategory, number>;
  for (const p of DAAM_PC_PARTS) c[p.category] += 1;
  return c;
}

/** First few spec values for the card: "NVIDIA RTX 5070 · 12GB GDDR7". */
export function partSpecLine(p: StorePart): string {
  return p.specs
    .filter(([k]) => k !== "feature" && k !== "packaging")
    .slice(0, 3)
    .map(([, v]) => v)
    .join(" · ");
}
