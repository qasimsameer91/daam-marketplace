import "server-only";
import sharp from "sharp";
import { ACCEPTED_PHOTO_TYPES, MAX_PHOTO_BYTES } from "./schema";

/**
 * Checks one photo and re-encodes it in memory for the grader (WebP ≤1280px). Sharp drops
 * EXIF/GPS by default. Nothing is written to disk or storage.
 */
export async function prepareGradingPhoto(bytes: Uint8Array, declaredType: string) {
  if (
    !bytes.byteLength ||
    bytes.byteLength > MAX_PHOTO_BYTES ||
    !(ACCEPTED_PHOTO_TYPES as readonly string[]).includes(declaredType)
  )
    throw new Error("Invalid photo");
  const image = sharp(bytes, { limitInputPixels: 30_000_000, failOn: "warning" });
  const meta = await image.metadata();
  const expected = { "image/jpeg": "jpeg", "image/png": "png", "image/webp": "webp" }[declaredType];
  if (
    meta.format !== expected ||
    !meta.width ||
    !meta.height ||
    meta.width < 200 ||
    meta.height < 200 ||
    (meta.pages ?? 1) > 1
  )
    throw new Error("Invalid photo");
  const out = await image
    .rotate()
    .resize(1280, 1280, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
  return new Uint8Array(out);
}
