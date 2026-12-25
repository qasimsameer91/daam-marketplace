"use client";
import { ShieldCheck } from "lucide-react";
import { useActionState, useId } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { claimDaamAdmin, type AdminAuthState } from "@/lib/auth/admin-auth-actions";
import { AdminFormMessage } from "./admin-form-message";

const idle: AdminAuthState = { status: "idle" };

export function AdminClaimForm() {
  const t = useTranslations("AdminAuth");
  const locale = useLocale();
  const id = useId();
  const [state, action, pending] = useActionState(claimDaamAdmin, idle);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <AdminFormMessage id={`${id}-msg`} state={state} />
      <Button
        type="submit"
        size="lg"
        disabled={pending}
        className="w-full rounded-none border-2 border-ink font-display text-base whitespace-normal"
      >
        <ShieldCheck aria-hidden />
        {pending ? t("claiming") : t("claimButton")}
      </Button>
    </form>
  );
}
