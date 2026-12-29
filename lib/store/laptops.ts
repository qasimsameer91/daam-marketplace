import { DAAM_LAPTOPS, type StoreLaptop } from "@/lib/mock/daam-laptops";

export type LaptopSort = "default" | "low" | "high";

export function laptopHref(l: StoreLaptop): string {
  return `/store/laptops/${l.slug}`;
}

export function findLaptop(slug: string): StoreLaptop | undefined {
  return DAAM_LAPTOPS.find((l) => l.slug === slug);
}

/** In-stock first, then by the chosen price order; "default" keeps newest-listed order. */
export function listLaptops(brand: string, sort: LaptopSort): StoreLaptop[] {
  const list = DAAM_LAPTOPS.filter((l) => brand === "all" || l.brand === brand);
  const byPrice = (a: StoreLaptop, b: StoreLaptop) =>
    sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : 0;
  return [...list].sort((a, b) => Number(b.available) - Number(a.available) || byPrice(a, b));
}

/** Brands that have laptops, most laptops first. */
export function laptopBrands(): { slug: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const l of DAAM_LAPTOPS) counts.set(l.brand, (counts.get(l.brand) ?? 0) + 1);
  return [...counts].map(([slug, count]) => ({ slug, count })).sort((a, b) => b.count - a.count);
}

/** One-line spec summary for cards: "Core Ultra 7 · 16GB · 512 GB · 14 inch". */
export function laptopSpecLine(l: StoreLaptop): string {
  const cpu = l.processor
    ?.replace(/processor/i, "")
    .replace(/^(Intel|AMD|Apple)\s+/i, "")
    .replace(/\s+Series\s+\d+\s+Series/i, "")
    .trim();
  const screen = l.display?.split("·")[0]?.trim();
  return [cpu, l.ram, l.storage, screen].filter(Boolean).join(" · ");
}

export const BRAND_NAMES: Record<string, string> = {
  hp: "HP",
  lenovo: "Lenovo",
  acer: "Acer",
  asus: "ASUS",
  dell: "Dell",
  apple: "Apple",
  infinix: "Infinix",
  msi: "MSI",
};
