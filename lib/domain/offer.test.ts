import { describe, expect, it } from "vitest";
import {
  canTakeOffers,
  isValidOfferAmount,
  OFFER_CHIP_PERCENTS,
  offerChipAmount,
  offerChips,
  offerPercentBelow,
  validateOffer,
} from "./offer";
import { PRICE_MAX_PKR, PRICE_MIN_PKR } from "./pricing";

describe("offerChipAmount", () => {
  it("takes the percent and rounds to the nearest Rs 500", () => {
    expect(offerChipAmount(489_999, 95)).toBe(465_500); // 465,499.05 → 465,500
    expect(offerChipAmount(489_999, 90)).toBe(441_000); // 440,999.1 → 441,000
    expect(offerChipAmount(200_000, 95)).toBe(190_000);
    expect(offerChipAmount(200_000, 90)).toBe(180_000);
    expect(offerChipAmount(125_250, 95)).toBe(119_000); // 118,987.5 → 119,000
  });

  it("supports another step", () => {
    expect(offerChipAmount(123_456, 90, 1_000)).toBe(111_000);
  });

  it("never returns an amount at or above the asking price", () => {
    // 95% of 5,200 is 4,940 → rounds to 5,000 (still below); 95% of 1,200 = 1,140 → 1,000.
    expect(offerChipAmount(5_200, 95)).toBe(5_000);
    expect(offerChipAmount(1_200, 95)).toBe(1_000);
    // 1,000 asking: 950 → 1,000 = asking → null.
    expect(offerChipAmount(1_000, 95)).toBeNull();
  });

  it("returns null below the minimum price or for bad input", () => {
    expect(offerChipAmount(700, 90)).toBeNull(); // 630 → 500, below Rs 1,000
    expect(offerChipAmount(1_000, 90)).toBeNull(); // 900 → 1,000, not below the asking price
  });

  it("rejects bad asking prices, percents and steps", () => {
    expect(offerChipAmount(0, 95)).toBeNull();
    expect(offerChipAmount(-5_000, 95)).toBeNull();
    expect(offerChipAmount(100_000.5, 95)).toBeNull();
    expect(offerChipAmount(Number.NaN, 95)).toBeNull();
    expect(offerChipAmount(100_000, 0)).toBeNull();
    expect(offerChipAmount(100_000, 100)).toBeNull();
    expect(offerChipAmount(100_000, 95, 0)).toBeNull();
  });
});

describe("offerChips", () => {
  it("gives 95% and 90% chips, highest first", () => {
    expect(OFFER_CHIP_PERCENTS).toEqual([95, 90]);
    expect(offerChips(200_000)).toEqual([
      { percent: 95, amount: 190_000 },
      { percent: 90, amount: 180_000 },
    ]);
  });

  it("drops duplicates and invalid chips on cheap phones", () => {
    // 95% of 1,500 = 1,425 → 1,500 (= asking, dropped); 90% = 1,350 → 1,500 (dropped).
    expect(offerChips(1_500)).toEqual([]);
    // 95% of 2,000 = 1,900 → 2,000 (dropped); 90% = 1,800 → 2,000 (dropped).
    expect(offerChips(2_000)).toEqual([]);
    // 95% of 6,000 = 5,700 → 5,500; 90% = 5,400 → 5,500 (duplicate, dropped).
    expect(offerChips(6_000)).toEqual([{ percent: 95, amount: 5_500 }]);
  });

  it("every chip is a valid offer below the asking price", () => {
    for (const asking of [1_000, 3_333, 45_000, 99_999, 489_999, PRICE_MAX_PKR]) {
      for (const chip of offerChips(asking)) {
        expect(isValidOfferAmount(chip.amount, asking)).toBe(true);
        expect(chip.amount).toBeLessThan(asking);
        expect(chip.amount % 500).toBe(0);
      }
    }
  });
});

describe("validateOffer", () => {
  const asking = 489_999;

  it("accepts the usual ways people write a price", () => {
    expect(validateOffer("450000", asking)).toEqual({ ok: true, amount: 450_000 });
    expect(validateOffer("Rs 4,50,000", asking)).toEqual({ ok: true, amount: 450_000 });
    expect(validateOffer("4.5 lac", asking)).toEqual({ ok: true, amount: 450_000 });
    expect(validateOffer(" 450k ", asking)).toEqual({ ok: true, amount: 450_000 });
  });

  it("allows exactly the asking price", () => {
    expect(validateOffer("489999", asking)).toEqual({ ok: true, amount: 489_999 });
  });

  it("explains what is wrong", () => {
    expect(validateOffer("", asking)).toEqual({ ok: false, error: "empty" });
    expect(validateOffer("   ", asking)).toEqual({ ok: false, error: "empty" });
    expect(validateOffer("abc", asking)).toEqual({ ok: false, error: "format" });
    expect(validateOffer("450000.50", asking)).toEqual({ ok: false, error: "format" });
    expect(validateOffer("-5000", asking)).toEqual({ ok: false, error: "format" });
    expect(validateOffer("999", asking)).toEqual({ ok: false, error: "range" });
    expect(validateOffer("2500000", 2_000_000)).toEqual({ ok: false, error: "range" });
    expect(validateOffer("490000", asking)).toEqual({ ok: false, error: "above_asking" });
  });

  it("uses the shared price range", () => {
    expect(validateOffer(String(PRICE_MIN_PKR), asking)).toEqual({
      ok: true,
      amount: PRICE_MIN_PKR,
    });
    expect(validateOffer(String(PRICE_MAX_PKR + 1), PRICE_MAX_PKR)).toEqual({
      ok: false,
      error: "range",
    });
  });
});

describe("canTakeOffers / offerPercentBelow", () => {
  it("needs a real asking price in range", () => {
    expect(canTakeOffers(150_000)).toBe(true);
    expect(canTakeOffers(0)).toBe(false);
    expect(canTakeOffers(999)).toBe(false);
    expect(canTakeOffers(PRICE_MAX_PKR + 1)).toBe(false);
    expect(canTakeOffers(1500.5)).toBe(false);
  });

  it("rounds the percent below asking", () => {
    expect(offerPercentBelow(190_000, 200_000)).toBe(5);
    expect(offerPercentBelow(441_000, 489_999)).toBe(10);
    expect(offerPercentBelow(200_000, 200_000)).toBe(0);
    expect(offerPercentBelow(250_000, 200_000)).toBe(0);
  });
});
