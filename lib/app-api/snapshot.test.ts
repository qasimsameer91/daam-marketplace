// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { buildSnapshot, snapshotSchema } from "./snapshot";

describe("buildSnapshot (mobile app offline fixture)", () => {
  const snap = buildSnapshot(new Date("2026-12-31T00:00:00Z"));

  it("matches the public schema and has a detail for every list item", () => {
    expect(() => snapshotSchema.parse(snap)).not.toThrow();
    for (const p of snap.storePhones) expect(snap.storePhoneDetails[p.slugId]).toBeDefined();
    for (const l of snap.listings) expect(snap.listingDetails[l.slugId]).toBeDefined();
    for (const l of snap.laptops) expect(snap.laptopDetails[l.slug]).toBeDefined();
    for (const p of snap.pcParts) expect(snap.pcPartDetails[p.slug]).toBeDefined();
  });

  it("is a small, representative subset", () => {
    expect(snap.storePhones.length).toBeGreaterThan(50);
    expect(new Set(snap.storePhones.map((p) => p.brand)).size).toBeGreaterThan(10);
    expect(snap.storePhones.some((p) => p.comingSoon)).toBe(true);
    expect(new Set(snap.pcParts.map((p) => p.category)).size).toBe(7);
    expect(JSON.stringify(snap).length).toBeLessThan(600_000);
  });

  it("carries no CPID listing, phone number or full IMEI", () => {
    const text = JSON.stringify(snap);
    expect(snap.listings.every((l) => l.ptaStatus !== "cpid_patched")).toBe(true);
    expect(text).not.toMatch(/(\+92|0092|\b0)\s?3\d{2}[\s-]?\d{7}\b/);
    expect(text).not.toMatch(/\b\d{15}\b/);
  });
});
