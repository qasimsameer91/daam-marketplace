/**
 * Studio catalog photos are lossless WebP files under /phones/catalog/. They are served as-is
 * (no Next.js re-encoding), so they keep their exact pixels instead of being recompressed.
 */
export function isCatalogPhoto(src: string | null | undefined): boolean {
  return typeof src === "string" && src.startsWith("/phones/catalog/");
}
