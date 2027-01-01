// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));
// No database in unit tests: the routes fall back to the labelled sample listings.
vi.mock("@/lib/data/public-listings", () => ({
  getRealListings: async () => ({ listings: [], failed: false }),
  getRealListingByShortId: async () => null,
}));

import { GET as brandsGET } from "./brands/route";
import { GET as listingGET } from "./listings/[slugId]/route";
import { GET as listingsGET } from "./listings/route";
import { GET as suggestGET } from "./search/suggest/route";
import { GET as laptopGET } from "./store/laptops/[slug]/route";
import { GET as laptopsGET } from "./store/laptops/route";
import { GET as partGET } from "./store/pc-parts/[slug]/route";
import { GET as partsGET } from "./store/pc-parts/route";
import { GET as phoneGET } from "./store/phones/[slugId]/route";
import { GET as phonesGET, OPTIONS as phonesOPTIONS } from "./store/phones/route";
import { listings as allListings } from "@/lib/mock/marketplace";
import {
  brandsResponseSchema,
  laptopDetailSchema,
  laptopsPageSchema,
  listingDetailSchema,
  listingsPageSchema,
  pcPartDetailSchema,
  pcPartsPageSchema,
  storePhoneDetailSchema,
  storePhonesPageSchema,
  suggestResponseSchema,
} from "@/lib/validation/app-api";

const req = (path: string) => new NextRequest(`http://localhost/api/app/v1${path}`);
const ctx = <K extends string>(key: K, value: string) => ({
  params: Promise.resolve({ [key]: value } as Record<K, string>),
});

async function json(res: Response) {
  return (await res.json()) as unknown;
}

describe("GET /api/app/v1/store/phones", () => {
  it("returns a validated first page with cache and CORS headers", async () => {
    const res = await phonesGET(req("/store/phones"));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("s-maxage=");
    expect(res.headers.get("cache-control")).toContain("stale-while-revalidate=");
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    expect(res.headers.get("access-control-allow-methods")).toBe("GET, OPTIONS");
    const body = storePhonesPageSchema.parse(await json(res));
    expect(body.page).toBe(1);
    expect(body.items).toHaveLength(20);
    expect(body.total).toBeGreaterThan(100);
    expect(body.hasMore).toBe(true);
  });

  it("filters by brand, price range and sorts low to high", async () => {
    const res = await phonesGET(
      req("/store/phones?brand=samsung&minPrice=50000&maxPrice=150000&sort=low&pageSize=50"),
    );
    const body = storePhonesPageSchema.parse(await json(res));
    expect(body.items.length).toBeGreaterThan(0);
    for (const p of body.items) {
      expect(p.brand).toBe("samsung");
      expect(p.pricePkr).toBeGreaterThanOrEqual(50000);
      expect(p.pricePkr).toBeLessThanOrEqual(150000);
    }
    const prices = body.items.map((p) => p.pricePkr);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it("xiaomi includes redmi and poco; search ranks matching names", async () => {
    const xi = storePhonesPageSchema.parse(
      await json(await phonesGET(req("/store/phones?brand=xiaomi&pageSize=50"))),
    );
    expect(new Set(xi.items.map((p) => p.brand)).size).toBeGreaterThan(1);
    const s = storePhonesPageSchema.parse(
      await json(await phonesGET(req("/store/phones?q=iphone"))),
    );
    expect(s.items[0]?.name.toLowerCase()).toContain("iphone");
  });

  it("paginates without overlap", async () => {
    const p1 = storePhonesPageSchema.parse(
      await json(await phonesGET(req("/store/phones?page=1"))),
    );
    const p2 = storePhonesPageSchema.parse(
      await json(await phonesGET(req("/store/phones?page=2"))),
    );
    const ids = new Set(p1.items.map((p) => p.id));
    expect(p2.items.some((p) => ids.has(p.id))).toBe(false);
  });

  it("uses cut-out card photos in lists", async () => {
    const body = storePhonesPageSchema.parse(
      await json(await phonesGET(req("/store/phones?pageSize=50"))),
    );
    expect(body.items.some((p) => p.imageIsCutout && p.image?.endsWith(".cut.webp"))).toBe(true);
  });

  it("rejects bad queries with 400", async () => {
    for (const q of ["?pageSize=500", "?sort=cheap", "?minPrice=9&maxPrice=1", "?condition=mint"]) {
      const res = await phonesGET(req(`/store/phones${q}`));
      expect(res.status, q).toBe(400);
      expect(await json(res)).toMatchObject({ error: "invalid_query" });
    }
  });

  it("answers CORS preflight", () => {
    const res = phonesOPTIONS();
    expect(res.status).toBe(204);
    expect(res.headers.get("access-control-allow-methods")).toBe("GET, OPTIONS");
  });
});

describe("GET /api/app/v1/store/phones/[slugId]", () => {
  it("returns the original gallery (not cut-outs) and grouped specs", async () => {
    const list = storePhonesPageSchema.parse(await json(await phonesGET(req("/store/phones"))));
    const first = list.items.find((p) => p.image)!;
    const res = await phoneGET(req(`/store/phones/${first.slugId}`), ctx("slugId", first.slugId));
    expect(res.status).toBe(200);
    const phone = storePhoneDetailSchema.parse(await json(res));
    expect(phone.gallery.length).toBeGreaterThan(0);
    expect(phone.gallery.every((src) => !src.endsWith(".cut.webp"))).toBe(true);
    expect(phone.specGroups.length).toBeGreaterThan(0);
    expect(phone.ptaStatus).toBe("pta_approved");
  });

  it("404s for unknown and 400s for malformed ids", async () => {
    expect((await phoneGET(req("/x"), ctx("slugId", "nope-zzzzzzz"))).status).toBe(404);
    expect((await phoneGET(req("/x"), ctx("slugId", "../etc"))).status).toBe(400);
  });
});

describe("GET /api/app/v1/listings", () => {
  it("lists public listings and hides CPID while app_settings forbids it", async () => {
    const res = await listingsGET(req("/listings?pageSize=50&page=1"));
    expect(res.status).toBe(200);
    const body = listingsPageSchema.parse(await json(res));
    const cpidTotal = allListings.filter((l) => l.ptaStatus === "cpid_patched").length;
    expect(body.total).toBe(allListings.length - cpidTotal);
    expect(body.items.every((l) => l.ptaStatus !== "cpid_patched")).toBe(true);
    const cpid = listingsPageSchema.parse(
      await json(await listingsGET(req("/listings?pta=cpid_patched"))),
    );
    expect(cpid.total).toBe(0);
  });

  it("filters by condition, pta and price", async () => {
    const body = listingsPageSchema.parse(
      await json(await listingsGET(req("/listings?pta=non_pta&maxPrice=100000&sort=low"))),
    );
    for (const l of body.items) {
      expect(l.ptaStatus).toBe("non_pta");
      expect(l.pricePkr).toBeLessThanOrEqual(100000);
    }
  });

  it("detail labels PTA as seller_says unless Daam checked it within 30 days", async () => {
    const list = listingsPageSchema.parse(await json(await listingsGET(req("/listings"))));
    const first = list.items[0]!;
    const res = await listingGET(req("/x"), ctx("slugId", first.slugId));
    expect(res.status).toBe(200);
    const detail = listingDetailSchema.parse(await json(res));
    expect(["daam_checked", "seller_says"]).toContain(detail.ptaCheck.label);
    if (detail.ptaCheck.label === "seller_says") expect(detail.ptaCheck.checkedAt).toBeNull();
  });

  it("does not resolve a CPID listing by id", async () => {
    const cpid = allListings.find((l) => l.ptaStatus === "cpid_patched");
    if (!cpid) return;
    const res = await listingGET(req("/x"), ctx("slugId", `${cpid.slug}-${cpid.shortId}`));
    expect(res.status).toBe(404);
  });
});

describe("laptops, PC parts, brands, suggestions", () => {
  it("laptops list + detail", async () => {
    const list = laptopsPageSchema.parse(
      await json(await laptopsGET(req("/store/laptops?sort=high"))),
    );
    expect(list.items.length).toBeGreaterThan(0);
    const d = await laptopGET(req("/x"), ctx("slug", list.items[0]!.slug));
    expect(laptopDetailSchema.parse(await json(d)).specs.length).toBeGreaterThan(0);
  });

  it("PC parts list by category + detail", async () => {
    const list = pcPartsPageSchema.parse(
      await json(await partsGET(req("/store/pc-parts?category=gpu"))),
    );
    expect(list.items.every((p) => p.category === "gpu")).toBe(true);
    const d = await partGET(req("/x"), ctx("slug", list.items[0]!.slug));
    expect(pcPartDetailSchema.parse(await json(d)).specs.length).toBeGreaterThan(0);
  });

  it("brands have counts", async () => {
    const body = brandsResponseSchema.parse(await json(await brandsGET()));
    expect(body.phones.find((b) => b.slug === "apple")?.storeCount).toBeGreaterThan(0);
    expect(body.pcPartCategories).toHaveLength(7);
  });

  it("suggestions: empty for an empty query, matches for 'galaxy'", async () => {
    const empty = suggestResponseSchema.parse(
      await json(await suggestGET(req("/search/suggest?q="))),
    );
    expect(empty.store).toHaveLength(0);
    const s = suggestResponseSchema.parse(
      await json(await suggestGET(req("/search/suggest?q=galaxy"))),
    );
    expect(s.store.length).toBeGreaterThan(0);
    expect(s.store.length).toBeLessThanOrEqual(6);
  });
});

/* ---------------------------------------------------------------- privacy */

/** Keys that must never appear in any app response. */
const FORBIDDEN_KEY =
  /^(phone|phones?_?number|mobile|msisdn|whatsapp|contact|seller_?phone|imei|imei_?(full|hash|cipher.*)|cnic|email|seller_?username|username|shop_?slug|market|market_?price)$/i;
/** Pakistani mobile numbers in any common format. */
const PHONE_VALUE = /(\+92|0092|\b0)\s?3\d{2}[\s-]?\d{7}\b/;
/** A full 15-digit IMEI. */
const IMEI_VALUE = /\b\d{15}\b/;

function* walk(value: unknown, path = "$"): Generator<[string, string | null, unknown]> {
  if (Array.isArray(value)) {
    for (const [i, v] of value.entries()) yield* walk(v, `${path}[${i}]`);
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      yield [`${path}.${k}`, k, v];
      yield* walk(v, `${path}.${k}`);
    }
  } else {
    yield [path, null, value];
  }
}

function assertNoPrivateData(body: unknown) {
  for (const [path, key, value] of walk(body)) {
    if (key !== null) expect(FORBIDDEN_KEY.test(key), `forbidden key at ${path}`).toBe(false);
    if (typeof value === "string") {
      expect(PHONE_VALUE.test(value), `phone number at ${path}: ${value}`).toBe(false);
      expect(IMEI_VALUE.test(value), `full IMEI at ${path}`).toBe(false);
    }
    if (key === "imeiLast4" && value !== null) expect(String(value)).toMatch(/^\d{4}$/);
  }
}

describe("privacy: no phone numbers or full IMEI in any response", () => {
  it("every list page, detail and suggestion is clean", { timeout: 60_000 }, async () => {
    const bodies: unknown[] = [];
    for (let page = 1; ; page++) {
      const b = listingsPageSchema.parse(
        await json(await listingsGET(req(`/listings?pageSize=50&page=${page}`))),
      );
      bodies.push(b);
      for (const l of b.items) {
        bodies.push(await json(await listingGET(req("/x"), ctx("slugId", l.slugId))));
      }
      if (!b.hasMore) break;
    }
    for (let page = 1; ; page++) {
      const phones = storePhonesPageSchema.parse(
        await json(await phonesGET(req(`/store/phones?pageSize=50&page=${page}`))),
      );
      bodies.push(phones);
      for (const p of phones.items) {
        const res = await phoneGET(req("/x"), ctx("slugId", p.slugId));
        expect(res.status, p.slugId).toBe(200);
        bodies.push(await json(res));
      }
      if (!phones.hasMore) break;
    }
    for (let page = 1; ; page++) {
      const laptops = laptopsPageSchema.parse(
        await json(await laptopsGET(req(`/store/laptops?pageSize=50&page=${page}`))),
      );
      bodies.push(laptops);
      for (const l of laptops.items) {
        const res = await laptopGET(req("/x"), ctx("slug", l.slug));
        expect(res.status, l.slug).toBe(200);
        bodies.push(await json(res));
      }
      if (!laptops.hasMore) break;
    }
    for (let page = 1; ; page++) {
      const parts = pcPartsPageSchema.parse(
        await json(await partsGET(req(`/store/pc-parts?pageSize=50&page=${page}`))),
      );
      bodies.push(parts);
      for (const p of parts.items) {
        const res = await partGET(req("/x"), ctx("slug", p.slug));
        expect(res.status, p.slug).toBe(200);
        bodies.push(await json(res));
      }
      if (!parts.hasMore) break;
    }
    bodies.push(await json(await brandsGET()));
    for (const q of ["iphone", "samsung", "03", "+92", "redmi note"]) {
      bodies.push(await json(await suggestGET(req(`/search/suggest?q=${encodeURIComponent(q)}`))));
    }
    for (const b of bodies) assertNoPrivateData(b);
  });

  it("the guard itself catches leaks", () => {
    expect(() => assertNoPrivateData({ seller: { phone: "x" } })).toThrow();
    expect(() => assertNoPrivateData({ note: "call 0300 1234567" })).toThrow();
    expect(() => assertNoPrivateData({ note: "+923001234567" })).toThrow();
    expect(() => assertNoPrivateData({ imeiLast4: "356938035643809" })).toThrow();
  });

  it("schemas strip fields that are not public", () => {
    const parsed = listingsPageSchema.parse({
      items: [],
      page: 1,
      pageSize: 20,
      total: 0,
      hasMore: false,
      sellerPhone: "+923001234567",
    });
    expect(parsed).not.toHaveProperty("sellerPhone");
  });
});
