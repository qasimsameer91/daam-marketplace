/**
 * Same photo URLs as pakfon.com (website `components/daam/catalog-image.tsx` and
 * `lib/catalog/catalog-photo.ts`): every photo comes from the `daam-photos` R2 Worker, and the
 * website never loads the heavy originals on a card.
 *
 * - Studio PNGs (landing renders, new 2026 phones, laptops, PC parts) → the ≤1200px WebP copy
 *   stored next to them (`<name>.w1200.webp`), 10–180 KB instead of 1–3 MB.
 * - Studio catalog photos (`phones/**.webp`) → the lossless `phones/w480/…` or `phones/w960/…`
 *   copy that fits the slot; card cut-outs (`.cut.webp`) and sellers' photos load as they are.
 *
 * `fallbackImageUrl` gives the original, for the rare photo that has no smaller copy.
 */
export const R2_HOST = "https://daam-photos.qzm-daam.workers.dev/";
export const CATALOG_PHOTO_BASE = `${R2_HOST}phones/`;
export const CATALOG_WIDTHS = [480, 960] as const;

export function isR2Png(src: string): boolean {
  return src.startsWith(R2_HOST) && /\.png$/i.test(src) && !src.startsWith(`${R2_HOST}store/`);
}

export function imageUrl(src: string, width = 480): string {
  if (isR2Png(src)) return src.replace(/\.png$/i, ".w1200.webp");
  if (!src.startsWith(CATALOG_PHOTO_BASE) || !src.endsWith(".webp")) return src;
  if (src.endsWith(".cut.webp") || src.endsWith(".w1200.webp")) return src;
  if (/^phones\/w\d+\//.test(src.slice(R2_HOST.length))) return src;
  const size = CATALOG_WIDTHS.find((w) => width <= w);
  return size ? `${CATALOG_PHOTO_BASE}w${size}/${src.slice(CATALOG_PHOTO_BASE.length)}` : src;
}

/** The original photo, tried once when the smaller copy fails to load. */
export function fallbackImageUrl(src: string, width = 480): string | null {
  const url = imageUrl(src, width);
  return url === src ? null : src;
}
