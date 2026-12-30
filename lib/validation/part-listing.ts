/**
 * PC part listing schema, shared by the part sell form (client) and, once the proposed
 * `part_listings` table is approved, the server action that saves it.
 * Rules live in lib/domain/part-listing.ts; this file only maps them onto form fields.
 *
 * Error messages are stable codes; the UI translates them with `t(\`PartSell.errors.${code}\`)`
 * (photo codes reuse `Sell.errors`, which the shared photo step already shows).
 */
import { z } from "zod";
import {
  MARKET_PART_CATEGORIES,
  PART_CONDITIONS,
  checkPartDetails,
  findAccessory,
  type MarketPartCategory,
  type PartCondition,
  type PartRuleCode,
} from "@/lib/domain/part-listing";
import { PRICE_MAX_PKR, PRICE_MIN_PKR } from "@/lib/domain/pricing";
import { MAX_DESCRIPTION, MAX_PHOTOS, MIN_PHOTOS } from "./listing";

export const MAX_PART_BRAND = 40;
export const MAX_PART_MODEL = 80;

export type PartListingErrorCode =
  | PartRuleCode
  | "category_required"
  | "part_brand_required"
  | "part_model_required"
  | "part_text_max"
  | "accessory_not_allowed"
  | "part_condition_required"
  | "photos_min"
  | "photos_max"
  | "price_invalid"
  | "price_range"
  | "city_required"
  | "description_max";

const code = (c: PartListingErrorCode) => c;

const photoSchema = z.object({ id: z.string().min(1), url: z.string().min(1) });

const partShape = {
  // Step 1: your part
  category: z.enum(MARKET_PART_CATEGORIES, code("category_required")),
  brand: z
    .string(code("part_brand_required"))
    .trim()
    .min(1, code("part_brand_required"))
    .max(MAX_PART_BRAND, code("part_text_max")),
  model: z
    .string(code("part_model_required"))
    .trim()
    .min(1, code("part_model_required"))
    .max(MAX_PART_MODEL, code("part_text_max")),
  // Step 2: condition + the questions for this kind of part
  condition: z.enum(PART_CONDITIONS, code("part_condition_required")),
  usedForMining: z.boolean().nullable(),
  warrantyMonths: z.number(code("warranty_required")).nullable(),
  capacityGb: z.number(code("capacity_required")).nullable(),
  screenSizeIn: z.number(code("screen_size_required")).nullable(),
  hasDeadPixels: z.boolean().nullable(),
  // Step 3: photos (the phone wizard's photo step)
  photos: z
    .array(photoSchema)
    .min(MIN_PHOTOS, code("photos_min"))
    .max(MAX_PHOTOS, code("photos_max")),
  // Step 4: price & city
  pricePkr: z
    .number(code("price_invalid"))
    .int(code("price_invalid"))
    .min(PRICE_MIN_PKR, code("price_range"))
    .max(PRICE_MAX_PKR, code("price_range")),
  isNegotiable: z.boolean(),
  citySlug: z.string(code("city_required")).min(1, code("city_required")),
  description: z.string().trim().max(MAX_DESCRIPTION, code("description_max")),
};

export type PartListingField = keyof typeof partShape;

export const PART_STEP_FIELDS = {
  part: ["category", "brand", "model"],
  condition: [
    "condition",
    "usedForMining",
    "warrantyMonths",
    "capacityGb",
    "screenSizeIn",
    "hasDeadPixels",
  ],
  photos: ["photos"],
  price: ["pricePkr", "isNegotiable", "citySlug", "description"],
} as const satisfies Record<string, readonly PartListingField[]>;

export type PartStep = keyof typeof PART_STEP_FIELDS;
export const PART_STEPS = Object.keys(PART_STEP_FIELDS) as PartStep[];

/** Earlier answers a step's rules need (condition questions depend on the category). */
const STEP_CONTEXT: Record<PartStep, readonly PartListingField[]> = {
  part: [],
  condition: ["category"],
  photos: [],
  price: [],
};

type Draft = Partial<Record<PartListingField, unknown>>;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const numOrNull = (v: unknown) => (typeof v === "number" ? v : null);
const boolOrNull = (v: unknown) => (typeof v === "boolean" ? v : null);

function refinePart(v: Draft, ctx: z.RefinementCtx, scope: ReadonlySet<PartListingField>) {
  const issue = (path: PartListingField, message: PartListingErrorCode) => {
    if (scope.has(path)) ctx.addIssue({ code: "custom", path: [path], message });
  };

  // Accessories are never listed (owner, 29 Dec). Checked on what is being sold, not the box.
  if (findAccessory(str(v.brand), str(v.model))) issue("model", "accessory_not_allowed");

  const category = (MARKET_PART_CATEGORIES as readonly string[]).includes(str(v.category))
    ? (v.category as MarketPartCategory)
    : null;
  const condition = (PART_CONDITIONS as readonly string[]).includes(str(v.condition))
    ? (v.condition as PartCondition)
    : null;
  if (!category) return;
  for (const problem of checkPartDetails({
    category,
    // Without a condition yet, only the sealed + mining rule is skipped.
    condition: condition ?? "used_good",
    usedForMining: boolOrNull(v.usedForMining),
    warrantyMonths: numOrNull(v.warrantyMonths),
    capacityGb: numOrNull(v.capacityGb),
    screenSizeIn: numOrNull(v.screenSizeIn),
    hasDeadPixels: boolOrNull(v.hasDeadPixels),
  })) {
    issue(problem.field, problem.code);
  }
}

const ALL_FIELDS = new Set(Object.keys(partShape) as PartListingField[]);

/** The full part listing schema (preview / publish). */
export function createPartListingSchema() {
  return z.object(partShape).superRefine((v, ctx) => refinePart(v, ctx, ALL_FIELDS));
}

/** Schema for one step: its own fields plus the earlier answers its rules need. */
export function createPartStepSchema(step: PartStep) {
  const fields = PART_STEP_FIELDS[step];
  const shape: Record<string, z.ZodType> = {};
  for (const f of fields) shape[f] = partShape[f];
  for (const c of STEP_CONTEXT[step]) shape[c] = z.unknown();
  const scope = new Set<PartListingField>(fields);
  return z.object(shape).superRefine((v, ctx) => refinePart(v as Draft, ctx, scope));
}

export type PartListingInput = z.input<ReturnType<typeof createPartListingSchema>>;
export type PartListingValues = z.output<ReturnType<typeof createPartListingSchema>>;

/** Starting values for a new part listing (nothing chosen yet). */
export function emptyPartDraft(): Partial<PartListingInput> {
  return {
    brand: "",
    model: "",
    usedForMining: null,
    warrantyMonths: null,
    capacityGb: null,
    screenSizeIn: null,
    hasDeadPixels: null,
    photos: [],
    isNegotiable: true,
    description: "",
  };
}
