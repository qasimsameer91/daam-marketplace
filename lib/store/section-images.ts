import { DAAM_LAPTOP_IMAGES } from "@/lib/mock/daam-laptop-images";
import { DAAM_PC_IMAGES } from "@/lib/mock/daam-pc-images";
import type { PartCategory } from "@/lib/mock/daam-pc-parts";
import { brandKey } from "@/lib/store/pc-parts";

/**
 * Studio photos for the laptop and PC part sections, in the same R2 bucket as the phone photos.
 *
 * R2 key convention (served at `${SECTION_PHOTO_BASE}<key>`):
 *   laptops/<brand>/<slug>/0N-<view>.png   <brand> = brandKey(laptop.brand)
 *   pc/<category>/<slug>/0N-<view>.png     <category> = part.category
 * N = 1..9 in display order (01 is the hero); <view> is kebab-case (hero, open, side, ports, ...).
 *
 * Note: these live outside `phones/`, so they are not "catalog photos" for the phone loader
 * (lib/catalog/catalog-photo.ts). next/image needs remotePatterns for `/laptops/**` and `/pc/**`.
 */
export type SectionImageSet = {
  /** The main photo (card + first gallery slide). */
  hero: string;
  /** Every photo in display order, starting with `hero`. */
  gallery: readonly string[];
};

export const SECTION_PHOTO_BASE = "https://daam-photos.qzm-daam.workers.dev/";

const VIEW = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function photoName(n: number, view: string): string {
  if (!Number.isInteger(n) || n < 1 || n > 9) throw new RangeError(`photo number ${n} not in 1..9`);
  if (!VIEW.test(view)) throw new RangeError(`photo view "${view}" is not kebab-case`);
  return `0${n}-${view}.png`;
}

/** R2 key of a laptop photo: laptops/<brand>/<slug>/0N-<view>.png */
export function laptopPhotoKey(brand: string, slug: string, n: number, view: string): string {
  return `laptops/${brandKey(brand)}/${slug}/${photoName(n, view)}`;
}

/** R2 key of a PC part photo: pc/<category>/<slug>/0N-<view>.png */
export function partPhotoKey(
  category: PartCategory,
  slug: string,
  n: number,
  view: string,
): string {
  return `pc/${category}/${slug}/${photoName(n, view)}`;
}

/** Public URL of an R2 key. */
export function sectionPhotoUrl(key: string): string {
  return `${SECTION_PHOTO_BASE}${key}`;
}

/** True for a laptop or PC part studio photo in the Daam R2 bucket. */
export function isSectionPhoto(src: string | null | undefined): boolean {
  return (
    typeof src === "string" &&
    (src.startsWith(`${SECTION_PHOTO_BASE}laptops/`) || src.startsWith(`${SECTION_PHOTO_BASE}pc/`))
  );
}

/** Hero photo of `slug` in `map`, or null. Own keys only ("constructor" etc. never match). */
export function pickHero(
  map: Readonly<Record<string, SectionImageSet>>,
  slug: string,
): string | null {
  if (!Object.hasOwn(map, slug)) return null;
  return map[slug]?.hero || null;
}

/** Gallery of `slug` in `map` (hero first), or [] when there are no photos. */
export function pickGallery(
  map: Readonly<Record<string, SectionImageSet>>,
  slug: string,
): readonly string[] {
  if (!Object.hasOwn(map, slug)) return [];
  const set = map[slug];
  if (!set) return [];
  if (set.gallery.length > 0) return set.gallery;
  return set.hero ? [set.hero] : [];
}

export function laptopImage(slug: string): string | null {
  return pickHero(DAAM_LAPTOP_IMAGES, slug);
}

export function laptopGallery(slug: string): readonly string[] {
  return pickGallery(DAAM_LAPTOP_IMAGES, slug);
}

export function partImage(slug: string): string | null {
  return pickHero(DAAM_PC_IMAGES, slug);
}

export function partGallery(slug: string): readonly string[] {
  return pickGallery(DAAM_PC_IMAGES, slug);
}
