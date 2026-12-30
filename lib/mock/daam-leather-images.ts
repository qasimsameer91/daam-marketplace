// Studio photos for the Daam Store leather cases (Muse is making them; none wired yet).
// Keyed by StoreLeatherCase.slug. Same shape as lib/mock/daam-laptop-images.ts.
//
// Planned R2 key convention (bucket served by https://daam-photos.qzm-daam.workers.dev/<key>):
//   cases/leather/<slug>/0N-<view>.png    e.g. cases/leather/caseme-retro-flip-wallet/01-hero.png
// `gallery` lists every photo in display order and starts with `hero`. next.config already allows
// `/cases/**` in images.remotePatterns.
import type { SectionImageSet } from "@/lib/store/section-images";

export const DAAM_LEATHER_IMAGES: Readonly<Record<string, SectionImageSet>> = {};
