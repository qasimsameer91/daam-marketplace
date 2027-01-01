/**
 * The signed-in seller's own listings, read straight from Supabase under row level security
 * (a seller sees their own listings in every status). The only change a seller may make here is
 * active → sold; the database refuses every other status change or edit after submission.
 */
import { supabase } from "@/lib/supabase";

export type ListingStatus =
  "draft" | "pending_review" | "on_hold" | "active" | "sold" | "expired" | "rejected" | "removed";

export interface MyListing {
  id: string;
  slugId: string;
  title: string;
  pricePkr: number;
  status: ListingStatus;
  createdAt: string | null;
  viewCount: number;
}

const STATUSES: readonly ListingStatus[] = [
  "draft",
  "pending_review",
  "on_hold",
  "active",
  "sold",
  "expired",
  "rejected",
  "removed",
];

export function toMyListing(row: Record<string, unknown>): MyListing | null {
  const status = row.status as ListingStatus;
  if (
    typeof row.id !== "string" ||
    typeof row.slug !== "string" ||
    typeof row.short_id !== "string" ||
    typeof row.title !== "string" ||
    typeof row.price_pkr !== "number" ||
    !STATUSES.includes(status)
  )
    return null;
  return {
    id: row.id,
    slugId: `${row.slug}-${row.short_id}`,
    title: row.title,
    pricePkr: row.price_pkr,
    status,
    createdAt: typeof row.created_at === "string" ? row.created_at : null,
    viewCount: typeof row.view_count === "number" ? row.view_count : 0,
  };
}

export async function fetchMyListings(userId: string): Promise<MyListing[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("listings")
    .select("id, slug, short_id, title, price_pkr, status, created_at, view_count")
    .eq("seller_id", userId)
    .neq("status", "removed")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error || !Array.isArray(data)) return null;
  return (data as Record<string, unknown>[])
    .map(toMyListing)
    .filter((x): x is MyListing => x !== null);
}

/** active → sold only (the same rule the database enforces). */
export async function markListingSold(id: string): Promise<boolean> {
  if (!supabase) return false;
  const { error, data } = await supabase
    .from("listings")
    .update({ status: "sold" })
    .eq("id", id)
    .eq("status", "active")
    .select("id");
  return !error && Array.isArray(data) && data.length === 1;
}
