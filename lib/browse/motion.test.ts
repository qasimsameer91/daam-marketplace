import { describe, expect, it } from "vitest";
import {
  BROWSE_LOAD_ITEMS,
  browseColumn,
  browseReveal,
  browseScrollReveal,
  browseStagger,
  resultsMotionKey,
  tabTravel,
} from "./motion";

describe("browse motion helpers", () => {
  it("caps the load stagger at 8 items", () => {
    expect(browseStagger(0)).toEqual({ "--i": 0 });
    expect(browseStagger(3)).toEqual({ "--i": 3 });
    expect(browseStagger(40)).toEqual({ "--i": 7 });
    expect(browseStagger(-2)).toEqual({ "--i": 0 });
  });

  it("offsets scroll reveals by column", () => {
    expect(browseColumn(5)).toEqual({ "--col": 1 });
    expect(browseColumn(5, 3)).toEqual({ "--col": 2 });
    expect(browseColumn(5, 0)).toEqual({ "--col": 0 });
  });

  it("animates the first 8 on load and the rest on scroll", () => {
    expect(browseReveal(0).className).toBe("browse-in");
    expect(browseReveal(BROWSE_LOAD_ITEMS - 1).className).toBe("browse-in");
    expect(browseReveal(BROWSE_LOAD_ITEMS, 3)).toEqual({
      className: "browse-scroll-in",
      style: { "--col": 2 },
    });
    expect(browseScrollReveal(0).className).toBe("browse-scroll-in");
  });

  it("measures how far the bottom-nav pill travels", () => {
    expect(tabTravel(0, 3)).toBe(-3);
    expect(tabTravel(4, 1)).toBe(3);
    expect(tabTravel(-1, 2)).toBe(0);
    expect(tabTravel(2, -1)).toBe(0);
  });

  it("keys the results grid on filters and sort, not the text query", () => {
    const base = { q: "", brand: "apple", sort: "newest" };
    expect(resultsMotionKey({ ...base, q: "iphone" })).toBe(resultsMotionKey(base));
    expect(resultsMotionKey({ ...base, sort: "low" })).not.toBe(resultsMotionKey(base));
    expect(resultsMotionKey({ ...base, brand: "samsung" })).not.toBe(resultsMotionKey(base));
  });
});
