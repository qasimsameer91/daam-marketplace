"use client";

import { useCallback, useEffect, useState } from "react";

/** Whole seconds left until `deadline` (ms epoch), never negative. */
export function secondsLeft(deadline: number | null, now: number): number {
  if (deadline == null) return 0;
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

/** A ticking "wait N seconds" timer, driven by a deadline so a slow tab never drifts. */
export function useCountdown(): [seconds: number, start: (seconds: number) => void] {
  const [deadline, setDeadline] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (deadline == null) return;
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= deadline) {
        setDeadline(null);
        window.clearInterval(id);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [deadline]);

  const start = useCallback((seconds: number) => {
    const t = Date.now();
    setNow(t);
    setDeadline(t + Math.max(0, seconds) * 1000);
  }, []);

  return [secondsLeft(deadline, now), start];
}
