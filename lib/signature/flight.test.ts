import { describe, expect, it } from "vitest";
import {
  bezierPoint,
  chooseSourceBox,
  controlPoint,
  FALLBACK_SIZE,
  flightFrames,
  flightKeyframes,
  frameTransform,
  landingScale,
  pickCartTarget,
  shineKeyframes,
  SIGNATURE_TIMING,
  turnDirection,
  visibleArea,
  type Box,
} from "./flight";

const vp = { width: 400, height: 800 };
const card: Box = { x: 20, y: 400, width: 160, height: 120 }; // photo, lower left
const headerCart: Box = { x: 340, y: 20, width: 18, height: 18 }; // top right (LTR header)

describe("timing", () => {
  it("keeps flight + shine inside the approved 1–1.5 s", () => {
    const total = SIGNATURE_TIMING.flight + SIGNATURE_TIMING.shine;
    expect(total).toBeGreaterThanOrEqual(1000);
    expect(total).toBeLessThanOrEqual(1500);
    expect(SIGNATURE_TIMING.watchdog).toBeGreaterThan(SIGNATURE_TIMING.flight);
  });
});

describe("visibleArea", () => {
  it("is the on-screen part of the box", () => {
    expect(visibleArea({ x: 0, y: 0, width: 10, height: 10 }, vp)).toBe(100);
    expect(visibleArea({ x: -5, y: 0, width: 10, height: 10 }, vp)).toBe(50);
    expect(visibleArea({ x: 0, y: 900, width: 10, height: 10 }, vp)).toBe(0);
    expect(visibleArea({ x: 0, y: 0, width: 0, height: 10 }, vp)).toBe(0); // display:none
  });
});

describe("bezierPoint / controlPoint", () => {
  it("starts and ends on the end points", () => {
    const a = { x: 0, y: 100 };
    const c = { x: 50, y: 0 };
    const b = { x: 100, y: 100 };
    expect(bezierPoint(a, c, b, 0)).toEqual(a);
    expect(bezierPoint(a, c, b, 1)).toEqual(b);
    expect(bezierPoint(a, c, b, 0.5)).toEqual({ x: 50, y: 50 });
  });

  it("lifts the arc above the higher end, within 40–200px, never off the top", () => {
    const near = controlPoint({ x: 100, y: 300 }, { x: 110, y: 300 });
    expect(near).toEqual({ x: 105, y: 260 }); // minimum 40px lift
    const far = controlPoint({ x: 0, y: 700 }, { x: 0, y: 1700 });
    expect(far.y).toBe(500); // capped at 200px above the higher end
    const top = controlPoint({ x: 0, y: 30 }, { x: 300, y: 20 });
    expect(top.y).toBe(8);
  });
});

describe("turnDirection", () => {
  it("turns towards the cart, mirrored when the cart is on the left (RTL header)", () => {
    expect(turnDirection(200, false)).toBe(1);
    expect(turnDirection(-200, true)).toBe(-1);
    expect(turnDirection(-200, false)).toBe(-1);
  });
  it("falls back to reading direction when the cart is straight above or below", () => {
    expect(turnDirection(0, false)).toBe(1);
    expect(turnDirection(0.4, true)).toBe(-1);
  });
});

describe("landingScale", () => {
  it("shrinks to about the icon's size, clamped", () => {
    expect(landingScale(card, headerCart)).toBeCloseTo((18 * 1.15) / 160, 5);
    expect(landingScale({ x: 0, y: 0, width: 10, height: 10 }, { ...headerCart, width: 40 })).toBe(
      1,
    );
    expect(landingScale({ x: 0, y: 0, width: 4000, height: 4000 }, headerCart)).toBe(0.04);
    expect(landingScale({ x: 0, y: 0, width: 0, height: 0 }, headerCart)).toBe(1);
  });
});

describe("chooseSourceBox", () => {
  const trigger: Box = { x: 100, y: 600, width: 120, height: 44 };
  it("uses the most visible photo (e.g. the gallery photo on screen)", () => {
    const hidden: Box = { x: 0, y: 0, width: 0, height: 0 };
    const half: Box = { x: 0, y: 760, width: 200, height: 200 }; // 40px on screen
    expect(chooseSourceBox([hidden, card, half], trigger, vp)).toBe(card);
  });
  it("falls back to a small box on the tapped button when the photo is off-screen", () => {
    const off: Box = { x: 0, y: -500, width: 200, height: 200 };
    expect(chooseSourceBox([off], trigger, vp)).toEqual({
      x: 160 - FALLBACK_SIZE / 2,
      y: 622 - FALLBACK_SIZE / 2,
      width: FALLBACK_SIZE,
      height: FALLBACK_SIZE,
    });
  });
});

describe("pickCartTarget", () => {
  const bottomBar: Box = { x: 230, y: 760, width: 19, height: 19 };
  it("prefers the visible icon with the highest priority", () => {
    expect(
      pickCartTarget(
        [
          { box: headerCart, priority: 1 },
          { box: bottomBar, priority: 2 },
        ],
        vp,
      ),
    ).toBe(bottomBar);
  });
  it("skips hidden icons (bottom bar is display:none on desktop)", () => {
    const hidden: Box = { x: 0, y: 0, width: 0, height: 0 };
    expect(
      pickCartTarget(
        [
          { box: headerCart, priority: 1 },
          { box: hidden, priority: 2 },
        ],
        vp,
      ),
    ).toBe(headerCart);
    expect(pickCartTarget([{ box: hidden, priority: 2 }], vp)).toBeNull();
  });
});

describe("flightFrames", () => {
  it("goes from the photo to the cart icon's centre along an arc", () => {
    const f = flightFrames(card, headerCart, { steps: 10 });
    expect(f).toHaveLength(11);
    expect(f[0]).toMatchObject({ offset: 0, x: 0, y: 0, scale: 1, rotateY: 0, opacity: 1 });
    const last = f.at(-1)!;
    // card centre (100, 460) → cart centre (349, 29)
    expect(last.x).toBeCloseTo(249, 5);
    expect(last.y).toBeCloseTo(-431, 5);
    expect(last.scale).toBeCloseTo(landingScale(card, headerCart), 3);
    expect(last.opacity).toBeCloseTo(0.25, 3);
    // arc: somewhere mid-flight the photo is higher than a straight line would put it
    const mid = f[5]!;
    expect(mid.y).toBeLessThan(-431 / 2);
    expect(f.map((x) => x.offset)).toEqual([...f.map((x) => x.offset)].sort((a, b) => a - b));
  });

  it("makes a slight turn towards the cart, mirrored for an RTL header on the left", () => {
    const ltr = flightFrames(card, headerCart);
    const rtlCart: Box = { x: 30, y: 20, width: 18, height: 18 };
    const rtlCard: Box = { ...card, x: 220 };
    const rtl = flightFrames(rtlCard, rtlCart, { rtl: true });
    const peak = (fs: typeof ltr) => Math.max(...fs.map((x) => Math.abs(x.rotateY)));
    expect(peak(ltr)).toBeGreaterThan(10);
    expect(peak(ltr)).toBeLessThanOrEqual(22);
    expect(ltr[6]!.rotateY).toBeGreaterThan(0);
    expect(rtl[6]!.rotateY).toBeLessThan(0);
  });

  it("stays fully opaque until the last fifth", () => {
    const f = flightFrames(card, headerCart, { steps: 10 });
    expect(f.slice(0, 9).every((x) => x.opacity === 1)).toBe(true);
  });
});

describe("keyframes", () => {
  it("builds WAAPI keyframes with perspective first", () => {
    const k = flightKeyframes(flightFrames(card, headerCart, { steps: 2 }));
    expect(k).toHaveLength(3);
    expect(String(k[0]!.transform)).toMatch(/^perspective\(700px\) translate3d\(0px, 0px, 0\)/);
    expect(
      frameTransform({ offset: 0, x: 1, y: 2, scale: 0.5, rotateY: 3, rotateZ: -4, opacity: 1 }),
    ).toBe("perspective(700px) translate3d(1px, 2px, 0) rotateY(3deg) rotateZ(-4deg) scale(0.5)");
  });

  it("sweeps the shine in reading direction", () => {
    expect(shineKeyframes(false).map((k) => k.transform)).toEqual([
      "translateX(-110%)",
      "translateX(110%)",
    ]);
    expect(shineKeyframes(true).map((k) => k.transform)).toEqual([
      "translateX(110%)",
      "translateX(-110%)",
    ]);
  });
});
