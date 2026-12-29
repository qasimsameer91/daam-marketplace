// Studio photos for the Daam Store laptops (Muse studio set, served from Cloudflare R2).
// Keyed by StoreLaptop.slug. Empty until the DAAM-LAPTOPS-n.zip sets are reviewed and uploaded.
//
// R2 key convention (bucket served by https://daam-photos.qzm-daam.workers.dev/<key>):
//   laptops/<brand>/<slug>/0N-<view>.png     e.g. laptops/acer/acer-aspire-lite-15-al15-54p-56lu/01-hero.png
// <brand> = brandKey(laptop.brand), <slug> = laptop.slug, N = 1..9 in display order, <view> in kebab-case.
// `gallery` lists every photo in display order and starts with `hero`.
// Photos are representative catalog images of the model, not photos of a specific unit.
import type { SectionImageSet } from "@/lib/store/section-images";

export const DAAM_LAPTOP_IMAGES: Readonly<Record<string, SectionImageSet>> = {};
