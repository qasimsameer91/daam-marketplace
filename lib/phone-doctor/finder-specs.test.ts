import { describe, expect, it } from "vitest";
import {
  baseModelName,
  chipTier,
  parseBattery,
  parseDisplay,
  parseRam,
  parseRearCamera,
} from "./finder-specs";

describe("finder spec readers", () => {
  it("reads cameras, battery and RAM from listed text", () => {
    expect(parseRearCamera("50 MP + 8 MP + 2 MP")).toEqual({ main: 50, count: 2 });
    expect(parseRearCamera("Yes")).toBeNull();
    expect(parseBattery("Lithium-ion 5850mAh (rated), 6,000 mAh (typical)")).toBe(6000);
    expect(parseRam("16GB (8GB + 8GB Extended)")).toBe(8);
    expect(parseRam("4 MB")).toBe(0);
  });

  it("reads screen size, refresh rate and panel", () => {
    expect(parseDisplay("6.67 inches, AMOLED, 120Hz")).toEqual({
      inches: 6.67,
      refreshHz: 120,
      panel: "oled",
    });
  });

  it("rates chips from a fixed table and leaves unknown ones out", () => {
    expect(chipTier("Qualcomm Snapdragon 8 Gen 2")).toBe(5);
    expect(chipTier("Mediatek Helio G99")).toBe(3);
    expect(chipTier("Octa Core")).toBeNull();
  });

  it("drops the storage variant from the model name", () => {
    expect(baseModelName("Infinix Note 60 Pro (8GB-256GB)")).toBe("Infinix Note 60 Pro");
    expect(baseModelName("Nokia 125 (2024)")).toBe("Nokia 125 (2024)");
  });
});
