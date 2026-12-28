"use client";
import { CircleAlert, MailCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import type { AdminAuthState } from "@/lib/auth/admin-auth-actions";

/** Status line under an admin auth form: icon + text, never colour alone. */
export function AdminFormMessage({
  id,
  state,
  invalidKey = "invalid",
}: {
  id: string;
  state: AdminAuthState;
  invalidKey?: "invalid" | "invalidNewPassword";
}) {
  const t = useTranslations("AdminAuth");
  if (state.status === "idle") return null;
  if (state.status === "error") {
    const key = state.code === "invalid" ? invalidKey : state.code;
    return (
      <p
        id={id}
        role="alert"
        className="flex items-start gap-2 border border-border bg-danger p-3 text-sm font-medium text-danger-ink"
      >
        <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
        {t(`errors.${key}`)}
      </p>
    );
  }
  const text =
    state.status === "check_email"
      ? t("checkEmail")
      : state.status === "reset_sent"
        ? t("resetSent")
        : t("passwordUpdated");
  return (
    <p
      id={id}
      role="status"
      className="flex items-start gap-2 border border-border bg-success p-3 text-sm font-medium text-success-ink"
    >
      <MailCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
      {text}
    </p>
  );
}
