import { describe, expect, it } from "vitest";
import {
  buildSeries,
  dayKeys,
  listingViewId,
  mostViewed,
  rankByViews,
  sampleSeries,
  shopTips,
  sparklinePoints,
  sumSeries,
  totalViews,
  viewTrend,
  type TipInput,
} from "./listing-views";

const END = new Date("2026-12-26T18:30:00Z");

describe("listingViewId", () => {
  it("prefixes the short id and fits the worker's id rule", () => {
    const id = listingViewId("D0002L13");
    expect(id).toBe("listing-d0002l13");
    expect(/^[a-z0-9][a-z0-9-]{1,100}$/.test(id)).toBe(true);
  });
});

describe("dayKeys", () => {
  it("returns oldest-first UTC days ending on the given day", () => {
    expect(dayKeys(END, 3)).toEqual(["2026-12-24", "2026-12-25", "2026-12-26"]);
  });
  it("crosses month and year boundaries", () => {
    expect(dayKeys(new Date("2027-01-01T00:00:00Z"), 2)).toEqual(["2026-12-31", "2027-01-01"]);
  });
  it("handles zero days", () => {
    expect(dayKeys(END, 0)).toEqual([]);
  });
});

describe("buildSeries", () => {
  it("aligns rows to days, fills gaps with 0 and sums duplicates", () => {
    const series = buildSeries(
      [
        { day: "2026-12-26", pid: "a", n: 4 },
        { day: "2026-12-24", pid: "a", n: 1 },
        { day: "2026-12-26", pid: "a", n: 2 },
      ],
      ["a"],
      END,
      3,
    );
    expect(series.get("a")).toEqual([1, 0, 6]);
  });
  it("drops other sellers' ids, days outside the window and bad counts", () => {
    const series = buildSeries(
      [
        { day: "2026-12-26", pid: "someone-else", n: 99 },
        { day: "2026-11-01", pid: "a", n: 50 },
        { day: "2026-12-25", pid: "a", n: -3 },
        { day: "2026-12-25", pid: "a", n: Number.NaN },
      ],
      ["a", "b"],
      END,
      2,
    );
    expect([...series.keys()]).toEqual(["a", "b"]);
    expect(series.get("a")).toEqual([0, 0]);
    expect(series.get("b")).toEqual([0, 0]);
  });
});

describe("totals", () => {
  it("sums all or only the last N days", () => {
    expect(totalViews([1, 2, 3, 4])).toBe(10);
    expect(totalViews([1, 2, 3, 4], 2)).toBe(7);
    expect(totalViews([1, 2], 7)).toBe(3);
  });
  it("adds series day by day", () => {
    expect(
      sumSeries([
        [1, 2, 3],
        [0, 5, 1],
      ]),
    ).toEqual([1, 7, 4]);
    expect(sumSeries([])).toEqual([]);
  });
});

describe("viewTrend", () => {
  const week = (n: number) => Array.from({ length: 7 }, () => n);
  it("compares the last 7 days with the 7 before", () => {
    expect(viewTrend([...week(1), ...week(2)])).toEqual({ direction: "up", percent: 100 });
    expect(viewTrend([...week(4), ...week(1)])).toEqual({ direction: "down", percent: -75 });
    expect(viewTrend([...week(3), ...week(3)])).toEqual({ direction: "flat", percent: 0 });
  });
  it("reports new and none without a percentage", () => {
    expect(viewTrend([...week(0), ...week(2)])).toEqual({ direction: "new", percent: null });
    expect(viewTrend(week(0))).toEqual({ direction: "none", percent: null });
    expect(viewTrend([])).toEqual({ direction: "none", percent: null });
  });
});

describe("ranking", () => {
  const items = [
    { id: "1", title: "Pixel 7", views: 3 },
    { id: "2", title: "iPhone 14", views: 9 },
    { id: "3", title: "Galaxy S23", views: 3 },
  ];
  it("sorts most viewed first, ties by title, without mutating", () => {
    expect(rankByViews(items).map((i) => i.id)).toEqual(["2", "3", "1"]);
    expect(items.map((i) => i.id)).toEqual(["1", "2", "3"]);
  });
  it("picks the most viewed, or null when nothing was viewed", () => {
    expect(mostViewed(items)?.id).toBe("2");
    expect(mostViewed(items.map((i) => ({ ...i, views: 0 })))).toBeNull();
    expect(mostViewed([])).toBeNull();
  });
});

describe("sparklinePoints", () => {
  it("scales the peak to the top and zero to the baseline", () => {
    expect(sparklinePoints([0, 5, 10], 100, 32)).toBe("0,30 50,16 100,2");
  });
  it("keeps an all-zero series on the baseline", () => {
    expect(sparklinePoints([0, 0], 100, 32)).toBe("0,30 100,30");
  });
  it("centres a single point and returns nothing for no data", () => {
    expect(sparklinePoints([4], 100, 32)).toBe("50,2");
    expect(sparklinePoints([], 100, 32)).toBe("");
  });
});

describe("shopTips", () => {
  const base: TipInput = {
    imageCount: 5,
    pricePkr: 200_000,
    daamRange: { low: 190_000, high: 210_000 },
    brand: "samsung",
    batteryHealth: null,
    condition: "like_new",
  };
  it("always gives photos, price and reply; battery only for an iPhone without it", () => {
    expect(shopTips([base]).map((t) => t.key)).toEqual(["photos", "price", "reply"]);
    const iphone = { ...base, brand: "apple" };
    expect(shopTips([iphone]).map((t) => t.key)).toEqual(["photos", "price", "battery", "reply"]);
    expect(shopTips([{ ...iphone, condition: "brand_new" }]).map((t) => t.key)).not.toContain(
      "battery",
    );
  });
  it("counts the listings each tip fits", () => {
    const tips = shopTips([
      { ...base, imageCount: 1 },
      { ...base, imageCount: 2, pricePkr: 250_000 },
      { ...base, daamRange: null, pricePkr: 1 },
    ]);
    expect(tips.find((t) => t.key === "photos")?.count).toBe(2);
    expect(tips.find((t) => t.key === "price")?.count).toBe(1);
    expect(tips.find((t) => t.key === "reply")?.count).toBe(0);
  });
});

describe("sampleSeries", () => {
  it("is deterministic, non-negative and the requested length", () => {
    const a = sampleSeries("listing-x", 30);
    expect(a).toHaveLength(30);
    expect(a).toEqual(sampleSeries("listing-x", 30));
    expect(a.every((n) => Number.isInteger(n) && n >= 0)).toBe(true);
    expect(sampleSeries("listing-y", 30)).not.toEqual(a);
  });
});
