import { describe, expect, it } from "vitest";
import { DAAM_PC_PARTS, type StorePart } from "@/lib/mock/daam-pc-parts";
import {
  categoryHref,
  featuredParts,
  FIND_TILES,
  findTileCount,
  findTileHref,
  inStockCounts,
  shortPartName,
  topModels,
} from "./pc-home";
import { PART_CATEGORIES } from "./pc-parts";
import { PART_FACET_KEYS, PART_FACET_ORDER } from "./section-facets";
import { SECTION_PRICE_BANDS } from "./section-filters";

const part = (o: Partial<StorePart> & Pick<StorePart, "slug" | "price">): StorePart => ({
  name: o.slug,
  brand: "Brand",
  category: "gpu",
  series: null,
  available: true,
  specs: [],
  ...o,
});

describe("pc home", () => {
  it("counts only in-stock items, with every category present", () => {
    const parts = [
      part({ slug: "a", price: 10 }),
      part({ slug: "b", price: 10, available: false }),
      part({ slug: "c", price: 10, category: "ram" }),
    ];
    const c = inStockCounts(parts);
    expect(Object.keys(c).sort()).toEqual([...PART_CATEGORIES].sort());
    expect(c.gpu).toBe(1);
    expect(c.ram).toBe(1);
    expect(c.monitor).toBe(0);
  });

  it("reads short model names", () => {
    expect(shortPartName(part({ slug: "g", price: 1, specs: [["gpu", "NVIDIA RTX 5090"]] }))).toBe(
      "RTX 5090",
    );
    expect(shortPartName(part({ slug: "g", price: 1, specs: [["gpu", "AMD RX 9070 XT"]] }))).toBe(
      "RX 9070 XT",
    );
    const cpu = (name: string) =>
      shortPartName(part({ slug: "c", price: 1, category: "cpu", name }));
    expect(cpu("AMD Ryzen 9 9950X3D Desktop Processor - Tray")).toBe("Ryzen 9 9950X3D");
    expect(cpu("Intel Core Ultra 9 285K Desktop Processor")).toBe("Core Ultra 9 285K");
    expect(cpu("Intel Core i9 14900K 24 cores (8 P-cores + 16 E-cores)")).toBe("Core i9 14900K");
    expect(cpu("Mystery chip")).toBe("Mystery chip");
  });

  it("picks one in-stock listing per model, the cheapest, models from top down", () => {
    const g = (slug: string, chip: string, price: number, available = true) =>
      part({ slug, price, available, specs: [["gpu", chip]] });
    const parts = [
      g("a1", "NVIDIA RTX 5090", 900_000),
      g("a2", "NVIDIA RTX 5090", 850_000),
      g("a3", "NVIDIA RTX 5090", 100, false),
      g("b1", "NVIDIA RTX 5080", 400_000),
      g("c1", "NVIDIA RTX 5060", 120_000),
    ];
    const top = topModels(parts, "gpu", 2);
    expect(top.map((t) => t.slug)).toEqual(["a2", "b1"]);
    expect(top[0]).toMatchObject({ label: "RTX 5090", href: "/store/pc/a2", category: "gpu" });
    expect(topModels(parts, "gpu", 0)).toEqual([]);
    expect(topModels(parts, "cpu", 3)).toEqual([]);
  });

  it("features real in-stock GPUs then CPUs from the catalogue, no repeats", () => {
    const f = featuredParts(DAAM_PC_PARTS);
    expect(f.length).toBeGreaterThan(0);
    expect(f.length).toBeLessThanOrEqual(7);
    expect(new Set(f.map((x) => x.label)).size).toBe(f.length);
    const firstCpu = f.findIndex((x) => x.category === "cpu");
    if (firstCpu >= 0) expect(f.slice(firstCpu).every((x) => x.category === "cpu")).toBe(true);
    for (const x of f) {
      const p = DAAM_PC_PARTS.find((q) => q.slug === x.slug);
      expect(p?.available).toBe(true);
      expect(p?.category).toBe(x.category);
    }
  });

  it("builds grid links", () => {
    expect(categoryHref("ssd")).toBe("/store/pc?cat=ssd#all-parts");
    expect(findTileHref({ id: "gpu4k", cat: "gpu", facets: { vram: ["16gb", "32gb"] } })).toBe(
      "/store/pc?cat=gpu&vram=16gb,32gb#all-parts",
    );
    expect(
      findTileHref({ id: "gpuBudget", cat: "gpu", facets: {}, price: ["u50"], sort: "low" }),
    ).toBe("/store/pc?cat=gpu&price=u50&sort=low#all-parts");
  });

  it("every shortcut uses facet ids the grid knows and opens in-stock items", () => {
    const bands = SECTION_PRICE_BANDS.pc.map((b) => b.id);
    for (const tile of FIND_TILES) {
      for (const [key, ids] of Object.entries(tile.facets)) {
        expect(PART_FACET_KEYS[tile.cat]).toContain(key);
        const known = PART_FACET_ORDER[key];
        if (known) for (const id of ids) expect(known).toContain(id);
      }
      for (const id of tile.price ?? []) expect(bands).toContain(id);
      expect(findTileCount(DAAM_PC_PARTS, tile), tile.id).toBeGreaterThan(0);
    }
  });

  it("counts a shortcut with the grid's matcher", () => {
    const parts = [
      part({ slug: "a", price: 40_000, specs: [["vram", "8GB GDDR6"]] }),
      part({ slug: "b", price: 40_000, specs: [["vram", "16GB GDDR6"]] }),
      part({ slug: "c", price: 40_000, specs: [["vram", "8GB GDDR6"]], available: false }),
    ];
    expect(findTileCount(parts, { id: "gpu1080", cat: "gpu", facets: { vram: ["8gb"] } })).toBe(1);
    expect(findTileCount(parts, { id: "gpuBudget", cat: "gpu", facets: {}, price: ["u50"] })).toBe(
      2,
    );
  });
});
