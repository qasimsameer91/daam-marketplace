import { describe, expect, it } from "vitest";
import { launchParts, overviewTiles } from "./overview";

describe("overviewTiles", () => {
  it("builds the four tiles from spec text", () => {
    const tiles = overviewTiles(
      {
        display: "6.3 inches, LTPO Super Retina XDR OLED, 120Hz, 1206 x 2622 pixels",
        main_camera: "48 + 48 MP",
        front_camera: "18 MP",
        charging: "Fast charging 40W",
        chipset: "Apple A19 (3 nm)",
        ram: "8GB",
      },
      { screen: '6.3"', battery: "3692 mAh", storage: "256GB" },
    );
    expect(tiles).toEqual([
      { key: "display", value: '6.3"', sub: "OLED · 120Hz" },
      { key: "camera", value: "48 MP", sub: "18 MP" },
      { key: "battery", value: "3692 mAh", sub: "40W" },
      { key: "performance", value: "Apple A19", sub: "8GB RAM · 256GB" },
    ]);
  });
  it("skips what the spec page doesn't say", () => {
    expect(overviewTiles({ chipset: "Octa Core Processor", ram: "12GB" }, undefined)).toEqual([
      { key: "performance", value: "12GB RAM", sub: undefined },
    ]);
    expect(overviewTiles(undefined, undefined)).toEqual([]);
  });
});

describe("launchParts", () => {
  it("reads year and month", () => {
    expect(launchParts("2026-02-26")).toEqual({ year: 2026, month: 2 });
    expect(launchParts(undefined)).toBeNull();
  });
});
