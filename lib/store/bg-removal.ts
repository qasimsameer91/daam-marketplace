/**
 * Pure maths for the custom case studio's "Remove background" (U²-Netp, run in the browser by
 * lib/store/bg-removal-runtime.ts). Nothing here touches the DOM, so it is unit-tested.
 *
 * Pipeline: photo → 320×320 RGB → ImageNet mean/std (NCHW float32) → model → first output →
 * min-max normalise → slight feather (box blur) → alpha mask → resized back onto the photo →
 * trimmed to the subject's box.
 */

import type { CaseBox } from "@/lib/store/case-images";

/** U²-Netp's input size. */
export const BG_MODEL_SIZE = 320;

/** U²-Netp (Apache-2.0), hosted on Daam's R2 worker with `Access-Control-Allow-Origin: *`. */
export const BG_MODEL_URL = "https://daam-photos.qzm-daam.workers.dev/models/u2netp.onnx";
export const BG_MODEL_BYTES = 4_574_861;

/** onnxruntime-web version in package.json; the wasm files come from the CDN for this version. */
export const ORT_VERSION = "1.31.1";

/** Where onnxruntime-web fetches its .wasm (same version as the installed package). */
export function ortWasmPaths(version: string = ORT_VERSION): string {
  return `https://cdn.jsdelivr.net/npm/onnxruntime-web@${version}/dist/`;
}

/** Longest side the cut-out is made at: sharp enough for a case print, light on phone memory. */
export const BG_MAX_SIDE = 1600;

const MEAN = [0.485, 0.456, 0.406] as const;
const STD = [0.229, 0.224, 0.225] as const;

/**
 * RGBA pixels (size×size) → planar float32 [1, 3, size, size], each channel scaled to 0–1 and
 * normalised with the ImageNet mean / std. Alpha is ignored.
 */
export function preprocess(rgba: ArrayLike<number>, size: number = BG_MODEL_SIZE): Float32Array {
  const plane = size * size;
  if (rgba.length < plane * 4) throw new Error("preprocess: not enough pixels");
  const out = new Float32Array(plane * 3);
  for (let i = 0; i < plane; i++) {
    for (let c = 0; c < 3; c++) {
      out[c * plane + i] = ((rgba[i * 4 + c] ?? 0) / 255 - MEAN[c]!) / STD[c]!;
    }
  }
  return out;
}

/**
 * Stretch the model's output to 0–1 (min → 0, max → 1). Null when the output is flat (no
 * subject told apart from the background), so the caller keeps the original photo.
 */
export function normalizeMask(values: ArrayLike<number>): Float32Array | null {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < values.length; i++) {
    const v = values[i]!;
    if (!Number.isFinite(v)) continue;
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const span = max - min;
  if (!(span > 1e-6)) return null;
  const out = new Float32Array(values.length);
  for (let i = 0; i < values.length; i++) {
    const v = values[i]!;
    out[i] = Number.isFinite(v) ? (v - min) / span : 0;
  }
  return out;
}

/**
 * Soften the mask's edge: a separable box blur of `radius` pixels (edges clamped), so hair and
 * fur fade out instead of ending in a hard step. Radius 0 returns a copy.
 */
export function featherMask(
  mask: ArrayLike<number>,
  width: number,
  height: number,
  radius = 1,
): Float32Array {
  const r = Math.max(0, Math.floor(radius));
  const src = Float32Array.from(mask);
  if (r === 0) return src;
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const n = r * 2 + 1;
  const clamp = (v: number, hi: number) => (v < 0 ? 0 : v > hi ? hi : v);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let s = 0;
      for (let k = -r; k <= r; k++) s += src[y * width + clamp(x + k, width - 1)]!;
      tmp[y * width + x] = s / n;
    }
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let s = 0;
      for (let k = -r; k <= r; k++) s += tmp[clamp(y + k, height - 1) * width + x]!;
      out[y * width + x] = s / n;
    }
  }
  return out;
}

/** 0–1 mask → RGBA bytes (black, alpha = mask), ready for `new ImageData(...)`. */
export function maskToRgba(mask: ArrayLike<number>): Uint8ClampedArray {
  const out = new Uint8ClampedArray(mask.length * 4);
  for (let i = 0; i < mask.length; i++) {
    const v = mask[i]!;
    out[i * 4 + 3] = Math.round((v < 0 ? 0 : v > 1 ? 1 : v) * 255);
  }
  return out;
}

/** Size the photo is cut out at: never bigger than the original, longest side ≤ `max`. */
export function workSize(
  width: number,
  height: number,
  max: number = BG_MAX_SIDE,
): { w: number; h: number } {
  const s = Math.min(1, max / Math.max(width, height, 1));
  return { w: Math.max(1, Math.round(width * s)), h: Math.max(1, Math.round(height * s)) };
}

/**
 * A box found on the small mask, moved onto the full-size photo with a margin (`pad`, a share
 * of the box's longer side) and kept inside the photo.
 */
export function scaleBox(
  box: CaseBox,
  from: { w: number; h: number },
  to: { w: number; h: number },
  pad = 0.04,
): CaseBox {
  const sx = to.w / from.w;
  const sy = to.h / from.h;
  const m = Math.max(box.w * sx, box.h * sy) * pad;
  const x0 = Math.max(0, Math.floor(box.x * sx - m));
  const y0 = Math.max(0, Math.floor(box.y * sy - m));
  const x1 = Math.min(to.w, Math.ceil((box.x + box.w) * sx + m));
  const y1 = Math.min(to.h, Math.ceil((box.y + box.h) * sy + m));
  return { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
}

/** Share of the mask that is subject (alpha ≥ half). */
export function subjectShare(mask: ArrayLike<number>): number {
  if (mask.length === 0) return 0;
  let n = 0;
  for (let i = 0; i < mask.length; i++) if (mask[i]! >= 0.5) n++;
  return n / mask.length;
}

/**
 * The model's raw output → the mask to apply (normalised + feathered, RGBA), or null when it
 * found no usable subject (flat output, or almost nothing / almost everything kept).
 */
export function maskFromOutput(
  output: ArrayLike<number>,
  size: number = BG_MODEL_SIZE,
  feather = 1,
): { mask: Float32Array; rgba: Uint8ClampedArray } | null {
  if (output.length < size * size) return null;
  const norm = normalizeMask(Float32Array.from(output).subarray(0, size * size));
  if (!norm) return null;
  const share = subjectShare(norm);
  if (share < 0.005 || share > 0.995) return null;
  const mask = featherMask(norm, size, size, feather);
  return { mask, rgba: maskToRgba(mask) };
}
