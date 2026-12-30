import { describe, expect, it } from "vitest";
import { PART_CATEGORIES } from "@/lib/store/pc-parts";
import {
  CAPACITY_CHOICES,
  CAPACITY_LIMITS,
  MARKET_PART_CATEGORIES,
  MAX_PART_WARRANTY_MONTHS,
  checkPartDetails,
  cleanPartDetails,
  findAccessory,
  formatCapacity,
  isMarketPartCategory,
  isValidPartPrice,
  needsCapacity,
  needsMiningAndWarranty,
  needsMonitorDetails,
  partSpecLabel,
  partTitle,
  type PartDetails,
} from "./part-listing";

const base = (over: Partial<PartDetails> = {}): PartDetails => ({
  category: "cpu",
  condition: "used_good",
  usedForMining: null,
  warrantyMonths: null,
  capacityGb: null,
  screenSizeIn: null,
  hasDeadPixels: null,
  ...over,
});

describe("categories", () => {
  it("are exactly the store's PartCategory list", () => {
    expect([...MARKET_PART_CATEGORIES]).toEqual(PART_CATEGORIES);
  });
  it("recognises categories and rejects accessories", () => {
    expect(isMarketPartCategory("gpu")).toBe(true);
    expect(isMarketPartCategory("earbuds")).toBe(false);
    expect(isMarketPartCategory(null)).toBe(false);
  });
  it("asks the right extra questions per category", () => {
    expect(MARKET_PART_CATEGORIES.filter(needsMiningAndWarranty)).toEqual(["gpu", "psu"]);
    expect(MARKET_PART_CATEGORIES.filter(needsCapacity)).toEqual(["ram", "ssd"]);
    expect(MARKET_PART_CATEGORIES.filter(needsMonitorDetails)).toEqual(["monitor"]);
  });
  it("offers capacity chips inside the limits", () => {
    for (const cat of ["ram", "ssd"] as const)
      for (const gb of CAPACITY_CHOICES[cat]) {
        expect(gb).toBeGreaterThanOrEqual(CAPACITY_LIMITS[cat].min);
        expect(gb).toBeLessThanOrEqual(CAPACITY_LIMITS[cat].max);
      }
  });
});

describe("checkPartDetails", () => {
  it("needs nothing extra for CPUs and motherboards", () => {
    expect(checkPartDetails(base())).toEqual([]);
    expect(checkPartDetails(base({ category: "motherboard" }))).toEqual([]);
  });

  it("requires mining + warranty answers for GPUs and PSUs", () => {
    for (const category of ["gpu", "psu"] as const) {
      expect(checkPartDetails(base({ category }))).toEqual([
        { field: "usedForMining", code: "mining_required" },
        { field: "warrantyMonths", code: "warranty_required" },
      ]);
      expect(checkPartDetails(base({ category, usedForMining: false, warrantyMonths: 0 }))).toEqual(
        [],
      );
    }
  });

  it("checks the warranty range and whole months", () => {
    const gpu = (warrantyMonths: number) =>
      checkPartDetails(base({ category: "gpu", usedForMining: false, warrantyMonths }));
    expect(gpu(MAX_PART_WARRANTY_MONTHS)).toEqual([]);
    expect(gpu(MAX_PART_WARRANTY_MONTHS + 1)).toEqual([
      { field: "warrantyMonths", code: "warranty_range" },
    ]);
    expect(gpu(-1)[0]?.code).toBe("warranty_range");
    expect(gpu(2.5)[0]?.code).toBe("warranty_range");
    expect(gpu(Number.NaN)[0]?.code).toBe("warranty_required");
  });

  it("refuses a sealed card that was used for mining", () => {
    expect(
      checkPartDetails(
        base({ category: "gpu", condition: "new_sealed", usedForMining: true, warrantyMonths: 36 }),
      ),
    ).toEqual([{ field: "usedForMining", code: "sealed_cannot_be_mined" }]);
    expect(
      checkPartDetails(
        base({ category: "gpu", condition: "used_fair", usedForMining: true, warrantyMonths: 0 }),
      ),
    ).toEqual([]);
  });

  it("requires a capacity in range for RAM and SSDs", () => {
    expect(checkPartDetails(base({ category: "ram" }))).toEqual([
      { field: "capacityGb", code: "capacity_required" },
    ]);
    expect(checkPartDetails(base({ category: "ram", capacityGb: 16 }))).toEqual([]);
    expect(checkPartDetails(base({ category: "ram", capacityGb: 1 }))[0]?.code).toBe(
      "capacity_range",
    );
    expect(checkPartDetails(base({ category: "ssd", capacityGb: 32 }))[0]?.code).toBe(
      "capacity_range",
    );
    expect(checkPartDetails(base({ category: "ssd", capacityGb: 2048 }))).toEqual([]);
    expect(checkPartDetails(base({ category: "ssd", capacityGb: 512.5 }))[0]?.code).toBe(
      "capacity_range",
    );
  });

  it("requires size and dead pixels for monitors", () => {
    expect(checkPartDetails(base({ category: "monitor" }))).toEqual([
      { field: "screenSizeIn", code: "screen_size_required" },
      { field: "hasDeadPixels", code: "dead_pixels_required" },
    ]);
    expect(
      checkPartDetails(base({ category: "monitor", screenSizeIn: 23.8, hasDeadPixels: false })),
    ).toEqual([]);
    expect(
      checkPartDetails(base({ category: "monitor", screenSizeIn: 27.25, hasDeadPixels: true })),
    ).toEqual([{ field: "screenSizeIn", code: "screen_size_range" }]);
    expect(
      checkPartDetails(base({ category: "monitor", screenSizeIn: 100, hasDeadPixels: true }))[0]
        ?.code,
    ).toBe("screen_size_range");
  });
});

describe("cleanPartDetails", () => {
  it("drops answers that don't belong to the category", () => {
    const dirty = base({
      category: "cpu",
      usedForMining: true,
      warrantyMonths: 3,
      capacityGb: 16,
      screenSizeIn: 27,
      hasDeadPixels: false,
    });
    expect(cleanPartDetails(dirty)).toEqual(base({ category: "cpu" }));
    expect(cleanPartDetails({ ...dirty, category: "gpu" })).toMatchObject({
      usedForMining: true,
      warrantyMonths: 3,
      capacityGb: null,
      screenSizeIn: null,
    });
    expect(cleanPartDetails({ ...dirty, category: "monitor" })).toMatchObject({
      screenSizeIn: 27,
      hasDeadPixels: false,
      usedForMining: null,
    });
  });
});

describe("findAccessory", () => {
  it.each([
    ["Samsung", "Galaxy Buds 2 Pro", "earbuds"],
    ["Apple", "AirPods Pro", "earbuds"],
    ["Anker", "20W charger", "charger"],
    ["Baseus", "USB-C cable 2m", "cable"],
    ["Spigen", "iPhone 15 case", "case"],
    ["", "Back cover for S24", "cover"],
    ["Xiaomi", "Power Bank 20000mAh", "power_bank"],
    ["", "Tempered glass", "cover"],
  ])("%s %s → %s", (brand, model, kind) => {
    expect(findAccessory(brand, model)).toBe(kind);
  });

  it.each([
    ["Corsair", "RM850x with all cables"],
    ["MSI", "RTX 3060 Ventus 2X 12GB"],
    ["Samsung", "990 Pro 1TB + heatsink"],
    ["LG", "27GP850 incl. DP cable"],
    ["AMD", "Ryzen 5 5600X"],
    ["Kingston", "Fury Beast 16GB DDR4"],
    ["Gigabyte", "B550M DS3H"],
    ["Cooler Master", "MWE 650 Bronze"],
  ])("allows the part %s %s", (brand, model) => {
    expect(findAccessory(brand, model)).toBeNull();
  });

  it("ignores empty text", () => {
    expect(findAccessory("", null, undefined)).toBeNull();
  });
});

describe("display helpers", () => {
  it("formats capacity", () => {
    expect(formatCapacity(16)).toBe("16GB");
    expect(formatCapacity(1024)).toBe("1TB");
    expect(formatCapacity(1536)).toBe("1.5TB");
    expect(formatCapacity(512)).toBe("512GB");
  });
  it("labels the spec line per category", () => {
    expect(partSpecLabel({ category: "ssd", capacityGb: 2048, screenSizeIn: null })).toBe("2TB");
    expect(partSpecLabel({ category: "monitor", capacityGb: null, screenSizeIn: 27 })).toBe("27″");
    expect(partSpecLabel({ category: "gpu", capacityGb: 12, screenSizeIn: null })).toBe("");
  });
  it("builds the title without repeating the brand", () => {
    expect(partTitle("MSI", "RTX 3060 Ventus")).toBe("MSI RTX 3060 Ventus");
    expect(partTitle("AMD", "AMD Ryzen 5 5600X")).toBe("AMD Ryzen 5 5600X");
    expect(partTitle("  Corsair ", "  RM850x  ")).toBe("Corsair RM850x");
    expect(partTitle("", "RX 6600")).toBe("RX 6600");
  });
  it("keeps prices whole PKR inside the marketplace limits", () => {
    expect(isValidPartPrice(45_000)).toBe(true);
    expect(isValidPartPrice(999)).toBe(false);
    expect(isValidPartPrice(2_000_001)).toBe(false);
    expect(isValidPartPrice(45_000.5)).toBe(false);
    expect(isValidPartPrice("45000")).toBe(false);
  });
});
