/**
 * Background-free card photos ("cut-outs") are WebP files with transparency stored next to the
 * original as `<name>.cut.webp`. This file is tiny on purpose: client components import it to
 * style a photo they were given, while the URL map itself (lib/store/card-image.ts) stays on the
 * server.
 */
const CUTOUT_RE = /\.cut\.webp$/;

/** True when `src` is a background-free cut-out (cards then show it on white, uncropped). */
export function isCutout(src: string | null | undefined): boolean {
  return Boolean(src && CUTOUT_RE.test(src));
}
