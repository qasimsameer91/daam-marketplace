"use client";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCountdown } from "@/hooks/use-countdown";
import {
  refreshAccountSession,
  signOutAccount,
  useAccountSession,
} from "@/lib/auth/account-session";
import { cleanOtp, isCompleteOtp, OTP_LENGTH, parseLoginPhone } from "@/lib/auth/phone-login";
import { sendPhoneCode, verifyPhoneCode } from "@/lib/auth/user-auth-actions";
import type { UserAuthErrorCode } from "@/lib/auth/user-auth-errors";
import { safeUserNext } from "@/lib/auth/user-redirect";
import { formatPakistaniMobile } from "@/lib/domain/phone";
import { Link, useRouter } from "@/lib/i18n/navigation";
import { OnboardingForm } from "./onboarding-form";

/**
 * Real phone sign-in (only rendered when `NEXT_PUBLIC_AUTH_MODE=real`): number → SMS code →
 * name + city on the first sign-in → back to where the member was going (`?next=`, allow-listed).
 */
export function RealLoginForm() {
  const t = useTranslations("Login");
  const u = useTranslations("UserAuth");
  const shell = useTranslations("Shell");
  const router = useRouter();
  const next = safeUserNext(useSearchParams().get("next"));
  const session = useAccountSession();
  const id = useId();
  const errorId = `${id}-error`;

  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [e164, setE164] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  // resendIn: normal gap after a code was sent; waitIn: Supabase said "too many requests".
  const [resendIn, startResendTimer] = useCountdown();
  const [waitIn, startWait] = useCountdown();
  const [pending, startTransition] = useTransition();
  const [justSignedIn, setJustSignedIn] = useState(false);
  const codeRef = useRef<HTMLInputElement>(null);

  const showError = (code: UserAuthErrorCode, retryIn?: number) => {
    if (retryIn) startWait(retryIn);
    setError(u(`errors.${code}`, { seconds: retryIn ?? 0, min: 2, max: 40 }));
  };

  // Signed in and nothing left to fill → go on to where they were heading.
  const complete = session.status === "signed_in" && !session.needsOnboarding;
  useEffect(() => {
    if (complete && justSignedIn) router.replace(next);
  }, [complete, justSignedIn, next, router]);

  useEffect(() => {
    if (step === "code") codeRef.current?.focus();
  }, [step]);

  const send = (target?: string) => {
    setError("");
    setStatus("");
    const normalised = target ?? parseLoginPhone(phone);
    if (!normalised) return setError(t("phoneInvalid"));
    startTransition(async () => {
      const result = await sendPhoneCode({ phone: normalised });
      if (!result.ok) return showError(result.error, result.retryIn);
      setE164(normalised);
      setStep("code");
      setCode("");
      startResendTimer(result.data.resendIn);
      setStatus(u("codeSent"));
    });
  };

  const verify = () => {
    setError("");
    if (!e164) return setStep("phone");
    if (!isCompleteOtp(code)) return setError(t("otpInvalid"));
    startTransition(async () => {
      const result = await verifyPhoneCode({ phone: e164, code });
      if (!result.ok) {
        if (result.error === "code_wrong") setCode("");
        return showError(result.error, result.retryIn);
      }
      setJustSignedIn(true);
      setCode("");
      await refreshAccountSession();
      router.refresh();
    });
  };

  if (session.status === "loading" || session.status === "demo") {
    return (
      <div className="space-y-6" aria-busy="true">
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <div role="status" aria-label={u("checkingSession")} className="space-y-4">
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-button" />
        </div>
      </div>
    );
  }

  if (session.status === "signed_in") {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        {session.needsOnboarding ? (
          <OnboardingForm
            initialName={session.displayName}
            initialCityId={session.cityId}
            onDone={() => setJustSignedIn(true)}
          />
        ) : (
          <div className="space-y-5">
            <p role="status" className="flex items-start gap-2">
              <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-success" />
              <span>{u("signedInAs", { name: session.displayName })}</span>
            </p>
            <Button asChild className="w-full">
              <Link href={next}>{u("continue")}</Link>
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setJustSignedIn(false);
                setStep("phone");
                setPhone("");
                void signOutAccount().then(() => router.refresh());
              }}
            >
              {u("signOut")}
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("intro")}</p>
      </div>
      <form
        className="space-y-5"
        noValidate
        aria-busy={pending}
        onSubmit={(e) => {
          e.preventDefault();
          if (step === "phone") send();
          else verify();
        }}
      >
        {step === "phone" ? (
          <label className="block space-y-2">
            <span>{t("phone")}</span>
            <Input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t("phonePlaceholder")}
              maxLength={24}
              dir="ltr"
              className="text-start rtl:text-end"
              aria-invalid={!!error}
              aria-describedby={error ? errorId : undefined}
            />
          </label>
        ) : (
          <>
            <div className="space-y-1">
              <h2 className="text-xl font-semibold">{t("otpTitle")}</h2>
              <p className="text-sm text-muted-foreground">
                {/* FSI…PDI keeps the number's digit groups in order inside Urdu text. */}
                {t("otpBody", { phone: `\u2068${e164 ? formatPakistaniMobile(e164) : ""}\u2069` })}
              </p>
            </div>
            <label className="block space-y-2">
              <span>{t("otpLabel")}</span>
              <Input
                ref={codeRef}
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                value={code}
                onChange={(e) => setCode(cleanOtp(e.target.value))}
                maxLength={OTP_LENGTH + 6}
                dir="ltr"
                className="font-mono tracking-widest"
                aria-invalid={!!error}
                aria-describedby={error ? errorId : undefined}
              />
            </label>
          </>
        )}
        {error && (
          <p id={errorId} role="alert" className="text-sm text-destructive-text">
            {error}
          </p>
        )}
        {status && !error && (
          <p role="status" className="text-sm text-muted-foreground">
            {status}
          </p>
        )}
        <Button
          type="submit"
          className="w-full"
          disabled={pending || (step === "phone" && waitIn > 0)}
        >
          {pending ? u("working") : step === "phone" ? t("sendCode") : t("verify")}
        </Button>
        {step === "code" && (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="ghost"
              disabled={pending}
              onClick={() => {
                setStep("phone");
                setCode("");
                setError("");
                setStatus("");
              }}
            >
              {t("changeNumber")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={pending || Math.max(resendIn, waitIn) > 0}
              onClick={() => send(e164 ?? undefined)}
            >
              {Math.max(resendIn, waitIn) > 0
                ? t("resendIn", { seconds: Math.max(resendIn, waitIn) })
                : t("resend")}
            </Button>
          </div>
        )}
        {step === "phone" && waitIn > 0 && (
          <p className="text-sm text-muted-foreground">
            {u("waitBeforeRetry", { seconds: waitIn })}
          </p>
        )}
        <p className="text-xs text-muted-foreground">{t("terms")}</p>
      </form>
      <div className="flex flex-wrap gap-4 text-sm">
        <Link href="/terms" className="underline">
          {shell("terms")}
        </Link>
        <Link href="/privacy" className="underline">
          {shell("privacy")}
        </Link>
      </div>
    </div>
  );
}
