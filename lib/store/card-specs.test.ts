import { describe, expect, it } from "vitest";
import { cardBattery, cardScreen, cardSpecsFor, cardStorage, parseCardSpecs } from "./card-specs";

// Samples are real strings from lib/mock/daam-store-specs.ts (priceoye.pk).
describe("cardBattery", () => {
  it.each([
    ["3692 mAh", "3692 mAh"],
    ["Non-removable Li-Po 4000 mAh battery", "4000 mAh"],
    ["(Li-Po Non removable), 5000 mAh", "5000 mAh"],
    ["5000mAh", "5000 mAh"],
    ["3000mah", "3000 mAh"],
    ["2500 Mah", "2500 mAh"],
    ["3,000 mAh", "3000 mAh"],
    ["Non-removable Li-Po 4,800 mAh battery", "4800 mAh"],
    ["1450 mAh2", "1450 mAh"],
    ["2500 mAh1 Removable", "2500 mAh"],
    ["5000 mAh - Fast battery charging 120W, (Li-Po Non removable)", "5000 mAh"],
    ["Wireless charging,Fast charging,Non-removable Li-Polymer 3500 mAh", "3500 mAh"],
    ["Non-removable Li-Ion 2716 mAh battery (10.35 Wh)", "2716 mAh"],
    ["6000mAh (typ) 33W turbo charging", "6000 mAh"],
    ["7000mAh/27.44Wh (Typical) 6830mAh/26.78Wh (Rated)", "7000 mAh"],
    ["8000mAh（Typical） 7780mAh（Rated）", "8000 mAh"],
    ["6300mAh/24.45Wh (Typical) 6135mAh/23.81Wh (rated value)", "6300 mAh"],
    ["Lithium-ion polymer battery (5850mAh (rated value), 6000 mAh (typical value)", "6000 mAh"],
    ["1750", "1750 mAh"],
  ])("%s → %s", (raw, want) => {
    expect(cardBattery(raw)).toBe(want);
  });

  it.each([
    ["Li-Ion 4000/5050 mAh, non-removable"],
    [
      "Non-removable Li-Ion 3730 mAh battery - Standard modelNon-removable Li-Ion 3400 mAh battery - Super Flash Edition",
    ],
    ["Standard"],
    [""],
  ])("leaves out %j", (raw) => {
    expect(cardBattery(raw)).toBeUndefined();
  });

  it("leaves out a missing value", () => {
    expect(cardBattery(undefined)).toBeUndefined();
  });
});

describe("cardScreen", () => {
  it.each([
    ["6.3 inches, LTPO Super Retina XDR OLED, 120Hz, 1206 x 2622 pixels", '6.3"'],
    ["6.5inches, IPS Capacitive, Multi-touch, 720 x 1600 pixels", '6.5"'],
    ["6.7 Inches, Super AMOLED, 1080 x 2340 pixels", '6.7"'],
    ["6.3‑inch (diagonal) all‑screen OLED display, 1206 x 2622 Pixels (~458 PPI)", '6.3"'],
    ["120Hz 6.75'' Dot Notch Screen, 720x1600", '6.75"'],
    ["6.67″ inch, AMOLED display, 2392 × 1080, 3200 nits peak brightness", '6.67"'],
    ["6.56” HD, (720 × 1612)", '6.56"'],
    ["17.35 cm (6.83 inches), AMOLED, 2800 × 1260", '6.83"'],
    ["170.1mm (6.7), Super AMOLED, 1080 x 2340 (FHD+)", '6.7"'],
    ["159.3mm (6.3, Dynamic AMOLED 2X, 2340 x 1080 (FHD+)", '6.3"'],
    ["6.1cm(2.4), QVGA large display", '2.4"'],
    [
      "Main display: 6.9, LTPO Foldable AMOLED, Main display: FHD+ (2640 x 1080) | 413 ppi External display: 1056 x 1066 | 413 ppi",
      '6.9"',
    ],
    ["6.6, 720 x 1612", '6.6"'],
    ["6.6 HD Big Screen with Dynamic Bar", '6.6"'],
    ["1.8 LCD, 320x240", '1.8"'],
    ["2.00", '2"'],
    ["1.4'\"", '1.4"'],
  ])("%s → %s", (raw, want) => {
    expect(cardScreen(raw)).toBe(want);
  });

  it.each([
    ["5.8CM"],
    ["169.1mm, Dynamic AMOLED 2X, 3120 x 1440 (Quad HD+)"],
    ["17.35 cm, Capacitive multi-touch, 2800 × 1260"],
    ["AMOLED Capacitive Touchscreen, Multitouch, 1080 x 2400 pixels"],
    ["17.3 inches, IPS LCD capacitive touchscreen, 16M colors, 1080 x 1920 pixels"],
  ])("leaves out %j", (raw) => {
    expect(cardScreen(raw)).toBeUndefined();
  });
});

describe("cardStorage", () => {
  it("uses the variant the store's price belongs to", () => {
    expect(
      cardStorage("Infinix Smart 20", "64GB/128GB", {
        variants: [
          { ram: 4, storage: 64 },
          { ram: 4, storage: 128 },
        ],
        priced: "4-128",
      }),
    ).toBe("128GB");
  });

  it("uses the variant in the phone's name", () => {
    expect(cardStorage("Galaxy S24 Ultra (12GB-1TB)", "256GB / 512GB / 1TB")).toBe("1TB");
  });

  it("falls back to the smallest listed size", () => {
    expect(cardStorage("X", "256GB , 512GB ,1TB")).toBe("256GB");
    expect(cardStorage("X", "64/128/256 GB")).toBe("64GB");
  });

  it("reads a single MB size on a feature phone", () => {
    expect(cardStorage("X", "16 MB")).toBe("16MB");
    expect(cardStorage("X", "4MB")).toBe("4MB");
  });

  it.each([["Standard"], ["32Mb+32Mb"], ["16 MB3"], [undefined]])("leaves out %j", (raw) => {
    expect(cardStorage("X", raw)).toBeUndefined();
  });
});

describe("parseCardSpecs / cardSpecsFor", () => {
  it("leaves unknown fields out", () => {
    expect(parseCardSpecs("X", { battery: "5000mAh", storage: "Standard" })).toEqual({
      battery: "5000 mAh",
    });
    expect(parseCardSpecs("X", undefined)).toEqual({});
  });

  it("reads a real store phone", () => {
    expect(cardSpecsFor("Apple iPhone 17")).toEqual({
      storage: "256GB",
      battery: "3692 mAh",
      screen: '6.3"',
    });
  });

  it("gives nothing for an unknown phone", () => {
    expect(cardSpecsFor("No Such Phone 9000")).toBeUndefined();
  });
});
