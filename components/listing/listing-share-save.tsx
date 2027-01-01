"use client";

import { Check, Link2, Share2, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { isRealAuthMode } from "@/lib/auth/auth-mode";
import { useSavedListing } from "@/lib/favorites/use-saved-listing";
import { useRouter } from "@/lib/i18n/navigation";

/** WhatsApp icon (brand glyph, not in lucide). */
function WhatsAppIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4 5.2 5.2 0 0 0 3.2.7 2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.2-.2-.5-.3Z" />
    </svg>
  );
}

/**
 * Save, WhatsApp share and copy link on a listing page. Pakistan shares links over WhatsApp, so
 * that one comes first. Save persists for a real listing (signed-in member), else stays local.
 */
export function ListingShareSave({
  url,
  shareText,
  listingId,
}: {
  url: string;
  shareText: string;
  listingId?: string;
}) {
  const t = useTranslations("Listing.share");
  const card = useTranslations("ListingCard");
  const router = useRouter();
  const hydrated = useHydrated();
  const remote = useSavedListing(listingId, isRealAuthMode());
  const [localSaved, setLocalSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const saved = remote.real ? remote.saved : localSaved;
  const message = `${shareText}\n${url}`;

  const save = () => {
    const next = !saved;
    if (!remote.real) {
      setLocalSaved(next);
      return;
    }
    void remote.toggle(next).then((outcome) => {
      if (outcome === "signed_out") {
        toast(card("saveSignIn"), {
          action: { label: card("saveSignInCta"), onClick: () => router.push("/login") },
        });
      } else if (outcome === "failed") toast.error(card("saveFailed"));
      else toast(next ? card("savedToast") : card("removedToast"));
    });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast(t("copied"));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("copyFailed"));
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title: shareText, text: shareText, url });
    } catch {
      // Closed by the user, or not allowed: nothing to do.
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={!hydrated || remote.busy}
        aria-pressed={saved}
        onClick={save}
      >
        <Star aria-hidden className={saved ? "size-4 fill-current" : "size-4"} />
        {saved ? t("saved") : t("save")}
      </Button>
      <Button asChild variant="outline" size="sm">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsAppIcon />
          {t("whatsapp")}
        </a>
      </Button>
      <Button variant="outline" size="sm" disabled={!hydrated} onClick={() => void copy()}>
        {copied ? <Check aria-hidden className="size-4" /> : <Link2 aria-hidden className="size-4" />}
        {t("copy")}
      </Button>
      {hydrated && typeof navigator !== "undefined" && "share" in navigator ? (
        <Button variant="ghost" size="sm" onClick={() => void nativeShare()}>
          <Share2 aria-hidden className="size-4" />
          {t("more")}
        </Button>
      ) : null}
    </div>
  );
}
