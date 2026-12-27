import "server-only";
import { brands, daamListings } from "@/lib/mock/marketplace";
import { DAAM_STORE_SPECS } from "@/lib/mock/daam-store-specs";
import type { FinderCandidate } from "./finder";
import { baseModelName, isBasicPhone, readFinderSpecs } from "./finder-specs";

/** Phones that cost at least this much are counted as smartphones even without spec data. */
const NO_SPEC_MIN_PRICE = 20_000;

/** "Qualcomm SM8550-AB Snapdragon® 8 Gen 2 (4 nm)" → "Qualcomm SM8550-AB Snapdragon 8 Gen 2". */
function cleanChipset(text: string | null): string | null {
  if (!text) return null;
  const clean = text
    .replace(/®|™/g, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/\b(mobile platform|processor|chipset|for galaxy)\b/gi, "")
    .replace(/\s+/g, " ")
    .replace(/[\s,]+$/, "")
    .trim();
  if (!clean) return null;
  return clean.length > 40 ? `${clean.slice(0, 39).trimEnd()}…` : clean;
}

let pool: FinderCandidate[] | null = null;

/**
 * The finder's phones: Daam Store phones that are in stock with a Daam price, minus basic
 * (feature) phones. Built once on the server from the catalogue and spec files, which are only
 * read here; the 1 MB spec file never reaches the browser.
 */
export function getFinderPool(): FinderCandidate[] {
  pool ??= daamListings
    .filter((l) => l.soldByDaam && !l.unavailable && !l.comingSoon && l.pricePkr > 0)
    .flatMap((l): FinderCandidate[] => {
      const raw = DAAM_STORE_SPECS[l.modelName];
      const specs = readFinderSpecs(raw);
      if (raw ? isBasicPhone(raw, specs) : l.pricePkr < NO_SPEC_MIN_PRICE) return [];
      return [
        {
          id: l.id,
          name: l.modelName,
          baseName: baseModelName(l.modelName),
          brand: l.brand,
          price: l.pricePkr,
          href: l.href,
          imageUrl: l.imageUrl,
          ptaApproved: l.ptaStatus === "pta_approved",
          specs: { ...specs, chipset: cleanChipset(specs.chipset) },
        },
      ];
    });
  return pool;
}

export interface FinderBrand {
  slug: string;
  name: string;
  count: number;
}

/** Brands that have at least one finder phone, most phones first. */
export function getFinderBrands(): FinderBrand[] {
  const counts = new Map<string, number>();
  for (const c of getFinderPool()) counts.set(c.brand, (counts.get(c.brand) ?? 0) + 1);
  return [...counts.entries()]
    .filter(([slug]) => slug !== "other")
    .map(([slug, count]) => ({
      slug,
      name: brands.find((b) => b.slug === slug)?.name ?? slug,
      count,
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
