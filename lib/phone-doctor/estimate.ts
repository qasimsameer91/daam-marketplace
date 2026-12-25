/**
 * Phone Doctor value estimate. Pure and deterministic: no React, no I/O, no clock (the caller
 * passes the year). The output is a rough RANGE for the owner's information, never an offer.
 *
 * Method (each step multiplies the running value):
 *   1. Start from Daam's own current price for a NEW unit of this model (store or coming-soon
 *      list). No Daam price → no estimate.
 *   2. "Used" step: a used phone sells below a new one.
 *   3. Years of use (owner's answer, else years since the model came out, capped).
 *   4. Screen and body grade (AI photo check or the owner's own answers).
 *   5. Battery health, PTA status, box and charger.
 *   6. Spread around the result (wider when we know less), rounded to Rs 500, never above the
 *      new price.
 */
import type { BodyCondition, ScreenCondition } from "@/lib/domain/condition";
import type { PtaStatus } from "@/lib/domain/pta";
import type { AgeAnswer, BoxAnswer } from "./schema";

export const ROUND_TO = 500;

export type ReferenceSource = "daam_store" | "coming_soon";

export interface ReferencePrice {
  /** Integer PKR for a new unit. */
  amount: number;
  source: ReferenceSource;
  /** True when the price is for the exact storage variant the owner picked. */
  variantMatched: boolean;
}

export interface EstimateInput {
  reference: ReferencePrice | null;
  /** Model launch year from the catalogue, if known. */
  releaseYear: number | null;
  currentYear: number;
  /** True when the model comes in more than one storage size. */
  multipleVariants: boolean;
  screen: ScreenCondition;
  body: BodyCondition;
  gradeSource: "ai" | "self";
  /** AI confidence 0–1 (only for gradeSource "ai"). */
  aiConfidence: number | null;
  batteryHealth: number | null;
  pta: PtaStatus;
  box: BoxAnswer;
  charger: boolean;
  age: AgeAnswer;
}

export type BatteryBand = "90_plus" | "85_89" | "80_84" | "70_79" | "under_70" | "unknown";

export type Adjustment =
  | { factor: "used"; percent: number }
  | { factor: "age"; percent: number; years: number; from: "owner" | "release_year" | "assumed" }
  | { factor: "screen"; percent: number; value: ScreenCondition }
  | { factor: "body"; percent: number; value: BodyCondition }
  | { factor: "battery"; percent: number; value: BatteryBand }
  | { factor: "pta"; percent: number; value: PtaStatus }
  | { factor: "box"; percent: number; value: BoxAnswer }
  | { factor: "charger"; percent: number; value: "included" | "missing" };

export type EstimateNote =
  | "variant_not_priced"
  | "battery_unknown"
  | "pta_unknown"
  | "cpid_warning"
  | "low_confidence"
  | "self_assessed"
  | "age_assumed"
  | "capped_at_new";

export type Estimate =
  | {
      ok: true;
      low: number;
      high: number;
      reference: ReferencePrice;
      adjustments: Adjustment[];
      /** Half-width of the range around the middle value, in percent. */
      spreadPercent: number;
      notes: EstimateNote[];
    }
  | { ok: false; reason: "no_reference_price" };

/** A used phone vs the same phone new, before wear. */
export const USED_FACTOR = 0.82;
/** Value kept per year of use (on top of USED_FACTOR). */
export const YEARLY_FACTOR = 0.95;
/** Years of use counted at most (older phones follow their own new price, not a curve). */
export const MAX_AGE_YEARS = 5;
/** When the owner doesn't know: release-year age capped here; no release year → ASSUMED_AGE. */
export const UNKNOWN_AGE_CAP = 3;
export const ASSUMED_AGE = 1.5;

export const SCREEN_FACTOR: Record<ScreenCondition, number> = {
  flawless: 1,
  minor_scratches: 0.97,
  visible_scratches: 0.92,
  replaced: 0.85,
  cracked: 0.7,
};

export const BODY_FACTOR: Record<BodyCondition, number> = {
  flawless: 1,
  minor_marks: 0.98,
  visible_marks: 0.94,
  dents_or_cracks: 0.82,
};

export const PTA_FACTOR: Record<PtaStatus, number> = {
  pta_approved: 1,
  unknown: 0.85,
  non_pta: 0.7,
  // CPID/patched phones can stop working on Pakistani networks; never valued like PTA approved.
  cpid_patched: 0.55,
};

export const BOX_FACTOR: Record<BoxAnswer, number> = {
  box_matching_imei: 1,
  box_not_matching: 0.98,
  no_box: 0.96,
};

export const CHARGER_MISSING_FACTOR = 0.99;

export const BATTERY_FACTOR: Record<BatteryBand, number> = {
  "90_plus": 1,
  "85_89": 0.97,
  "80_84": 0.93,
  "70_79": 0.87,
  under_70: 0.8,
  unknown: 1,
};

const OWNER_AGE: Record<Exclude<AgeAnswer, "unknown">, number> = {
  under_1: 0.5,
  "1_2": 1.5,
  "2_3": 2.5,
  "3_plus": 3.5,
};

const BASE_SPREAD = 7;
const MAX_SPREAD = 25;

export function batteryBand(health: number | null): BatteryBand {
  if (health === null || !Number.isFinite(health)) return "unknown";
  if (health >= 90) return "90_plus";
  if (health >= 85) return "85_89";
  if (health >= 80) return "80_84";
  if (health >= 70) return "70_79";
  return "under_70";
}

/** Years of use, and where the figure came from. */
export function resolveAge(
  age: AgeAnswer,
  releaseYear: number | null,
  currentYear: number,
): { years: number; from: "owner" | "release_year" | "assumed" } {
  const sinceRelease =
    releaseYear !== null && Number.isFinite(releaseYear)
      ? Math.max(0, currentYear - releaseYear)
      : null;
  if (age !== "unknown") {
    let years = OWNER_AGE[age];
    // Nobody has used a phone for longer than it has existed.
    if (sinceRelease !== null) years = Math.min(years, sinceRelease + 0.5);
    return { years: Math.min(years, MAX_AGE_YEARS), from: "owner" };
  }
  if (sinceRelease !== null) {
    return { years: Math.min(sinceRelease, UNKNOWN_AGE_CAP), from: "release_year" };
  }
  return { years: ASSUMED_AGE, from: "assumed" };
}

export function roundDown(amount: number, step = ROUND_TO): number {
  return Math.floor(amount / step) * step;
}

export function roundUp(amount: number, step = ROUND_TO): number {
  return Math.ceil(amount / step) * step;
}

function pct(multiplier: number): number {
  const p = Math.round((multiplier - 1) * 100);
  return p === 0 ? 0 : p; // no "-0"
}

export function estimateValue(input: EstimateInput): Estimate {
  const ref = input.reference;
  if (!ref || !Number.isFinite(ref.amount) || ref.amount <= 0) {
    return { ok: false, reason: "no_reference_price" };
  }

  const notes: EstimateNote[] = [];
  const adjustments: Adjustment[] = [];
  let value = ref.amount;
  let spread = BASE_SPREAD;

  value *= USED_FACTOR;
  adjustments.push({ factor: "used", percent: pct(USED_FACTOR) });

  const age = resolveAge(input.age, input.releaseYear, input.currentYear);
  const ageFactor = YEARLY_FACTOR ** age.years;
  value *= ageFactor;
  adjustments.push({ factor: "age", percent: pct(ageFactor), years: age.years, from: age.from });
  if (age.from === "assumed") {
    notes.push("age_assumed");
    spread += 3;
  } else if (age.from === "release_year") {
    spread += 2;
  }

  const screen = SCREEN_FACTOR[input.screen];
  value *= screen;
  adjustments.push({ factor: "screen", percent: pct(screen), value: input.screen });

  const body = BODY_FACTOR[input.body];
  value *= body;
  adjustments.push({ factor: "body", percent: pct(body), value: input.body });

  if (input.gradeSource === "ai") {
    const confidence = Math.min(Math.max(input.aiConfidence ?? 0, 0), 1);
    spread += Math.round((1 - confidence) * 8);
    if (confidence < 0.5) notes.push("low_confidence");
  } else {
    spread += 3;
    notes.push("self_assessed");
  }

  const band = batteryBand(input.batteryHealth);
  const battery = BATTERY_FACTOR[band];
  value *= battery;
  adjustments.push({ factor: "battery", percent: pct(battery), value: band });
  if (band === "unknown") {
    notes.push("battery_unknown");
    spread += 4;
  }

  const pta = PTA_FACTOR[input.pta];
  value *= pta;
  adjustments.push({ factor: "pta", percent: pct(pta), value: input.pta });
  if (input.pta === "unknown") {
    notes.push("pta_unknown");
    spread += 6;
  }
  if (input.pta === "cpid_patched") {
    notes.push("cpid_warning");
    spread += 4;
  }

  const box = BOX_FACTOR[input.box];
  value *= box;
  adjustments.push({ factor: "box", percent: pct(box), value: input.box });

  const charger = input.charger ? 1 : CHARGER_MISSING_FACTOR;
  value *= charger;
  adjustments.push({
    factor: "charger",
    percent: pct(charger),
    value: input.charger ? "included" : "missing",
  });

  if (!ref.variantMatched && input.multipleVariants) {
    notes.push("variant_not_priced");
    spread += 3;
  }

  spread = Math.min(spread, MAX_SPREAD);

  const ceiling = roundDown(ref.amount);
  let high = roundUp(value * (1 + spread / 100));
  let low = roundDown(value * (1 - spread / 100));
  if (high > ceiling) {
    high = Math.max(ceiling, ROUND_TO);
    notes.push("capped_at_new");
  }
  low = Math.max(low, ROUND_TO);
  if (low >= high) low = Math.max(high - ROUND_TO, ROUND_TO);
  if (low >= high) high = low + ROUND_TO;

  return { ok: true, low, high, reference: ref, adjustments, spreadPercent: spread, notes };
}
