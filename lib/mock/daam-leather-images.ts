// Studio photos for the Daam Store leather cases (Muse, product shots only: the owner wants no
// in-hand, people or lifestyle photos). Every one of the 13 styles has the same set of angles:
// back, front, left side, right side, top, bottom, the open cover (cases Muse shot with a cover),
// a quality close-up and a name close-up. The back shot is the hero (grid card + first slide).
// Keyed by StoreLeatherCase.slug. Same shape as lib/mock/daam-laptop-images.ts.
//
// R2 key convention (bucket served by https://daam-photos.qzm-daam.workers.dev/<key>):
//   cases/leather/<slug>/angles/0N-<view>.png   e.g. cases/leather/pu-flip-case/angles/01-back.png
// File numbers and gallery order live in lib/store/case-angles.ts. next.config already allows
// `/cases/**` in images.remotePatterns.
import { caseAngleSet } from "@/lib/store/case-angles";
import type { SectionImageSet } from "@/lib/store/section-images";

/** Styles with an open-cover shot (09-open). */
const WITH_OPEN = [
  "booklet-flip-wallet",
  "butterfly-flip-wallet",
  "carbon-fibre-booklet",
  "card-slot-wrist-strap",
  "caseme-flip-wallet",
  "caseme-retro-flip-wallet",
  "detachable-flip",
  "pu-flip-case",
] as const;

/** Styles shot without a cover (8 angles). */
const WITHOUT_OPEN = [
  "back-card-slot",
  "crocodile-grain-back",
  "gkk-triumph-slim",
  "slim-leather-kickstand",
  "slim-magsafe-leather",
] as const;

export const DAAM_LEATHER_IMAGES: Readonly<Record<string, SectionImageSet>> = Object.fromEntries([
  ...WITH_OPEN.map((slug) => [slug, caseAngleSet(`cases/leather/${slug}`, true)] as const),
  ...WITHOUT_OPEN.map((slug) => [slug, caseAngleSet(`cases/leather/${slug}`, false)] as const),
]);
