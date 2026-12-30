import { afterEach, describe, expect, it, vi } from "vitest";
import { isPartListingsOn, resolvePartListings } from "./part-listings";

describe("part listings flag", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is on only for exactly 'on'", () => {
    expect(resolvePartListings("on")).toBe(true);
    for (const v of [undefined, null, "", "off", "ON", "true", "1", " on"])
      expect(resolvePartListings(v)).toBe(false);
  });

  it("reads NEXT_PUBLIC_PART_LISTINGS and is off by default", () => {
    vi.stubEnv("NEXT_PUBLIC_PART_LISTINGS", "");
    expect(isPartListingsOn()).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_PART_LISTINGS", "on");
    expect(isPartListingsOn()).toBe(true);
  });
});
