"use client";
import { useActionState, useId } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { requestAdminPasswordReset, type AdminAuthState } from "@/lib/auth/admin-auth-actions";
import { AdminField } from "./admin-field";
import { AdminFormMessage } from "./admin-form-message";

const idle: AdminAuthState = { status: "idle" };

export function AdminForgotForm() {
  const t = useTranslations("AdminAuth");
  const locale = useLocale();
  const id = useId();
  const [state, action, pending] = useActionState(requestAdminPasswordReset, idle);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <h2 className="font-display text-xl font-bold">{t("forgotTitle")}</h2>
      <p className="text-sm text-muted-foreground">{t("forgotBody")}</p>
      <AdminField
        id={`${id}-email`}
        label={t("email")}
        name="email"
        type="email"
        autoComplete="email"
        required
        maxLength={254}
      />
      <AdminFormMessage id={`${id}-msg`} state={state} />
      <Button
        type="submit"
        size="lg"
        disabled={pending}
        className="w-full rounded-none border-2 border-ink font-display text-base"
      >
        {pending ? t("sending") : t("sendReset")}
      </Button>
    </form>
  );
}
