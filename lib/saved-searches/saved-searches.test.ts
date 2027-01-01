// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { createFakeClient, createFakeState } from "@/lib/listings/testing/fake-supabase";
import type { RealListing } from "@/lib/listings/public-listing-map";
import { deleteSavedSearchCore, listSavedSearchesCore, saveSearchCore } from "./core";
import { listingMatchesQuery } from "./notify";
import { compactQuery, queryHref, queryKey } from "./rules";

const USER = "11111111-1111-4111-8111-111111111111";
const OTHER = "55555555-5555-4555-8555-555555555555";

describe("rules", () => {
  it("drops defaults, sort and days", () => {
    expect(
      compactQuery({ brand: "apple", model: "", max: 150000, min: 0, box: false, sort: "low", days: 7 }),
    ).toEqual({ brand: "apple", max: 150000 });
  });
  it("builds a stable key and a browse link", () => {
    expect(queryKey({ max: 1, brand: "apple" })).toBe(queryKey({ brand: "apple", max: 1 }));
    expect(queryHref({ brand: "apple", pta: "pta_approved" })).toBe("/phones?brand=apple&pta=pta_approved");
  });
  it("rejects odd values", () => {
    expect(compactQuery({ brand: "<script>" })).toEqual({});
  });
});

describe("core", () => {
  it("saves once, lists and deletes the member's own searches", async () => {
    const state = createFakeState({
      saved_searches: [{ id: "x", user_id: OTHER, query: { brand: "vivo" }, notify: true }],
    });
    const c = createFakeClient(state, "user", USER);
    const first = await saveSearchCore(c, { brand: "apple", max: 150000 });
    expect(first).toMatchObject({ ok: true, data: { existed: false } });
    const again = await saveSearchCore(c, { max: 150000, brand: "apple" });
    expect(again).toMatchObject({ ok: true, data: { existed: true } });
    const list = await listSavedSearchesCore(c);
    expect(list.ok && list.data.map((s) => s.query)).toEqual([{ brand: "apple", max: 150000 }]);
    const id = first.ok ? first.data.id : "";
    expect(await deleteSavedSearchCore(c, { id })).toEqual({ ok: true, data: null });
    expect(state.tables.saved_searches).toHaveLength(1);
  });
  it("refuses an empty search and a signed-out member", async () => {
    const state = createFakeState({ saved_searches: [] });
    expect(await saveSearchCore(createFakeClient(state, "user", USER), {})).toEqual({ ok: false, error: "empty" });
    expect(await saveSearchCore(createFakeClient(state, "user", null), { brand: "apple" })).toEqual({
      ok: false,
      error: "not_signed_in",
    });
  });
});

describe("listingMatchesQuery", () => {
  const listing = {
    id: "l1",
    modelName: "iPhone 13",
    brand: "apple",
    model: "iphone-13",
    variantLabel: "128 GB",
    citySlug: "lahore",
    areaSlug: null,
    ptaStatus: "pta_approved",
    networkLock: "factory_unlocked",
    condition: "like_new",
    storage: 128,
    ram: 4,
    pricePkr: 140000,
    batteryHealth: 88,
    color: "Midnight",
    verification: "none",
    warranty: false,
    box: true,
    imeiOnFile: true,
    checked: false,
    publishedAt: "2027-01-02T00:00:00Z",
  } as unknown as RealListing;
  const now = new Date("2027-01-02T10:00:00Z");
  it("matches on brand, city and price", () => {
    expect(listingMatchesQuery(listing, { brand: "apple", city: "lahore", max: 150000 }, now)).toBe(true);
    expect(listingMatchesQuery(listing, { brand: "apple", max: 100000 }, now)).toBe(false);
    expect(listingMatchesQuery(listing, { city: "karachi" }, now)).toBe(false);
    expect(listingMatchesQuery(listing, { pta: "pta_approved", box: true }, now)).toBe(true);
  });
  it("never matches an empty or broken query", () => {
    expect(listingMatchesQuery(listing, {}, now)).toBe(false);
    expect(listingMatchesQuery(listing, "nope", now)).toBe(false);
  });
});
