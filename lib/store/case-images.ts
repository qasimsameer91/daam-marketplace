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
 * Add pictures here as they arrive: `"iphone-17-pro-max": "https://…/iphone-17-pro-max.png"`.
 */
export const CASE_TEMPLATES: Readonly<Record<string, string>> = {};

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
