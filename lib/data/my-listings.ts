import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { LISTING_IMAGES_BUCKET } from "@/lib/listings/listing-identity";
import type { Database } from "@/lib/supabase/database.types";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type ListingStatus = Database["public"]["Enums"]["listing_status"];

export type MyListingTab = "active" | "pending" | "drafts" | "sold" | "expired" | "rejected";

export interface MyListing {
  id: string;
  shortId: string;
  slug: string;
  title: string;
  status: ListingStatus;
  tab: MyListingTab;
  pricePkr: number;
  coverUrl: string | null;
  imageCount: number;
  createdAt: string | null;
  expiresAt: string | null;
}

export type MyListingsResult =
  { kind: "signed_out" } | { kind: "error" } | { kind: "ok"; listings: MyListing[] };

export function tabForStatus(status: ListingStatus): MyListingTab {
  switch (status) {
    case "active":
      return "active";
    case "draft":
      return "drafts";
    case "sold":
      return "sold";
    case "expired":
      return "expired";
    case "rejected":
    case "removed":
      return "rejected";
    default:
      // pending_review and on_hold: the seller only sees "in review" (hold reasons stay private).
      return "pending";
  }
}

/** Public URL of a listing-images object (the bucket is public; paths are seller-scoped). */
export function listingImageUrl(
  path: string | null,
  baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL,
) {
  if (!path || !baseUrl) return null;
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${baseUrl.replace(/\/+$/, "")}/storage/v1/object/public/${LISTING_IMAGES_BUCKET}/${encoded}`;
}

/** Only the signed-in seller's own rows (RLS: listings_read_public_or_owner + seller_id filter). */
export async function readMyListings(client: SupabaseClient<Database>): Promise<MyListingsResult> {
  const { data: auth } = await client.auth.getUser();
  const sellerId = auth?.user?.id;
  if (!sellerId) return { kind: "signed_out" };
  const { data, error } = await client
    .from("listings")
    .select(
      "id, short_id, slug, title, status, price_pkr, cover_image_path, image_count, created_at, expires_at",
    )
    .eq("seller_id", sellerId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) return { kind: "error" };
  return {
    kind: "ok",
    listings: data.map((row) => ({
      id: row.id,
      shortId: row.short_id,
      slug: row.slug,
      title: row.title,
      status: row.status,
      tab: tabForStatus(row.status),
      pricePkr: row.price_pkr,
      coverUrl: listingImageUrl(row.cover_image_path),
      imageCount: row.image_count ?? 0,
      createdAt: row.created_at,
      expiresAt: row.expires_at,
    })),
  };
}

export async function getMyListings(): Promise<MyListingsResult> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return { kind: "error" };
  }
  try {
    return await readMyListings(await createServerSupabaseClient());
  } catch {
    return { kind: "error" };
  }
}
