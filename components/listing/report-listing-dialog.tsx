"use client";

import { Flag } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@/lib/i18n/navigation";
import { reportListing } from "@/lib/listings/report-actions";
import { REPORT_REASONS, type ReportReason } from "@/lib/validation/report";

export { REPORT_REASONS, type ReportReason } from "@/lib/validation/report";

/**
 * Report form. With `listingId` (a real listing) it writes a `reports` row through the
 * `reportListing` server action; without it (sample listings) it stays the preview that only
 * shows a confirmation.
 */
export function ReportListingDialog({ listingId }: { listingId?: string } = {}) {
  const t = useTranslations("Listing");
  const id = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason | "">("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState(false);
  const [failure, setFailure] = useState<"signed_out" | "failed" | null>(null);
  const [pending, startTransition] = useTransition();

  const reset = () => {
    setOpen(false);
    setReason("");
    setDetails("");
    setError(false);
    setFailure(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!reason) {
      setError(true);
      return;
    }
    if (!listingId) {
      reset();
      toast.info(t("reportSent"));
      return;
    }
    startTransition(async () => {
      const result = await reportListing({ listingId, reason, details }).catch(() => null);
      if (result?.ok) {
        reset();
        toast.success(t("reportSaved"));
        return;
      }
      setFailure(result?.ok === false && result.error === "signed_out" ? "signed_out" : "failed");
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="w-fit text-muted-foreground">
          <Flag aria-hidden />
          {t("report")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <DialogHeader>
            <DialogTitle>{t("reportTitle")}</DialogTitle>
            <DialogDescription>
              {listingId ? t("reportBodyReal") : t("reportBody")}
            </DialogDescription>
          </DialogHeader>
          <fieldset
            className="flex flex-col gap-1"
            aria-describedby={error ? `${id}-err` : undefined}
          >
            <legend className="mb-2 text-sm font-medium">{t("reportReason")}</legend>
            <RadioGroup
              value={reason}
              onValueChange={(v) => {
                setReason(v as ReportReason);
                setError(false);
              }}
              aria-invalid={error || undefined}
              className="gap-0"
            >
              {REPORT_REASONS.map((r) => (
                <label key={r} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                  <RadioGroupItem value={r} />
                  {t(`reasons.${r}`)}
                </label>
              ))}
            </RadioGroup>
            {error ? (
              <p id={`${id}-err`} className="text-sm text-destructive-text">
                {t("reportNeedReason")}
              </p>
            ) : null}
          </fieldset>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-details`} className="text-sm font-medium">
              {t("reportDetails")}
            </label>
            <Textarea
              id={`${id}-details`}
              rows={3}
              maxLength={1000}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />
          </div>
          {failure ? (
            <p role="alert" className="text-sm text-destructive-text">
              {failure === "signed_out" ? (
                <>
                  {t("reportNeedLogin")}{" "}
                  <Link href="/login" className="underline underline-offset-2">
                    {t("logInCta")}
                  </Link>
                </>
              ) : (
                t("reportFailed")
              )}
            </p>
          ) : null}
          <DialogFooter>
            <Button type="submit" disabled={pending} aria-busy={pending || undefined}>
              {listingId ? t("reportSubmitReal") : t("reportSubmit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
