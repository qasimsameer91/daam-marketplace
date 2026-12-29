import { afterEach, describe, expect, it, vi } from "vitest";
import {
  COMPARE_EVENT,
  COMPARE_KEY,
  MAX_COMPARE,
  addToCompare,
  batteryMah,
  bestIndexes,
  capacityGb,
  chargingWatts,
  cleanCompareIds,
  clearCompare,
  compareHref,
  has5g,
  megapixels,
  parseCompareParam,
  readCompare,
  removeFromCompare,
  shortIdFromHref,
  toggleCompare,
  writeCompare,
} from "./compare";

afterEach(() => window.localStorage.removeItem(COMPARE_KEY));

describe("compare list", () => {
  it("starts empty and ignores broken storage", () => {
    expect(readCompare()).toEqual([]);
    window.localStorage.setItem(COMPARE_KEY, "{not json");
    expect(readCompare()).toEqual([]);
    window.localStorage.setItem(COMPARE_KEY, JSON.stringify({ a: 1 }));
    expect(readCompare()).toEqual([]);
  });

  it("adds up to three phones, no repeats", () => {
    expect(addToCompare("aaa1")).toBe("added");
    expect(addToCompare("aaa1")).toBe("exists");
    expect(addToCompare("bbb2")).toBe("added");
    expect(addToCompare("ccc3")).toBe("added");
    expect(addToCompare("ddd4")).toBe("full");
    expect(readCompare()).toEqual(["aaa1", "bbb2", "ccc3"]);
    expect(MAX_COMPARE).toBe(3);
  });

  it("rejects ids that aren't store short ids", () => {
    expect(addToCompare("Bad Id")).toBe("invalid");
    expect(addToCompare("<script>")).toBe("invalid");
    expect(readCompare()).toEqual([]);
  });

  it("removes, toggles and clears", () => {
    writeCompare(["aaa1", "bbb2"]);
    removeFromCompare("aaa1");
    expect(readCompare()).toEqual(["bbb2"]);
    expect(toggleCompare("bbb2")).toBe("removed");
    expect(toggleCompare("ccc3")).toBe("added");
    expect(readCompare()).toEqual(["ccc3"]);
    writeCompare(["aaa1", "bbb2", "ccc3"]);
    expect(toggleCompare("ddd4")).toBe("full");
    clearCompare();
    expect(readCompare()).toEqual([]);
  });

  it("tells other components when it changes", () => {
    const listener = vi.fn();
    window.addEventListener(COMPARE_EVENT, listener);
    addToCompare("aaa1");
    removeFromCompare("aaa1");
    window.removeEventListener(COMPARE_EVENT, listener);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("cleans stored lists (valid, unique, at most three)", () => {
    expect(cleanCompareIds(["a1", "a1", 5, "B!", "b2", "c3", "d4"])).toEqual(["a1", "b2", "c3"]);
    expect(cleanCompareIds("a1")).toEqual([]);
  });
});

describe("compare links", () => {
  it("reads the short id from a store link", () => {
    expect(shortIdFromHref("/store/apple-iphone-17-box-d00abc1")).toBe("d00abc1");
    expect(shortIdFromHref("/store/apple-iphone-17-box-d00abc1?x=1#a")).toBe("d00abc1");
    expect(shortIdFromHref("/store/")).toBeNull();
  });

  it("parses ?ids= safely", () => {
    expect(parseCompareParam("d1, D2 ,d1,apple-iphone-17-box-d3,d4")).toEqual([
      "d1",
      "d2",
      "apple-iphone-17-box-d3",
    ]);
    expect(parseCompareParam(["a1", "b2"])).toEqual(["a1", "b2"]);
    expect(parseCompareParam(undefined)).toEqual([]);
    expect(parseCompareParam("../etc,<b>")).toEqual([]);
  });

  it("builds the compare page link", () => {
    expect(compareHref([])).toBe("/store/compare");
    expect(compareHref(["a1", "b2"])).toBe("/store/compare?ids=a1,b2");
  });
});

describe("spec numbers", () => {
  it("reads memory sizes in GB", () => {
    expect(capacityGb("8 GB")).toBe(8);
    expect(capacityGb("8GB")).toBe(8);
    expect(capacityGb("4 GB RAM")).toBe(4);
    expect(capacityGb("6/8 GB")).toBe(8);
    expect(capacityGb("128/256 GB")).toBe(256);
    expect(capacityGb("256GB , 512GB ,1TB")).toBe(1024);
    expect(capacityGb("512 MB")).toBe(0.5);
    expect(capacityGb("Standard")).toBeNull();
    expect(capacityGb(undefined)).toBeNull();
  });

  it("reads battery, camera and charging figures", () => {
    expect(batteryMah("Li-Po 5000 mAh, non-removable")).toBe(5000);
    expect(batteryMah("5000mAh")).toBe(5000);
    expect(batteryMah("Yes")).toBeNull();
    expect(megapixels("48 MP + 8 MP + 2 MP + 2 MP")).toBe(48);
    expect(megapixels("50MP")).toBe(50);
    expect(megapixels("Smart Camera")).toBeNull();
    expect(chargingWatts("67W wired, 50W wireless")).toBe(67);
    expect(chargingWatts("Fast charging")).toBeNull();
  });

  it("knows 5G", () => {
    expect(has5g("3G, 4G/LTE, 5G")).toBe(true);
    expect(has5g("3G, 4G/LTE")).toBe(false);
    expect(has5g(undefined)).toBeNull();
  });

  it("marks the best value only when phones differ", () => {
    expect(bestIndexes([5000, 4500, 5000])).toEqual([0, 2]);
    expect(bestIndexes([8, null, 12])).toEqual([2]);
    expect(bestIndexes([8, 8])).toEqual([]);
    expect(bestIndexes([8, null])).toEqual([]);
    expect(bestIndexes([150000, 90000], "min")).toEqual([1]);
  });
});
