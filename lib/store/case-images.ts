/**
 * Realistic blank case pictures for the custom case studio, one per phone model.
 *
 * Each entry is a transparent PNG of the empty case seen from the back, straight on: the case
 * itself opaque (any light colour; its shading is multiplied over the customer's design) and
 * everything outside the case, plus the camera cut-out, fully transparent. The studio clips the
 * customer's design to the template's opaque area, then lays the template on top with
 * "multiply" so edges, shadows and the camera ring stay visible.
 *
 * A model with no template uses the drawn case (size from its specs, camera drawn roughly).
 * Muse's blank white cases (1600×1600, case-back view), uploaded to R2 under cases/<slug>/. The
 * worker sends `Access-Control-Allow-Origin: *`, so the canvas stays downloadable.
 */
export const CASE_TEMPLATES: Readonly<Record<string, string>> = {
  "apple-iphone-15-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-15-box/01-case-back.png",
  "apple-iphone-16-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-16-box/01-case-back.png",
  "apple-iphone-17-air-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-17-air-box/01-case-back.png",
  "apple-iphone-17-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-17-box/01-case-back.png",
  "apple-iphone-17-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-17-pro-box/01-case-back.png",
  "apple-iphone-17-pro-max-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-17-pro-max-box/01-case-back.png",
  "apple-iphone-17e-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-17e-box/01-case-back.png",
  "apple-iphone-18-pro-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-18-pro-box/01-case-back.png",
  "apple-iphone-18-pro-max-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/apple-iphone-18-pro-max-box/01-case-back.png",
  "infinix-note-60-edge-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/infinix-note-60-edge-5g-box/01-case-back.png",
  "infinix-smart-20-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/infinix-smart-20-box/01-case-back.png",
  "samsung-galaxy-a05-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a05-box/01-case-back.png",
  "samsung-galaxy-a06-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a06-box/01-case-back.png",
  "samsung-galaxy-a07-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a07-box/01-case-back.png",
  "samsung-galaxy-a08-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a08-box/01-case-back.png",
  "samsung-galaxy-a17-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a17-5g-box/01-case-back.png",
  "samsung-galaxy-a17-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a17-box/01-case-back.png",
  "samsung-galaxy-a18-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a18-box/01-case-back.png",
  "samsung-galaxy-a27-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a27-5g-box/01-case-back.png",
  "samsung-galaxy-a36-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a36-5g-box/01-case-back.png",
  "samsung-galaxy-a37-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a37-5g-box/01-case-back.png",
  "samsung-galaxy-a56-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a56-5g-box/01-case-back.png",
  "samsung-galaxy-a57-5g-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-a57-5g-box/01-case-back.png",
  "samsung-galaxy-s22-ultra-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s22-ultra-box/01-case-back.png",
  "samsung-galaxy-s23-ultra-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s23-ultra-box/01-case-back.png",
  "samsung-galaxy-s24-ultra-12gb-1tb-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s24-ultra-12gb-1tb-box/01-case-back.png",
  "samsung-galaxy-s24-ultra-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s24-ultra-box/01-case-back.png",
  "samsung-galaxy-s25-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s25-box/01-case-back.png",
  "samsung-galaxy-s25-fe-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s25-fe-box/01-case-back.png",
  "samsung-galaxy-s25-ultra-12gb-256gb-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s25-ultra-12gb-256gb-box/01-case-back.png",
  "samsung-galaxy-s26-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s26-box/01-case-back.png",
  "samsung-galaxy-s26-fe-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s26-fe-box/01-case-back.png",
  "samsung-galaxy-s26-plus-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s26-plus-box/01-case-back.png",
  "samsung-galaxy-s26-ultra-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-s26-ultra-box/01-case-back.png",
  "samsung-galaxy-z-flip-4-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-z-flip-4-box/01-case-back.png",
  "samsung-galaxy-z-flip-5-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-z-flip-5-box/01-case-back.png",
  "samsung-galaxy-z-flip-6-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-z-flip-6-box/01-case-back.png",
  "samsung-galaxy-z-fold-4-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-z-fold-4-box/01-case-back.png",
  "samsung-galaxy-z-fold-5-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-z-fold-5-box/01-case-back.png",
  "samsung-galaxy-z-fold-6-box":
    "https://daam-photos.qzm-daam.workers.dev/cases/samsung-galaxy-z-fold-6-box/01-case-back.png",
};

/** The blank case picture for a store phone (by its slug), or null when none exists yet. */
export function caseTemplateFor(
  slug: string,
  templates: Readonly<Record<string, string>> = CASE_TEMPLATES,
): string | null {
  if (!Object.hasOwn(templates, slug)) return null;
  const url = templates[slug]?.trim();
  return url && isTemplateUrl(url) ? url : null;
}

/** Only https PNGs (transparency is needed), so a typo can't break the preview. */
export function isTemplateUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && /\.png$/i.test(u.pathname);
  } catch {
    return false;
  }
}

/** Muse's photoreal lifestyle shots for the custom case page hero (2400×1600, no text). */
export const CASE_HERO_IMAGES: readonly string[] = [
  "https://daam-photos.qzm-daam.workers.dev/cases/hero/01-hero-cafe-floral.png",
  "https://daam-photos.qzm-daam.workers.dev/cases/hero/02-hero-street-bold.png",
  "https://daam-photos.qzm-daam.workers.dev/cases/hero/03-hero-flatlay-photo-prints.png",
  "https://daam-photos.qzm-daam.workers.dev/cases/hero/04-hero-campus-cricket.png",
];

/** Box around a template's case, in image pixels. */
export interface CaseBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * The smallest box holding every visible pixel (alpha above `threshold`) of RGBA image data, so
 * the design is laid out on the case itself and not on the empty margin around it. Null when the
 * image is fully transparent.
 */
export function alphaBounds(
  data: ArrayLike<number>,
  width: number,
  height: number,
  threshold = 8,
): CaseBox | null {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if ((data[(y * width + x) * 4 + 3] ?? 0) > threshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}
