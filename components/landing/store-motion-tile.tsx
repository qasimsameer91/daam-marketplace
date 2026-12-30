"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BEST_PRICE_PHONES, FINDER_PHONES } from "@/lib/landing/store-motion";
import { motionAllowed, supportsScrollTimeline } from "./store-motion-env";

/**
 * The cut-out phones in the "Best prices" (iPhone 17 Pro Max + Galaxy S25 Ultra) and
 * "Which phone?" (Motorola Edge 60 Pro) tiles. They rise into place as the tile scrolls into
 * view: CSS scroll-driven where supported, else a one-off 500ms rise when the tile shows.
 * Reduced motion: shown in place. Decorative; the tile's link carries the words.
 */
export function StoreMotionTile({ kind }: { kind: "budget" | "finder" }) {
  const art = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "armed" | "in">("idle");
  const phones = kind === "budget" ? BEST_PRICE_PHONES : FINDER_PHONES;

  useEffect(() => {
    const el = art.current;
    if (!el || supportsScrollTimeline() || !motionAllowed(el)) return;
    if (!("IntersectionObserver" in window)) return;
    // Already on screen when the page opens: leave the phones where they are.
    if (el.getBoundingClientRect().top < innerHeight * 0.9) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState("in");
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    // Arm (hide below) only once the observer is ready, so nothing stays hidden by mistake.
    setState("armed");
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={art}
      className="sm-tile-art"
      data-kind={kind}
      data-fallback={state === "idle" ? undefined : state}
      aria-hidden
    >
      {phones.map((p, i) => (
        <div key={p.src} className={`sm-tp sm-tp-${i + 1}`}>
          <div className="sm-tp-img" style={{ aspectRatio: `${p.width} / ${p.height}` }}>
            <Image
              src={p.src}
              alt=""
              fill
              sizes="(max-width: 760px) 40vw, 200px"
              className="object-contain"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
