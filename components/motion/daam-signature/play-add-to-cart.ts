import {
  chooseSourceBox,
  FLIGHT_EASE,
  flightFrames,
  flightKeyframes,
  pickCartTarget,
  shineKeyframes,
  SIGNATURE_EASE,
  SIGNATURE_TIMING,
  type Box,
  type CartTargetCandidate,
} from "@/lib/signature/flight";
import { holdCartBump, releaseCartBump } from "@/lib/store/cart-land";
import { playTick } from "./tick-sound";

/**
 * Markup contract (data attributes, so cards need no refs):
 *  - `data-signature-card` on the element that holds one phone's photo, price and buttons
 *  - `data-signature-image` on the photo box (its visible <img> is cloned)
 *  - `data-signature-price` on the price tag (gets the shine; give it `daam-shine-host`)
 *  - `data-cart-target="<priority>"` on each cart icon (bottom bar 2, header 1)
 */
const CARD = "[data-signature-card]";
const IMAGE = "[data-signature-image]";
const PRICE = "[data-signature-price]";
const TARGET = "[data-cart-target]";

function toBox(el: Element): Box {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, width: r.width, height: r.height };
}

function viewport() {
  return { width: window.innerWidth, height: window.innerHeight };
}

function canAnimate(el: Element | null | undefined): el is HTMLElement {
  return !!el && typeof (el as HTMLElement).animate === "function";
}

export function prefersReducedMotion(from?: Element | null): boolean {
  if (from?.closest('[data-reduced-motion="true"]')) return true;
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function isRtl(el: Element): boolean {
  return (el.closest("[dir]")?.getAttribute("dir") ?? document.documentElement.dir) === "rtl";
}

/** Light streak across the price tag (reading direction). */
export function shinePrice(price: Element | null | undefined, rtl: boolean) {
  if (!canAnimate(price)) return;
  const streak = document.createElement("span");
  streak.className = "daam-shine-streak";
  streak.setAttribute("aria-hidden", "true");
  price.appendChild(streak);
  const anim = streak.animate(shineKeyframes(rtl), {
    duration: SIGNATURE_TIMING.shine,
    easing: SIGNATURE_EASE,
  });
  const done = () => streak.remove();
  anim.addEventListener("finish", done);
  anim.addEventListener("cancel", done);
  window.setTimeout(done, SIGNATURE_TIMING.shine + 200);
}

function fade(el: Element | null | undefined) {
  if (!canAnimate(el)) return;
  el.animate([{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], {
    duration: SIGNATURE_TIMING.reducedFade,
    easing: SIGNATURE_EASE,
  });
}

/** Builds the fixed-position copy of the photo that flies. */
function makeClone(photo: Element | null, start: Box): HTMLElement {
  const clone = document.createElement("div");
  clone.className = "daam-flight";
  clone.setAttribute("aria-hidden", "true");
  Object.assign(clone.style, {
    left: `${start.x}px`,
    top: `${start.y}px`,
    width: `${start.width}px`,
    height: `${start.height}px`,
  });
  if (photo instanceof HTMLImageElement) {
    const img = document.createElement("img");
    img.src = photo.currentSrc || photo.src;
    img.alt = "";
    img.decoding = "sync";
    clone.appendChild(img);
  } else if (photo) {
    clone.appendChild(photo.cloneNode(true));
  }
  return clone;
}

/**
 * The Daam add-to-cart signature. Call from the add-to-cart tap with the tapped button and the
 * function that writes the cart. The cart is written first and always; the motion is decoration:
 *  1. the phone photo is copied, turns slightly and flies along a curve into the visible cart icon
 *  2. on landing the cart badge bounces (useCartBump) and a shine sweeps across the price tag
 *  3. a soft tick plays at the landing, if sound is on
 * Reduced motion: no flight, shine or sound; the photo and price dip in opacity and the badge
 * blinks (CSS).
 */
export function playAddToCartSignature(
  trigger: HTMLElement,
  add: () => void,
  { sound = true }: { sound?: boolean } = {},
) {
  const reduced = prefersReducedMotion(trigger);
  const card = trigger.closest(CARD);
  const imageHost = card?.querySelector(IMAGE) ?? null;
  const price = card?.querySelector(PRICE) ?? null;

  if (reduced || typeof window === "undefined") {
    add();
    if (sound && !reduced) playTick();
    fade(imageHost);
    fade(price);
    return;
  }

  let target: Box | null = null;
  let start: Box | null = null;
  let photo: Element | null = null;
  try {
    const vp = viewport();
    const candidates: CartTargetCandidate[] = [...document.querySelectorAll(TARGET)].map((el) => ({
      box: toBox(el),
      priority: Number(el.getAttribute("data-cart-target")) || 0,
    }));
    target = pickCartTarget(candidates, vp);
    const imgs = imageHost ? [...imageHost.querySelectorAll("img")] : [];
    const boxes = imgs.map(toBox);
    start = chooseSourceBox(boxes, toBox(trigger), vp);
    // The visible photo that the start box came from (or the first one for the fallback box).
    const idx = boxes.indexOf(start);
    photo = imgs[idx] ?? imgs[0] ?? imageHost;
  } catch {
    target = null;
  }

  const rtl = isRtl(trigger);
  const animatable = typeof document.body.animate === "function";

  if (!target || !start || !animatable) {
    add();
    if (sound) playTick();
    shinePrice(price, rtl);
    return;
  }

  holdCartBump();
  add();
  if (sound) playTick({ delayMs: SIGNATURE_TIMING.flight });

  const clone = makeClone(photo, start);
  document.body.appendChild(clone);

  let landed = false;
  const land = () => {
    if (landed) return;
    landed = true;
    clone.remove();
    releaseCartBump();
    shinePrice(price, rtl);
  };
  try {
    const anim = clone.animate(flightKeyframes(flightFrames(start, target, { rtl })), {
      duration: SIGNATURE_TIMING.flight,
      easing: FLIGHT_EASE,
      fill: "forwards",
    });
    anim.addEventListener("finish", land);
    anim.addEventListener("cancel", land);
  } catch {
    land();
    return;
  }
  window.setTimeout(land, SIGNATURE_TIMING.watchdog);
}
