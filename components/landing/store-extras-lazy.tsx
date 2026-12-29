"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { StoreExtrasProps } from "./store-extras";

const StoreExtras = dynamic(() => import("./store-extras"), { ssr: false, loading: () => null });

/**
 * Holds the store home's picture sections back until the shopper scrolls near the end of the
 * catalogue, so they never cost the first screen anything (no JS, no images until then).
 */
export function StoreExtrasLazy(props: StoreExtrasProps) {
  const spot = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = spot.current;
    if (!el || show) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [show]);

  return <div ref={spot}>{show ? <StoreExtras {...props} /> : null}</div>;
}
