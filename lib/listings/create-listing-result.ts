/**
 * Result types shared by the sell server actions and the wizard. No server imports here: the
 * client reads these codes and shows `Sell.real.errors.<code>`.
 */

export type SellActionErrorCode =
  | "disabled"
  | "not_configured"
  | "not_signed_in"
  | "no_profile"
  | "suspended"
  | "invalid"
  | "catalog_mismatch"
  | "cpid_not_allowed"
  | "listing_limit"
  | "already_listed"
  | "photo_missing"
  | "photo_invalid"
  | "photo_too_large"
  | "save_failed";

export const SELL_ACTION_ERROR_CODES: readonly SellActionErrorCode[] = [
  "disabled",
  "not_configured",
  "not_signed_in",
  "no_profile",
  "suspended",
  "invalid",
  "catalog_mismatch",
  "cpid_not_allowed",
  "listing_limit",
  "already_listed",
  "photo_missing",
  "photo_invalid",
  "photo_too_large",
  "save_failed",
];

export type SellActionFailure = {
  ok: false;
  error: SellActionErrorCode;
  /** Validation issues as `{ field, code }` (only for `invalid`). Codes are `Sell.errors.*`. */
  issues?: { field: string; code: string }[];
  /** Listing cap, for `listing_limit`. */
  limit?: number;
};

export type CreatedListing = {
  shortId: string;
  slug: string;
  title: string;
  status: "pending_review" | "on_hold" | "active";
};

export type CreateListingResult = { ok: true; data: CreatedListing } | SellActionFailure;

export type UploadedPhoto = { width: number; height: number };
export type UploadPhotoResult = { ok: true; data: UploadedPhoto } | SellActionFailure;

/** What the wizard sends with `createListing` (photos are uploaded first, one per request). */
export interface CreateListingRequest {
  /** Random UUID made by the wizard per listing attempt; same value on every retry. */
  submissionKey: string;
  /** Wizard values without `photos` (and without blob URLs). */
  values: Record<string, unknown>;
  /** Photo ids in display order (first = cover), with the size the upload returned. */
  photos: { id: string; width: number; height: number }[];
}
