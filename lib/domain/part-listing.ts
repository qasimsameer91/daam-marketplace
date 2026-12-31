/**
 * PC part listings on the marketplace (owner decision, 29 Dec): people may list PC parts they own,
 * new or used, with condition rules. Accessories (earbuds, chargers, cables, cases, covers, power
 * banks) are never listed. Daam does not sell phone cases either (owner, 31 Dec 2026).
 *
 * Pure functions: no React, no I/O. The Zod schema (lib/validation/part-listing.ts) and the
 * proposed DB checks (supabase/migrations/20261230120000_part_listings.sql) follow these rules.
 */
import type { PartCategory } from "@/lib/mock/daam-pc-parts";
import { isValidPrice } from "./pricing";

/** The store's PartCategory list, in the order the PC parts page shows it. */
export const MARKET_PART_CATEGORIES = [
  "gpu",
  "cpu",
  "ram",
  "ssd",
  "motherboard",
  "psu",
  "monitor",
] as const satisfies readonly PartCategory[];
export type MarketPartCategory = (typeof MARKET_PART_CATEGORIES)[number];

export const PART_CONDITIONS = [
  "new_sealed",
  "open_box",
  "used_like_new",
  "used_good",
  "used_fair",
] as const;
export type PartCondition = (typeof PART_CONDITIONS)[number];

/** PSUs often carry 7–10 year warranties, so the cap is 10 years. */
export const MAX_PART_WARRANTY_MONTHS = 120;
/** GB. RAM: a single stick or kit; SSD: 64 GB up to 32 TB. */
export const CAPACITY_LIMITS = {
  ram: { min: 2, max: 512 },
  ssd: { min: 64, max: 32_768 },
} as const;
/** One-tap capacity chips in the sell form (any other value can be typed). */
export const CAPACITY_CHOICES = {
  ram: [8, 16, 32, 64],
  ssd: [256, 512, 1024, 2048, 4096],
} as const;
/** Inches, diagonal. One decimal (23.8, 27, 34). */
export const MONITOR_SIZE_LIMITS = { min: 10, max: 65 } as const;

export function isMarketPartCategory(v: unknown): v is MarketPartCategory {
  return typeof v === "string" && (MARKET_PART_CATEGORIES as readonly string[]).includes(v);
}

/** GPUs and PSUs: "Used for mining?" (yes/no) and "Warranty left (months)" are required. */
export function needsMiningAndWarranty(category: MarketPartCategory): boolean {
  return category === "gpu" || category === "psu";
}

/** RAM and SSDs: capacity is required. */
export function needsCapacity(category: MarketPartCategory): category is "ram" | "ssd" {
  return category === "ram" || category === "ssd";
}

/** Monitors: size and "Any dead pixels?" (yes/no) are required. */
export function needsMonitorDetails(category: MarketPartCategory): boolean {
  return category === "monitor";
}

export interface PartDetails {
  category: MarketPartCategory;
  condition: PartCondition;
  usedForMining: boolean | null;
  warrantyMonths: number | null;
  capacityGb: number | null;
  screenSizeIn: number | null;
  hasDeadPixels: boolean | null;
}

export type PartDetailField = Exclude<keyof PartDetails, "category" | "condition">;

export type PartRuleCode =
  | "mining_required"
  | "warranty_required"
  | "warranty_range"
  | "capacity_required"
  | "capacity_range"
  | "screen_size_required"
  | "screen_size_range"
  | "dead_pixels_required"
  | "sealed_cannot_be_mined";

export interface PartRuleIssue {
  field: PartDetailField;
  code: PartRuleCode;
}

const isWholeNumber = (v: number | null): v is number =>
  typeof v === "number" && Number.isInteger(v);

/** One decimal place at most (23.8 yes, 23.85 no). */
const hasOneDecimal = (v: number) => Math.abs(Math.round(v * 10) - v * 10) < 1e-9;

/**
 * The per-category rules. Returns every problem (empty = fine). Fields that don't apply to the
 * category are ignored here; `cleanPartDetails` clears them before saving.
 */
export function checkPartDetails(d: PartDetails): PartRuleIssue[] {
  const issues: PartRuleIssue[] = [];
  if (needsMiningAndWarranty(d.category)) {
    if (d.usedForMining === null) issues.push({ field: "usedForMining", code: "mining_required" });
    else if (d.usedForMining && d.condition === "new_sealed")
      issues.push({ field: "usedForMining", code: "sealed_cannot_be_mined" });
    if (d.warrantyMonths === null || Number.isNaN(d.warrantyMonths))
      issues.push({ field: "warrantyMonths", code: "warranty_required" });
    else if (
      !isWholeNumber(d.warrantyMonths) ||
      d.warrantyMonths < 0 ||
      d.warrantyMonths > MAX_PART_WARRANTY_MONTHS
    )
      issues.push({ field: "warrantyMonths", code: "warranty_range" });
  }
  if (needsCapacity(d.category)) {
    const { min, max } = CAPACITY_LIMITS[d.category];
    if (d.capacityGb === null || Number.isNaN(d.capacityGb))
      issues.push({ field: "capacityGb", code: "capacity_required" });
    else if (!isWholeNumber(d.capacityGb) || d.capacityGb < min || d.capacityGb > max)
      issues.push({ field: "capacityGb", code: "capacity_range" });
  }
  if (needsMonitorDetails(d.category)) {
    const { min, max } = MONITOR_SIZE_LIMITS;
    const size = d.screenSizeIn;
    if (size === null || Number.isNaN(size))
      issues.push({ field: "screenSizeIn", code: "screen_size_required" });
    else if (size < min || size > max || !hasOneDecimal(size))
      issues.push({ field: "screenSizeIn", code: "screen_size_range" });
    if (d.hasDeadPixels === null)
      issues.push({ field: "hasDeadPixels", code: "dead_pixels_required" });
  }
  return issues;
}

/** Clear answers that don't belong to the category (e.g. after switching GPU → CPU). */
export function cleanPartDetails<T extends PartDetails>(d: T): T {
  const mining = needsMiningAndWarranty(d.category);
  const monitor = needsMonitorDetails(d.category);
  return {
    ...d,
    usedForMining: mining ? d.usedForMining : null,
    warrantyMonths: mining ? d.warrantyMonths : null,
    capacityGb: needsCapacity(d.category) ? d.capacityGb : null,
    screenSizeIn: monitor ? d.screenSizeIn : null,
    hasDeadPixels: monitor ? d.hasDeadPixels : null,
  };
}

// ---------------------------------------------------------------------------------------------
// Accessory blocklist
// ---------------------------------------------------------------------------------------------

export const ACCESSORY_KINDS = [
  "earbuds",
  "charger",
  "cable",
  "case",
  "cover",
  "power_bank",
] as const;
export type AccessoryKind = (typeof ACCESSORY_KINDS)[number];

const ACCESSORY_PATTERNS: [AccessoryKind, RegExp][] = [
  [
    "earbuds",
    /\b(ear ?buds?|ear ?phones?|air ?pods?|buds|tws|hands-?free|head ?phones?|head ?sets?|neckbands?)\b/,
  ],
  ["power_bank", /\bpower ?banks?\b/],
  ["charger", /\b(chargers?|charging (brick|block|adapter)|wall adapters?|power adapters?)\b/],
  ["cable", /\b(cables?|cords?)\b/],
  ["case", /\b(cases?)\b/],
  ["cover", /\b(covers?|screen ?protectors?|screen ?guards?|tempered glass|skins?)\b/],
];

/**
 * Words after "with" / "incl." / "+" describe what comes in the box ("RM850x with all cables"),
 * not what is being sold, so only the text before them is checked.
 */
function itemPart(text: string): string {
  const lower = text.toLowerCase().replace(/\s+/g, " ").trim();
  const cut = lower.search(/(^|\s)(with|w\/|incl\.?|including|plus|\+|&)(\s|$)/);
  return cut > 0 ? lower.slice(0, cut) : lower;
}

/**
 * The accessory a brand/model text describes, or null. "Galaxy Buds 2" → earbuds,
 * "Anker 20W charger" → charger; "Corsair RM850x with cables" → null (a PSU).
 */
export function findAccessory(...texts: (string | null | undefined)[]): AccessoryKind | null {
  for (const text of texts) {
    if (!text) continue;
    const item = itemPart(text);
    for (const [kind, pattern] of ACCESSORY_PATTERNS) if (pattern.test(item)) return kind;
  }
  return null;
}

// ---------------------------------------------------------------------------------------------
// Display helpers
// ---------------------------------------------------------------------------------------------

/** "16GB", "1TB", "1.5TB" (binary TB: 1024 GB = 1TB, the way shops label SSDs). */
export function formatCapacity(gb: number): string {
  if (gb >= 1024) {
    const tb = Math.round((gb / 1024) * 10) / 10;
    return `${String(tb)}TB`;
  }
  return `${gb}GB`;
}

/** The small spec line under a part's name: capacity, or monitor size. Empty when none. */
export function partSpecLabel(
  d: Pick<PartDetails, "category" | "capacityGb" | "screenSizeIn">,
): string {
  if (needsCapacity(d.category) && d.capacityGb) return formatCapacity(d.capacityGb);
  if (needsMonitorDetails(d.category) && d.screenSizeIn) return `${d.screenSizeIn}″`;
  return "";
}

/** "MSI RTX 3060 Ventus 2X". The brand is not repeated when the model already starts with it. */
export function partTitle(brand: string, model: string): string {
  const b = brand.trim().replace(/\s+/g, " ");
  const m = model.trim().replace(/\s+/g, " ");
  if (!b) return m;
  if (!m) return b;
  return m.toLowerCase().startsWith(b.toLowerCase()) ? m : `${b} ${m}`;
}

/** Integer PKR within the marketplace limits (same as phone listings). */
export function isValidPartPrice(amount: unknown): amount is number {
  return isValidPrice(amount);
}
