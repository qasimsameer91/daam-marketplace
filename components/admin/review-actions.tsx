"use client";

import { Check, Loader2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { reviewListingAction, type AdminActionError } from "@/lib/admin/actions";
import { useRouter } from "@/lib/i18n/navigation";

/** Approve / reject one listing. A rejection needs a reason (shown to the seller). */
export function ReviewActions({ listingId, title }: { listingId: string; title: string }) {
  const t = useTranslations("Admin");
  const router = useRouter();
  const id = useId();
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState<AdminActionError | "reason" | null>(null);
  const [pending, startTransition] = useTransition();

  const decide = (decision: "approve" | "reject") => {
    if (decision === "reject" && note.trim().length < 3) {
      setError("reason");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await reviewListingAction({ listingId, decision, note }).catch(() => null);
      if (result?.ok) {
        toast.success(
          decision === "approve"
            ? t("review.approved", { title })
            : t("review.rejected", { title }),
        );
        setRejecting(false);
        setNote("");
        router.refresh();
        return;
      }
      setError(result?.ok === false ? result.error : "failed");
    });
  };

  return (
    <div className="flex flex-col gap-2">
      {rejecting ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-note`} className="text-xs font-medium">
            {t("review.reasonLabel")}
          </label>
          <Textarea
            id={`${id}-note`}
            rows={2}
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            aria-invalid={error === "reason" || undefined}
            placeholder={t("review.reasonPlaceholder")}
          />
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="text-xs text-destructive-text">
          {t(`review.error.${error}`)}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {rejecting ? (
          <>
            <Button
              size="sm"
              variant="destructive"
              disabled={pending}
              onClick={() => decide("reject")}
            >
              {pending ? <Loader2 aria-hidden className="animate-spin" /> : <X aria-hidden />}
              {t("review.confirmReject")}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={pending}
              onClick={() => setRejecting(false)}
            >
              {t("review.cancel")}
            </Button>
          </>
        ) : (
          <>
            <Button size="sm" disabled={pending} onClick={() => decide("approve")}>
              {pending ? <Loader2 aria-hidden className="animate-spin" /> : <Check aria-hidden />}
              {t("review.approve")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() => setRejecting(true)}
            >
              <X aria-hidden />
              {t("review.reject")}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
