"use client";
import { useActionState, useId } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { signInAdmin, signUpAdmin, type AdminAuthState } from "@/lib/auth/admin-auth-actions";
import { ADMIN_PASSWORD_MIN } from "@/lib/validation/admin-auth";
import { AdminField } from "./admin-field";
import { AdminFormMessage } from "./admin-form-message";

const idle: AdminAuthState = { status: "idle" };

/** Email + password form; `mode` picks sign-in or the one-time admin sign-up. */
export function AdminCredentialsForm({ mode }: { mode: "signin" | "signup" }) {
  const t = useTranslations("AdminAuth");
  const locale = useLocale();
  const id = useId();
  const [state, action, pending] = useActionState(
    mode === "signin" ? signInAdmin : signUpAdmin,
    idle,
  );
  const messageId = `${id}-msg`;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      <AdminField
        id={`${id}-email`}
        label={t("email")}
        name="email"
        type="email"
        autoComplete="email"
        required
        maxLength={254}
      />
      <AdminField
        id={`${id}-password`}
        label={t("password")}
        name="password"
        type="password"
        autoComplete={mode === "signin" ? "current-password" : "new-password"}
        required
        minLength={mode === "signup" ? ADMIN_PASSWORD_MIN : undefined}
        maxLength={72}
        hint={mode === "signup" ? t("passwordHint", { min: ADMIN_PASSWORD_MIN }) : undefined}
      />
      <AdminFormMessage id={messageId} state={state} />
      <Button
        type="submit"
        size="lg"
        disabled={pending}
        className="w-full rounded-none border-2 border-ink font-display text-base"
      >
        {mode === "signin"
          ? pending
            ? t("signingIn")
            : t("signIn")
          : pending
            ? t("creating")
            : t("createAccount")}
      </Button>
    </form>
  );
}
