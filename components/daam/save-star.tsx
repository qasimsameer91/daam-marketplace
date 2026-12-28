"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

/** Spec save control: a 34px ink-bordered box that toggles ☆ → ★ (lime fill). Local state. */
export function SaveStar({
  initialSaved = false,
  onToggle,
  className,
}: {
  initialSaved?: boolean;
  onToggle?: (next: boolean) => void;
  className?: string;
}) {
  const t = useTranslations("ListingCard");
  const hydrated = useHydrated();
  const [saved, setSaved] = useState(initialSaved);
  // Bumped on each tap so the glyph re-mounts and bounces (never on first render).
  const [taps, setTaps] = useState(0);
  return (
    <button
      type="button"
      disabled={!hydrated}
      aria-pressed={saved}
      aria-label={saved ? t("removeFavorite") : t("addFavorite")}
      onClick={(e) => {
        e.preventDefault();
        const next = !saved;
        setSaved(next);
        setTaps((n) => n + 1);
        onToggle?.(next);
      }}
      className={cn(
        "browse-press z-10 flex size-[34px] items-center justify-center border-[1.5px] border-border text-base text-ink outline-none focus-visible:ring-2 focus-visible:ring-ring",
        saved ? "bg-lime" : "bg-paper/90",
        className,
      )}
    >
      <span key={taps} className={taps > 0 ? "browse-star-pop" : undefined}>
        {saved ? "★" : "☆"}
      </span>
    </button>
  );
}
