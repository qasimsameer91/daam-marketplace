"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useHydrated } from "@/hooks/use-hydrated";
import { isRealAuthMode } from "@/lib/auth/auth-mode";
import { useSavedListing } from "@/lib/favorites/use-saved-listing";
import { useRouter } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Spec save control: a 34px ink-bordered box that toggles ☆ → ★ (lime fill). Sample listings keep
 * local state; a real listing (uuid `listingId`, real sign-in) is saved to the member's account.
 */
export function SaveStar({
  initialSaved = false,
  onToggle,
  listingId,
  className,
}: {
  initialSaved?: boolean;
  onToggle?: (next: boolean) => void;
  listingId?: string;
  className?: string;
}) {
  const t = useTranslations("ListingCard");
  const hydrated = useHydrated();
  const router = useRouter();
  const remote = useSavedListing(listingId, isRealAuthMode());
  const [localSaved, setLocalSaved] = useState(initialSaved);
  const saved = remote.real ? remote.saved : localSaved;
  // Bumped on each tap so the glyph re-mounts and bounces (never on first render).
  const [taps, setTaps] = useState(0);
  return (
    <button
      type="button"
      disabled={!hydrated || remote.busy}
      aria-pressed={saved}
      aria-label={saved ? t("removeFavorite") : t("addFavorite")}
      onClick={(e) => {
        e.preventDefault();
        const next = !saved;
        setTaps((n) => n + 1);
        if (!remote.real) {
          setLocalSaved(next);
          onToggle?.(next);
          return;
        }
        void remote.toggle(next).then((outcome) => {
          if (outcome === "signed_out") {
            toast(t("saveSignIn"), {
              action: { label: t("saveSignInCta"), onClick: () => router.push("/login") },
            });
          } else if (outcome === "failed") {
            toast.error(t("saveFailed"));
          } else {
            onToggle?.(next);
            toast(next ? t("savedToast") : t("removedToast"));
          }
        });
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
