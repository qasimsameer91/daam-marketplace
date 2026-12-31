import { describe, expect, it } from "vitest";
import { launchParts, overviewTiles } from "./overview";

describe("overviewTiles", () => {
  it("reads screen, cameras, battery and chip like the website", () => {
    const tiles = overviewTiles(
      {
        display: "6.78 inches 120Hz, IPS LCD, 720 x 1576 pixels",
        main_camera: "8 MP (Wide)",
        front_camera: "8 MP f/2.0, (wide)",
        chipset: "MediaTek Helio | G81Ultimate Octa-Core (12nm)",
        ram: "4GB (Upto 8GB)",
        charging: "18W wired",
      },
      { storage: "64GB", battery: "5200 mAh", screen: '6.78"' },
    );
    expect(tiles).toEqual([
      { key: "display", value: '6.78"', sub: "IPS · 120Hz" },
      { key: "camera", value: "8 MP", sub: "8 MP" },
      { key: "battery", value: "5200 mAh", sub: "18W" },
      { key: "performance", value: "MediaTek Helio | G81Ultimate Octa-Core", sub: "4GB RAM · 64GB" },
    ]);
  });
  it("skips missing parts", () => {
    expect(overviewTiles({ chipset: "Octa-core" }, {})).toEqual([]);
  });
  it("splits launch dates", () => {
    expect(launchParts(20260515)).toEqual({ year: 2026, month: 5 });
    expect(launchParts(null)).toBeNull();
  });
});
