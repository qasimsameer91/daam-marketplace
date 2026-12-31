"use client";
import { useLocale } from "next-intl";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useSyncExternalStore } from "react";
import {
  HERO_MOBILE_COUNT,
  HERO_PHONE_RANGE,
  HERO_PHONES,
  type HeroSlot,
  heroColumns,
} from "@/lib/landing/store-motion";
import { driveScrollProgress } from "./store-motion-env";

/**
 * Two columns of straight phone backs beside the store hero, part off the screen edge
 * (decorative, so hidden from screen readers). As the shopper scrolls, each phone slides in
 * from its own side when its own position comes up the screen, one after another, and stays;
 * scrolling back up reverses it. CSS scroll-driven animations do the work where the browser
 * has them (store-motion.css); elsewhere driveScrollProgress feeds --sm-p from the scroll
 * position. Reduced motion: every phone sits in place.
 * Phones and tablets show the first HERO_MOBILE_COUNT; the desktop-only pictures are only
 * fetched on a wide screen.
 */
const WIDE = "(min-width: 1024px)";
const subscribeWide = (onChange: () => void) => {
  if (typeof window.matchMedia !== "function") return () => {};
  const mql = window.matchMedia(WIDE);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
};
const isWide = () => typeof window.matchMedia === "function" && window.matchMedia(WIDE).matches;

export function StoreMotionHero() {
  const layer = useRef<HTMLDivElement>(null);
  const locale = useLocale();
  const wide = useSyncExternalStore(subscribeWide, isWide, () => false);
  const { start, end, rows } = heroColumns(HERO_PHONES);
  const mobileRows = heroColumns(HERO_PHONES.slice(0, HERO_MOBILE_COUNT)).rows;

  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    return driveScrollProgress([...el.querySelectorAll<HTMLElement>(".sm-ph")], HERO_PHONE_RANGE);
  }, []);

  // Phones lie on their side (owner, Dec 30): back view turned 90°, camera end towards the copy.
  // The start column is on the left in English and on the right in Urdu.
  const rtl = locale === "ur";
  const lying = (src: string, side: "start" | "end") =>
    src.replace("/motion/straight/", `/motion/lying-${(side === "start") !== rtl ? "cw" : "ccw"}/`);

  const column = (slots: HeroSlot[], side: "start" | "end") => (
    <div className="sm-col" data-side={side}>
      {slots.map(({ phone, index }) => (
        <div
          key={phone.src}
          className="sm-ph"
          data-slot={index + 1}
          data-desktop-only={index < HERO_MOBILE_COUNT ? undefined : true}
        >
          <div className="sm-ph-in">
            <div className="sm-ph-img" style={{ aspectRatio: `${phone.height} / ${phone.width}` }}>
              {index < HERO_MOBILE_COUNT || wide ? (
                <Image
                  unoptimized
                  src={lying(phone.src, side)}
                  alt=""
                  fill
                  // The hero is the top of the page; the phones start outside its clipped box,
                  // where lazy loading would wait until each one is already sliding in.
                  loading="eager"
                  preload={index < 2}
                  sizes="(max-width: 1023px) 40vw, 300px"
                  className="object-contain"
                />
              ) : null}
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div
      ref={layer}
      className="sm-hero-phones"
      style={{ "--sm-rows": rows, "--sm-rows-mobile": mobileRows } as CSSProperties}
      aria-hidden
    >
      {column(start, "start")}
      {column(end, "end")}
    </div>
  );
}
