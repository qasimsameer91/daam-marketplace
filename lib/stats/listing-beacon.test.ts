import { describe, expect, it } from "vitest";
import { LISTING_VIEW_BEACON_ENABLED, claimSessionView } from "./listing-beacon";

function memory() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
  };
}

describe("claimSessionView", () => {
  it("counts a listing once per session", () => {
    const s = memory();
    expect(claimSessionView(s, "daam-viewed:listing-a")).toBe(true);
    expect(claimSessionView(s, "daam-viewed:listing-a")).toBe(false);
    expect(claimSessionView(s, "daam-viewed:listing-b")).toBe(true);
  });
  it("still counts once per page load when storage is missing or blocked", () => {
    expect(claimSessionView(null, "k")).toBe(true);
    const blocked = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => undefined,
    };
    expect(claimSessionView(blocked, "k")).toBe(true);
  });
});

describe("LISTING_VIEW_BEACON_ENABLED", () => {
  it("is off unless the env flag is set", () => {
    expect(LISTING_VIEW_BEACON_ENABLED).toBe(process.env.NEXT_PUBLIC_LISTING_VIEW_BEACON === "on");
  });
});
