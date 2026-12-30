"use client";

import { useEffect, useRef, useState } from "react";
import type { BgProgress } from "@/lib/store/bg-removal-runtime";

export type BgMode = "original" | "removed";
export type BgStatus =
  | { kind: "idle" }
  | { kind: "busy"; progress: BgProgress | null }
  | { kind: "error"; reason: "load" | "run" | "no-subject" };

/**
 * "Remove background" for the case studio's photo. Nothing loads until the buyer picks
 * "Background removed"; then onnxruntime-web and the model are imported / downloaded once.
 * A failure keeps the original photo. A new photo resets everything.
 */
export function useBgRemoval(photo: HTMLImageElement | null) {
  const [mode, setMode] = useState<BgMode>("original");
  const [status, setStatus] = useState<BgStatus>({ kind: "idle" });
  const [cutout, setCutout] = useState<{ from: HTMLImageElement; canvas: HTMLCanvasElement }>();
  // Which photo the running job is for, so a late result for an old photo is dropped.
  const job = useRef<HTMLImageElement | null>(null);

  // New photo (or none): back to the original, forget the old cut-out.
  const [seen, setSeen] = useState(photo);
  if (seen !== photo) {
    setSeen(photo);
    setMode("original");
    setStatus({ kind: "idle" });
    setCutout(undefined);
  }

  useEffect(
    () => () => {
      job.current = null;
    },
    [],
  );

  async function run(target: HTMLImageElement) {
    job.current = target;
    setStatus({ kind: "busy", progress: null });
    try {
      const { removeBackground } = await import("@/lib/store/bg-removal-runtime");
      const canvas = await removeBackground(target, (progress) => {
        if (job.current === target) setStatus({ kind: "busy", progress });
      });
      if (job.current !== target) return;
      setCutout({ from: target, canvas });
      setStatus({ kind: "idle" });
    } catch (e) {
      if (job.current !== target) return;
      const reason =
        e && typeof e === "object" && "reason" in e
          ? (e.reason as "load" | "run" | "no-subject")
          : "run";
      setMode("original");
      setStatus({ kind: "error", reason });
    } finally {
      if (job.current === target) job.current = null;
    }
  }

  function choose(next: BgMode) {
    setMode(next);
    if (next === "removed" && photo) {
      if (cutout?.from === photo) {
        setStatus({ kind: "idle" });
        return;
      }
      if (job.current !== photo) void run(photo);
    }
  }

  const ready = cutout && cutout.from === photo ? cutout.canvas : null;
  return {
    mode,
    status,
    choose,
    /** What goes on the case: the cut-out when chosen and ready, else the original. */
    shown: mode === "removed" && ready ? ready : photo,
    cutout: ready,
  };
}
