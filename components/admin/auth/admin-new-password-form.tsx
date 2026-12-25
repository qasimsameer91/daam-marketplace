"use client";
import { useActionState, useId } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { setAdminNewPassword, type AdminAuthState } from "@/lib/auth/admin-auth-actions";
import { Link } from "@/lib/i18n/navigation";
import { ADMIN_PASSWORD_MIN } from "@/lib/validation/admin-auth";
import { AdminField } from "./admin-field";
import { AdminFormMessage } from "./admin-form-message";

const idle: AdminAuthState = { status: "idle" };

export function AdminNewPasswordForm() {
  const t = useTranslations("AdminAuth");
  const locale = useLocale();
  const id = useId();
  const [state, action, pending] = useActionState(setAdminNewPassword, idle);
  if (state.status === "password_updated") {
    return (
      <div className="space-y-4">
        <AdminFormMessage id={`${id}-msg`} state={state} />
        <Button asChild size="lg" className="w-full rounded-none border-2 border-ink font-display">
          <Link href="/admin-login">{t("continue")}</Link>
        </Button>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <AdminField
        id={`${id}-password`}
        label={t("newPassword")}
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={ADMIN_PASSWORD_MIN}
        maxLength={72}
        hint={t("passwordHint", { min: ADMIN_PASSWORD_MIN })}
      />
      <AdminField
        id={`${id}-confirm`}
        label={t("confirmPassword")}
        name="confirm"
        type="password"
        autoComplete="new-password"
        required
        minLength={ADMIN_PASSWORD_MIN}
        maxLength={72}
      />
      <AdminFormMessage id={`${id}-msg`} state={state} invalidKey="invalidNewPassword" />
      <Button
        type="submit"
        size="lg"
        disabled={pending}
        className="w-full rounded-none border-2 border-ink font-display text-base"
      >
        {pending ? t("saving") : t("savePassword")}
      </Button>
    </form>
  );
}
