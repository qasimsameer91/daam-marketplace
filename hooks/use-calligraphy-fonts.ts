"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { calligraphyStyle, type CalligraphyStyleId } from "@/lib/store/case-calligraphy";

export type CalligraphyFamilies = Readonly<Record<CalligraphyStyleId, string>>;

export type CalligraphyFontsState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ready"; families: CalligraphyFamilies }
  | { kind: "error" };

/**
 * The calligraphy fonts for the case studio. Nothing loads until `load()` is called (the customer
 * opened the calligraphy picker); then the font module is imported once. `drawn` is the style the
 * preview draws: while `open`, its font file is fetched for the name's letters and `loaded`
 * changes when it is ready, so the canvas redraws in the real font instead of the fallback.
 */
export function useCalligraphyFonts(open: boolean, drawn: CalligraphyStyleId, text: string) {
  const [state, setState] = useState<CalligraphyFontsState>({ kind: "idle" });
  const [loaded, setLoaded] = useState(0);
  const busy = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  /** Import the font module (once; again after a failure). */
  const load = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    setState((s) => (s.kind === "ready" ? s : { kind: "loading" }));
    import("@/components/store/case-calligraphy-fonts")
      .then((m) => {
        if (mounted.current) setState({ kind: "ready", families: m.CALLIGRAPHY_FONT_FAMILIES });
      })
      .catch(() => {
        busy.current = false;
        if (mounted.current) setState({ kind: "error" });
      });
  }, []);

  const families = state.kind === "ready" ? state.families : null;
  const family = families?.[drawn];
  useEffect(() => {
    if (!open || !family || typeof document === "undefined" || !document.fonts) return;
    let live = true;
    const { weight } = calligraphyStyle(drawn);
    // Fetch the font files that hold this name's letters (each script is its own file).
    document.fonts
      .load(`${weight} 48px ${family}`, text.trim() || "Aa")
      .then(() => {
        if (live) setLoaded((n) => n + 1);
      })
      .catch(() => {
        // The fallback font stays; the name still shows.
      });
    return () => {
      live = false;
    };
  }, [open, family, drawn, text]);

  // Any font finishing (the picker's live previews load theirs through CSS, and a font's CSS may
  // arrive just after the load above asked for it): redraw the preview once more.
  const ready = state.kind === "ready";
  useEffect(() => {
    if (!open || !ready || typeof document === "undefined" || !document.fonts) return;
    const fontSet = document.fonts;
    const bump = () => setLoaded((n) => n + 1);
    fontSet.addEventListener("loadingdone", bump);
    return () => fontSet.removeEventListener("loadingdone", bump);
  }, [open, ready]);

  return { state, families, loaded, load };
}
