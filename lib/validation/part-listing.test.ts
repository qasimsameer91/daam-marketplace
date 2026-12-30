import { describe, expect, it } from "vitest";
import {
  PART_STEPS,
  PART_STEP_FIELDS,
  createPartListingSchema,
  createPartStepSchema,
  emptyPartDraft,
  type PartListingInput,
} from "./part-listing";

const photos = [1, 2, 3].map((n) => ({ id: `p${n}`, url: `blob:${n}` }));

const valid = (over: Partial<PartListingInput> = {}): PartListingInput => ({
  category: "gpu",
  brand: "MSI",
  model: "RTX 3060 Ventus 2X 12GB",
  condition: "used_good",
  usedForMining: false,
  warrantyMonths: 4,
  capacityGb: null,
  screenSizeIn: null,
  hasDeadPixels: null,
  photos,
  pricePkr: 72_000,
  isNegotiable: true,
  citySlug: "lahore",
  description: "",
  ...over,
});

const codes = (r: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) => (r.success ? [] : (r.error?.issues ?? []).map((i) => `${String(i.path[0])}:${i.message}`));

describe("part listing schema", () => {
  it("accepts a complete GPU listing", () => {
    expect(createPartListingSchema().safeParse(valid()).success).toBe(true);
  });

  it("covers every field in exactly one step", () => {
    const fields = PART_STEPS.flatMap((s) => [...PART_STEP_FIELDS[s]]);
    expect(new Set(fields).size).toBe(fields.length);
    expect(PART_STEPS).toEqual(["part", "condition", "photos", "price"]);
  });

  it("rejects accessories with a friendly code", () => {
    const r = createPartListingSchema().safeParse(
      valid({
        category: "cpu",
        brand: "Samsung",
        model: "Galaxy Buds 2",
        usedForMining: null,
        warrantyMonths: null,
      }),
    );
    expect(codes(r)).toEqual(["model:accessory_not_allowed"]);
  });

  it("requires the GPU/PSU questions", () => {
    const r = createPartListingSchema().safeParse(
      valid({
        category: "psu",
        brand: "Corsair",
        model: "RM850x",
        usedForMining: null,
        warrantyMonths: null,
      }),
    );
    expect(codes(r)).toEqual(["usedForMining:mining_required", "warrantyMonths:warranty_required"]);
  });

  it("requires capacity for RAM and monitor details for monitors", () => {
    const ram = valid({ category: "ram", usedForMining: null, warrantyMonths: null });
    expect(codes(createPartListingSchema().safeParse(ram))).toEqual([
      "capacityGb:capacity_required",
    ]);
    const monitor = valid({ category: "monitor", usedForMining: null, warrantyMonths: null });
    expect(codes(createPartListingSchema().safeParse(monitor))).toEqual([
      "screenSizeIn:screen_size_required",
      "hasDeadPixels:dead_pixels_required",
    ]);
  });

  it("keeps prices whole PKR within the limits", () => {
    expect(codes(createPartListingSchema().safeParse(valid({ pricePkr: 500 })))).toEqual([
      "pricePkr:price_range",
    ]);
    expect(codes(createPartListingSchema().safeParse(valid({ pricePkr: 72_000.5 })))).toEqual([
      "pricePkr:price_invalid",
    ]);
    expect(codes(createPartListingSchema().safeParse(valid({ pricePkr: Number.NaN })))).toEqual([
      "pricePkr:price_invalid",
    ]);
  });

  it("requires 3 photos and a city", () => {
    expect(codes(createPartListingSchema().safeParse(valid({ photos: [] })))).toEqual([
      "photos:photos_min",
    ]);
    expect(codes(createPartListingSchema().safeParse(valid({ citySlug: "" })))).toEqual([
      "citySlug:city_required",
    ]);
  });
});

describe("step schemas", () => {
  it("checks only the part step's own fields", () => {
    const r = createPartStepSchema("part").safeParse({ category: "gpu", brand: "", model: "" });
    expect(codes(r)).toEqual(["brand:part_brand_required", "model:part_model_required"]);
    const accessory = createPartStepSchema("part").safeParse({
      category: "ssd",
      brand: "Anker",
      model: "65W charger",
    });
    expect(codes(accessory)).toEqual(["model:accessory_not_allowed"]);
  });

  it("asks the condition step's questions for the chosen category", () => {
    const step = createPartStepSchema("condition");
    const empty = emptyPartDraft();
    expect(codes(step.safeParse({ ...empty, category: "gpu" }))).toEqual([
      "condition:part_condition_required",
    ]);
    expect(codes(step.safeParse({ ...empty, category: "gpu", condition: "used_good" }))).toEqual([
      "usedForMining:mining_required",
      "warrantyMonths:warranty_required",
    ]);
    expect(
      codes(
        step.safeParse({
          ...empty,
          category: "gpu",
          condition: "new_sealed",
          usedForMining: true,
          warrantyMonths: 36,
        }),
      ),
    ).toEqual(["usedForMining:sealed_cannot_be_mined"]);
    expect(
      codes(step.safeParse({ ...empty, category: "cpu", condition: "used_like_new" })),
    ).toEqual([]);
  });

  it("starts with an empty draft that fails until filled", () => {
    expect(createPartListingSchema().safeParse(emptyPartDraft()).success).toBe(false);
  });
});
