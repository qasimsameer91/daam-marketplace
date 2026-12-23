"use client";

import {
  Sparkles,
  Zap,
  ShieldCheck,
  Truck,
  Tag,
  Smartphone,
  PackageCheck,
  Clock,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import type { ComponentType, SVGProps } from "react";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const MESSAGES: { Icon: Icon; text: string }[] = [
  { Icon: Sparkles, text: "Brand new, box-packed phones — sealed by Daam" },
  { Icon: ShieldCheck, text: "PTA-approved stock only" },
  { Icon: Truck, text: "Delivery in 14–20 days — right to your door" },
  { Icon: Tag, text: "Transparent prices — no haggling on Daam stock" },
  { Icon: Smartphone, text: "Latest iPhone, Samsung, Infinix, Tecno & more" },
  { Icon: PackageCheck, text: "Unboxing video required — it's your proof" },
  { Icon: Clock, text: "New arrivals added every week" },
  { Icon: Zap, text: "Sahi phone. Sahi daam." },
];

/**
 * A tiny marquee that scrolls cute Daam promises above the search bar.
 * Pure CSS animation (transform-only); pauses on hover; respects reduced motion.
 */
export function DaamTicker() {
  const reduce = useReducedMotion();
  // Duplicate once for a seamless loop.
  const stream = [...MESSAGES, ...MESSAGES];

  return (
    <div className="relative overflow-hidden border-2 border-ink bg-lime">
      <div
        className="flex items-center gap-10 py-2 whitespace-nowrap will-change-transform"
        style={{
          animation: reduce ? undefined : "daam-ticker 40s linear infinite",
        }}
      >
        {stream.map(({ Icon, text }, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-2 font-display text-[13px] font-bold tracking-[-0.2px] text-ink"
          >
            <Icon aria-hidden className="size-[14px]" />
            {text}
            <span aria-hidden className="ms-10 text-ink/30">
              •
            </span>
          </span>
        ))}
      </div>
      <style>{`
        @keyframes daam-ticker {
          from { transform: translate3d(0, 0, 0); }
          to   { transform: translate3d(-50%, 0, 0); }
        }
        .daam-ticker-pause:hover > div { animation-play-state: paused; }
      `}</style>
    </div>
  );
}
