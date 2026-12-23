"use client";

import { LazyMotion, domMax, m, useReducedMotion } from "motion/react";
import { Children, type ReactNode } from "react";

/**
 * Wrap a grid / strip so its children fade-up one-by-one as soon as they
 * mount. Capped at MAX_STAGGER items so long lists don't feel laggy.
 * Respects prefers-reduced-motion (opacity-only, zero delay).
 */
const MAX_STAGGER = 8;
const STEP_SEC = 0.03; // 30ms token
const DURATION_SEC = 0.32; // 320ms token
const EASE = [0.2, 0, 0, 1] as const;

export function StaggerChildren({
  children,
  className,
  itemClassName = "h-full",
  y = 8,
}: {
  children: ReactNode;
  className?: string;
  itemClassName?: string;
  y?: number;
}) {
  const reduce = useReducedMotion();
  const items = Children.toArray(children);

  return (
    <LazyMotion features={domMax}>
      <div className={className}>
        {items.map((child, i) => {
          const delay = reduce ? 0 : Math.min(i, MAX_STAGGER - 1) * STEP_SEC;
          return (
            <m.div
              key={i}
              className={itemClassName}
              initial={{ opacity: 0, y: reduce ? 0 : y }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: DURATION_SEC, delay, ease: EASE }}
            >
              {child}
            </m.div>
          );
        })}
      </div>
    </LazyMotion>
  );
}
