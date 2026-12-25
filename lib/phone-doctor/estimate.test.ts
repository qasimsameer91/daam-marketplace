import { describe, expect, it } from "vitest";
import {
  BODY_FACTOR,
  PTA_FACTOR,
  ROUND_TO,
  SCREEN_FACTOR,
  batteryBand,
  estimateValue,
  resolveAge,
  roundDown,
  roundUp,
  type EstimateInput,
} from "./estimate";

const REF = { amount: 200_000, source: "daam_store" as const, variantMatched: true };

function input(over: Partial<EstimateInput> = {}): EstimateInput {
  return {
    reference: REF,
    releaseYear: 2024,
    currentYear: 2026,
    multipleVariants: false,
    screen: "flawless",
    body: "flawless",
    gradeSource: "ai",
    aiConfidence: 1,
    batteryHealth: 95,
    pta: "pta_approved",
    box: "box_matching_imei",
    charger: true,
    age: "1_2",
    ...over,
  };
}

function ok(over: Partial<EstimateInput> = {}) {
  const r = estimateValue(input(over));
  if (!r.ok) throw new Error("expected an estimate");
  return r;
}

const mid = (r: { low: number; high: number }) => (r.low + r.high) / 2;

describe("estimateValue", () => {
  it("returns no estimate without a Daam price", () => {
    expect(estimateValue(input({ reference: null }))).toEqual({
      ok: false,
      reason: "no_reference_price",
    });
    expect(estimateValue(input({ reference: { ...REF, amount: 0 } })).ok).toBe(false);
    expect(estimateValue(input({ reference: { ...REF, amount: Number.NaN } })).ok).toBe(false);
  });

  it("computes the best-case range: used + 1.5 years, everything else perfect", () => {
    const r = ok();
    // 200,000 × 0.82 × 0.95^1.5 ≈ 151,846; spread 7% → 141,216 … 162,475
    expect(r.low).toBe(141_000);
    expect(r.high).toBe(162_500);
    expect(r.spreadPercent).toBe(7);
    expect(r.notes).toEqual([]);
  });

  it("rounds both ends to Rs 500 (low down, high up)", () => {
    for (const amount of [57_995, 123_456, 333_333, 18_999]) {
      const r = ok({ reference: { ...REF, amount } });
      expect(r.low % ROUND_TO).toBe(0);
      expect(r.high % ROUND_TO).toBe(0);
      expect(r.low).toBeLessThan(r.high);
    }
  });

  it("never goes above the new price", () => {
    for (const amount of [10_000, 57_995, 450_000]) {
      const r = ok({ reference: { ...REF, amount }, age: "under_1", aiConfidence: 0 });
      expect(r.high).toBeLessThanOrEqual(amount);
    }
  });

  it("lists every adjustment in order with whole-number percents", () => {
    const r = ok({ screen: "cracked", pta: "non_pta", box: "no_box", charger: false });
    expect(r.adjustments.map((a) => a.factor)).toEqual([
      "used",
      "age",
      "screen",
      "body",
      "battery",
      "pta",
      "box",
      "charger",
    ]);
    const by = Object.fromEntries(r.adjustments.map((a) => [a.factor, a.percent]));
    expect(by).toEqual({
      used: -18,
      age: -7,
      screen: -30,
      body: 0,
      battery: 0,
      pta: -30,
      box: -4,
      charger: -1,
    });
  });

  it("orders screen grades from best to worst value", () => {
    const order = [
      "flawless",
      "minor_scratches",
      "visible_scratches",
      "replaced",
      "cracked",
    ] as const;
    const mids = order.map((screen) => mid(ok({ screen })));
    for (let i = 1; i < mids.length; i++) expect(mids[i]!).toBeLessThan(mids[i - 1]!);
    expect(Object.keys(SCREEN_FACTOR).sort()).toEqual([...order].sort());
  });

  it("orders body grades from best to worst value", () => {
    const order = ["flawless", "minor_marks", "visible_marks", "dents_or_cracks"] as const;
    const mids = order.map((body) => mid(ok({ body })));
    for (let i = 1; i < mids.length; i++) expect(mids[i]!).toBeLessThan(mids[i - 1]!);
    expect(Object.keys(BODY_FACTOR).sort()).toEqual([...order].sort());
  });

  it("values PTA approved above unknown, non-PTA and CPID, in that order", () => {
    const order = ["pta_approved", "unknown", "non_pta", "cpid_patched"] as const;
    const mids = order.map((pta) => mid(ok({ pta })));
    for (let i = 1; i < mids.length; i++) expect(mids[i]!).toBeLessThan(mids[i - 1]!);
    // CPID is never valued like PTA approved.
    expect(PTA_FACTOR.cpid_patched).toBeLessThan(PTA_FACTOR.non_pta);
  });

  it("warns about CPID and widens the range", () => {
    const r = ok({ pta: "cpid_patched" });
    expect(r.notes).toContain("cpid_warning");
    expect(r.spreadPercent).toBe(11);
  });

  it("widens the range and says so when PTA or battery is unknown", () => {
    const r = ok({ pta: "unknown", batteryHealth: null });
    expect(r.notes).toEqual(expect.arrayContaining(["pta_unknown", "battery_unknown"]));
    expect(r.spreadPercent).toBe(7 + 6 + 4);
    const battery = r.adjustments.find((a) => a.factor === "battery");
    expect(battery).toMatchObject({ value: "unknown", percent: 0 });
  });

  it("lowers the value as battery health drops", () => {
    const mids = [100, 88, 82, 75, 60].map((batteryHealth) => mid(ok({ batteryHealth })));
    for (let i = 1; i < mids.length; i++) expect(mids[i]!).toBeLessThan(mids[i - 1]!);
  });

  it("keeps more value with a matching box and the charger", () => {
    expect(mid(ok({ box: "box_not_matching" }))).toBeLessThan(mid(ok()));
    expect(mid(ok({ box: "no_box" }))).toBeLessThan(mid(ok({ box: "box_not_matching" })));
    expect(mid(ok({ charger: false }))).toBeLessThan(mid(ok()));
  });

  it("lowers the value with more years of use", () => {
    const mids = (["under_1", "1_2", "2_3", "3_plus"] as const).map((age) =>
      mid(ok({ age, releaseYear: 2018 })),
    );
    for (let i = 1; i < mids.length; i++) expect(mids[i]!).toBeLessThan(mids[i - 1]!);
  });

  it("widens the range as AI confidence falls and flags low confidence", () => {
    expect(ok({ aiConfidence: 1 }).spreadPercent).toBe(7);
    expect(ok({ aiConfidence: 0.75 }).spreadPercent).toBe(9);
    const low = ok({ aiConfidence: 0.3 });
    expect(low.spreadPercent).toBe(13);
    expect(low.notes).toContain("low_confidence");
    expect(ok({ aiConfidence: null }).spreadPercent).toBe(15);
  });

  it("marks self-assessed grades and widens the range a little", () => {
    const r = ok({ gradeSource: "self", aiConfidence: null });
    expect(r.notes).toContain("self_assessed");
    expect(r.spreadPercent).toBe(10);
  });

  it("notes when the price is for another storage size", () => {
    const r = ok({ reference: { ...REF, variantMatched: false }, multipleVariants: true });
    expect(r.notes).toContain("variant_not_priced");
    expect(ok({ reference: { ...REF, variantMatched: false } }).notes).not.toContain(
      "variant_not_priced",
    );
  });

  it("caps the spread at 25%", () => {
    const r = ok({
      pta: "cpid_patched",
      batteryHealth: null,
      aiConfidence: 0,
      age: "unknown",
      releaseYear: null,
      reference: { ...REF, variantMatched: false },
      multipleVariants: true,
    });
    expect(r.spreadPercent).toBe(25);
  });

  it("is deterministic", () => {
    expect(estimateValue(input())).toEqual(estimateValue(input()));
  });

  it("keeps a valid range for cheap phones", () => {
    const r = ok({
      reference: { ...REF, amount: 9_000 },
      screen: "cracked",
      body: "dents_or_cracks",
      pta: "cpid_patched",
      batteryHealth: 50,
      box: "no_box",
      charger: false,
      age: "3_plus",
      releaseYear: 2015,
    });
    expect(r.low).toBeGreaterThanOrEqual(ROUND_TO);
    expect(r.high).toBeGreaterThan(r.low);
    expect(r.high).toBeLessThanOrEqual(9_000);
  });
});

describe("resolveAge", () => {
  it("uses the owner's answer", () => {
    expect(resolveAge("under_1", 2020, 2026)).toEqual({ years: 0.5, from: "owner" });
    expect(resolveAge("3_plus", 2018, 2026)).toEqual({ years: 3.5, from: "owner" });
  });

  it("never counts more years than the model has existed", () => {
    expect(resolveAge("3_plus", 2025, 2026)).toEqual({ years: 1.5, from: "owner" });
    expect(resolveAge("2_3", 2026, 2026)).toEqual({ years: 0.5, from: "owner" });
  });

  it("falls back to the release year, capped at 3 years", () => {
    expect(resolveAge("unknown", 2025, 2026)).toEqual({ years: 1, from: "release_year" });
    expect(resolveAge("unknown", 2017, 2026)).toEqual({ years: 3, from: "release_year" });
    expect(resolveAge("unknown", 2030, 2026)).toEqual({ years: 0, from: "release_year" });
  });

  it("assumes 1.5 years when nothing is known, and the estimate says so", () => {
    expect(resolveAge("unknown", null, 2026)).toEqual({ years: 1.5, from: "assumed" });
    const r = ok({ age: "unknown", releaseYear: null });
    expect(r.notes).toContain("age_assumed");
  });
});

describe("helpers", () => {
  it("bands battery health", () => {
    expect(batteryBand(null)).toBe("unknown");
    expect(batteryBand(100)).toBe("90_plus");
    expect(batteryBand(90)).toBe("90_plus");
    expect(batteryBand(89)).toBe("85_89");
    expect(batteryBand(80)).toBe("80_84");
    expect(batteryBand(79)).toBe("70_79");
    expect(batteryBand(69)).toBe("under_70");
  });

  it("rounds to Rs 500", () => {
    expect(roundDown(141_216)).toBe(141_000);
    expect(roundUp(162_475)).toBe(162_500);
    expect(roundDown(500)).toBe(500);
    expect(roundUp(500)).toBe(500);
  });
});
