import type { SectionImageSet } from "@/lib/store/section-images";

/**
 * Product-shot angles of a phone case (Muse, on R2 under `<folder>/angles/`): every side of the
 * case plus a quality close-up and a name close-up, and the open cover for flip cases. No hands,
 * people or lifestyle shots (owner's rule).
 *
 * File names: 01-back, 02-front, 03-left, 04-right, 05-top, 06-bottom, 07-quality, 08-name and,
 * for flips, 09-open (.png). Gallery order puts "open" right after "bottom" so the buyer sees the
 * whole case before the close-ups.
 *
 * Kept free of other store data so the custom case studio (a client component) stays light.
 */

/** Same bucket as SECTION_PHOTO_BASE (checked in the test). */
export const CASE_ANGLE_BASE = "https://daam-photos.qzm-daam.workers.dev/";

/** Every view, in gallery order. */
export const CASE_ANGLE_VIEWS = [
  "back",
  "front",
  "left",
  "right",
  "top",
  "bottom",
  "open",
  "quality",
  "name",
] as const;
export type CaseAngleView = (typeof CASE_ANGLE_VIEWS)[number];

const FILE_NAMES: Readonly<Record<CaseAngleView, string>> = {
  back: "01-back.png",
  front: "02-front.png",
  left: "03-left.png",
  right: "04-right.png",
  top: "05-top.png",
  bottom: "06-bottom.png",
  quality: "07-quality.png",
  name: "08-name.png",
  open: "09-open.png",
};

/** The views a case has, in gallery order: 8, or 9 with the open cover. */
export function caseAngleViews(withOpen: boolean): CaseAngleView[] {
  return CASE_ANGLE_VIEWS.filter((v) => withOpen || v !== "open");
}

/** Public URL of one angle; `folder` is the R2 folder of the case, e.g. `cases/leather/<slug>`. */
export function caseAngleUrl(folder: string, view: CaseAngleView): string {
  return `${CASE_ANGLE_BASE}${folder.replace(/^\/+|\/+$/g, "")}/angles/${FILE_NAMES[view]}`;
}

/** Every angle of a case in gallery order; the hero is the back shot. */
export function caseAngleSet(folder: string, withOpen: boolean): SectionImageSet {
  const gallery = caseAngleViews(withOpen).map((v) => caseAngleUrl(folder, v));
  return { hero: gallery[0]!, gallery };
}

/** Which view a case angle photo shows (read from its file name), or null for other photos. */
export function caseAngleView(src: string | null | undefined): CaseAngleView | null {
  if (typeof src !== "string") return null;
  const m = /\/angles\/(0[1-9]-[a-z]+\.png)$/.exec(src.split(/[?#]/)[0]!);
  if (!m) return null;
  const hit = (Object.entries(FILE_NAMES) as [CaseAngleView, string][]).find(
    ([, file]) => file === m[1],
  );
  return hit ? hit[0] : null;
}
