import { afterEach, describe, expect, it } from "vitest";
import { MAX_RECENT, RECENT_KEY, addRecent, clearRecent, readRecent, writeRecent } from "./search";

afterEach(() => window.localStorage.removeItem(RECENT_KEY));

describe("recent store searches (localStorage)", () => {
  it("starts empty and round-trips what was written", () => {
    expect(readRecent()).toEqual([]);
    writeRecent(["iPhone 15", "Galaxy S24"]);
    expect(readRecent()).toEqual(["iPhone 15", "Galaxy S24"]);
  });

  it("keeps at most five, newest first, without duplicates", () => {
    let list: string[] = [];
    for (const q of ["a", "b", "c", "d", "e", "f", "B"]) list = addRecent(list, q);
    writeRecent(list);
    expect(MAX_RECENT).toBe(5);
    expect(readRecent()).toEqual(["B", "f", "e", "d", "c"]);
  });

  it("caps an over-long stored list and ignores junk", () => {
    window.localStorage.setItem(
      RECENT_KEY,
      JSON.stringify(["1", 2, "3", null, "4", "5", "6", "7"]),
    );
    expect(readRecent()).toEqual(["1", "3", "4", "5", "6"]);
    window.localStorage.setItem(RECENT_KEY, "{not json");
    expect(readRecent()).toEqual([]);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify({ q: "x" }));
    expect(readRecent()).toEqual([]);
  });

  it("clears every recent search", () => {
    writeRecent(["Pixel 9"]);
    clearRecent();
    expect(window.localStorage.getItem(RECENT_KEY)).toBeNull();
    expect(readRecent()).toEqual([]);
  });
});
