/**
 * Laptops store home (/store/laptops): which laptops lead the model row, the brand tiles and the
 * "Find yours" doors. Pure functions over the generated catalogue, no invented data: a laptop
 * whose CPU, RAM or storage can't be read cleanly is never featured, and every door is counted
 * with the same filter code the grid uses, so its number matches what the grid shows.
 */
import type { StoreLaptop } from "@/lib/mock/daam-laptops";
import { cpuFamily, laptopGpuType, sizeGb } from "./section-facets";
import {
  type FacetGroup,
  type FilterableItem,
  matchesSectionFilters,
  parseSectionFilters,
} from "./section-filters";

/** Rough CPU class, 1 (entry) to 5.5 (top). Families not listed are unknown → not featured. */
const CPU_TIER: Record<string, number> = {
  Entry: 1,
  "Core i3": 2,
  "Core 3": 2,
  "Ryzen 3": 2,
  "Core i5": 3,
  "Core 5": 3,
  "Ryzen 5": 3,
  "Apple M1": 3.5,
  "Core Ultra 5": 3.5,
  "Ryzen AI 5": 3.5,
  "Core i7": 4,
  "Core 7": 4,
  "Ryzen 7": 4,
  "Apple M2": 4,
  "Core Ultra 7": 4.5,
  "Ryzen AI 7": 4.5,
  "Apple M3": 4.5,
  "Apple M4": 5,
  "Snapdragon X": 4.5,
  "Core i9": 5,
  "Ryzen 9": 5,
  "Core Ultra 9": 5.5,
  "Ryzen AI 9": 5.5,
  "Apple M5": 5.5,
};

/** True when the product name starts with its own brand (a few source rows don't). */
export function nameMatchesBrand(l: StoreLaptop, brandName: string): boolean {
  return l.name.trim().toLowerCase().startsWith(brandName.toLowerCase());
}

/**
 * Spec points per lakh of price: CPU class + RAM (per 8GB, max 32GB) + storage (per 512GB,
 * max 1TB) + 2 for a dedicated graphics card. Null when CPU, RAM or storage is unreadable or the
 * laptop can't be bought.
 */
export function laptopValueScore(l: StoreLaptop): number | null {
  if (!l.available || !(l.price > 0)) return null;
  const fam = cpuFamily(l.processor);
  const tier = fam ? CPU_TIER[fam] : undefined;
  const ram = sizeGb(l.ram);
  const rom = sizeGb(l.storage);
  if (tier === undefined || !ram || !rom) return null;
  const points =
    tier +
    Math.min(ram, 32) / 8 +
    Math.min(rom, 1024) / 512 +
    (laptopGpuType(l.gpu) === "dedicated" ? 2 : 0);
  return points / (l.price / 100_000);
}

/** A brand's pick may trade this much value score for a laptop that has a studio photo. */
export const PHOTO_SCORE_SLACK = 0.15;

/**
 * Up to `count` in-stock laptops for the model row: one laptop per brand, brands ordered by
 * their best value score, so the row spreads across brands. Within a brand the best-value laptop
 * wins, unless one with a photo (`hasPhoto`) scores within PHOTO_SCORE_SLACK of it. If there are
 * fewer brands than `count`, the next best laptops fill the rest. Ties keep catalogue order.
 */
export function featuredLaptops(
  laptops: StoreLaptop[],
  brandNames: Record<string, string>,
  count = 5,
  hasPhoto: (slug: string) => boolean = () => false,
): StoreLaptop[] {
  const scored = laptops
    .map((l, i) => ({ l, i, score: laptopValueScore(l) }))
    .filter(
      (x): x is { l: StoreLaptop; i: number; score: number } =>
        x.score !== null &&
        brandNames[x.l.brand] !== undefined &&
        nameMatchesBrand(x.l, brandNames[x.l.brand]!),
    )
    .sort((a, b) => b.score - a.score || a.i - b.i);
  const picks: StoreLaptop[] = [];
  const brands = new Set<string>();
  for (const best of scored) {
    if (picks.length >= count) break;
    if (brands.has(best.l.brand)) continue;
    brands.add(best.l.brand);
    const withPhoto = scored.find(
      (x) =>
        x.l.brand === best.l.brand &&
        hasPhoto(x.l.slug) &&
        x.score >= best.score * (1 - PHOTO_SCORE_SLACK),
    );
    picks.push((withPhoto ?? best).l);
  }
  for (const x of scored) {
    if (picks.length >= count) break;
    if (!picks.includes(x.l)) picks.push(x.l);
  }
  return picks;
}

/** Name casing for words the source writes in capitals. */
const CASING: Record<string, string> = {
  thinkpad: "ThinkPad",
  thinkbook: "ThinkBook",
  probook: "ProBook",
  elitebook: "EliteBook",
  omnibook: "OmniBook",
  macbook: "MacBook",
  gtbook: "GTBook",
  legion: "Legion",
  victus: "Victus",
  latitude: "Latitude",
  predator: "Predator",
  helios: "Helios",
  nitro: "Nitro",
  aspire: "Aspire",
  extensa: "Extensa",
  omen: "OMEN",
  loq: "LOQ",
  xps: "XPS",
  tuf: "TUF",
  pro: "Pro",
};

/** Filler words left out of a short name. */
const FILLER = /^(laptop|notebook|pc)$/i;

/** Where the model name ends and the spec list begins. */
const SPEC_START =
  /^(intel|amd|core|ultra|ci[3579]|i[3579]([-\s]|$)|u[579]-|r[3579]-|ryzen|snapdragon|\d+(st|nd|rd|th)|gen\b|generation|gaming|ai\b|copilot|m[1-5]\b|\d+\.\d+|\d+(\.\d+)?\s*(inch|inches|")|dos|d0s|rtx|\d+\s*(gb|tb)|raptor|arrow|\d+-core)/i;

/** A store code like "15-FA2104TX", "SFG14-75-70XB", "PC16250", "MXCV3": letters and digits. */
function isSku(word: string): boolean {
  if (/^\d{1,2}$/.test(word)) return false; // "14", "16": screen size in the model name
  if (/^g\d{1,2}$/i.test(word)) return false; // "G8", "G11": generation in the model name
  return /\d/.test(word) && /[a-z]/i.test(word) && word.length >= 5;
}

/**
 * Short name for a tile: brand + up to three words of the model, no CPU/RAM/storage, no store
 * codes. "Lenovo ThinkPad E14 Gen 7 Core Ultra 5 225U (8GB RAM - 512GB SSD)" → "Lenovo ThinkPad
 * E14"; "HP VICTUS 15-FA2104TX Ci7 …" → "HP Victus".
 */
export function shortLaptopName(l: StoreLaptop, brandName: string): string {
  let rest = l.name.replace(/\([^)]*\)/g, " ").replace(/[,]/g, " ");
  if (rest.trim().toLowerCase().startsWith(brandName.toLowerCase())) {
    rest = rest.trim().slice(brandName.length);
  }
  const words: string[] = [];
  for (const raw of rest.split(/\s+/).filter(Boolean)) {
    const tail = raw + " ";
    if (SPEC_START.test(tail) || SPEC_START.test(raw)) break;
    if (isSku(raw) || FILLER.test(raw) || /^[-+]$/.test(raw)) continue;
    const known = CASING[raw.toLowerCase()];
    const word =
      known ??
      (raw.length > 3 && raw === raw.toUpperCase() && /[A-Z]/.test(raw)
        ? raw[0] + raw.slice(1).toLowerCase()
        : raw);
    words.push(word);
    if (words.length === 3) break;
  }
  return [brandName, ...words].join(" ");
}

/** Brand tiles: brands with at least one laptop in stock, most in stock first. */
export function laptopBrandCounts(
  laptops: StoreLaptop[],
  brandNames: Record<string, string>,
): { slug: string; name: string; inStock: number }[] {
  const counts = new Map<string, number>();
  for (const l of laptops) if (l.available) counts.set(l.brand, (counts.get(l.brand) ?? 0) + 1);
  return [...counts.entries()]
    .filter(([slug]) => brandNames[slug] !== undefined)
    .map(([slug, inStock]) => ({ slug, name: brandNames[slug]!, inStock }))
    .sort((a, b) => b.inStock - a.inStock || a.name.localeCompare(b.name));
}

export type LaptopDoorId = "top" | "low" | "gaming" | "office";

/** The "Find yours" doors: each one is a query the grid already understands. */
export const LAPTOP_DOORS: { id: LaptopDoorId; query: string }[] = [
  { id: "top", query: "ram=16gb,24gb,32gb,36gb,48gb,64gb&price=u150,150-250,250-400" },
  { id: "low", query: "sort=low" },
  { id: "gaming", query: "gpu=dedicated" },
  {
    id: "office",
    query: "cpu=core-i5,core-5,core-ultra-5,ryzen-5,ryzen-ai-5&gpu=integrated",
  },
];

/** In-stock items the grid shows for `query`, using the grid's own filter code. */
export function countForQuery(
  items: FilterableItem[],
  groups: FacetGroup[],
  query: string,
): number {
  const f = parseSectionFilters(new URLSearchParams(query), "laptops", groups);
  return items.filter((i) => i.available && matchesSectionFilters(i, f, "laptops")).length;
}

export function laptopGridHref(query: string): string {
  return `/store/laptops${query ? `?${query}` : ""}#all-laptops`;
}
