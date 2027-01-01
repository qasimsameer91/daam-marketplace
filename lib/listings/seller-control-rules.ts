import { z } from "zod";
import type { Database } from "@/lib/supabase/database.types";

/** Shared (client + server) rules for a seller's own listing controls. No server imports here. */

type ListingStatus = Database["public"]["Enums"]["listing_status"];

export type SellerControlError =
  | "not_signed_in"
  | "not_found"
  | "not_allowed"
  | "invalid"
  | "too_soon"
  | "save_failed";
export type SellerControlResult =
  | { ok: true; data: { status: ListingStatus; pricePkr: number; expiresAt: string | null } }
  | { ok: false; error: SellerControlError };

export const MIN_PRICE_PKR = 1_000;
export const MAX_PRICE_PKR = 2_000_000;

export const sellerControlSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("sold"), listingId: z.uuid() }),
  z.object({ action: z.literal("renew"), listingId: z.uuid() }),
  z.object({ action: z.literal("delete"), listingId: z.uuid() }),
  z.object({
    action: z.literal("price"),
    listingId: z.uuid(),
    pricePkr: z.number().int().min(MIN_PRICE_PKR).max(MAX_PRICE_PKR),
  }),
]);
export type SellerControlInput = z.infer<typeof sellerControlSchema>;

/** Which controls a seller sees for a listing in each status (pure; used by the UI too). */
export function controlsFor(status: ListingStatus): SellerControlInput["action"][] {
  switch (status) {
    case "active":
      return ["price", "sold", "renew", "delete"];
    case "expired":
      return ["renew", "delete"];
    case "sold":
    case "draft":
    case "pending_review":
    case "rejected":
      return ["delete"];
    default:
      // On hold / removed by staff: nothing until the review is done.
      return [];
  }
}

