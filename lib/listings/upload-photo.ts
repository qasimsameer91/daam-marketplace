import type { SupabaseClient } from "@supabase/supabase-js";
import { encodeListingPhoto, ListingPhotoError } from "@/lib/security/listing-photo";
import type { Database } from "@/lib/supabase/database.types";
import type { UploadPhotoResult } from "./create-listing-result";
import { LISTING_IMAGES_BUCKET, deriveShortId, listingPhotoPath } from "./listing-identity";

type Client = SupabaseClient<Database>;
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isDuplicate(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const e = error as { statusCode?: unknown; status?: unknown; message?: unknown };
  return (
    e.statusCode === "409" ||
    e.status === 409 ||
    (typeof e.message === "string" && /already exists|duplicate/i.test(e.message))
  );
}

/**
 * One listing photo per request (keeps every request far below the 4.5 MB Vercel body limit):
 * re-encode with sharp (EXIF/GPS dropped, ≤1600px WebP) and upload with the seller's session to
 * `listing-images/<uid>/<submissionKey>/<photoId>.webp`, the path shape the storage policies
 * require. Uploading the same photo twice is a no-op, so the wizard can simply retry.
 */
export async function uploadListingPhotoCore(
  deps: { user: Client },
  form: FormData,
): Promise<UploadPhotoResult> {
  const submissionKey = form.get("submissionKey");
  const photoId = form.get("photoId");
  const file = form.get("file");
  if (
    typeof submissionKey !== "string" ||
    typeof photoId !== "string" ||
    !ID.test(submissionKey) ||
    !ID.test(photoId) ||
    !(file instanceof Blob)
  ) {
    return { ok: false, error: "invalid" };
  }

  const { data: auth } = await deps.user.auth.getUser();
  const sellerId = auth?.user?.id;
  if (!sellerId) return { ok: false, error: "not_signed_in" };

  const profile = await deps.user
    .from("profiles")
    .select("id, is_suspended")
    .eq("id", sellerId)
    .maybeSingle();
  if (profile.error) return { ok: false, error: "save_failed" };
  if (!profile.data) return { ok: false, error: "no_profile" };
  if (profile.data.is_suspended) return { ok: false, error: "suspended" };

  // Retry after a finished submit: the photos already belong to a submitted listing and the
  // storage policy would refuse them; createListing returns that listing, sizes are unused.
  const done = await deps.user
    .from("listings")
    .select("status")
    .eq("seller_id", sellerId)
    .eq("short_id", deriveShortId(sellerId, submissionKey))
    .maybeSingle();
  if (done.error) return { ok: false, error: "save_failed" };
  if (done.data && done.data.status !== "draft") return { ok: true, data: { width: 1, height: 1 } };

  let encoded: Awaited<ReturnType<typeof encodeListingPhoto>>;
  try {
    encoded = await encodeListingPhoto(new Uint8Array(await file.arrayBuffer()));
  } catch (error) {
    return {
      ok: false,
      error: error instanceof ListingPhotoError ? error.code : "photo_invalid",
    };
  }

  const { error } = await deps.user.storage
    .from(LISTING_IMAGES_BUCKET)
    .upload(listingPhotoPath(sellerId, submissionKey, photoId), encoded.bytes, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: false,
    });
  if (error && !isDuplicate(error)) return { ok: false, error: "save_failed" };
  return { ok: true, data: { width: encoded.width, height: encoded.height } };
}
