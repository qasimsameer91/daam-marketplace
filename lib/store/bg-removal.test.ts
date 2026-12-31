import { describe, expect, it } from "vitest";
import pkg from "@/package.json";
import {
  BG_MODEL_SIZE,
  BG_MODEL_URL,
  ORT_VERSION,
  featherMask,
  maskFromOutput,
  maskToRgba,
  normalizeMask,
  ortWasmPaths,
  preprocess,
  scaleBox,
  subjectShare,
  workSize,
} from "./bg-removal";

describe("background removal maths", () => {
  it("pins the CDN wasm to the installed onnxruntime-web version", () => {
    expect(pkg.dependencies["onnxruntime-web"]).toBe(ORT_VERSION);
    expect(ortWasmPaths()).toBe(
      `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`,
    );
    expect(ortWasmPaths("9.9.9")).toContain("onnxruntime-web@9.9.9/dist/");
    expect(BG_MODEL_URL).toMatch(/^https:\/\/.+\/models\/u2netp\.onnx$/);
  });

  it("makes planar RGB with the ImageNet mean and std", () => {
    // 2×2: red, green, blue, white (alpha ignored).
    const rgba = [255, 0, 0, 0, 0, 255, 0, 255, 0, 0, 255, 9, 255, 255, 255, 255];
    const out = preprocess(rgba, 2);
    expect(out).toHaveLength(12);
    const r = (v: number) => (v / 255 - 0.485) / 0.229;
    const g = (v: number) => (v / 255 - 0.456) / 0.224;
    const b = (v: number) => (v / 255 - 0.406) / 0.225;
    // R plane, then G plane, then B plane.
    expect(Array.from(out.slice(0, 4))).toEqual(
      [r(255), r(0), r(0), r(255)].map((v) => Math.fround(v)),
    );
    expect(Array.from(out.slice(4, 8))).toEqual(
      [g(0), g(255), g(0), g(255)].map((v) => Math.fround(v)),
    );
    expect(Array.from(out.slice(8, 12))).toEqual(
      [b(0), b(0), b(255), b(255)].map((v) => Math.fround(v)),
    );
  });

  it("refuses too few pixels and sizes the model input", () => {
    expect(() => preprocess([0, 0, 0, 0], 2)).toThrow();
    expect(preprocess(new Uint8ClampedArray(BG_MODEL_SIZE ** 2 * 4))).toHaveLength(
      3 * BG_MODEL_SIZE ** 2,
    );
  });

  it("min-max normalises, and gives up on a flat output", () => {
    expect(Array.from(normalizeMask([2, 4, 6])!)).toEqual([0, 0.5, 1]);
    expect(Array.from(normalizeMask([0.1, Number.NaN, 0.3])!)).toEqual([0, 0, 1]);
    expect(normalizeMask([0.5, 0.5, 0.5])).toBeNull();
    expect(normalizeMask([])).toBeNull();
  });

  it("feathers the edge without moving it", () => {
    const step = [0, 0, 0, 1, 1, 1];
    const soft = featherMask(step, 6, 1, 1);
    expect(Array.from(featherMask(step, 6, 1, 0))).toEqual(step);
    expect(soft[0]).toBe(0);
    expect(soft[5]).toBe(1);
    expect(soft[2]).toBeCloseTo(1 / 3);
    expect(soft[3]).toBeCloseTo(2 / 3);
    // A flat mask stays flat (edges clamped, nothing leaks in).
    expect(Array.from(featherMask(new Array(9).fill(1), 3, 3, 2))).toEqual(new Array(9).fill(1));
    // Vertical too.
    const col = featherMask([0, 0, 1, 1], 1, 4, 1);
    expect(col[1]).toBeCloseTo(1 / 3);
  });

  it("writes the mask into the alpha channel only", () => {
    expect(Array.from(maskToRgba([0, 0.5, 1, 2, -1]))).toEqual([
      0, 0, 0, 0, 0, 0, 0, 128, 0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 0,
    ]);
  });

  it("caps the working size and keeps the shape", () => {
    expect(workSize(4000, 3000)).toEqual({ w: 1600, h: 1200 });
    expect(workSize(800, 600)).toEqual({ w: 800, h: 600 });
    expect(workSize(1000, 5000, 1000)).toEqual({ w: 200, h: 1000 });
  });

  it("moves the subject box onto the big photo with a margin, inside the photo", () => {
    const box = scaleBox({ x: 80, y: 40, w: 160, h: 240 }, { w: 320, h: 320 }, { w: 640, h: 960 });
    // ×2 across, ×3 down; margin = 4% of the longer side (720) ≈ 28.8.
    expect(box.x).toBe(Math.floor(160 - 28.8));
    expect(box.y).toBe(Math.floor(120 - 28.8));
    expect(box.x + box.w).toBe(Math.ceil(480 + 28.8));
    expect(box.y + box.h).toBe(Math.ceil(840 + 28.8));
    const edge = scaleBox({ x: 0, y: 0, w: 320, h: 320 }, { w: 320, h: 320 }, { w: 100, h: 50 });
    expect(edge).toEqual({ x: 0, y: 0, w: 100, h: 50 });
  });

  it("measures how much of the mask is subject", () => {
    expect(subjectShare([0, 0.49, 0.5, 1])).toBe(0.5);
    expect(subjectShare([])).toBe(0);
  });

  it("turns the model output into a mask, or null when nothing was found", () => {
    const S = 8;
    const out = new Float32Array(S * S).fill(0.02);
    for (let y = 2; y < 6; y++) for (let x = 3; x < 6; x++) out[y * S + x] = 0.9;
    const m = maskFromOutput(out, S, 1)!;
    expect(m.mask).toHaveLength(S * S);
    expect(m.rgba).toHaveLength(S * S * 4);
    expect(m.mask[0]).toBe(0);
    expect(m.mask[4 * S + 4]).toBe(1);
    expect(maskFromOutput(new Float32Array(S * S).fill(0.3), S)).toBeNull();
    expect(maskFromOutput(new Float32Array(10), S)).toBeNull();
    // A single bright pixel in a big flat field is noise, not a subject.
    const speck = new Float32Array(320 * 320);
    speck[5] = 1;
    expect(maskFromOutput(speck)).toBeNull();
  });
});
