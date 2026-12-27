import type { FinderSpecs } from "./finder-specs";

/**
 * "Which phone should I buy?" — a rules-based buyer finder over the Daam Store catalogue.
 * Pure and deterministic: no AI, no network. Prices come from the catalogue as they are; a spec
 * that is missing scores neutral (0.5) and never produces a reason, so nothing is guessed.
 */

export const FINDER_PRIORITIES = [
  "camera",
  "battery",
  "performance",
  "display",
  "compact",
] as const;
export type FinderPriority = (typeof FINDER_PRIORITIES)[number];
export const MAX_PRIORITIES = 2;

export const PTA_NEEDS = ["yes", "no", "any"] as const;
export type PtaNeed = (typeof PTA_NEEDS)[number];

export const FINDER_SOURCES = ["store", "used", "either"] as const;
export type FinderSource = (typeof FINDER_SOURCES)[number];

export const BUDGET_MIN = 15_000;
/** The slider's top stop means "no upper limit" (shown as Rs 300,000+). */
export const BUDGET_MAX = 300_000;
export const BUDGET_STEP = 5_000;
/** A pick may cost up to 10% more than the budget, and is then labelled "a bit over budget". */
export const OVER_BUDGET_RATIO = 1.1;
export const MAX_PICKS = 5;
/** Without a brand preference, at most this many picks from one brand (if there are enough). */
const MAX_PER_BRAND = 2;
/** Prefer phones that use at least this share of the budget, unless that leaves too few. */
const FLOOR_RATIO = 0.45;
const MIN_GOOD_PICKS = 3;

export interface FinderCandidate {
  id: string;
  name: string;
  /** Name without the RAM/storage variant, used to avoid showing one model twice. */
  baseName: string;
  brand: string;
  price: number;
  href: string;
  imageUrl: string | null;
  /** Daam Store phones are sealed, PTA approved stock. */
  ptaApproved: boolean;
  specs: FinderSpecs;
}

export interface FinderInput {
  /** Highest price in PKR; null = no upper limit. */
  budget: number | null;
  priorities: FinderPriority[];
  pta: PtaNeed;
  source: FinderSource;
  /** Brand slug, or null for any brand. */
  brand: string | null;
}

export type FinderReason =
  | { code: "camera"; mp: number; cameras: number | null }
  | { code: "battery"; mah: number }
  | { code: "performance"; chipset: string | null; ramGb: number | null }
  | { code: "display"; inches: number | null; hz: number | null; panel: "oled" | "lcd" | null }
  | { code: "compact"; inches: number | null; weightG: number | null }
  | { code: "underBudget"; saving: number }
  | { code: "fitsBudget" }
  | { code: "overBudget"; extra: number }
  | { code: "ptaSealed" }
  | { code: "brand"; brand: string };

export interface FinderPick {
  id: string;
  name: string;
  brand: string;
  price: number;
  href: string;
  imageUrl: string | null;
  specs: FinderSpecs;
  overBudget: boolean;
  reasons: FinderReason[];
  score: number;
}

export interface FinderResult {
  picks: FinderPick[];
  /** The chosen brand had nothing near the budget, so other brands are shown. */
  brandRelaxed: boolean;
  /** Set when there are no picks: the cheapest phone that would match (to suggest a budget). */
  cheapestPrice: number | null;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const NEUTRAL = 0.5;
const or = (n: number | null) => (n === null ? NEUTRAL : n);

/** Each priority scores 0–1, or null when the phone has none of the specs for it. */
export function priorityScore(priority: FinderPriority, s: FinderSpecs): number | null {
  switch (priority) {
    case "camera": {
      if (s.mainMp === null) return null;
      const mp = clamp01(Math.log(s.mainMp / 8) / Math.log(64 / 8));
      const lenses = s.rearCameras === null ? NEUTRAL : clamp01((s.rearCameras - 1) / 2);
      const front = s.frontMp === null ? NEUTRAL : clamp01(s.frontMp / 32);
      return 0.6 * mp + 0.25 * lenses + 0.15 * front;
    }
    case "battery":
      return s.batteryMah === null ? null : clamp01((s.batteryMah - 4000) / 3000);
    case "performance": {
      if (s.chipTier === null && s.ramGb === null) return null;
      const chip = s.chipTier === null ? null : (s.chipTier - 1) / 4;
      const ram = s.ramGb === null ? null : clamp01((s.ramGb - 3) / 9);
      return 0.65 * or(chip) + 0.35 * or(ram);
    }
    case "display": {
      if (s.displayInches === null && s.refreshHz === null && s.panel === null) return null;
      const size = s.displayInches === null ? null : clamp01((s.displayInches - 6.1) / 0.8);
      const hz = s.refreshHz === null ? null : clamp01((s.refreshHz - 60) / 60);
      const panel = s.panel === null ? null : s.panel === "oled" ? 1 : 0;
      return 0.2 * or(size) + 0.4 * or(hz) + 0.4 * or(panel);
    }
    case "compact": {
      if (s.displayInches === null && s.weightG === null) return null;
      const size = s.displayInches === null ? null : clamp01((6.9 - s.displayInches) / 0.8);
      const weight = s.weightG === null ? null : clamp01((215 - s.weightG) / 50);
      return 0.6 * or(size) + 0.4 * or(weight);
    }
  }
}

const GENERAL: FinderPriority[] = ["camera", "battery", "performance", "display"];

function generalScore(s: FinderSpecs): number {
  return GENERAL.reduce((sum, p) => sum + or(priorityScore(p, s)), 0) / GENERAL.length;
}

function fitScore(priorities: FinderPriority[], s: FinderSpecs): number {
  if (priorities.length === 0) return generalScore(s);
  return priorities.reduce((sum, p) => sum + or(priorityScore(p, s)), 0) / priorities.length;
}

/** Share of the asked priorities (or the four general ones) that this phone has specs for. */
function knownShare(priorities: FinderPriority[], s: FinderSpecs): number {
  const list = priorities.length ? priorities : GENERAL;
  return list.filter((p) => priorityScore(p, s) !== null).length / list.length;
}

/**
 * 0–1: how well a phone matches the answers. Spending more of the budget counts a little.
 * Missing specs score neutral; a small penalty keeps phones we can explain ahead of phones we
 * know nothing about, and a phone over the budget loses a little too.
 */
export function scoreCandidate(c: FinderCandidate, input: FinderInput, topPrice: number): number {
  const limit = input.budget ?? topPrice;
  const spend = limit > 0 ? clamp01(Math.min(c.price, limit) / limit) : 0;
  const over = input.budget !== null && c.price > input.budget;
  const score =
    0.65 * fitScore(input.priorities, c.specs) +
    0.2 * spend +
    0.15 * generalScore(c.specs) -
    0.1 * (1 - knownShare(input.priorities, c.specs)) -
    (over ? 0.05 : 0);
  return Math.round(score * 1000) / 1000;
}

const REASON_MIN = 0.55;

function priorityReason(p: FinderPriority, s: FinderSpecs): FinderReason | null {
  const score = priorityScore(p, s);
  if (score === null || score < REASON_MIN) return null;
  switch (p) {
    case "camera":
      return s.mainMp === null
        ? null
        : {
            code: "camera",
            mp: s.mainMp,
            cameras: s.rearCameras && s.rearCameras > 1 ? s.rearCameras : null,
          };
    case "battery":
      return s.batteryMah === null ? null : { code: "battery", mah: s.batteryMah };
    case "performance":
      return {
        code: "performance",
        chipset: s.chipTier === null ? null : s.chipset,
        ramGb: s.ramGb,
      };
    case "display":
      return { code: "display", inches: s.displayInches, hz: s.refreshHz, panel: s.panel };
    case "compact":
      return { code: "compact", inches: s.displayInches, weightG: s.weightG };
  }
}

export function reasonsFor(
  c: FinderCandidate,
  input: FinderInput,
  brandRelaxed: boolean,
): FinderReason[] {
  const featured: FinderReason[] = [];
  const asked = input.priorities.length > 0 ? input.priorities : [];
  for (const p of asked) {
    const r = priorityReason(p, c.specs);
    if (r) featured.push(r);
  }
  if (featured.length === 0) {
    // Nothing asked (or nothing strong): name the phone's strongest known side, if any.
    const best = GENERAL.map((p) => ({ p, score: priorityScore(p, c.specs) }))
      .filter((x): x is { p: FinderPriority; score: number } => x.score !== null)
      .sort((a, b) => b.score - a.score)[0];
    const r = best ? priorityReason(best.p, c.specs) : null;
    if (r) featured.push(r);
  }

  let money: FinderReason;
  if (input.budget !== null && c.price > input.budget) {
    money = { code: "overBudget", extra: c.price - input.budget };
  } else if (input.budget !== null && input.budget - c.price >= 2000) {
    money = { code: "underBudget", saving: input.budget - c.price };
  } else {
    money = { code: "fitsBudget" };
  }
  const extras: FinderReason[] = [];
  if (input.pta === "yes" && input.source !== "used") extras.push({ code: "ptaSealed" });
  if (input.brand && !brandRelaxed && c.brand === input.brand)
    extras.push({ code: "brand", brand: c.brand });

  // Always keep the money line (it carries the "over budget" warning); at most 3 reasons.
  return [...featured.slice(0, 2), money, ...extras].slice(0, 3);
}

/** Best-scoring candidate per model name, best first. */
function bestPerModel(list: { c: FinderCandidate; score: number }[]) {
  const seen = new Set<string>();
  return [...list]
    .sort((a, b) => b.score - a.score || b.c.price - a.c.price || a.c.name.localeCompare(b.c.name))
    .filter(({ c }) => {
      const key = c.baseName.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function takeWithBrandCap<T extends { c: FinderCandidate }>(
  list: T[],
  n: number,
  cap: boolean,
): T[] {
  if (!cap) return list.slice(0, n);
  const count = new Map<string, number>();
  const picked: T[] = [];
  const skipped: T[] = [];
  for (const item of list) {
    if (picked.length >= n) break;
    const used = count.get(item.c.brand) ?? 0;
    if (used < MAX_PER_BRAND) {
      picked.push(item);
      count.set(item.c.brand, used + 1);
    } else skipped.push(item);
  }
  // Too few brands to fill the list: allow repeats rather than show fewer phones.
  for (const item of skipped) if (picked.length < n) picked.push(item);
  return picked.sort((a, b) => list.indexOf(a) - list.indexOf(b));
}

export function findPhones(candidates: FinderCandidate[], input: FinderInput): FinderResult {
  const topPrice = candidates.reduce((m, c) => Math.max(m, c.price), 0);
  const ceiling = input.budget === null ? Infinity : input.budget * OVER_BUDGET_RATIO;

  let brandRelaxed = false;
  let pool = input.pta === "yes" ? candidates.filter((c) => c.ptaApproved) : candidates;
  if (input.brand) {
    const ofBrand = pool.filter((c) => c.brand === input.brand);
    if (ofBrand.some((c) => c.price <= ceiling)) pool = ofBrand;
    else brandRelaxed = true;
  }

  const scored = pool
    .filter((c) => c.price <= ceiling)
    .map((c) => ({ c, score: scoreCandidate(c, input, topPrice) }));

  if (scored.length === 0) {
    const cheapest = pool.reduce<number | null>(
      (m, c) => (m === null || c.price < m ? c.price : m),
      null,
    );
    return { picks: [], brandRelaxed, cheapestPrice: cheapest };
  }

  const limit = input.budget ?? BUDGET_MAX;
  const within = scored.filter(({ c }) => input.budget === null || c.price <= input.budget);
  const near = within.filter(({ c }) => c.price >= limit * FLOOR_RATIO);
  const inBudget = bestPerModel(near.length >= MIN_GOOD_PICKS ? near : within);
  const inNames = new Set(inBudget.map(({ c }) => c.baseName.toLowerCase()));
  const over = bestPerModel(
    scored.filter(
      ({ c }) =>
        input.budget !== null && c.price > input.budget && !inNames.has(c.baseName.toLowerCase()),
    ),
  );

  const cap = !input.brand || brandRelaxed;
  let chosen = takeWithBrandCap(inBudget, MAX_PICKS, cap);
  const extra: typeof over = [];
  if (chosen.length < MIN_GOOD_PICKS) {
    extra.push(...over.slice(0, MIN_GOOD_PICKS - chosen.length));
  } else if (over[0] && over[0].score > chosen[0]!.score + 0.05) {
    // Clearly better for a little more money: show it last, labelled.
    extra.push(over[0]);
    chosen = chosen.slice(0, MAX_PICKS - 1);
  }

  const picks = [...chosen, ...extra].map(({ c, score }): FinderPick => ({
    id: c.id,
    name: c.name,
    brand: c.brand,
    price: c.price,
    href: c.href,
    imageUrl: c.imageUrl,
    specs: c.specs,
    overBudget: input.budget !== null && c.price > input.budget,
    reasons: reasonsFor(c, input, brandRelaxed),
    score,
  }));
  return { picks, brandRelaxed, cheapestPrice: null };
}
