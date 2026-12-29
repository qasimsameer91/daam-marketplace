/**
 * PC parts home (/store/pc): featured picks, in-stock counts and the "Find yours" shortcuts.
 *
 * Pure functions over the generated catalogue. Nothing here invents data: featured picks are
 * real in-stock items, counts are counted, and every shortcut is a filtered grid built from the
 * same facet ids the grid itself reads (lib/store/section-facets.ts).
 */
import type { PartCategory, StorePart } from "@/lib/mock/daam-pc-parts";
import { PART_CATEGORIES, partHref } from "./pc-parts";
import { partFacets } from "./section-facets";
import { matchesSectionFilters, type SectionSort } from "./section-filters";

/** In-stock items per category, every category present (0 when none). */
export function inStockCounts(parts: StorePart[]): Record<PartCategory, number> {
  const c = Object.fromEntries(PART_CATEGORIES.map((k) => [k, 0])) as Record<PartCategory, number>;
  for (const p of parts) if (p.available) c[p.category] += 1;
  return c;
}

/**
 * The short name buyers know a part by: "RTX 5090", "RX 9070 XT", "Ryzen 9 9950X3D",
 * "Core Ultra 9 285K". Falls back to the full name when it can't be read.
 */
export function shortPartName(p: StorePart): string {
  if (p.category === "gpu") {
    const chip = p.specs.find(([k]) => k === "gpu")?.[1];
    if (chip) return chip.replace(/^(nvidia|amd|intel)\s+/i, "").trim();
  }
  if (p.category === "cpu") {
    const m = p.name.match(
      /\b(Ryzen\s+(?:Threadripper\s+)?\d+\s+[\w]+|Core\s+Ultra\s+\d\s+\w+|Core\s+i\d\s+\w+)/i,
    );
    if (m) return m[1]!.replace(/\s+/g, " ");
  }
  return p.name;
}

export interface FeaturedPart {
  slug: string;
  href: string;
  label: string;
  category: PartCategory;
}

/**
 * The top in-stock models of one category: one entry per model (the cheapest in-stock listing of
 * it, so the link lands on the best deal), models ordered from the most to the least capable,
 * using that price as the measure. Ties break by slug so the row never reshuffles.
 */
export function topModels(parts: StorePart[], category: PartCategory, n: number): FeaturedPart[] {
  const best = new Map<string, StorePart>();
  for (const p of parts) {
    if (p.category !== category || !p.available || p.price <= 0) continue;
    const key = shortPartName(p).toLowerCase();
    const cur = best.get(key);
    if (!cur || p.price < cur.price || (p.price === cur.price && p.slug < cur.slug))
      best.set(key, p);
  }
  return [...best.values()]
    .sort((a, b) => b.price - a.price || a.slug.localeCompare(b.slug))
    .slice(0, Math.max(0, n))
    .map((p) => ({ slug: p.slug, href: partHref(p), label: shortPartName(p), category }));
}

/** The model row under the title: top graphics cards, then top processors. */
export function featuredParts(parts: StorePart[], gpus = 4, cpus = 3): FeaturedPart[] {
  return [...topModels(parts, "gpu", gpus), ...topModels(parts, "cpu", cpus)];
}

/** Grid for one category, scrolled to the grid. */
export function categoryHref(cat: PartCategory): string {
  return `/store/pc?cat=${cat}#all-parts`;
}

/** A "Find yours" shortcut: a category plus filter ids the grid understands. */
export interface FindTile {
  id: "gpu1080" | "gpu4k" | "ddr5" | "nvme" | "monitorFast" | "gpuBudget";
  cat: PartCategory;
  facets: Record<string, string[]>;
  price?: string[];
  sort?: SectionSort;
}

export const FIND_TILES: FindTile[] = [
  { id: "gpu1080", cat: "gpu", facets: { vram: ["8gb"] } },
  { id: "gpu4k", cat: "gpu", facets: { vram: ["16gb", "20gb", "24gb", "32gb"] } },
  { id: "ddr5", cat: "ram", facets: { type: ["ddr5"] } },
  { id: "nvme", cat: "ssd", facets: { interface: ["nvme"] } },
  { id: "monitorFast", cat: "monitor", facets: { refresh: ["200-240", "360p"] } },
  { id: "gpuBudget", cat: "gpu", facets: {}, price: ["u50", "50-100"], sort: "low" },
];

/** `/store/pc?cat=gpu&vram=8gb#all-parts`: the same URL shape the grid writes. */
export function findTileHref(tile: FindTile): string {
  const q = new URLSearchParams({ cat: tile.cat });
  if (tile.price?.length) q.set("price", tile.price.join(","));
  for (const [key, ids] of Object.entries(tile.facets))
    if (ids.length > 0) q.set(key, ids.join(","));
  if (tile.sort && tile.sort !== "default") q.set("sort", tile.sort);
  return `/store/pc?${q.toString().replace(/%2C/g, ",")}#all-parts`;
}

/** How many in-stock items the shortcut opens, counted with the grid's own matcher. */
export function findTileCount(parts: StorePart[], tile: FindTile): number {
  const filters = { price: tile.price ?? [], facets: tile.facets };
  let n = 0;
  for (const p of parts) {
    if (p.category !== tile.cat || !p.available) continue;
    if (
      matchesSectionFilters(
        { price: p.price, available: true, facets: partFacets(p) },
        filters,
        "pc",
      )
    )
      n += 1;
  }
  return n;
}
