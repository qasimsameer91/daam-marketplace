import { createHash } from "node:crypto";
import type { PhoneCondition } from "@/lib/domain/condition";
import type { PtaStatus } from "@/lib/domain/pta";

/**
 * Server-generated listing identity (plan §8, Phase 6 Part A step 4): title, URL slug and
 * short id. Listing URLs are `/listing/<slug>-<shortId>`, and the page reads the short id after
 * the last "-", so the short id never contains "-".
 */

export const SHORT_ID_LENGTH = 8;
const SHORT_ID_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";
export const SHORT_ID_PATTERN = /^[0-9a-z]{8}$/;
const MAX_SLUG = 80;
const MAX_TITLE = 140;

const PTA_LABEL: Record<PtaStatus, string> = {
  pta_approved: "PTA Approved",
  non_pta: "Non-PTA",
  cpid_patched: "CPID Patched",
  unknown: "PTA Unknown",
};

/** Same wording as the `generate_listing_title` trigger (migration 20261110103000). */
export function conditionLabel(condition: PhoneCondition): string {
  if (condition === "grade_9") return "9/10";
  if (condition === "grade_8") return "8/10";
  if (condition === "grade_7") return "7/10";
  // initcap + replace('_', ' '): "like_new" → "Like New"
  return condition
    .split("_")
    .map((w) => w[0]!.toUpperCase() + w.slice(1))
    .join(" ");
}

export interface TitleInput {
  /** Catalogue model name; null for the "Other" brand. */
  modelName: string | null;
  customBrand?: string | null;
  customModel?: string | null;
  storageGb: number | null;
  ptaStatus: PtaStatus;
  condition: PhoneCondition;
}

function clean(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

/** The phone part of the title: "iPhone 15 Pro 256GB" or "Nothing Phone 2 128GB". */
export function listingPhoneName(input: TitleInput): string {
  const name =
    clean(input.modelName) || [clean(input.customBrand), clean(input.customModel)].join(" ").trim();
  return input.storageGb ? `${name} ${input.storageGb}GB` : name;
}

/**
 * "iPhone 15 Pro 256GB · PTA Approved · Like new". Matches the DB trigger, which overwrites the
 * title for catalogue models; custom ("Other") phones keep this one.
 */
export function listingTitle(input: TitleInput): string {
  const title = [
    listingPhoneName(input),
    PTA_LABEL[input.ptaStatus],
    conditionLabel(input.condition),
  ]
    .filter(Boolean)
    .join(" · ");
  return title.length > MAX_TITLE ? title.slice(0, MAX_TITLE).trimEnd() : title;
}

/** ASCII slug from the phone name and PTA status: "iphone-15-pro-256gb-pta-approved". */
export function listingSlug(input: TitleInput): string {
  const source = `${listingPhoneName(input)} ${PTA_LABEL[input.ptaStatus]}`;
  const slug = source
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\+/g, " plus ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_SLUG)
    .replace(/-+$/g, "");
  return slug || "phone";
}

/**
 * Short id derived from the seller and the wizard's submission key, so a retried submit maps to
 * the same listing (idempotency without an extra column). 8 chars of [0-9a-z] ≈ 41 bits.
 */
export function deriveShortId(sellerId: string, submissionKey: string): string {
  const digest = createHash("sha256").update(`daam-listing:${sellerId}:${submissionKey}`).digest();
  let id = "";
  for (let i = 0; i < SHORT_ID_LENGTH; i++) {
    id += SHORT_ID_ALPHABET[digest[i]! % SHORT_ID_ALPHABET.length];
  }
  return id;
}

/** Storage key of an uploaded listing photo. The first segment must be the owner's id (RLS). */
export function listingPhotoPath(sellerId: string, submissionKey: string, photoId: string) {
  return `${sellerId}/${submissionKey}/${photoId}.webp`;
}

export const LISTING_IMAGES_BUCKET = "listing-images";
