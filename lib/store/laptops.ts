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
