import type { GiftOccasion } from "./gift";
import { GIFT_OCCASIONS } from "./gift";

/**
 * Artwork for the printed gift cards. Muse is making one background per occasion (board job
 * "daam-case-system", JOB 1 PART C), to be uploaded to R2 as `cases/gift/card-<occasion>.png`.
 * Until they land every `background` stays undefined and the card is drawn with brand colours
 * only. When an image arrives, set its `background` to `giftCardUrl(key)`.
 */
export const GIFT_CARD_R2_BASE = "https://daam-photos.qzm-daam.workers.dev/";

export interface GiftCardArt {
  occasion: GiftOccasion;
  /** R2 object key the artwork will use. */
  key: string;
  /** Full https URL of the artwork, once it exists. */
  background?: string;
}

export function giftCardKey(occasion: GiftOccasion): string {
  return `cases/gift/card-${occasion}.png`;
}

export function giftCardUrl(key: string): string {
  return `${GIFT_CARD_R2_BASE}${key}`;
}

export const GIFT_CARD_ART: Record<GiftOccasion, GiftCardArt> = {
  eid: { occasion: "eid", key: giftCardKey("eid"), background: undefined },
  birthday: { occasion: "birthday", key: giftCardKey("birthday"), background: undefined },
  shaadi: { occasion: "shaadi", key: giftCardKey("shaadi"), background: undefined },
  "just-for-you": {
    occasion: "just-for-you",
    key: giftCardKey("just-for-you"),
    background: undefined,
  },
};

/** Background artwork URL for an occasion, or undefined while Muse's art isn't wired. */
export function giftCardBackground(occasion: GiftOccasion): string | undefined {
  return GIFT_CARD_ART[occasion]?.background;
}

/** Every occasion has a manifest entry (checked in tests). */
export const GIFT_CARD_OCCASIONS: readonly GiftOccasion[] = GIFT_OCCASIONS;
