"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BEST_PRICE_PHONES, FINDER_PHONE, TILE_RISE_RANGE } from "@/lib/landing/store-motion";
import { driveScrollProgress } from "./store-motion-env";

/**
 * The phones in the "Best prices" (iPhone 17 Pro Max + Galaxy S25 Ultra) and "Which phone?"
 * (one big upright screen) tiles. They start below the card's bottom edge, out of sight, and
 * rise into place as the card moves up the screen, like a camera panning up: CSS scroll-driven
 * where supported, else driveScrollProgress feeds --sm-p from the scroll position, so it moves
 * (and reverses) with the finger on older iOS too. Reduced motion: shown in place.
 * The pictures load once the tile is within ~1.5 screens (they sit outside the clipped card at
 * first, where the browser's own lazy loading would wait too long). Decorative.
 */
export function StoreMotionTile({ kind }: { kind: "budget" | "finder" }) {
  const art = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const phones = kind === "budget" ? BEST_PRICE_PHONES : [FINDER_PHONE];

  useEffect(() => {
    const el = art.current;
    if (!el) return;
    return driveScrollProgress([el], TILE_RISE_RANGE);
  }, []);

  useEffect(() => {
    const el = art.current;
    if (!el || near) return;
    if (!("IntersectionObserver" in window)) {
      const frame = requestAnimationFrame(() => setNear(true));
      return () => cancelAnimationFrame(frame);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  return (
    <div ref={art} className="sm-tile-art" data-kind={kind} aria-hidden>
      {phones.map((p, i) => (
        <div key={`${p.src}-${i}`} className={`sm-tp sm-tp-${i + 1}`}>
          <div className="sm-tp-in">
            <div className="sm-tp-img" style={{ aspectRatio: `${p.width} / ${p.height}` }}>
              {near ? (
                <Image
                  unoptimized
                  src={p.src}
                  alt=""
                  fill
                  loading="eager"
                  sizes={
                    kind === "finder"
                      ? "(max-width: 760px) 78vw, 300px"
                      : "(max-width: 760px) 40vw, 180px"
                  }
                  className="object-contain"
                />
              ) : null}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
