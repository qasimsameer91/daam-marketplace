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

/** Lossless copies stored next to every catalog photo: phones/w480/…, phones/w960/… */
export const CATALOG_WIDTHS = [480, 960] as const;

/**
 * next/image loader for catalog photos. Picks the smallest lossless copy that is at least as
 * wide as the slot needs; anything wider than 960px gets the full 1600px original. Pixels are
 * never re-encoded lossily — a smaller copy is just the same photo at the size the screen shows.
 */
export function catalogPhotoUrl(src: string, width: number): string {
  if (!src.startsWith(CATALOG_PHOTO_BASE) || !src.endsWith(".webp")) return src;
  // Card cut-outs (`.cut.webp`) have no w480/w960 copies.
  if (src.endsWith(".cut.webp")) return src;
  const size = CATALOG_WIDTHS.find((w) => width <= w);
  return size ? `${CATALOG_PHOTO_BASE}w${size}/${src.slice(CATALOG_PHOTO_BASE.length)}` : src;
}
