import { matchRemotePattern } from "next/dist/shared/lib/match-remote-pattern";
import { describe, expect, it, vi } from "vitest";
import nextConfig from "@/next.config";
import { DAAM_CARD_CUTOUTS } from "@/lib/mock/daam-card-cutouts";
import { DAAM_LAPTOP_IMAGES } from "@/lib/mock/daam-laptop-images";
import { DAAM_LEATHER_IMAGES } from "@/lib/mock/daam-leather-images";
import { daamListings } from "@/lib/mock/marketplace";
import { DAAM_PC_IMAGES } from "@/lib/mock/daam-pc-images";
import { leatherImages } from "@/lib/store/leather-cases";
import { laptopGallery, laptopImage, partGallery } from "@/lib/store/section-images";
import { cardImage, isCutout } from "./card-image";

vi.mock("server-only", () => ({}));

const PHOTO_HOST = "https://daam-photos.qzm-daam.workers.dev/";

const map = { "https://x.test/a/01-hero.webp": "https://x.test/a/01-hero.cut.webp" };

describe("cardImage", () => {
  it("uses the cut-out when there is one, else the original", () => {
    expect(cardImage("https://x.test/a/01-hero.webp", map)).toBe(
      "https://x.test/a/01-hero.cut.webp",
    );
    expect(cardImage("https://x.test/b/01-hero.webp", map)).toBe("https://x.test/b/01-hero.webp");
    expect(cardImage(null, map)).toBeNull();
    expect(cardImage("", map)).toBeNull();
  });
  it("spots cut-outs", () => {
    expect(isCutout("https://x.test/a/01-hero.cut.webp")).toBe(true);
    expect(isCutout("https://x.test/a/01-hero.webp")).toBe(false);
    expect(isCutout(null)).toBe(false);
  });
});

describe("card cut-outs vs product pages", () => {
  const entries = Object.entries(DAAM_CARD_CUTOUTS);

  it("maps each original to <original without extension>.cut.webp on the photo host", () => {
    for (const [orig, cut] of entries) {
      expect(isCutout(orig)).toBe(false);
      expect(cut).toBe(`${orig.replace(/\.[a-z0-9]+$/i, "")}.cut.webp`);
      expect(cut.startsWith(PHOTO_HOST)).toBe(true);
      expect(cardImage(orig)).toBe(cut);
    }
  });

  it("lets next/image load every cut-out (images.remotePatterns)", () => {
    const patterns = nextConfig.images?.remotePatterns ?? [];
    const samples = [
      ...entries.map(([, cut]) => cut),
      `${PHOTO_HOST}phones/new/apple/apple-iphone-17/01-hero.cut.webp`,
      `${PHOTO_HOST}phones/apple/iphone-11/01-hero.cut.webp`,
      `${PHOTO_HOST}laptops/acer/x/01-hero.cut.webp`,
      `${PHOTO_HOST}pc/ram/x/01-hero.cut.webp`,
      `${PHOTO_HOST}cases/leather/x/01-hero.cut.webp`,
    ];
    for (const src of samples) {
      expect(
        patterns.some((p) => matchRemotePattern(p, new URL(src))),
        src,
      ).toBe(true);
    }
  });

  it("keeps the original photos in every product page gallery", () => {
    const galleries: (readonly string[])[] = [
      ...Object.keys(DAAM_LAPTOP_IMAGES).map((slug) => laptopGallery(slug)),
      ...Object.keys(DAAM_PC_IMAGES).map((slug) => partGallery(slug)),
      ...Object.keys(DAAM_LEATHER_IMAGES).map((slug) => leatherImages(slug)?.gallery ?? []),
      ...daamListings.map((l) => [...(l.gallery ?? []), ...(l.imageUrl ? [l.imageUrl] : [])]),
    ];
    for (const photos of galleries) {
      for (const src of photos) expect(isCutout(src), src).toBe(false);
    }
    // A laptop whose card shows a cut-out still opens on its original hero photo.
    const slug = Object.keys(DAAM_LAPTOP_IMAGES).find((s) => isCutout(cardImage(laptopImage(s))));
    if (slug) {
      expect(laptopGallery(slug)[0]).toBe(laptopImage(slug));
      expect(isCutout(laptopGallery(slug)[0])).toBe(false);
    }
  });
});
