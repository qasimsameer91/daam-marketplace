/**
 * "Which laptop should I buy?" — a rules-based finder over the Daam Store laptops.
 *
 * Pure and deterministic: no AI, no network. Only in-stock laptops within the budget are picked,
 * at their catalogue price. Specs are read with the shared section-facets readers; a spec that
 * isn't listed scores below average and never produces a reason or counts as a match, so
 * nothing is guessed.
 */
import type { StoreLaptop } from "@/lib/mock/daam-laptops";
import { cpuFamily, inches, laptopGpuType, sizeGb } from "./section-facets";

export const LAPTOP_USES = ["office", "student", "gaming", "creative", "programming"] as const;
export type LaptopUse = (typeof LAPTOP_USES)[number];

export const SCREEN_PREFS = ["any", "13-14", "15-16", "17"] as const;
export type ScreenPref = (typeof SCREEN_PREFS)[number];

export const MAX_PICKS = 5;
/** Below this many matches, soft wishes (RAM floor) are relaxed rather than showing too few. */
export const MIN_PICKS = 3;
/** Without a brand choice, at most this many picks from one brand (when there are enough). */
const MAX_PER_BRAND = 2;

export const BUDGET_STEP = 10_000;
/** The slider's top stop means "no upper limit". */
export const BUDGET_TOP = 1_000_000;
export const DEFAULT_BUDGET = 300_000;
const BUDGET_CHIPS = [200_000, 250_000, 300_000, 400_000, 500_000, 750_000] as const;

/** A light laptop: listed weight at or under this. */
export const LIGHT_KG = 1.6;

/* ---------- reading specs ---------- */

/** "1.38 kg", "986 g" → kilograms; null when not listed or not believable. */
export function weightKg(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const kg = raw.match(/(\d+(?:\.\d+)?)\s*kg\b/i);
  const g = kg ? null : raw.match(/(\d{3,4})\s*g\b/i);
  const n = kg ? Number(kg[1]) : g ? Number(g[1]) / 1000 : NaN;
  return Number.isFinite(n) && n >= 0.5 && n <= 6 ? n : null;
}

/** CPU family → 0 (entry) … 4 (Core i9 / Ultra 9 / Ryzen 9); null when unknown. */
export function cpuTier(family: string | null): number | null {
  if (!family) return null;
  if (family === "Entry") return 0;
  if (/^Apple M\d/.test(family) || family === "Snapdragon X") return 3;
  const n = family.match(/([3579])$/)?.[1];
  return n === "3" ? 1 : n === "5" ? 2 : n === "7" ? 3 : n === "9" ? 4 : null;
}

/** Short name of a dedicated GPU: "RTX 4060", "RTX 5070 Ti", "Radeon RX 7600M"; null if none. */
export function dedicatedGpuName(gpu: string | null | undefined): string | null {
  if (!gpu) return null;
  const nv = gpu.match(/\b(RTX|GTX)\s*(\d{4})(\s*Ti\b)?/i);
  if (nv) return `${nv[1]!.toUpperCase()} ${nv[2]}${nv[3] ? " Ti" : ""}`;
  const rx = gpu.match(/\bradeon\s*rx\s*(\d{4}m?)\b/i) ?? gpu.match(/\brx\s*(\d{4}m?)\b/i);
  if (rx) return `Radeon RX ${rx[1]!.toUpperCase()}`;
  const arc = gpu.match(/\barc\s*(a\d{3}m)\b/i);
  if (arc) return `Arc ${arc[1]!.toUpperCase()}`;
  return null;
}

/** NVIDIA class 0–1 from the model number (x050 low … x080+ high, newer a little higher). */
export function gpuClass(name: string | null): number | null {
  const m = name?.match(/^(?:RTX|GTX) (\d{4})( Ti)?$/);
  if (!m) return null;
  const n = Number(m[1]);
  const tier = clamp01(((n % 100) - 40) / 40);
  const gen = clamp01((Math.floor(n / 1000) - 2) / 3);
  return Math.min(1, 0.8 * tier + 0.2 * gen + (m[2] ? 0.05 : 0));
}

export interface LaptopFacts {
  /** CPU family for display ("Core i7"); null when unknown or an entry chip. */
  cpu: string | null;
  cpuTier: number | null;
  ramGb: number | null;
  storageGb: number | null;
  gpu: "dedicated" | "integrated" | null;
  /** Short dedicated GPU name, when listed. */
  gpuName: string | null;
  inches: number | null;
  weightKg: number | null;
}

/** The facts the finder uses, read only from what the listing says. */
export function laptopFacts(l: StoreLaptop): LaptopFacts {
  // The graphics line is the source; a GPU named in the product title counts only when the
  // graphics line is missing (e.g. "Victus 15 RTX 4050").
  const gpuText = l.gpu ?? (/\b(rtx|gtx)\s*\d{4}/i.test(l.name) ? l.name : null);
  const family = cpuFamily(l.processor);
  const gpu = laptopGpuType(gpuText);
  return {
    cpu: family === "Entry" ? null : family,
    cpuTier: cpuTier(family),
    ramGb: sizeGb(l.ram),
    storageGb: sizeGb(l.storage),
    gpu,
    gpuName: gpu === "dedicated" ? dedicatedGpuName(gpuText) : null,
    inches: inches(l.display),
    weightKg: weightKg(l.weight),
  };
}

export function screenMatches(pref: ScreenPref, size: number | null): boolean {
  if (pref === "any") return true;
  if (size === null) return false;
  if (pref === "13-14") return size < 15;
  if (pref === "15-16") return size >= 15 && size < 17;
  return size >= 17;
}

/* ---------- budget ---------- */

export interface BudgetRange {
  min: number;
  /** Top stop of the slider; choosing it means "no limit". */
  max: number;
}

/** Slider range from the real in-stock prices: cheapest (rounded down) to the top stop. */
export function budgetRange(laptops: StoreLaptop[]): BudgetRange {
  const prices = laptops.filter((l) => l.available && l.price > 0).map((l) => l.price);
  if (prices.length === 0) return { min: BUDGET_STEP, max: BUDGET_TOP };
  const min = Math.max(BUDGET_STEP, Math.floor(Math.min(...prices) / BUDGET_STEP) * BUDGET_STEP);
  const top = Math.ceil(Math.max(...prices) / 50_000) * 50_000;
  return { min, max: Math.max(min + BUDGET_STEP, Math.min(BUDGET_TOP, top)) };
}

/** Quick budget chips inside the range (the "no limit" chip is added by the form). */
export function budgetChips(range: BudgetRange): number[] {
  return BUDGET_CHIPS.filter((b) => b > range.min && b < range.max);
}

/** Round a budget to the slider step and clamp it; null (no limit) at or past the top stop. */
export function normaliseBudget(value: number | null, range: BudgetRange): number | null {
  if (value === null || !Number.isFinite(value)) return null;
  const stepped = Math.round(value / BUDGET_STEP) * BUDGET_STEP;
  if (stepped >= range.max) return null;
  return Math.max(range.min, stepped);
}

/* ---------- URL state ---------- */

export interface LaptopFinderInput {
  /** Highest price in PKR; null = no upper limit. */
  budget: number | null;
  use: LaptopUse;
  screen: ScreenPref;
  /** Brand slug, or null for any brand. */
  brand: string | null;
  light: boolean;
}

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const isOneOf = <T extends string>(list: readonly T[], v: string | undefined): v is T =>
  v !== undefined && (list as readonly string[]).includes(v);

/**
 * Reads the finder from the URL (`?use=gaming&budget=400000&size=15-16&brand=hp&light=1`).
 * Unknown values fall back to defaults. `submitted` is true once a use is in the URL.
 */
export function parseLaptopFinderQuery(
  sp: Params,
  opts: { range: BudgetRange; brands: string[] },
): { input: LaptopFinderInput; submitted: boolean } {
  const use = first(sp.use);
  const size = first(sp.size);
  const brand = first(sp.brand);
  const rawBudget = first(sp.budget);
  const budget =
    rawBudget === undefined
      ? DEFAULT_BUDGET
      : rawBudget === "any"
        ? null
        : /^\d{4,8}$/.test(rawBudget)
          ? normaliseBudget(Number(rawBudget), opts.range)
          : DEFAULT_BUDGET;
  return {
    input: {
      budget: budget === null ? null : normaliseBudget(budget, opts.range),
      use: isOneOf(LAPTOP_USES, use) ? use : "office",
      screen: isOneOf(SCREEN_PREFS, size) ? size : "any",
      brand: brand && opts.brands.includes(brand) ? brand : null,
      light: first(sp.light) === "1",
    },
    submitted: isOneOf(LAPTOP_USES, use),
  };
}

/** The query string for a finder state (no leading "?"). Defaults are left out. */
export function laptopFinderSearch(input: LaptopFinderInput): string {
  const q = new URLSearchParams();
  q.set("use", input.use);
  q.set("budget", input.budget === null ? "any" : String(input.budget));
  if (input.screen !== "any") q.set("size", input.screen);
  if (input.brand) q.set("brand", input.brand);
  if (input.light) q.set("light", "1");
  return q.toString();
}

/* ---------- picking ---------- */

export type LaptopReason =
  | { code: "gpu"; gpu: string | null }
  | { code: "ramCpu"; ramGb: number; cpu: string; purpose: "edit" | "code" }
  | { code: "ram"; ramGb: number; purpose: "edit" | "code" }
  | { code: "cpu"; cpu: string; purpose: "edit" | "code" }
  | { code: "light"; kg: number }
  | { code: "compact"; inches: number }
  | { code: "everyday"; cpu: string; ramGb: number }
  | { code: "underBudget"; saving: number }
  | { code: "fitsBudget" };

export interface LaptopPick {
  laptop: StoreLaptop;
  facts: LaptopFacts;
  score: number;
  reason: LaptopReason;
}

export interface LaptopFinderResult {
  picks: LaptopPick[];
  /**
   * When there are fewer than MIN_PICKS picks and a budget is set: the price of the cheapest
   * in-stock laptop that fits every other choice, to suggest a wider budget. Null otherwise.
   */
  widenTo: number | null;
}

/** Minimum RAM each use wants when enough laptops have it. */
const RAM_FLOOR: Record<LaptopUse, number> = {
  office: 8,
  student: 8,
  gaming: 8,
  creative: 16,
  programming: 16,
};

/** Weights of each 0–1 part of the score, per use. They add up to 1. */
const WEIGHTS: Record<LaptopUse, Partial<Record<Part, number>>> = {
  gaming: { gpu: 0.55, cpu: 0.2, ram: 0.15, value: 0.1 },
  creative: { ram: 0.3, cpu: 0.3, gpu: 0.15, storage: 0.15, value: 0.1 },
  programming: { ram: 0.35, cpu: 0.35, storage: 0.1, value: 0.2 },
  office: { value: 0.45, cpu: 0.2, ram: 0.15, carry: 0.2 },
  student: { value: 0.45, carry: 0.3, cpu: 0.15, ram: 0.1 },
};
/** With "light" on, this share of the score is how easy the laptop is to carry. */
const LIGHT_SHARE = 0.25;
type Part = "cpu" | "ram" | "storage" | "gpu" | "carry" | "value";

/** What an unlisted spec scores: a little under the middle, so listed specs win ties. */
const UNKNOWN = 0.4;

function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n));
}

function parts(f: LaptopFacts, price: number, lo: number, hi: number): Record<Part, number> {
  return {
    cpu: f.cpuTier === null ? UNKNOWN : f.cpuTier / 4,
    ram: f.ramGb === null ? UNKNOWN : clamp01(Math.log2(f.ramGb / 8) / 2),
    storage: f.storageGb === null ? UNKNOWN : clamp01(Math.log2(f.storageGb / 256) / 2),
    gpu:
      f.gpu === "dedicated"
        ? 0.5 + 0.5 * (gpuClass(f.gpuName) ?? 0.5)
        : f.gpu === "integrated"
          ? 0
          : 0.2,
    carry: carryScore(f),
    value: hi === lo ? 1 : 1 - (price - lo) / (hi - lo),
  };
}

/** Easy to carry: listed weight first (1.4 kg → high, 2.4 kg → 0), else screen size. */
function carryScore(f: LaptopFacts): number {
  if (f.weightKg !== null) return clamp01((2.4 - f.weightKg) / 1.0);
  if (f.inches !== null) return f.inches < 15 ? 0.6 : f.inches < 17 ? 0.2 : 0;
  return 0.3;
}

export function scoreLaptop(
  f: LaptopFacts,
  price: number,
  input: LaptopFinderInput,
  lo: number,
  hi: number,
): number {
  const p = parts(f, price, lo, hi);
  const w = WEIGHTS[input.use];
  let score = 0;
  for (const [key, weight] of Object.entries(w) as [Part, number][]) score += weight * p[key];
  if (input.light) score = (1 - LIGHT_SHARE) * score + LIGHT_SHARE * p.carry;
  return Math.round(score * 10_000) / 10_000;
}

/** One plain reason, built only from listed specs. */
export function pickReason(f: LaptopFacts, price: number, input: LaptopFinderInput): LaptopReason {
  const budgetLine = (): LaptopReason =>
    input.budget !== null && input.budget - price >= 5_000
      ? { code: "underBudget", saving: input.budget - price }
      : { code: "fitsBudget" };
  switch (input.use) {
    case "gaming":
      return { code: "gpu", gpu: f.gpuName };
    case "creative":
    case "programming": {
      const purpose = input.use === "creative" ? "edit" : "code";
      if (f.ramGb !== null && f.cpu !== null)
        return { code: "ramCpu", ramGb: f.ramGb, cpu: f.cpu, purpose };
      if (f.ramGb !== null) return { code: "ram", ramGb: f.ramGb, purpose };
      if (f.cpu !== null) return { code: "cpu", cpu: f.cpu, purpose };
      return budgetLine();
    }
    case "office":
    case "student": {
      if (input.light && f.weightKg !== null && f.weightKg <= LIGHT_KG)
        return { code: "light", kg: f.weightKg };
      if (input.light && f.weightKg === null && f.inches !== null && f.inches < 15)
        return { code: "compact", inches: f.inches };
      const saving = input.budget === null ? 0 : input.budget - price;
      if (input.use === "student" && input.budget !== null && saving >= input.budget * 0.15)
        return { code: "underBudget", saving };
      if (f.cpu !== null && f.ramGb !== null)
        return { code: "everyday", cpu: f.cpu, ramGb: f.ramGb };
      return budgetLine();
    }
  }
}

/** Same model in another SKU: the name without its bracketed part number. */
function baseName(name: string): string {
  return name
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** Every in-stock laptop that fits the hard choices (budget aside): brand, screen, gaming GPU. */
function fitsChoices(l: StoreLaptop, f: LaptopFacts, input: LaptopFinderInput): boolean {
  if (!l.available || l.price <= 0) return false;
  if (input.brand !== null && l.brand !== input.brand) return false;
  if (!screenMatches(input.screen, f.inches)) return false;
  if (input.use === "gaming" && f.gpu !== "dedicated") return false;
  return true;
}

/** Picks 0–5 in-stock laptops within budget for the buyer's choices, best first. */
export function findLaptops(laptops: StoreLaptop[], input: LaptopFinderInput): LaptopFinderResult {
  const fitting = laptops
    .map((laptop) => ({ laptop, facts: laptopFacts(laptop) }))
    .filter(({ laptop, facts }) => fitsChoices(laptop, facts, input));
  let pool = fitting.filter(({ laptop }) => input.budget === null || laptop.price <= input.budget);

  // A soft RAM floor: kept only when enough laptops meet it.
  const floor = RAM_FLOOR[input.use];
  const withRam = pool.filter(({ facts }) => facts.ramGb !== null && facts.ramGb >= floor);
  if (withRam.length >= MIN_PICKS) pool = withRam;

  const prices = pool.map(({ laptop }) => laptop.price);
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  const ranked = pool
    .map(({ laptop, facts }) => ({
      laptop,
      facts,
      score: scoreLaptop(facts, laptop.price, input, lo, hi),
    }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.laptop.price - b.laptop.price ||
        a.laptop.slug.localeCompare(b.laptop.slug),
    );

  // One per model, and (without a brand choice) at most two per brand while others are left.
  const seen = new Set<string>();
  const unique = ranked.filter(({ laptop }) => {
    const key = baseName(laptop.name);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const chosen: typeof unique = [];
  const perBrand = new Map<string, number>();
  for (const item of unique) {
    if (chosen.length >= MAX_PICKS) break;
    const n = perBrand.get(item.laptop.brand) ?? 0;
    if (input.brand === null && n >= MAX_PER_BRAND) continue;
    perBrand.set(item.laptop.brand, n + 1);
    chosen.push(item);
  }
  for (const item of unique) {
    if (chosen.length >= MAX_PICKS) break;
    if (!chosen.includes(item)) chosen.push(item);
  }
  chosen.sort(
    (a, b) =>
      b.score - a.score ||
      a.laptop.price - b.laptop.price ||
      a.laptop.slug.localeCompare(b.laptop.slug),
  );

  const picks: LaptopPick[] = chosen.map(({ laptop, facts, score }) => ({
    laptop,
    facts,
    score,
    reason: pickReason(facts, laptop.price, input),
  }));

  let widenTo: number | null = null;
  if (picks.length < MIN_PICKS && input.budget !== null) {
    const above = fitting
      .filter(({ laptop }) => laptop.price > input.budget!)
      .map(({ laptop }) => laptop.price);
    widenTo = above.length ? Math.min(...above) : null;
  }
  return { picks, widenTo };
}

/** Brands with in-stock laptops, most laptops first (ties by slug). */
export function finderBrands(laptops: StoreLaptop[]): string[] {
  const counts = new Map<string, number>();
  for (const l of laptops) if (l.available) counts.set(l.brand, (counts.get(l.brand) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([b]) => b);
}
