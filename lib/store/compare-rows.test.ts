import { describe, expect, it } from "vitest";
import type { StoreLaptop } from "@/lib/mock/daam-laptops";
import type { StorePart } from "@/lib/mock/daam-pc-parts";
import { DAAM_PC_PARTS } from "@/lib/mock/daam-pc-parts";
import {
  LAPTOP_COMPARE_GROUPS,
  PART_ROW_ORDER,
  laptopCompareGroups,
  partCompareRows,
  sameCategoryParts,
} from "./compare-rows";

const laptop = (over: Partial<StoreLaptop>): StoreLaptop => ({
  slug: "x",
  name: "X",
  brand: "hp",
  series: null,
  price: 100000,
  available: true,
  processor: null,
  ram: null,
  storage: null,
  display: null,
  gpu: null,
  os: null,
  weight: null,
  colours: [],
  ...over,
});

const part = (
  slug: string,
  category: StorePart["category"],
  specs: [string, string][],
): StorePart => ({
  slug,
  name: slug,
  brand: "MSI",
  category,
  series: null,
  price: 50000,
  available: true,
  specs,
});

describe("laptop compare rows", () => {
  it("lists only specs somebody has, marks more RAM and storage, and differences", () => {
    const groups = laptopCompareGroups([
      laptop({ ram: "16GB", storage: "512 GB", os: "Windows 11", colours: ["Silver", "Blue"] }),
      laptop({ ram: "8GB", storage: "1TB", os: "Windows 11" }),
    ]);
    expect(groups.map((g) => g.key)).toEqual(["performance", "design"]);
    const perf = groups[0]!.rows;
    expect(perf.map((r) => r.key)).toEqual(["ram", "storage"]);
    expect(perf[0]).toMatchObject({ values: ["16GB", "8GB"], best: [0], diff: true });
    expect(perf[1]).toMatchObject({ best: [1], diff: true });
    const design = groups[1]!.rows;
    expect(design[0]).toMatchObject({ key: "os", best: [], diff: false });
    expect(design[1]).toMatchObject({ key: "colours", values: ["Silver, Blue", null] });
  });

  it("covers every laptop spec once", () => {
    expect(LAPTOP_COMPARE_GROUPS.flatMap((g) => g.rows).sort()).toEqual(
      ["colours", "display", "gpu", "os", "processor", "ram", "storage", "weight"].sort(),
    );
  });
});

describe("PC part compare rows", () => {
  it("puts the useful specs first, then the rest, and marks the best", () => {
    const rows = partCompareRows(
      [
        part("a", "gpu", [
          ["outputs", "HDMI"],
          ["vram", "8GB GDDR6"],
          ["gpu", "RTX 4060"],
        ]),
        part("b", "gpu", [
          ["vram", "12GB GDDR6"],
          ["gpu", "RTX 4070"],
          ["extra", "x"],
        ]),
      ],
      "gpu",
    );
    expect(rows.map((r) => r.key)).toEqual(["gpu", "vram", "outputs", "extra"]);
    expect(rows[1]).toMatchObject({ best: [1], diff: true });
    expect(rows[2]).toMatchObject({ values: ["HDMI", null], diff: false });
  });

  it("prefers the faster monitor response", () => {
    const rows = partCompareRows(
      [
        part("a", "monitor", [
          ["response", "1ms"],
          ["refresh", "165Hz"],
        ]),
        part("b", "monitor", [
          ["response", "0.03ms"],
          ["refresh", "240Hz"],
        ]),
      ],
      "monitor",
    );
    expect(rows.find((r) => r.key === "refresh")?.best).toEqual([1]);
    expect(rows.find((r) => r.key === "response")?.best).toEqual([1]);
  });

  it("keeps one part type and names the rest", () => {
    const { category, kept, left } = sameCategoryParts([
      part("a", "cpu", []),
      part("b", "gpu", []),
      part("c", "cpu", []),
    ]);
    expect(category).toBe("cpu");
    expect(kept.map((p) => p.slug)).toEqual(["a", "c"]);
    expect(left.map((p) => p.slug)).toEqual(["b"]);
    expect(sameCategoryParts([])).toEqual({ category: null, kept: [], left: [] });
  });

  it("has a row order for every category, built from keys the catalogue uses", () => {
    const used = new Set(DAAM_PC_PARTS.flatMap((p) => p.specs.map(([k]) => k)));
    for (const keys of Object.values(PART_ROW_ORDER)) {
      for (const k of keys) expect(used.has(k)).toBe(true);
    }
  });
});
