/**
 * How the custom case preview is layered into a photo-like render (pure settings and maths;
 * the canvas work is in components/store/case-render.ts):
 *
 *   1. the design (case colour, photo, printed name), clipped to the case's shape
 *   2. the material's texture tile over it (`textureBlend`)
 *   3. pressed / raised / engraved names (they are in the material, not printed on it)
 *   4. the lighting plate (cropped to its own case outline) stretched over the case box: what
 *      is darker than its average multiplied (shadows), what is lighter screened (highlights) —
 *      see `splitLighting`. Wood and carbon plates carry their own pattern and colour, so they
 *      are the surface itself instead (`plateMode`)
 *   5. the case's own edges (template picture or drawn rim), then a soft drop shadow
 *
 * Steps 2 and 4 only happen when Muse's layer for that material exists
 * (CASE_RENDER_LAYERS); otherwise the drawn texture / light is used, as before.
 */

import type { CaseMaterialId } from "@/lib/store/case-materials";

/**
 * Canvas blend for the texture tile. Wood is the wood itself ("source-over"). "multiply" is
 * done as `splitLighting` around the tile's average (the tiles are mid-grey).
 */
export type TextureBlend = "multiply" | "soft-light" | "source-over";

export function textureBlend(id: CaseMaterialId): TextureBlend {
  switch (id) {
    case "glossy-hard":
    case "clear":
      return "soft-light";
    case "wood":
      return "source-over";
    default:
      // leather, carbon, matte-hard, shockproof, silicone
      return "multiply";
  }
}

/**
 * Width of one texture tile as a share of the case width (the 1024px tiles cover roughly this
 * much of a real case). Fine grain stays fine instead of being stretched over the whole case.
 */
export const TEXTURE_TILE_SHARE: Readonly<Record<CaseMaterialId, number>> = {
  "glossy-hard": 1,
  "matte-hard": 0.5,
  silicone: 0.6,
  clear: 1,
  shockproof: 0.5,
  leather: 0.55,
  carbon: 0.35,
  wood: 1,
};

/** How strongly the texture is laid on (1 = as the tile is). */
export const TEXTURE_STRENGTH: Readonly<Record<CaseMaterialId, number>> = {
  "glossy-hard": 0.7,
  "matte-hard": 1,
  silicone: 0.9,
  clear: 0.5,
  shockproof: 1,
  leather: 1,
  carbon: 1,
  wood: 1,
};

/** Pattern scale that draws a `tilePx` tile at `share` of a case `caseW` wide. */
export function tileScale(caseW: number, tilePx: number, share: number): number {
  if (!(tilePx > 0) || !(caseW > 0) || !(share > 0)) return 1;
  return (caseW * share) / tilePx;
}

/** Rec. 709 luma of 0–255 RGB, as 0–1. */
export function luma(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/**
 * An RGBA picture split into two layers the canvas can blend, around a neutral grey `pivot`
 * (0–1) that leaves the case unchanged:
 * - `shadow` (for "multiply"): darker than the pivot darkens, mapped 0→black, pivot→white;
 * - `highlight` (for "screen"): lighter than the pivot lightens, mapped pivot→black, 1→white,
 *   times `gain`.
 * The picture's alpha fades each effect out (transparent = no change: white for multiply,
 * black for screen). Both outputs are opaque RGBA.
 *
 * Used for the lighting plates (pivot = the plate's own average, so its overall brightness
 * doesn't wash out the chosen colour) and for the grey texture tiles (pivot = the tile's
 * average: a plain multiply with a mid-grey tile would darken the whole case by half).
 */
export function splitLighting(
  rgba: ArrayLike<number>,
  pivot = 0.5,
  gain = 1,
): {
  shadow: Uint8ClampedArray;
  highlight: Uint8ClampedArray;
} {
  const p = Math.min(1, Math.max(0, pivot));
  const n = Math.floor(rgba.length / 4);
  const shadow = new Uint8ClampedArray(n * 4);
  const highlight = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    const a = (rgba[o + 3] ?? 0) / 255;
    const l = luma(rgba[o] ?? 0, rgba[o + 1] ?? 0, rgba[o + 2] ?? 0);
    const dark = p > 0 && l < p ? l / p : 1;
    const light = p < 1 && l > p ? ((l - p) / (1 - p)) * gain : 0;
    const sv = Math.round((1 - (1 - dark) * a) * 255);
    const hv = Math.round(Math.min(1, light) * a * 255);
    shadow[o] = shadow[o + 1] = shadow[o + 2] = sv;
    shadow[o + 3] = 255;
    highlight[o] = highlight[o + 1] = highlight[o + 2] = hv;
    highlight[o + 3] = 255;
  }
  return { shadow, highlight };
}

/**
 * The plate's neutral brightness: the average luma of its solid pixels (alpha > 200). A plate
 * that is mostly see-through (the clear case: a transparent body with bright edges) has no
 * solid "average", so ½ is used and only its bright parts light the case.
 */
export function plateNeutral(rgba: ArrayLike<number>, minSolid = 0.2): number {
  const n = Math.floor(rgba.length / 4);
  let sum = 0;
  let count = 0;
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    if ((rgba[o + 3] ?? 0) > 200) {
      sum += luma(rgba[o] ?? 0, rgba[o + 1] ?? 0, rgba[o + 2] ?? 0);
      count++;
    }
  }
  if (n === 0 || count / n < minSolid) return 0.5;
  return sum / count;
}

/** How bright the highlights of a lighting plate are screened in (gloss glare stays soft). */
export const HIGHLIGHT_GAIN = 0.75;

/**
 * How a material's lighting plate is used:
 * - "shade": only its luminance, as shadows and highlights over the design (most cases);
 * - "base": the plate IS the surface (wood and carbon plates carry their own grain / weave and
 *   colour), drawn first, with names and print on top.
 */
export function plateMode(id: CaseMaterialId): "shade" | "base" {
  return id === "wood" || id === "carbon" ? "base" : "shade";
}

/** Copy the `box` part of a width×height RGBA picture (the box must lie inside it). */
export function cropRgba(
  rgba: ArrayLike<number>,
  width: number,
  box: { x: number; y: number; w: number; h: number },
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(box.w * box.h * 4);
  for (let y = 0; y < box.h; y++) {
    for (let x = 0; x < box.w; x++) {
      const from = ((box.y + y) * width + box.x + x) * 4;
      const to = (y * box.w + x) * 4;
      out[to] = rgba[from] ?? 0;
      out[to + 1] = rgba[from + 1] ?? 0;
      out[to + 2] = rgba[from + 2] ?? 0;
      out[to + 3] = rgba[from + 3] ?? 0;
    }
  }
  return out;
}

/** Where the name is drawn: under the texture (printed ink) or over it (in the material). */
export function nameOverTexture(style: string): boolean {
  return style !== "print";
}

/**
 * Space around the case for its drop shadow, in drawing pixels: the canvas is the case plus
 * this on every side.
 */
export function shadowPad(caseW: number): number {
  return Math.round(caseW * 0.06);
}
