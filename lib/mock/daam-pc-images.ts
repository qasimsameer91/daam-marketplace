// Studio photos for the Daam Store PC parts (Muse studio set, served from Cloudflare R2).
// Keyed by StorePart.slug. Empty until the DAAM-PC-n.zip sets are reviewed and uploaded.
//
// R2 key convention (bucket served by https://daam-photos.qzm-daam.workers.dev/<key>):
//   pc/<category>/<slug>/0N-<view>.png     e.g. pc/gpu/msi-geforce-rtx-3050-ventus-2x-e-6g-oc/01-hero.png
// <category> = part.category (gpu | cpu | ram | ssd | motherboard | psu | monitor), <slug> = part.slug,
// N = 1..9 in display order, <view> in kebab-case. `gallery` lists every photo in display order and
// starts with `hero`. Photos are representative catalog images of the model, not of a specific unit.
import type { SectionImageSet } from "@/lib/store/section-images";

export const DAAM_PC_IMAGES: Readonly<Record<string, SectionImageSet>> = {};
