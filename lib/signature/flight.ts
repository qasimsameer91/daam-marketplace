/**
 * Daam motion signature: pure geometry for the add-to-cart flight (phone photo → cart icon).
 * No DOM access here, so every number is unit-tested; `components/motion/daam-signature`
 * measures the page and plays these frames with the Web Animations API.
 */

/** A box in viewport (CSS pixel) coordinates, like DOMRect. `x` is the physical left edge. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Viewport {
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

/** One sampled moment of the flight. Translation is relative to the clone's start position. */
export interface FlightFrame {
  offset: number;
  x: number;
  y: number;
  scale: number;
  rotateY: number;
  rotateZ: number;
  opacity: number;
}

/** Signature timing (ms). Flight + shine stays inside the approved 1–1.5 s. */
export const SIGNATURE_TIMING = {
  /** Photo turns slightly and flies along a curve into the cart icon. */
  flight: 760,
  /** Lime/light streak across the price tag, starting as the photo lands. */
  shine: 460,
  /** Reduced motion: short opacity dip on the photo and price, no flight. */
  reducedFade: 240,
  /** Safety net: release the held badge bump even if `finish` never fires (hidden tab). */
  watchdog: 1400,
} as const;

/** Slow lift-off, quick drop into the cart. Applied to the whole flight by WAAPI. */
export const FLIGHT_EASE = "cubic-bezier(0.55, 0, 0.25, 1)";
/** Daam standard ease (CLAUDE.md motion tokens), used for the shine and the mark. */
export const SIGNATURE_EASE = "cubic-bezier(0.2, 0, 0, 1)";

/** Peak of the "slight turn", in degrees. */
export const TURN_Y = 22;
export const TURN_Z = 7;
/** Size the flying photo shrinks to, relative to the cart icon's larger side. */
export const LANDING_FILL = 1.15;
/** Fallback source box (around the tapped button) when the photo is off-screen. */
export const FALLBACK_SIZE = 96;

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function center(b: Box): Point {
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

/** Area of `b` that is inside the viewport (0 when hidden, collapsed or off-screen). */
export function visibleArea(b: Box, vp: Viewport): number {
  if (!(b.width > 0 && b.height > 0)) return 0;
  const w = Math.min(b.x + b.width, vp.width) - Math.max(b.x, 0);
  const h = Math.min(b.y + b.height, vp.height) - Math.max(b.y, 0);
  return w > 0 && h > 0 ? w * h : 0;
}

export function isBoxVisible(b: Box, vp: Viewport): boolean {
  return visibleArea(b, vp) > 0;
}

/** Point on a quadratic Bézier curve at t ∈ [0, 1]. */
export function bezierPoint(p0: Point, p1: Point, p2: Point, t: number): Point {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
}

/**
 * Control point of the arc: half-way across, lifted above the higher of the two ends so the
 * photo is tossed up and then drops into the cart. Lift grows with distance (40–200px) and
 * never leaves the top of the screen.
 */
export function controlPoint(from: Point, to: Point): Point {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const lift = clamp(dist * 0.3, 40, 200);
  return { x: (from.x + to.x) / 2, y: Math.max(8, Math.min(from.y, to.y) - lift) };
}

/**
 * Which way the phone turns: towards the cart. In RTL the header cart sits on the left, so the
 * same rule mirrors the turn; when the cart is straight above/below, reading direction decides.
 */
export function turnDirection(dx: number, rtl: boolean): 1 | -1 {
  if (Math.abs(dx) < 1) return rtl ? -1 : 1;
  return dx > 0 ? 1 : -1;
}

/** Scale at landing: about the cart icon's size, never larger than the photo, never vanishing. */
export function landingScale(from: Box, to: Box): number {
  const src = Math.max(from.width, from.height);
  const dst = Math.max(to.width, to.height) * LANDING_FILL;
  if (!(src > 0)) return 1;
  return clamp(dst / src, 0.04, 1);
}

/**
 * Where the flight starts: the photo if any of it is on screen (the most visible candidate,
 * e.g. the gallery's current photo); otherwise a small box centred on the tapped button.
 */
export function chooseSourceBox(photos: Box[], trigger: Box, vp: Viewport): Box {
  let best: Box | null = null;
  let bestArea = 0;
  for (const b of photos) {
    const a = visibleArea(b, vp);
    if (a > bestArea) {
      best = b;
      bestArea = a;
    }
  }
  if (best) return best;
  const c = center(trigger);
  return {
    x: c.x - FALLBACK_SIZE / 2,
    y: c.y - FALLBACK_SIZE / 2,
    width: FALLBACK_SIZE,
    height: FALLBACK_SIZE,
  };
}

export interface CartTargetCandidate {
  box: Box;
  /** Higher wins when several cart icons are visible (bottom bar on phones beats the header). */
  priority: number;
}

/** The visible cart icon to fly into, or null when none is on screen. */
export function pickCartTarget(candidates: CartTargetCandidate[], vp: Viewport): Box | null {
  let best: CartTargetCandidate | null = null;
  for (const c of candidates) {
    if (!isBoxVisible(c.box, vp)) continue;
    if (!best || c.priority > best.priority) best = c;
  }
  return best ? best.box : null;
}

/**
 * Sampled flight from `from` to `to`. Frames are evenly spaced in curve parameter; the WAAPI
 * easing (FLIGHT_EASE) maps time onto them, so the curve and the timing stay independent.
 *  - path: quadratic arc through `controlPoint`
 *  - turn: rotateY swings up to ~0.9×TURN_Y mid-flight and lands at 0.2×TURN_Y; a small rotateZ lean
 *  - size: shrinks towards the cart icon's size (faster in the second half)
 *  - opacity: stays solid, fades in the last 20% as it "drops into" the icon
 */
export function flightFrames(
  from: Box,
  to: Box,
  { rtl = false, steps = 12 }: { rtl?: boolean; steps?: number } = {},
): FlightFrame[] {
  const p0 = center(from);
  const p2 = center(to);
  const p1 = controlPoint(p0, p2);
  const dir = turnDirection(p2.x - p0.x, rtl);
  const endScale = landingScale(from, to);
  const n = Math.max(2, Math.round(steps));
  const frames: FlightFrame[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = bezierPoint(p0, p1, p2, t);
    const turn = Math.sin(Math.PI * t); // 0 → 1 → 0
    const shrink = t * t; // slow at first, quick at the end
    frames.push({
      offset: t,
      x: round(p.x - p0.x),
      y: round(p.y - p0.y),
      scale: round(1 + (endScale - 1) * shrink, 4),
      rotateY: round(dir * TURN_Y * (0.8 * turn + 0.2 * t)),
      rotateZ: round(-dir * TURN_Z * turn),
      opacity: t <= 0.8 ? 1 : round(1 - ((t - 0.8) / 0.2) * 0.75, 3),
    });
  }
  return frames;
}

/** CSS transform for one frame (perspective first so rotateY reads as a real 3D turn). */
export function frameTransform(f: FlightFrame): string {
  return `perspective(700px) translate3d(${f.x}px, ${f.y}px, 0) rotateY(${f.rotateY}deg) rotateZ(${f.rotateZ}deg) scale(${f.scale})`;
}

/** WAAPI keyframes for `Element.animate`. */
export function flightKeyframes(frames: FlightFrame[]): Keyframe[] {
  return frames.map((f) => ({
    offset: f.offset,
    transform: frameTransform(f),
    opacity: f.opacity,
  }));
}

/** Shine streak sweep: in reading direction (left→right in English, right→left in Urdu). */
export function shineKeyframes(rtl: boolean): Keyframe[] {
  const from = rtl ? "110%" : "-110%";
  const to = rtl ? "-110%" : "110%";
  return [
    { transform: `translateX(${from})`, opacity: 1 },
    { transform: `translateX(${to})`, opacity: 1 },
  ];
}

function round(v: number, digits = 2): number {
  const m = 10 ** digits;
  const r = Math.round(v * m) / m;
  return Object.is(r, -0) ? 0 : r;
}
