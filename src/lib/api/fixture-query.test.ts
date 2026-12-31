import { describe, expect, it } from "vitest";
import snapshotJson from "../../../assets/fixtures/app-api-snapshot.json";
import {
  matchesBrand,
  paginate,
  queryListings,
  queryPcParts,
  queryStorePhones,
  scoreName,
  snapshotBrands,
  snapshotSuggest,
} from "./fixture-query";
import type { AppSnapshot } from "./types";

const snap = snapshotJson as unknown as AppSnapshot;

describe("bundled snapshot", () => {
  it("has a detail for every list item", () => {
    for (const p of snap.storePhones) expect(snap.storePhoneDetails[p.slugId]).toBeDefined();
    for (const l of snap.listings) expect(snap.listingDetails[l.slugId]).toBeDefined();
  });

  it("contains no phone numbers, full IMEIs or CPID listings", () => {
    const text = JSON.stringify(snap);
    expect(text).not.toMatch(/(\+92|0092|\b0)\s?3\d{2}[\s-]?\d{7}\b/);
    expect(text).not.toMatch(/\b\d{15}\b/);
    expect(text).not.toMatch(/"(phone|whatsapp|sellerPhone|imei)"\s*:/i);
    expect(snap.listings.some((l) => l.ptaStatus === "cpid_patched")).toBe(false);
  });

  it("has no cases (removed from the store)", () => {
    expect(snap.storePhones.some((p) => /\bcase\b/i.test(p.name))).toBe(false);
  });
});

describe("fixture queries mirror the API", () => {
  it("paginates", () => {
    const p = paginate([1, 2, 3, 4, 5], 2, 2);
    expect(p).toEqual({ items: [3, 4], page: 2, pageSize: 2, total: 5, hasMore: true });
    expect(paginate([1], 1, 999).pageSize).toBe(50);
  });

  it("brand filter: xiaomi includes redmi and poco", () => {
    expect(matchesBrand("redmi", "xiaomi")).toBe(true);
    expect(matchesBrand("redmi", "samsung")).toBe(false);
    expect(matchesBrand("redmi", undefined)).toBe(true);
  });

  it("store phones: price range, sort and search", () => {
    const r = queryStorePhones(snap, {
      minPrice: 50000,
      maxPrice: 150000,
      sort: "low",
      pageSize: 50,
    });
    const prices = r.items.map((p) => p.pricePkr);
    expect(prices.every((x) => x >= 50000 && x <= 150000)).toBe(true);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    const s = queryStorePhones(snap, { q: "galaxy" });
    expect(s.items.every((p) => /galaxy/i.test(p.name))).toBe(true);
    expect(scoreName("Galaxy S24 Ultra", "s24u")).not.toBeNull(); // compact fallback, like the web
    expect(scoreName("Galaxy S24 Ultra", "pixel")).toBeNull();
    expect(scoreName("Galaxy S24", "galaxy s24")).not.toBeNull();
  });

  it("in-stock filter hides coming soon", () => {
    const r = queryStorePhones(snap, { inStock: true, pageSize: 50 });
    expect(r.items.every((p) => p.available && !p.comingSoon)).toBe(true);
  });

  it("listings: pta filter and newest first", () => {
    const r = queryListings(snap, { pta: "non_pta", pageSize: 50 });
    expect(r.items.every((l) => l.ptaStatus === "non_pta")).toBe(true);
    const all = queryListings(snap, { pageSize: 50 }).items.map((l) => l.publishedAt);
    expect(all).toEqual([...all].sort().reverse());
  });

  it("pc parts by category; brands and suggestions", () => {
    expect(queryPcParts(snap, { category: "gpu" }).items.every((p) => p.category === "gpu")).toBe(
      true,
    );
    const b = snapshotBrands(snap);
    expect(b.pcPartCategories).toHaveLength(7);
    expect(b.phones.length).toBeGreaterThan(5);
    expect(snapshotSuggest(snap, "").store).toHaveLength(0);
    expect(snapshotSuggest(snap, "iphone").store.length).toBeGreaterThan(0);
  });
});
