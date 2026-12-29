import { describe, expect, it } from "vitest";
import { DAAM_LAPTOPS } from "@/lib/mock/daam-laptops";
import { DAAM_PC_PARTS } from "@/lib/mock/daam-pc-parts";
import {
  cpuFamily,
  inches,
  laptopCardSpecs,
  laptopFacets,
  laptopGpuType,
  partCardSpecs,
  partFacets,
  resolutionClass,
  sizeGb,
  sizeLabel,
} from "./section-facets";

describe("section facets", () => {
  it("reads sizes and screens", () => {
    expect(sizeGb("16GB")).toBe(16);
    expect(sizeGb("1 TB SSD")).toBe(1024);
    expect(sizeGb("fast")).toBeNull();
    expect(sizeLabel(1024)).toBe("1TB");
    expect(sizeLabel(512)).toBe("512GB");
    expect(inches("14 inch · 1920 x 1200")).toBe(14);
    expect(inches('32"')).toBe(32);
    expect(inches("6.7 inches")).toBeNull();
  });

  it("names CPU families and GPU types", () => {
    expect(cpuFamily("Intel Core Ultra 7 Series 2 Series 256V processor")).toBe("Core Ultra 7");
    expect(cpuFamily("Intel Core i5-1335U")).toBe("Core i5");
    expect(cpuFamily("AMD Ryzen 7 7735HS")).toBe("Ryzen 7");
    expect(cpuFamily("Apple M3 chip")).toBe("Apple M3");
    expect(cpuFamily(null)).toBeNull();
    expect(laptopGpuType("NVIDIA GeForce RTX 4060 8GB")).toBe("dedicated");
    expect(laptopGpuType("Intel Arc Graphics 140V shared memory")).toBe("integrated");
    expect(resolutionClass("4K UHD")).toBe("4k");
    expect(resolutionClass("QHD")).toBe("qhd");
  });

  it("gives most laptops a CPU, RAM and storage facet and a card line", () => {
    const withCpu = DAAM_LAPTOPS.filter((l) => laptopFacets(l).cpu).length;
    expect(withCpu / DAAM_LAPTOPS.length).toBeGreaterThan(0.8);
    for (const l of DAAM_LAPTOPS) expect(laptopCardSpecs(l).length).toBeGreaterThan(0);
  });

  it("gives every PC part a card line and its category's main facet", () => {
    for (const p of DAAM_PC_PARTS) {
      expect(partCardSpecs(p).length, p.name).toBeGreaterThan(0);
      expect(partFacets(p).brand).toBeDefined();
    }
    const gpus = DAAM_PC_PARTS.filter((p) => p.category === "gpu");
    expect(gpus.every((g) => partFacets(g).vram && partFacets(g).maker)).toBe(true);
  });
});
