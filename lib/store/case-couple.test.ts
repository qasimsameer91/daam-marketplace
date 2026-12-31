import { describe, expect, it } from "vitest";
import {
  CAMERA_WARN_SHARE,
  COUPLE_GAP_MM,
  COUPLE_MAX_ZOOM,
  cameraOverlap,
  clampPlacement,
  coupleCameraWarnings,
  coupleSpread,
  holeBounds,
  pairLineId,
  pairPrice,
  parseCartPair,
  parseStudioMode,
  rectInCrop,
  splitArtwork,
  type CartCasePair,
} from "./case-couple";

const close = (a: number, b: number, digits = 6) => expect(a).toBeCloseTo(b, digits);

describe("coupleSpread", () => {
  it("puts the left case at 0, the gap after it and the right case after the gap", () => {
    const s = coupleSpread({ w: 75, h: 160 }, { w: 70, h: 150 }, 6);
    expect(s.w).toBe(151);
    expect(s.h).toBe(160);
    expect(s.left).toEqual({ x: 0, y: 0, w: 75, h: 160 });
    expect(s.gap).toEqual({ x: 75, y: 0, w: 6, h: 160 });
    // The shorter phone stands on the same table: bottoms level.
    expect(s.right).toEqual({ x: 81, y: 10, w: 70, h: 150 });
  });

  it("treats a negative gap as none", () => {
    expect(coupleSpread({ w: 10, h: 20 }, { w: 10, h: 20 }, -4).w).toBe(20);
  });

  it("uses a small fixed physical gap", () => {
    expect(COUPLE_GAP_MM).toBeGreaterThan(0);
    expect(COUPLE_GAP_MM).toBeLessThan(15);
  });
});

describe("splitArtwork", () => {
  it("splits a wide picture down the middle for two equal phones", () => {
    // Spread = 75 + 6 + 75 = 156 × 160; picture 3120 × 3200 = exactly 20 px per unit.
    const s = splitArtwork({ w: 3120, h: 3200 }, { w: 75, h: 160 }, { w: 75, h: 160 }, 6);
    close(s.scale, 20);
    expect(s.left).toEqual({ x: 0, y: 0, w: 1500, h: 3200 });
    expect(s.right).toEqual({ x: 1620, y: 0, w: 1500, h: 3200 });
    // The 120px strip between them is the gap.
    close(s.right.x - (s.left.x + s.left.w), 120);
  });

  it("gives each of two different phones a half in its own shape", () => {
    const L = { w: 78, h: 165 };
    const R = { w: 68, h: 146 };
    const s = splitArtwork({ w: 3000, h: 2600 }, L, R, COUPLE_GAP_MM);
    close(s.left.w / s.left.h, L.w / L.h);
    close(s.right.w / s.right.h, R.w / R.h);
    // Both halves come from the same scale, so the picture lines up across the gap.
    close(s.left.w / L.w, s.right.w / R.w);
    close(s.right.x - (s.left.x + s.left.w), COUPLE_GAP_MM * s.scale);
    // The shorter right phone takes the bottom of the picture (bottoms level).
    close(s.right.y + s.right.h, s.left.y + s.left.h);
    expect(s.right.y).toBeGreaterThan(s.left.y);
  });

  it("covers the spread: every half lies inside the picture", () => {
    const img = { w: 1200, h: 800 };
    for (const zoom of [1, 1.5, 3]) {
      for (const off of [-0.5, 0, 0.5]) {
        const s = splitArtwork(img, { w: 75, h: 160 }, { w: 72, h: 152 }, 6, {
          zoom,
          offX: off,
          offY: -off,
        });
        for (const r of [s.left, s.right]) {
          expect(r.x).toBeGreaterThanOrEqual(-1e-9);
          expect(r.y).toBeGreaterThanOrEqual(-1e-9);
          expect(r.x + r.w).toBeLessThanOrEqual(img.w + 1e-9);
          expect(r.y + r.h).toBeLessThanOrEqual(img.h + 1e-9);
        }
      }
    }
  });

  it("zooming in takes a smaller part of the picture", () => {
    const a = splitArtwork({ w: 3000, h: 2600 }, { w: 75, h: 160 }, { w: 75, h: 160 }, 6);
    const b = splitArtwork({ w: 3000, h: 2600 }, { w: 75, h: 160 }, { w: 75, h: 160 }, 6, {
      zoom: 2,
      offX: 0,
      offY: 0,
    });
    close(b.left.w, a.left.w / 2);
  });

  it("moving the picture right shows more of its left side", () => {
    const base = splitArtwork({ w: 4000, h: 2600 }, { w: 75, h: 160 }, { w: 75, h: 160 }, 6);
    const moved = splitArtwork({ w: 4000, h: 2600 }, { w: 75, h: 160 }, { w: 75, h: 160 }, 6, {
      zoom: 1,
      offX: 0.1,
      offY: 0,
    });
    expect(moved.left.x).toBeLessThan(base.left.x);
  });

  it("survives an empty picture", () => {
    const s = splitArtwork({ w: 0, h: 0 }, { w: 75, h: 160 }, { w: 75, h: 160 }, 6);
    expect(Number.isFinite(s.left.x)).toBe(true);
  });
});

describe("clampPlacement", () => {
  it("keeps zoom within 1…max", () => {
    expect(
      clampPlacement({ w: 10, h: 10 }, { w: 10, h: 10 }, { zoom: 0.2, offX: 0, offY: 0 }).zoom,
    ).toBe(1);
    expect(
      clampPlacement({ w: 10, h: 10 }, { w: 10, h: 10 }, { zoom: 9, offX: 0, offY: 0 }).zoom,
    ).toBe(COUPLE_MAX_ZOOM);
    expect(
      clampPlacement({ w: 10, h: 10 }, { w: 10, h: 10 }, { zoom: Number.NaN, offX: 0, offY: 0 })
        .zoom,
    ).toBe(1);
  });

  it("allows no move along a side the picture exactly fits", () => {
    // Same aspect, zoom 1: nothing hangs over, so the picture can't move.
    const p = clampPlacement(
      { w: 200, h: 100 },
      { w: 20, h: 10 },
      { zoom: 1, offX: 0.4, offY: -0.3 },
    );
    expect(p).toEqual({ zoom: 1, offX: 0, offY: 0 });
  });

  it("allows moving up to the overhang", () => {
    // Zoom 2: the picture is twice the spread, overhang = ½ spread each side → max offset 0.5.
    const p = clampPlacement(
      { w: 100, h: 100 },
      { w: 10, h: 10 },
      { zoom: 2, offX: 0.9, offY: -0.2 },
    );
    close(p.offX, 0.5);
    close(p.offY, -0.2);
  });
});

describe("rectInCrop", () => {
  it("returns the clipped part as fractions of the crop", () => {
    expect(rectInCrop({ x: 50, y: 0, w: 100, h: 50 }, { x: 0, y: 0, w: 100, h: 100 })).toEqual({
      x: 0.5,
      y: 0,
      w: 0.5,
      h: 0.5,
    });
  });

  it("is null when outside the crop", () => {
    expect(rectInCrop({ x: 200, y: 0, w: 10, h: 10 }, { x: 0, y: 0, w: 100, h: 100 })).toBeNull();
  });
});

describe("camera overlap", () => {
  const camera = { x: 0.06, y: 0.03, w: 0.42, h: 0.2 };

  it("measures the share of the subject under the camera", () => {
    close(cameraOverlap(camera, { x: 0.06, y: 0.03, w: 0.42, h: 0.4 }), 0.5);
    expect(cameraOverlap(camera, { x: 0.5, y: 0.5, w: 0.2, h: 0.2 })).toBe(0);
    expect(cameraOverlap(camera, { x: 0, y: 0, w: 0, h: 0 })).toBe(0);
  });

  it("warns per case, each against its own camera", () => {
    const split = splitArtwork({ w: 3120, h: 3200 }, { w: 75, h: 160 }, { w: 75, h: 160 }, 6);
    // A subject in the picture's middle-top: it falls on the right case's top-left corner
    // (where its camera is) and on the left case's top-right corner (no camera there).
    const subject = { x: 1300, y: 50, w: 700, h: 600 };
    const w = coupleCameraWarnings(split, subject, { left: camera, right: camera });
    expect(w).toEqual({ left: false, right: true });
    // The left phone with its camera on the right (e.g. a mirrored template) is hit too.
    const mirrored = { x: 1 - camera.x - camera.w, y: camera.y, w: camera.w, h: camera.h };
    expect(coupleCameraWarnings(split, subject, { left: mirrored, right: camera }).left).toBe(true);
  });

  it("doesn't warn without a subject or for a tiny touch", () => {
    const split = splitArtwork({ w: 3120, h: 3200 }, { w: 75, h: 160 }, { w: 75, h: 160 }, 6);
    expect(coupleCameraWarnings(split, null, { left: camera, right: camera })).toEqual({
      left: false,
      right: false,
    });
    // Big subject at the bottom that just grazes the camera block.
    const subject = { x: 0, y: 3200 * 0.229, w: 1500, h: 3200 * 0.77 };
    const share = cameraOverlap(camera, rectInCrop(subject, split.left)!);
    expect(share).toBeLessThan(CAMERA_WARN_SHARE);
    expect(coupleCameraWarnings(split, subject, { left: camera, right: camera }).left).toBe(false);
  });
});

describe("holeBounds", () => {
  /** w×h RGBA: opaque everywhere except `holes` (and the outside margin `m`). */
  function picture(w: number, h: number, m: number, holes: [number, number][]) {
    const d = new Uint8ClampedArray(w * h * 4);
    for (let y = m; y < h - m; y++) for (let x = m; x < w - m; x++) d[(y * w + x) * 4 + 3] = 255;
    for (const [x, y] of holes) d[(y * w + x) * 4 + 3] = 0;
    return d;
  }

  it("finds the camera hole inside the case", () => {
    const holes: [number, number][] = [];
    for (let y = 3; y < 6; y++) for (let x = 2; x < 5; x++) holes.push([x, y]);
    expect(holeBounds(picture(12, 20, 1, holes), 12, 20)).toEqual({ x: 2, y: 3, w: 3, h: 3 });
  });

  it("ignores the transparent margin around the case", () => {
    expect(holeBounds(picture(12, 20, 2, []), 12, 20)).toBeNull();
  });

  it("ignores a notch open to the edge", () => {
    // Column 1 is cut from the top: open to the outside along the column.
    const holes: [number, number][] = [
      [3, 1],
      [3, 2],
    ];
    expect(holeBounds(picture(8, 8, 1, holes), 8, 8)).toBeNull();
  });
});

describe("pairPrice", () => {
  it("adds the two normal prices, no discount", () => {
    expect(pairPrice(1500, 1800)).toBe(3300);
    expect(pairPrice(0, 0)).toBe(0);
  });

  it("is null while either case has no price", () => {
    expect(pairPrice(null, 1500)).toBeNull();
    expect(pairPrice(1500, null)).toBeNull();
    expect(pairPrice(null, null)).toBeNull();
  });

  it("refuses non-integer or negative prices", () => {
    expect(pairPrice(1500.5, 10)).toBeNull();
    expect(pairPrice(-1, 10)).toBeNull();
  });
});

describe("cart pair", () => {
  const pair: CartCasePair = {
    left: { model: "iphone-15", modelName: "iPhone 15", material: "glossy-hard" },
    right: { model: "galaxy-s24", modelName: "Galaxy S24", material: "matte-hard" },
    design: "upload",
  };

  it("reads back a well-formed pair", () => {
    expect(parseCartPair(JSON.parse(JSON.stringify(pair)))).toEqual(pair);
    expect(parseCartPair({ ...pair, design: "03-sunset-beach" })?.design).toBe("03-sunset-beach");
  });

  it("drops a malformed pair", () => {
    expect(parseCartPair(null)).toBeNull();
    expect(parseCartPair({ ...pair, design: "<script>" })).toBeNull();
    expect(parseCartPair({ ...pair, left: { ...pair.left, material: "gold" } })).toBeNull();
    expect(parseCartPair({ ...pair, right: { ...pair.right, model: "../x" } })).toBeNull();
    expect(parseCartPair({ ...pair, right: { ...pair.right, modelName: " " } })).toBeNull();
  });

  it("gives each pair its own line id", () => {
    expect(pairLineId(pair, "a1")).toBe("case-pair:iphone-15.glossy-hard+galaxy-s24.matte-hard:a1");
    expect(pairLineId(pair, "a1")).not.toBe(pairLineId(pair, "a2"));
  });
});

describe("parseStudioMode", () => {
  it("opens the couple studio only for ?mode=couple", () => {
    expect(parseStudioMode("couple")).toBe("couple");
    expect(parseStudioMode(undefined)).toBe("single");
    expect(parseStudioMode(["couple"])).toBe("single");
    expect(parseStudioMode("x")).toBe("single");
  });
});
