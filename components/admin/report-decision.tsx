"use client";

import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { decideReportAction, type AdminActionError } from "@/lib/admin/actions";
import { useRouter } from "@/lib/i18n/navigation";
import { REPORT_DECISIONS } from "@/lib/validation/admin";

type Decision = (typeof REPORT_DECISIONS)[number];

/** Move a report on: reviewing, actioned or dismissed, with an optional note (audited). */
export function ReportDecision({ reportId }: { reportId: string }) {
  const t = useTranslations("Admin");
  const router = useRouter();
  const id = useId();
  const [status, setStatus] = useState<Decision>("actioned");
  const [note, setNote] = useState("");
  const [error, setError] = useState<AdminActionError | null>(null);
  const [pending, startTransition] = useTransition();

  const save = () => {
    setError(null);
    startTransition(async () => {
      const result = await decideReportAction({ reportId, status, note }).catch(() => null);
      if (result?.ok) {
        toast.success(t("reports.saved"));
        setNote("");
        router.refresh();
        return;
      }
      setError(result?.ok === false ? result.error : "failed");
    });
  };

  return (
    <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:items-end">
      <label className="flex flex-col gap-1 text-xs font-medium">
        {t("reports.decision")}
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as Decision)}
          className="h-11 rounded-lg border border-input bg-background px-3 text-sm"
        >
          {REPORT_DECISIONS.map((s) => (
            <option key={s} value={s}>
              {t(`reportStatus.${s}`)}
            </option>
          ))}
        </select>
      </label>
      <label
        htmlFor={`${id}-note`}
        className="flex min-w-0 flex-1 flex-col gap-1 text-xs font-medium"
      >
        {t("reports.note")}
        <Input
          id={`${id}-note`}
          value={note}
          maxLength={500}
          onChange={(e) => setNote(e.target.value)}
          className="h-11"
        />
      </label>
      <Button disabled={pending} onClick={save} className="h-11">
        {pending ? <Loader2 aria-hidden className="animate-spin" /> : null}
        {t("reports.save")}
      </Button>
      {error ? (
        <p role="alert" className="text-xs text-destructive-text sm:basis-full">
          {t(`review.error.${error}`)}
        </p>
      ) : null}
    </div>
  );
}
