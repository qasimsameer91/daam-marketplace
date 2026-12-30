// Studio photos for the Daam Store leather cases (Muse, 1600×1600). detachable-flip and pu-flip-case
// have none yet: Muse's sets 12 and 13 were slim back cases, not flips, so they were not used.
// Keyed by StoreLeatherCase.slug. Same shape as lib/mock/daam-laptop-images.ts.
//
// Planned R2 key convention (bucket served by https://daam-photos.qzm-daam.workers.dev/<key>):
//   cases/leather/<slug>/0N-<view>.png    e.g. cases/leather/caseme-retro-flip-wallet/01-hero.png
// `gallery` lists every photo in display order and starts with `hero`. next.config already allows
// `/cases/**` in images.remotePatterns.
import type { SectionImageSet } from "@/lib/store/section-images";

export const DAAM_LEATHER_IMAGES: Readonly<Record<string, SectionImageSet>> = {
  "back-card-slot": {
    hero: "https://daam-photos.qzm-daam.workers.dev/cases/leather/back-card-slot/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/back-card-slot/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/back-card-slot/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/back-card-slot/03-side.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/back-card-slot/04-lifestyle.png",
    ],
  },
  "booklet-flip-wallet": {
    hero: "https://daam-photos.qzm-daam.workers.dev/cases/leather/booklet-flip-wallet/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/booklet-flip-wallet/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/booklet-flip-wallet/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/booklet-flip-wallet/03-side.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/booklet-flip-wallet/04-lifestyle.png",
    ],
  },
  "butterfly-flip-wallet": {
    hero: "https://daam-photos.qzm-daam.workers.dev/cases/leather/butterfly-flip-wallet/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/butterfly-flip-wallet/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/butterfly-flip-wallet/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/butterfly-flip-wallet/03-side.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/butterfly-flip-wallet/04-lifestyle.png",
    ],
  },
  "carbon-fibre-booklet": {
    hero: "https://daam-photos.qzm-daam.workers.dev/cases/leather/carbon-fibre-booklet/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/carbon-fibre-booklet/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/carbon-fibre-booklet/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/carbon-fibre-booklet/03-side.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/carbon-fibre-booklet/04-lifestyle.png",
    ],
  },
  "card-slot-wrist-strap": {
    hero: "https://daam-photos.qzm-daam.workers.dev/cases/leather/card-slot-wrist-strap/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/card-slot-wrist-strap/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/card-slot-wrist-strap/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/card-slot-wrist-strap/03-side.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/card-slot-wrist-strap/04-lifestyle.png",
    ],
  },
  "caseme-flip-wallet": {
    hero: "https://daam-photos.qzm-daam.workers.dev/cases/leather/caseme-flip-wallet/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/caseme-flip-wallet/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/caseme-flip-wallet/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/caseme-flip-wallet/03-side.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/caseme-flip-wallet/04-lifestyle.png",
    ],
  },
  "caseme-retro-flip-wallet": {
    hero: "https://daam-photos.qzm-daam.workers.dev/cases/leather/caseme-retro-flip-wallet/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/caseme-retro-flip-wallet/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/caseme-retro-flip-wallet/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/caseme-retro-flip-wallet/03-side.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/caseme-retro-flip-wallet/04-lifestyle.png",
    ],
  },
  "crocodile-grain-back": {
    hero: "https://daam-photos.qzm-daam.workers.dev/cases/leather/crocodile-grain-back/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/crocodile-grain-back/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/crocodile-grain-back/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/crocodile-grain-back/03-side.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/crocodile-grain-back/04-lifestyle.png",
    ],
  },
  "gkk-triumph-slim": {
    hero: "https://daam-photos.qzm-daam.workers.dev/cases/leather/gkk-triumph-slim/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/gkk-triumph-slim/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/gkk-triumph-slim/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/gkk-triumph-slim/03-side.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/gkk-triumph-slim/04-lifestyle.png",
    ],
  },
  "slim-leather-kickstand": {
    hero: "https://daam-photos.qzm-daam.workers.dev/cases/leather/slim-leather-kickstand/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/slim-leather-kickstand/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/slim-leather-kickstand/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/slim-leather-kickstand/03-side.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/slim-leather-kickstand/04-lifestyle.png",
    ],
  },
  "slim-magsafe-leather": {
    hero: "https://daam-photos.qzm-daam.workers.dev/cases/leather/slim-magsafe-leather/01-hero.png",
    gallery: [
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/slim-magsafe-leather/01-hero.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/slim-magsafe-leather/02-detail.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/slim-magsafe-leather/03-side.png",
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/slim-magsafe-leather/04-lifestyle.png",
    ],
  },
};
