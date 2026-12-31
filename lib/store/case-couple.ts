/**
 * Couple / matching cases: two phones (the models may differ), one picture split across both.
 *
 * The two cases stand side by side, bottoms level, with a fixed gap between them (the two case
 * rims touching). The picture covers that whole "spread" (left case + gap + right case); the
 * left case prints the part of the picture over it, the right case the part over it, and the
 * strip over the gap is not printed. Put the phones next to each other and the picture carries
 * on from one to the other.
 *
 * Everything here is pure maths (any unit, as long as both cases and the gap use the same one);
 * the canvas work is in components/store/case-couple-stage.tsx.
 */

import { CASE_MATERIAL_IDS, type CaseMaterialId } from "@/lib/store/case-materials";

/** Which studio the case page shows. */
export type CaseStudioMode = "single" | "couple";

/** `?mode=couple` opens the couple studio; anything else the single one. */
export function parseStudioMode(raw: string | string[] | undefined): CaseStudioMode {
  return raw === "couple" ? "couple" : "single";
}

/** Gap between the two printed backs when the phones sit side by side, in millimetres. */
export const COUPLE_GAP_MM = 6;

/** Most the picture can be zoomed in. */
export const COUPLE_MAX_ZOOM = 3;

export interface Size {
  w: number;
  h: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Where each case sits in the spread (left case at x = 0, both bottoms on the spread's bottom). */
export interface CoupleSpread {
  w: number;
  h: number;
  left: Rect;
  right: Rect;
  gap: Rect;
}

export function coupleSpread(left: Size, right: Size, gap: number): CoupleSpread {
  const g = Math.max(0, gap);
  const h = Math.max(left.h, right.h);
  const w = left.w + g + right.w;
  return {
    w,
    h,
    left: { x: 0, y: h - left.h, w: left.w, h: left.h },
    gap: { x: left.w, y: 0, w: g, h },
    right: { x: left.w + g, y: h - right.h, w: right.w, h: right.h },
  };
}

/** How the customer placed the picture: zoom ≥ 1, offsets as a share of the spread's size. */
export interface CouplePlacement {
  zoom: number;
  offX: number;
  offY: number;
}

/**
 * Keep the picture covering the whole spread: zoom within 1…COUPLE_MAX_ZOOM and offsets no
 * bigger than the picture's overhang on that side (so no case ever shows an empty edge).
 */
export function clampPlacement(image: Size, spread: Size, p: CouplePlacement): CouplePlacement {
  const zoom = Math.min(COUPLE_MAX_ZOOM, Math.max(1, Number.isFinite(p.zoom) ? p.zoom : 1));
  if (!(image.w > 0 && image.h > 0 && spread.w > 0 && spread.h > 0)) {
    return { zoom, offX: 0, offY: 0 };
  }
  const s = Math.max(spread.w / image.w, spread.h / image.h) * zoom;
  const maxX = (image.w * s - spread.w) / 2 / spread.w;
  const maxY = (image.h * s - spread.h) / 2 / spread.h;
  const clamp = (v: number, m: number) => {
    const n = Math.min(m, Math.max(-m, Number.isFinite(v) ? v : 0));
    return Object.is(n, -0) ? 0 : n;
  };
  return { zoom, offX: clamp(p.offX, maxX), offY: clamp(p.offY, maxY) };
}

/** The part of the picture (in its own pixels) that each case prints. */
export interface CoupleSplit {
  spread: CoupleSpread;
  placement: CouplePlacement;
  /** Picture pixels per spread unit. */
  scale: number;
  left: Rect;
  right: Rect;
}

/**
 * Split a wide picture across two cases. The picture is cover-fitted to the spread (then zoomed
 * and moved by `placement`, kept in bounds by `clampPlacement`); each case gets the picture
 * rectangle under it. Each rectangle has its case's own shape, so two different models (a
 * narrow and a wide phone, a tall and a short one) both get an undistorted half.
 */
export function splitArtwork(
  image: Size,
  left: Size,
  right: Size,
  gap: number,
  placement: CouplePlacement = { zoom: 1, offX: 0, offY: 0 },
): CoupleSplit {
  const spread = coupleSpread(left, right, gap);
  const p = clampPlacement(image, spread, placement);
  const ok = image.w > 0 && image.h > 0 && spread.w > 0 && spread.h > 0;
  const s = ok ? Math.max(spread.w / image.w, spread.h / image.h) * p.zoom : 1;
  // Picture's top-left corner in spread units.
  const x0 = spread.w / 2 + p.offX * spread.w - (image.w * s) / 2;
  const y0 = spread.h / 2 + p.offY * spread.h - (image.h * s) / 2;
  const toImage = (r: Rect): Rect => ({
    x: (r.x - x0) / s,
    y: (r.y - y0) / s,
    w: r.w / s,
    h: r.h / s,
  });
  return {
    spread,
    placement: p,
    scale: 1 / s,
    left: toImage(spread.left),
    right: toImage(spread.right),
  };
}

/** `inner` (in picture pixels) as fractions of `crop`, clipped to the crop; null if outside it. */
export function rectInCrop(inner: Rect, crop: Rect): Rect | null {
  if (!(crop.w > 0 && crop.h > 0)) return null;
  const x1 = Math.max(inner.x, crop.x);
  const y1 = Math.max(inner.y, crop.y);
  const x2 = Math.min(inner.x + inner.w, crop.x + crop.w);
  const y2 = Math.min(inner.y + inner.h, crop.y + crop.h);
  if (x2 <= x1 || y2 <= y1) return null;
  return {
    x: (x1 - crop.x) / crop.w,
    y: (y1 - crop.y) / crop.h,
    w: (x2 - x1) / crop.w,
    h: (y2 - y1) / crop.h,
  };
}

/** Area of a ∩ b. */
function overlapArea(a: Rect, b: Rect): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

/** Share of the subject (0–1) hidden by the camera hole; both in the same units. */
export function cameraOverlap(camera: Rect, subject: Rect): number {
  const area = subject.w * subject.h;
  if (!(area > 0)) return 0;
  return Math.min(1, overlapArea(camera, subject) / area);
}

/** Warn when at least this share of the subject on a case sits under its camera hole. */
export const CAMERA_WARN_SHARE = 0.04;

/**
 * Which cases hide part of the subject (the cut-out person / object, in picture pixels) under
 * their camera hole. Cameras are fractions of each case (CaseShape.camera or a template's hole).
 */
export function coupleCameraWarnings(
  split: Pick<CoupleSplit, "left" | "right">,
  subject: Rect | null,
  cameras: { left: Rect; right: Rect },
): { left: boolean; right: boolean } {
  if (!subject) return { left: false, right: false };
  const hit = (crop: Rect, camera: Rect) => {
    const s = rectInCrop(subject, crop);
    return s ? cameraOverlap(camera, s) >= CAMERA_WARN_SHARE : false;
  };
  return { left: hit(split.left, cameras.left), right: hit(split.right, cameras.right) };
}

/**
 * The camera hole of a blank-case picture: the box around transparent pixels that lie inside
 * the case (opaque on both sides along the row and the column). Null when the case has none.
 */
export function holeBounds(
  data: ArrayLike<number>,
  width: number,
  height: number,
  threshold = 8,
): Rect | null {
  const solid = (x: number, y: number) => (data[(y * width + x) * 4 + 3] ?? 0) > threshold;
  const rowMin = new Array<number>(height).fill(width);
  const rowMax = new Array<number>(height).fill(-1);
  const colMin = new Array<number>(width).fill(height);
  const colMax = new Array<number>(width).fill(-1);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!solid(x, y)) continue;
      if (x < rowMin[y]!) rowMin[y] = x;
      if (x > rowMax[y]!) rowMax[y] = x;
      if (y < colMin[x]!) colMin[x] = y;
      if (y > colMax[x]!) colMax[x] = y;
    }
  }
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = rowMin[y]! + 1; x < rowMax[y]!; x++) {
      if (solid(x, y) || y <= colMin[x]! || y >= colMax[x]!) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

/**
 * Price of a couple set: the two cases' own normal prices added together (no pair discount).
 * Null while either case has no price.
 */
export function pairPrice(left: number | null, right: number | null): number | null {
  if (left === null || right === null) return null;
  if (!Number.isInteger(left) || !Number.isInteger(right) || left < 0 || right < 0) return null;
  return left + right;
}

/* ---------- Cart ---------- */

/** One case of a couple set, as kept in the cart (its print file is made later from the order). */
export interface CartCase {
  /** Store phone slug. */
  model: string;
  /** Phone name as shown ("iPhone 15 Pro"). */
  modelName: string;
  material: CaseMaterialId;
}

/** A couple set: one cart line holding two case configurations. */
export interface CartCasePair {
  left: CartCase;
  right: CartCase;
  /** "upload" (the buyer's own photo) or the id of a ready couple design. */
  design: string;
}

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,119}$/;
const DESIGN_RE = /^(upload|[0-9]{2,}-[a-z0-9-]{1,80})$/;

function parseCartCase(raw: unknown): CartCase | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Record<string, unknown>;
  if (typeof c.model !== "string" || !SLUG_RE.test(c.model)) return null;
  if (typeof c.modelName !== "string" || !c.modelName.trim()) return null;
  if (!CASE_MATERIAL_IDS.includes(c.material as CaseMaterialId)) return null;
  return {
    model: c.model,
    modelName: c.modelName.trim().slice(0, 80),
    material: c.material as CaseMaterialId,
  };
}

/** A pair read back from storage, or null when it is malformed. */
export function parseCartPair(raw: unknown): CartCasePair | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Record<string, unknown>;
  const left = parseCartCase(p.left);
  const right = parseCartCase(p.right);
  if (!left || !right) return null;
  if (typeof p.design !== "string" || !DESIGN_RE.test(p.design)) return null;
  return { left, right, design: p.design };
}

/**
 * Cart line id for a pair. Each pair is its own line (two pairs of the same phones can carry
 * different photos), so `nonce` makes it unique.
 */
export function pairLineId(pair: CartCasePair, nonce: string): string {
  const side = (c: CartCase) => `${c.model}.${c.material}`;
  return `case-pair:${side(pair.left)}+${side(pair.right)}:${nonce}`;
}

/** A short random nonce for `pairLineId` (call it when adding to the cart, not while rendering). */
export function newPairNonce(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
