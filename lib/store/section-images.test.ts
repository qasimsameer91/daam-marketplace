import { describe, expect, it } from "vitest";
import { DAAM_LAPTOP_IMAGES } from "@/lib/mock/daam-laptop-images";
import { DAAM_LAPTOPS } from "@/lib/mock/daam-laptops";
import { DAAM_PC_IMAGES } from "@/lib/mock/daam-pc-images";
import { DAAM_PC_PARTS } from "@/lib/mock/daam-pc-parts";
import { brandKey } from "./pc-parts";
import {
  isSectionPhoto,
  laptopGallery,
  laptopImage,
  laptopPhotoKey,
  partGallery,
  partImage,
  partPhotoKey,
  pickGallery,
  pickHero,
  SECTION_PHOTO_BASE,
  sectionPhotoUrl,
  type SectionImageSet,
} from "./section-images";

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Every URL sits under `<prefix>/` and is named 0N-<view>.png|webp; gallery starts with hero. */
function expectFollowsConvention(set: SectionImageSet, prefix: string) {
  const re = new RegExp(
    `^${escape(SECTION_PHOTO_BASE + prefix)}/0[1-9]-[a-z0-9]+(?:-[a-z0-9]+)*\\.(png|webp)$`,
  );
  expect(set.hero).toMatch(re);
  expect(set.gallery.length).toBeGreaterThan(0);
  expect(set.gallery[0]).toBe(set.hero);
  for (const u of set.gallery) expect(u).toMatch(re);
  expect(new Set(set.gallery).size).toBe(set.gallery.length);
}

describe("R2 keys", () => {
  it("builds laptop and PC part keys by the convention", () => {
    expect(laptopPhotoKey("acer", "acer-aspire-lite-15", 1, "hero")).toBe(
      "laptops/acer/acer-aspire-lite-15/01-hero.png",
    );
    expect(laptopPhotoKey("HP", "hp-15", 3, "side-ports")).toBe(
      "laptops/hp/hp-15/03-side-ports.png",
    );
    expect(partPhotoKey("gpu", "msi-rtx-3050", 2, "back")).toBe("pc/gpu/msi-rtx-3050/02-back.png");
    expect(sectionPhotoUrl("pc/cpu/x/01-hero.png")).toBe(
      `${SECTION_PHOTO_BASE}pc/cpu/x/01-hero.png`,
    );
  });
  it("rejects photo numbers outside 1..9 and non-kebab views", () => {
    expect(() => laptopPhotoKey("acer", "x", 0, "hero")).toThrow(RangeError);
    expect(() => partPhotoKey("ram", "x", 10, "hero")).toThrow(RangeError);
    expect(() => partPhotoKey("ram", "x", 1, "Hero Shot")).toThrow(RangeError);
  });
  it("recognises section photos only", () => {
    expect(isSectionPhoto(sectionPhotoUrl(laptopPhotoKey("dell", "d", 1, "hero")))).toBe(true);
    expect(isSectionPhoto(sectionPhotoUrl(partPhotoKey("ssd", "s", 1, "hero")))).toBe(true);
    expect(isSectionPhoto(`${SECTION_PHOTO_BASE}phones/apple/iphone-11/01-hero.webp`)).toBe(false);
    expect(isSectionPhoto("https://example.com/laptops/a.png")).toBe(false);
    expect(isSectionPhoto(null)).toBe(false);
  });
});

describe("pickHero / pickGallery", () => {
  const hero = sectionPhotoUrl(laptopPhotoKey("acer", "a", 1, "hero"));
  const side = sectionPhotoUrl(laptopPhotoKey("acer", "a", 2, "side"));
  const map: Record<string, SectionImageSet> = {
    a: { hero, gallery: [hero, side] },
    "hero-only": { hero, gallery: [] },
  };
  it("returns the hero and gallery for a known slug", () => {
    expect(pickHero(map, "a")).toBe(hero);
    expect(pickGallery(map, "a")).toEqual([hero, side]);
  });
  it("falls back to [hero] when the gallery is empty", () => {
    expect(pickGallery(map, "hero-only")).toEqual([hero]);
  });
  it("returns null / [] for unknown slugs and prototype keys", () => {
    for (const slug of ["missing", "", "constructor", "__proto__", "toString"]) {
      expect(pickHero(map, slug)).toBeNull();
      expect(pickGallery(map, slug)).toEqual([]);
    }
  });
});

describe("laptop photos", () => {
  it("only maps real laptops, and every set follows the R2 convention", () => {
    for (const [slug, set] of Object.entries(DAAM_LAPTOP_IMAGES)) {
      const laptop = DAAM_LAPTOPS.find((l) => l.slug === slug);
      expect(laptop, slug).toBeDefined();
      expectFollowsConvention(set, `laptops/${brandKey(laptop!.brand)}/${slug}`);
    }
  });
  it("laptopImage / laptopGallery agree with the map and are empty when missing", () => {
    for (const l of DAAM_LAPTOPS) {
      const set = DAAM_LAPTOP_IMAGES[l.slug];
      expect(laptopImage(l.slug)).toBe(set?.hero ?? null);
      expect(laptopGallery(l.slug).length).toBe(set ? set.gallery.length : 0);
    }
    expect(laptopImage("no-such-laptop")).toBeNull();
    expect(laptopGallery("no-such-laptop")).toEqual([]);
  });
});

describe("PC part photos", () => {
  it("only maps real parts, and every set follows the R2 convention", () => {
    for (const [slug, set] of Object.entries(DAAM_PC_IMAGES)) {
      const part = DAAM_PC_PARTS.find((p) => p.slug === slug);
      expect(part, slug).toBeDefined();
      expectFollowsConvention(set, `pc/${part!.category}/${slug}`);
    }
  });
  it("partImage / partGallery agree with the map and are empty when missing", () => {
    for (const p of DAAM_PC_PARTS) {
      const set = DAAM_PC_IMAGES[p.slug];
      expect(partImage(p.slug)).toBe(set?.hero ?? null);
      expect(partGallery(p.slug).length).toBe(set ? set.gallery.length : 0);
    }
    expect(partImage("no-such-part")).toBeNull();
    expect(partGallery("no-such-part")).toEqual([]);
  });
});
