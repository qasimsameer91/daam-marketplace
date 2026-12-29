import { describe, expect, it } from "vitest";
import type { StoreLaptop } from "@/lib/mock/daam-laptops";
import { DAAM_LAPTOPS } from "@/lib/mock/daam-laptops";
import type { PartCategory, StorePart } from "@/lib/mock/daam-pc-parts";
import { DAAM_PC_PARTS } from "@/lib/mock/daam-pc-parts";
import { laptopOverviewTiles, partOverviewTiles, processorName } from "./section-overview";

const laptop = (over: Partial<StoreLaptop>): StoreLaptop => ({
  slug: "x",
  name: "X",
  brand: "hp",
  series: null,
  price: 100_000,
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

const part = (category: PartCategory, specs: [string, string][], name = "Part"): StorePart => ({
  slug: "p",
  name,
  brand: "Brand",
  category,
  series: null,
  price: 50_000,
  available: true,
  specs,
});

describe("laptop overview tiles", () => {
  it("reads processor, memory, display and graphics", () => {
    const tiles = laptopOverviewTiles(
      laptop({
        processor: "13th Gen Core i7 13620H Raptor Lake Processor (24 MB Intel Smart Cache)",
        ram: "16 GB",
        storage: "512GB SSD",
        display: "16 Inches WQXGA IPS 240Hz · 2560 x 1600",
        gpu: "NVIDIA GeForce RTX 5060 Laptop GPU (8 GB GDDR7 dedicated)",
      }),
    );
    expect(tiles).toEqual([
      { key: "processor", value: "Core i7 13620H" },
      { key: "memory", value: "16GB RAM", sub: { key: "storage", v: "512GB SSD" } },
      { key: "display", value: '16"', sub: { key: "plain", v: "2560 × 1600 · 240Hz" } },
      { key: "graphics", value: "GeForce RTX 5060", sub: { key: "dedicatedVram", v: "8GB" } },
    ]);
  });

  it("marks built-in graphics and reads screens without the word inch", () => {
    const tiles = laptopOverviewTiles(
      laptop({ display: "15.6 · Full HD", gpu: "Integrated Intel Arc Graphics 140V" }),
    );
    expect(tiles).toEqual([
      { key: "display", value: '15.6"', sub: { key: "plain", v: "Full HD" } },
      { key: "graphics", value: "Intel Arc Graphics 140V", sub: { key: "integrated" } },
    ]);
  });

  it("never invents: unknown or ambiguous values are left out", () => {
    expect(laptopOverviewTiles(laptop({}))).toEqual([]);
    // Two RAM options in one field is not one number.
    expect(laptopOverviewTiles(laptop({ ram: "8 GB / 16 GB" }))).toEqual([]);
    // Storage alone gets its own label, not "Memory".
    expect(laptopOverviewTiles(laptop({ storage: "1 TB" }))).toEqual([
      { key: "storage", value: "1TB" },
    ]);
    expect(processorName("Intel Core i7-12700H Processor 2.3GHz, 24M Cache, up to 4.7 GHz")).toBe(
      "Intel Core i7-12700H",
    );
    expect(processorName(null)).toBeNull();
  });
});

describe("PC part overview tiles", () => {
  it("graphics card: video memory, boost clock, power + PSU, outputs", () => {
    const tiles = partOverviewTiles(
      part("gpu", [
        ["vram", "8GB GDDR7"],
        ["boost_clock", "2760 MHz"],
        ["power", "180 W"],
        ["psu", "600 W"],
        ["outputs", "DP 1.4a, 2x HDMI 2.1"],
      ]),
    );
    expect(tiles).toEqual([
      { key: "vram", value: "8GB", sub: { key: "plain", v: "GDDR7" } },
      { key: "boostClock", value: "2760 MHz" },
      { key: "power", value: "180W", sub: { key: "psu", v: "600W" } },
      { key: "outputs", value: "DP 1.4a, 2x HDMI 2.1" },
    ]);
    // Only a recommended PSU: that is the tile, under its own label.
    expect(partOverviewTiles(part("gpu", [["psu", "550 W"]]))).toEqual([
      { key: "psuRecommended", value: "550W" },
    ]);
  });

  it("processor: cores/threads from specs or feature lines, socket, boost, cache", () => {
    expect(
      partOverviewTiles(
        part("cpu", [
          ["socket", "AM5"],
          ["packaging", "Tray"],
          ["feature", "# of CPU Cores: 12"],
          ["feature", "# of Threads: 24"],
          ["feature", "Base Clock 4.7GHz – Max. Boost Clock Up to 5.60GHz"],
          ["feature", "11 MB L2 and 25 MB L3 cache offers supreme performance"],
        ]),
      ),
    ).toEqual([
      { key: "coresThreads", value: "12 / 24" },
      { key: "socket", value: "AM5", sub: { key: "packaging", v: "Tray" } },
      { key: "boostClock", value: "5.6 GHz" },
      { key: "cache", value: "25 MB L3" },
    ]);
    expect(partOverviewTiles(part("cpu", [["cores", "8"]]))).toEqual([
      { key: "cores", value: "8" },
    ]);
  });

  it("RAM, SSD, motherboard, PSU and monitor", () => {
    expect(
      partOverviewTiles(
        part("ram", [
          ["type", "DDR5"],
          ["capacity", "32GB (2x16GB)"],
          ["speed", "DDR5-6000"],
          ["form_factor", "DIMM (desktop)"],
          ["latency", "CL30"],
        ]),
      ),
    ).toEqual([
      { key: "capacity", value: "32GB", sub: { key: "kit", v: "2x16GB" } },
      { key: "speed", value: "6000 MT/s" },
      { key: "latency", value: "CL30" },
      { key: "memoryType", value: "DDR5", sub: { key: "desktop" } },
    ]);
    expect(
      partOverviewTiles(
        part("ssd", [
          ["capacity", "1TB"],
          ["interface", "NVMe PCIe Gen4"],
          ["read", "Up To 7000MB/s"],
          ["form_factor", "M.2 2280"],
        ]),
      ).map((t) => t.value),
    ).toEqual(["1TB", "NVMe PCIe Gen4", "7,000 MB/s", "M.2 2280"]);
    expect(
      partOverviewTiles(
        part("motherboard", [
          ["socket", "AM5"],
          ["chipset", "B850"],
          ["memory", "DDR5"],
          ["form_factor", "ATX"],
          ["wifi", "Wi-Fi 7"],
        ]),
      ).at(-1),
    ).toEqual({ key: "formFactor", value: "ATX", sub: { key: "plain", v: "Wi-Fi 7" } });
    expect(
      partOverviewTiles(
        part(
          "psu",
          [
            ["efficiency", "80+ Gold"],
            ["modularity", "Fully modular"],
          ],
          "Corsair RM 850W 80+ Gold Power Supply",
        ),
      ).map((t) => [t.key, t.value]),
    ).toEqual([
      ["wattage", "850W"],
      ["efficiency", "80+ Gold"],
      ["cables", "Fully modular"],
    ]);
    // "PM850D" has no watt unit: not read as 850W.
    expect(
      partOverviewTiles(part("psu", [["efficiency", "80+ Gold"]], "DeepCool PM850D")).map(
        (t) => t.key,
      ),
    ).toEqual(["efficiency"]);
    expect(
      partOverviewTiles(
        part("monitor", [
          ["size", '27"'],
          ["resolution", "QHD 1440p"],
          ["refresh", "240Hz"],
          ["response", "0.03ms"],
          ["panel", "VA"],
          ["curved", "Yes"],
        ]),
      ),
    ).toEqual([
      { key: "screenSize", value: '27"' },
      { key: "resolution", value: "QHD 1440p" },
      { key: "refresh", value: "240Hz", sub: { key: "response", v: "0.03ms" } },
      { key: "panel", value: "VA", sub: { key: "curved" } },
    ]);
  });

  it("gives at most four tiles and only data values for every catalogue item", () => {
    for (const p of DAAM_PC_PARTS) {
      const tiles = partOverviewTiles(p);
      expect(tiles.length).toBeLessThanOrEqual(4);
      for (const t of tiles) expect(t.value.trim()).not.toBe("");
    }
    for (const l of DAAM_LAPTOPS) {
      const tiles = laptopOverviewTiles(l);
      expect(tiles.length).toBeLessThanOrEqual(4);
      expect(new Set(tiles.map((t) => t.key)).size).toBe(tiles.length);
    }
  });
});
