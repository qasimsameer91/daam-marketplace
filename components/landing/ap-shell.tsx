"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { useApMotion } from "./use-ap-motion";

/**
 * Wraps any page in the landing's Apple-style frame and gives it the same motion: rising
 * headings, staggered cards, floating phones and the dark Three.js scene (a canvas.ap-beam
 * inside a section.ap-dark). If WebGL can't start, the canvas is hidden and the CSS glow stays.
 */
export function ApShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    beam.current = root.current?.querySelector<HTMLCanvasElement>("canvas.ap-beam") ?? null;
  }, []);
  const setWebgl = useCallback((ok: boolean) => {
    if (!ok) root.current?.querySelector<HTMLCanvasElement>("canvas.ap-beam")?.remove();
  }, []);
  useApMotion(root, beam, setWebgl);
  return (
    <div ref={root} className={`ap ${className}`}>
      {children}
    </div>
  );
}
