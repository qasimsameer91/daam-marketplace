"use client";
import { useId, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { refreshAccountSession } from "@/lib/auth/account-session";
import { setMemberNewPassword } from "@/lib/auth/member-auth-actions";
import { Link } from "@/lib/i18n/navigation";
import { MEMBER_PASSWORD_MAX, MEMBER_PASSWORD_MIN } from "@/lib/validation/member-auth";

/** Member "choose a new password" form, on the page the reset email leads to. */
export function MemberNewPasswordForm() {
  const m = useTranslations("MemberAuth");
  const id = useId();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();
  const errorId = `${id}-error`;

  if (saved) {
    return (
      <div className="space-y-5">
        <p role="status" className="flex items-start gap-2">
          <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-success-ink" />
          <span>{m("passwordSaved")}</span>
        </p>
        <Button asChild className="w-full">
          <Link href="/dashboard">{m("continue")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <form
      className="space-y-5"
      noValidate
      aria-busy={pending}
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        startTransition(async () => {
          const result = await setMemberNewPassword({ password, confirm });
          if (!result.ok) {
            setError(m(`errors.${result.error}`, { seconds: 0, min: MEMBER_PASSWORD_MIN }));
            return;
          }
          setPassword("");
          setConfirm("");
          setSaved(true);
          await refreshAccountSession();
        });
      }}
    >
      <div className="space-y-2">
        <label htmlFor={`${id}-password`} className="block text-sm">
          {m("newPassword")}
        </label>
        <Input
          id={`${id}-password`}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          maxLength={MEMBER_PASSWORD_MAX}
          dir="ltr"
          aria-invalid={!!error}
          aria-describedby={`${id}-help${error ? ` ${errorId}` : ""}`}
        />
        <p id={`${id}-help`} className="text-xs text-muted-foreground">
          {m("newPasswordHelp", { min: MEMBER_PASSWORD_MIN })}
        </p>
      </div>
      <div className="space-y-2">
        <label htmlFor={`${id}-confirm`} className="block text-sm">
          {m("confirmPassword")}
        </label>
        <Input
          id={`${id}-confirm`}
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          maxLength={MEMBER_PASSWORD_MAX}
          dir="ltr"
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
        />
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-destructive-text">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? m("working") : m("savePassword")}
      </Button>
    </form>
  );
}
