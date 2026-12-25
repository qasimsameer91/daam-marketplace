import { describe, expect, it } from "vitest";
import { CATALOG_PHOTO_BASE, isCatalogPhoto } from "./catalog-photo";
import { DAAM_STORE_IMAGES } from "@/lib/mock/daam-store-images";

describe("isCatalogPhoto", () => {
  it("accepts R2 catalog photos and local catalog paths", () => {
    expect(isCatalogPhoto(`${CATALOG_PHOTO_BASE}apple/iphone-17/01-hero.webp`)).toBe(true);
    expect(isCatalogPhoto("/phones/catalog/apple/iphone-17/01-hero.webp")).toBe(true);
  });
  it("rejects other images and empty values", () => {
    expect(isCatalogPhoto("/phone-preview.svg")).toBe(false);
    expect(isCatalogPhoto("https://example.com/phones/x.webp")).toBe(false);
    expect(isCatalogPhoto(null)).toBe(false);
  });
  it("every store phone has 4 catalog photos", () => {
    for (const urls of Object.values(DAAM_STORE_IMAGES)) {
      expect(urls).toHaveLength(4);
      for (const u of urls) expect(isCatalogPhoto(u)).toBe(true);
    }
  });
});
