import { describe, expect, it } from "vitest";
import { CATALOG_PHOTO_BASE, catalogPhotoUrl, isCatalogPhoto } from "./catalog-photo";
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

describe("catalogPhotoUrl", () => {
  const src = `${CATALOG_PHOTO_BASE}apple/iphone-17/01-hero.webp`;
  it("picks the smallest lossless copy that covers the slot", () => {
    expect(catalogPhotoUrl(src, 256)).toBe(
      `${CATALOG_PHOTO_BASE}w480/apple/iphone-17/01-hero.webp`,
    );
    expect(catalogPhotoUrl(src, 480)).toBe(
      `${CATALOG_PHOTO_BASE}w480/apple/iphone-17/01-hero.webp`,
    );
    expect(catalogPhotoUrl(src, 750)).toBe(
      `${CATALOG_PHOTO_BASE}w960/apple/iphone-17/01-hero.webp`,
    );
  });
  it("uses the full original for wide slots and leaves other images alone", () => {
    expect(catalogPhotoUrl(src, 1920)).toBe(src);
    expect(catalogPhotoUrl("/phone-preview.svg", 480)).toBe("/phone-preview.svg");
    const cut = `${CATALOG_PHOTO_BASE}apple/iphone-17/01-hero.cut.webp`;
    expect(catalogPhotoUrl(cut, 256)).toBe(cut);
  });
});

import { isR2Png, r2PngWebp } from "./catalog-photo";
describe("r2PngWebp", () => {
  it("maps studio PNGs on R2 to their WebP copy", () => {
    const png = "https://daam-photos.qzm-daam.workers.dev/laptops/hp/x/01-hero.png";
    expect(isR2Png(png)).toBe(true);
    expect(r2PngWebp(png)).toBe(
      "https://daam-photos.qzm-daam.workers.dev/laptops/hp/x/01-hero.w1200.webp",
    );
    expect(isR2Png("https://daam-photos.qzm-daam.workers.dev/store/why/W1.png")).toBe(false);
    expect(isR2Png("https://example.com/a.png")).toBe(false);
  });
});
