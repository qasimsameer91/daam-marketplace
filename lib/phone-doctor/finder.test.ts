import { describe, expect, it } from "vitest";
import { findPhones, priorityScore, type FinderCandidate, type FinderInput } from "./finder";
import type { FinderSpecs } from "./finder-specs";

const specs = (s: Partial<FinderSpecs> = {}): FinderSpecs => ({
  mainMp: null,
  rearCameras: null,
  frontMp: null,
  batteryMah: null,
  ramGb: null,
  displayInches: null,
  refreshHz: null,
  panel: null,
  weightG: null,
  chipTier: null,
  chipset: null,
  ...s,
});

const phone = (
  id: string,
  brand: string,
  price: number,
  s: Partial<FinderSpecs> = {},
  pta = true,
) =>
  ({
    id,
    name: id,
    baseName: id,
    brand,
    price,
    href: `/store/${id}`,
    imageUrl: null,
    ptaApproved: pta,
    specs: specs(s),
  }) satisfies FinderCandidate;

const base: FinderInput = {
  budget: 60_000,
  priorities: [],
  pta: "any",
  source: "store",
  brand: null,
};

const pool = [
  phone("cam", "samsung", 58_000, { mainMp: 108, rearCameras: 3, frontMp: 32, batteryMah: 4500 }),
  phone("bat", "infinix", 55_000, { mainMp: 50, rearCameras: 1, batteryMah: 7000 }),
  phone("fast", "xiaomi", 59_000, { chipTier: 5, ramGb: 12, chipset: "Snapdragon 8 Gen 2" }),
  phone("cheap", "itel", 20_000, { mainMp: 13, batteryMah: 5000 }),
  phone("pricey", "apple", 250_000, { mainMp: 48, chipTier: 5 }),
  phone("bit-over", "tecno", 64_000, {
    mainMp: 200,
    rearCameras: 3,
    frontMp: 50,
    batteryMah: 6000,
  }),
  phone("grey", "vivo", 50_000, { mainMp: 64, rearCameras: 3 }, false),
];

describe("priorityScore", () => {
  it("returns null when the phone has no spec for the priority", () => {
    expect(priorityScore("battery", specs())).toBeNull();
    expect(priorityScore("battery", specs({ batteryMah: 7000 }))).toBe(1);
  });
});

describe("findPhones", () => {
  it("keeps every pick within budget, or up to 10% over and labelled", () => {
    const { picks } = findPhones(pool, base);
    expect(picks.length).toBeGreaterThanOrEqual(3);
    for (const p of picks) {
      expect(p.price).toBeLessThanOrEqual(60_000 * 1.1);
      expect(p.overBudget).toBe(p.price > 60_000);
    }
    expect(picks.some((p) => p.id === "pricey")).toBe(false);
  });

  it("puts the phone that best fits the asked priority first", () => {
    expect(findPhones(pool, { ...base, priorities: ["battery"] }).picks[0]?.id).toBe("bat");
    expect(findPhones(pool, { ...base, priorities: ["performance"] }).picks[0]?.id).toBe("fast");
  });

  it("leaves out phones that aren't PTA approved when PTA is required", () => {
    const { picks } = findPhones(pool, { ...base, pta: "yes" });
    expect(picks.some((p) => p.id === "grey")).toBe(false);
  });

  it("shows only the chosen brand when it has something near the budget", () => {
    const { picks, brandRelaxed } = findPhones(pool, { ...base, brand: "samsung" });
    expect(brandRelaxed).toBe(false);
    expect(picks.every((p) => p.brand === "samsung")).toBe(true);
  });

  it("falls back to other brands when the chosen brand is out of reach", () => {
    const { picks, brandRelaxed } = findPhones(pool, { ...base, brand: "apple" });
    expect(brandRelaxed).toBe(true);
    expect(picks.length).toBeGreaterThan(0);
  });

  it("returns no picks and the cheapest price when the budget is too low", () => {
    const result = findPhones(pool, { ...base, budget: 15_000 });
    expect(result.picks).toEqual([]);
    expect(result.cheapestPrice).toBe(20_000);
  });

  it("never makes a reason up from a missing spec", () => {
    const { picks } = findPhones([phone("blank", "nokia", 30_000)], {
      ...base,
      priorities: ["camera"],
    });
    expect(picks[0]?.reasons.map((r) => r.code)).toEqual(["underBudget"]);
  });
});
