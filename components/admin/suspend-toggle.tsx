"use client";

import { Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { setMemberSuspendedAction, type AdminActionError } from "@/lib/admin/actions";
import { useRouter } from "@/lib/i18n/navigation";

/** Suspend (with a reason) or lift a suspension. Admins and yourself can't be suspended. */
export function SuspendToggle({
  userId,
  name,
  suspended,
}: {
  userId: string;
  name: string;
  suspended: boolean;
}) {
  const t = useTranslations("Admin");
  const router = useRouter();
  const id = useId();
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<AdminActionError | "reason" | null>(null);
  const [pending, startTransition] = useTransition();

  const run = (next: boolean) => {
    if (next && reason.trim().length < 3) {
      setError("reason");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await setMemberSuspendedAction({ userId, suspended: next, reason }).catch(
        () => null,
      );
      if (result?.ok) {
        toast.success(
          next ? t("members.suspendedToast", { name }) : t("members.restoredToast", { name }),
        );
        setAsking(false);
        setReason("");
        router.refresh();
        return;
      }
      setError(result?.ok === false ? result.error : "failed");
    });
  };

  if (suspended) {
    return (
      <div className="flex flex-col items-end gap-1">
        <Button size="sm" variant="outline" disabled={pending} onClick={() => run(false)}>
          {pending ? <Loader2 aria-hidden className="animate-spin" /> : <ShieldCheck aria-hidden />}
          {t("members.restore")}
        </Button>
        {error ? (
          <p role="alert" className="text-xs text-destructive-text">
            {t(`review.error.${error}`)}
          </p>
        ) : null}
      </div>
    );
  }
  return (
    <div className="flex flex-col items-stretch gap-1.5 sm:items-end">
      {asking ? (
        <>
          <label htmlFor={`${id}-reason`} className="sr-only">
            {t("members.reasonLabel")}
          </label>
          <Input
            id={`${id}-reason`}
            value={reason}
            maxLength={500}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t("members.reasonLabel")}
            aria-invalid={error === "reason" || undefined}
            className="h-11 min-w-0 sm:w-56"
          />
          <div className="flex gap-2">
            <Button size="sm" variant="destructive" disabled={pending} onClick={() => run(true)}>
              {pending ? (
                <Loader2 aria-hidden className="animate-spin" />
              ) : (
                <ShieldAlert aria-hidden />
              )}
              {t("members.confirmSuspend")}
            </Button>
            <Button size="sm" variant="ghost" disabled={pending} onClick={() => setAsking(false)}>
              {t("review.cancel")}
            </Button>
          </div>
        </>
      ) : (
        <Button size="sm" variant="outline" onClick={() => setAsking(true)}>
          <ShieldAlert aria-hidden />
          {t("members.suspend")}
        </Button>
      )}
      {error ? (
        <p role="alert" className="text-xs text-destructive-text">
          {t(`review.error.${error}`)}
        </p>
      ) : null}
    </div>
  );
}
