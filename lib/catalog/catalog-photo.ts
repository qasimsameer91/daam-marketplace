/** Where the Muse studio catalog photos live: a Cloudflare R2 bucket served by the `daam-photos` Worker. */
export const CATALOG_PHOTO_BASE = "https://daam-photos.qzm-daam.workers.dev/phones/";

/**
 * Studio catalog photos are lossless WebP files. They are served as-is (no Next.js
 * re-encoding), so they keep their exact pixels instead of being recompressed.
 */
export function isCatalogPhoto(src: string | null | undefined): boolean {
  return (
    typeof src === "string" &&
    (src.startsWith(CATALOG_PHOTO_BASE) || src.startsWith("/phones/catalog/"))
  );
}
