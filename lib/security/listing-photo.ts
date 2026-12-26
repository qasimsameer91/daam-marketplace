import sharp from "sharp";

/** The wizard compresses to WebP ≤1600px / ~1 MB; this leaves room for odd encoders. */
export const MAX_LISTING_PHOTO_BYTES = 2.5 * 1024 * 1024;
const MAX_EDGE = 1600;
const ACCEPTED = new Set(["webp", "jpeg", "png"]);

export class ListingPhotoError extends Error {
  constructor(public readonly code: "photo_invalid" | "photo_too_large") {
    super(code);
  }
}

/**
 * Server-side re-encode of a listing photo (plan §8, §11): decode, apply EXIF orientation, fit in
 * 1600px, write WebP. Sharp drops EXIF/GPS and other metadata unless `withMetadata` is called,
 * which it never is here.
 */
export async function encodeListingPhoto(bytes: Uint8Array) {
  if (!bytes.byteLength) throw new ListingPhotoError("photo_invalid");
  if (bytes.byteLength > MAX_LISTING_PHOTO_BYTES) throw new ListingPhotoError("photo_too_large");
  const image = sharp(bytes, { limitInputPixels: 40_000_000, failOn: "error" });
  const metadata = await image.metadata().catch(() => {
    throw new ListingPhotoError("photo_invalid");
  });
  if (
    !metadata.format ||
    !ACCEPTED.has(metadata.format) ||
    !metadata.width ||
    !metadata.height ||
    metadata.width < 200 ||
    metadata.height < 200 ||
    (metadata.pages ?? 1) > 1
  )
    throw new ListingPhotoError("photo_invalid");
  try {
    const result = await image
      .rotate()
      .resize(MAX_EDGE, MAX_EDGE, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
    return { bytes: result.data, width: result.info.width, height: result.info.height };
  } catch {
    throw new ListingPhotoError("photo_invalid");
  }
}
