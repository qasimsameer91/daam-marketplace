/**
 * Ready-made couple designs for the couple case studio.
 *
 * Muse delivers them (board job "daam-case-system", JOB 1 PART B): one wide 3000×2600 picture
 * per design, made as two 1500×2600 halves with a 120px gap down the middle. They are stored in
 * R2 as `cases/couple/<NN>-<slug>.png`. The studio splits a ready design exactly like an
 * uploaded photo (cover-fit across both cases and the gap), so the middle strip falls in the gap
 * between the phones.
 *
 * The list is empty until the pictures land; the studio hides the "Ready designs" row while it
 * is empty. Add one entry per delivered file.
 */

export const COUPLE_DESIGN_BASE = "https://daam-photos.qzm-daam.workers.dev/";

export interface CoupleDesign {
  /** Number in the file name (1 → "01"). */
  nn: number;
  /** Lower-case slug in the file name ("sunset-beach"). */
  slug: string;
  /** Picture size in pixels (Muse's brief: 3000×2600). */
  width: number;
  height: number;
  /** Width of the unprinted middle strip, in pixels (Muse's brief: 120). */
  gapPx: number;
}

export const COUPLE_DESIGNS: readonly CoupleDesign[] = [];

/** R2 key: `cases/couple/<NN>-<slug>.png`. */
export function coupleDesignKey(d: Pick<CoupleDesign, "nn" | "slug">): string {
  return `cases/couple/${String(Math.max(0, Math.trunc(d.nn))).padStart(2, "0")}-${d.slug}.png`;
}

export function coupleDesignUrl(d: Pick<CoupleDesign, "nn" | "slug">): string {
  return `${COUPLE_DESIGN_BASE}${coupleDesignKey(d)}`;
}

/** Stable id for a design ("01-sunset-beach"). */
export function coupleDesignId(d: Pick<CoupleDesign, "nn" | "slug">): string {
  return coupleDesignKey(d).slice("cases/couple/".length, -".png".length);
}

/** A well-formed entry: a slug of a–z / 0–9 / dashes and a positive size. */
export function isCoupleDesign(d: CoupleDesign): boolean {
  return (
    Number.isInteger(d.nn) &&
    d.nn > 0 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.slug) &&
    d.width > 0 &&
    d.height > 0 &&
    d.gapPx >= 0 &&
    d.gapPx < d.width
  );
}

/** Designs to show (well-formed ones only). */
export function readyCoupleDesigns(list: readonly CoupleDesign[] = COUPLE_DESIGNS): CoupleDesign[] {
  return list.filter(isCoupleDesign);
}
