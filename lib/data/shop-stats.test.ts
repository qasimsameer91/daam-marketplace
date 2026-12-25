import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getSellerShopStats } from "./shop-stats";
import { PREVIEW_SELLER_ID, previewOwnedListings } from "@/lib/mock/account";

describe("getSellerShopStats", () => {
  it("returns only the seller's own non-draft listings, most viewed first", async () => {
    const stats = await getSellerShopStats(PREVIEW_SELLER_ID);
    const owned = new Set(
      previewOwnedListings.filter((l) => l.status !== "drafts").map((l) => l.id),
    );
    expect(stats.listings.map((l) => l.id).sort()).toEqual([...owned].sort());
    const views = stats.listings.map((l) => l.views);
    expect(views).toEqual([...views].sort((a, b) => b - a));
    expect(stats.days).toHaveLength(30);
    expect(stats.listings.every((l) => l.daily.length === 30)).toBe(true);
  });

  it("labels the numbers as sample data while the counter has no per-listing read", async () => {
    const stats = await getSellerShopStats(PREVIEW_SELLER_ID);
    expect(stats.source).toBe("sample");
  });

  it("keeps totals consistent with the per-listing numbers", async () => {
    const stats = await getSellerShopStats(PREVIEW_SELLER_ID);
    expect(stats.overall.views30).toBe(stats.listings.reduce((s, l) => s + l.views30, 0));
    expect(stats.overall.views7).toBe(stats.listings.reduce((s, l) => s + l.views7, 0));
    expect(stats.top?.id).toBe(stats.listings[0]?.id);
    const pending = stats.listings.find((l) => l.status === "pending");
    expect(pending?.views30).toBe(0);
  });

  it("gives another seller nothing from the preview account", async () => {
    const stats = await getSellerShopStats("someone-else");
    expect(stats.listings).toEqual([]);
    expect(stats.top).toBeNull();
    expect(stats.overall.views30).toBe(0);
  });
});
