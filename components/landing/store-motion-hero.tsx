"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  HERO_MOBILE_SLOTS,
  HERO_PHONES,
  HERO_PRELOAD_SLOTS,
  heroDriftProgress,
} from "@/lib/landing/store-motion";
import { motionAllowed, supportsScrollTimeline } from "./store-motion-env";

/**
 * The phones scattered round the store hero (decorative, so hidden from screen readers).
 * Each phone glides in from its edge once its picture has loaded; as the shopper scrolls on,
 * they drift outward and fade (CSS scroll-driven animation in store-motion.css, or a small
 * rAF fallback that sets --sm-p where that is not supported). Reduced motion: shown in place.
 */
export function StoreMotionHero() {
  const layer = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(0);

  useEffect(() => {
    const el = layer.current;
    if (!el || supportsScrollTimeline() || !motionAllowed(el)) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      el.style.setProperty("--sm-p", String(heroDriftProgress(scrollY, innerHeight)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={layer} className="sm-hero-phones" aria-hidden>
      {HERO_PHONES.map((p, i) => (
        <div
          key={p.src}
          className={`sm-ph sm-ph-${i + 1}`}
          data-desktop-only={HERO_MOBILE_SLOTS.includes(i) ? undefined : true}
        >
          <div className="sm-ph-in" data-in={loaded & (1 << i) ? true : undefined}>
            <div className="sm-ph-img" style={{ aspectRatio: `${p.width} / ${p.height}` }}>
              <Image
                src={p.src}
                alt=""
                fill
                preload={HERO_PRELOAD_SLOTS.includes(i)}
                sizes="(max-width: 1023px) 34vw, 220px"
                className="object-contain"
                onLoad={() => setLoaded((m) => m | (1 << i))}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
