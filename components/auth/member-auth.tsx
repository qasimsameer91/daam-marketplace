"use client";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { CheckCircle2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCountdown } from "@/hooks/use-countdown";
import {
  refreshAccountSession,
  signOutAccount,
  useAccountSession,
} from "@/lib/auth/account-session";
import {
  requestMemberPasswordReset,
  resendConfirmationEmail,
  sendEmailCode,
  signInWithEmailPassword,
  signUpWithEmailPassword,
  startGoogleSignIn,
  verifyEmailCode,
} from "@/lib/auth/member-auth-actions";
import type { MemberAuthErrorCode } from "@/lib/auth/member-auth-errors";
import { CHECKOUT_PATH, safeUserNext } from "@/lib/auth/user-redirect";
import { Link, useRouter } from "@/lib/i18n/navigation";
import type { AppLocale } from "@/lib/i18n/routing";
import { EMAIL_CODE_MAX, MEMBER_PASSWORD_MIN, cleanEmailCode } from "@/lib/validation/member-auth";
import { GoogleButton } from "./google-button";
import { OnboardingForm } from "./onboarding-form";

export type MemberAuthView = "signin" | "signup" | "code" | "forgot";

const NOTICES = ["link_invalid", "oauth_failed"] as const;
type Notice = (typeof NOTICES)[number];

/**
 * Real member sign-in (only rendered when `NEXT_PUBLIC_AUTH_MODE=real`): Google, email +
 * password (sign in / create account / forgot password) or a one-time email code. After the first
 * sign-in the member adds a name + city, then goes back to where they were heading (`?next=`,
 * allow-listed). The phone is only checked later, before the first listing.
 */
export function MemberAuth({ initialView = "signin" }: { initialView?: "signin" | "signup" }) {
  const m = useTranslations("MemberAuth");
  const t = useTranslations("Login");
  const u = useTranslations("UserAuth");
  const shell = useTranslations("Shell");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const params = useSearchParams();
  const next = safeUserNext(params.get("next"));
  const noticeParam = params.get("notice");
  // Sent here from the store checkout: make the account with an email code, then go back.
  const forCheckout = params.get("for") === "checkout" && next === CHECKOUT_PATH;
  const session = useAccountSession();
  const id = useId();
  const errorId = `${id}-error`;

  const [view, setView] = useState<MemberAuthView>(forCheckout ? "code" : initialView);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [codeSentTo, setCodeSentTo] = useState<string | null>(null);
  const [checkEmailFor, setCheckEmailFor] = useState<string | null>(null);
  const [resetSentTo, setResetSentTo] = useState<string | null>(null);
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState<Notice | null>(
    (NOTICES as readonly string[]).includes(noticeParam ?? "") ? (noticeParam as Notice) : null,
  );
  const [resendIn, startResendTimer] = useCountdown();
  const [waitIn, startWait] = useCountdown();
  const [pending, startTransition] = useTransition();
  const [googleBusy, setGoogleBusy] = useState(false);
  const [justSignedIn, setJustSignedIn] = useState(false);
  const codeRef = useRef<HTMLInputElement>(null);

  const showError = (failure: MemberAuthErrorCode, retryIn?: number) => {
    if (retryIn) startWait(retryIn);
    setError(m(`errors.${failure}`, { seconds: retryIn ?? 0, min: MEMBER_PASSWORD_MIN }));
  };

  const switchView = (to: MemberAuthView) => {
    setView(to);
    setError("");
    setStatus("");
    setNotice(null);
    setNeedsConfirm(false);
    setCheckEmailFor(null);
    setResetSentTo(null);
    setCodeSentTo(null);
    setCode("");
    setPassword("");
  };

  // Signed in and nothing left to fill → go on to where they were heading.
  const complete = session.status === "signed_in" && !session.needsOnboarding;
  useEffect(() => {
    if (complete && justSignedIn) router.replace(next);
  }, [complete, justSignedIn, next, router]);

  useEffect(() => {
    if (codeSentTo) codeRef.current?.focus();
  }, [codeSentTo]);

  const afterSignIn = async () => {
    setJustSignedIn(true);
    setPassword("");
    setCode("");
    await refreshAccountSession();
    router.refresh();
  };

  const google = () => {
    setError("");
    setNotice(null);
    setGoogleBusy(true);
    void startGoogleSignIn({ locale, next })
      .then((result) => {
        if (!result.ok) {
          setGoogleBusy(false);
          return showError(result.error, result.retryIn);
        }
        window.location.assign(result.data.url);
      })
      .catch(() => {
        setGoogleBusy(false);
        showError("unreachable");
      });
  };

  const submit = () => {
    setError("");
    setStatus("");
    setNotice(null);
    startTransition(async () => {
      if (view === "signin") {
        const result = await signInWithEmailPassword({ email, password });
        if (!result.ok) {
          setNeedsConfirm(result.error === "not_confirmed");
          return showError(result.error, result.retryIn);
        }
        await afterSignIn();
      } else if (view === "signup") {
        const result = await signUpWithEmailPassword({ email, password, locale, next });
        if (!result.ok) return showError(result.error, result.retryIn);
        if (result.data.status === "signed_in") return afterSignIn();
        setPassword("");
        setCheckEmailFor(email.trim());
      } else if (view === "forgot") {
        const result = await requestMemberPasswordReset({ email, locale });
        if (!result.ok) return showError(result.error, result.retryIn);
        setResetSentTo(email.trim());
      } else if (!codeSentTo) {
        const result = await sendEmailCode({ email, locale, next });
        if (!result.ok) return showError(result.error, result.retryIn);
        setCodeSentTo(email.trim());
        setCode("");
        startResendTimer(result.data.resendIn);
      } else {
        const result = await verifyEmailCode({ email: codeSentTo, code });
        if (!result.ok) {
          if (result.error === "code_wrong") setCode("");
          return showError(result.error, result.retryIn);
        }
        await afterSignIn();
      }
    });
  };

  const resendCode = () => {
    if (!codeSentTo) return;
    setError("");
    startTransition(async () => {
      const result = await sendEmailCode({ email: codeSentTo, locale, next });
      if (!result.ok) return showError(result.error, result.retryIn);
      startResendTimer(result.data.resendIn);
      setStatus(m("codeResent"));
    });
  };

  const resendConfirmation = (target: string) => {
    setError("");
    setStatus("");
    startTransition(async () => {
      const result = await resendConfirmationEmail({ email: target, locale, next });
      if (!result.ok) return showError(result.error, result.retryIn);
      startResendTimer(result.data.resendIn);
      setStatus(m("confirmationResent"));
    });
  };

  if (session.status === "loading" || session.status === "demo") {
    return (
      <div className="space-y-6" aria-busy="true">
        <h1 className="text-3xl font-semibold">{m("signInTitle")}</h1>
        <div role="status" aria-label={u("checkingSession")} className="space-y-4">
          <Skeleton className="h-11 w-full rounded-button" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-button" />
        </div>
      </div>
    );
  }

  if (session.status === "signed_in") {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold">
          {session.needsOnboarding ? m("welcomeTitle") : m("signInTitle")}
        </h1>
        {session.needsOnboarding ? (
          <OnboardingForm
            initialName={session.displayName || session.suggestedName}
            initialCityId={session.cityId}
            onDone={() => setJustSignedIn(true)}
          />
        ) : (
          <div className="space-y-5">
            <p role="status" className="flex items-start gap-2">
              <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-success-ink" />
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
                switchView("signin");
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

  const checkoutCode = forCheckout && view === "code";
  const title = checkoutCode
    ? m("checkoutTitle")
    : view === "signup"
      ? m("signUpTitle")
      : view === "code"
        ? m("codeTitle")
        : view === "forgot"
          ? m("forgotTitle")
          : m("signInTitle");

  // "Check your email" after creating an account (confirmation required) or asking for a reset.
  const sentTo = checkEmailFor ?? resetSentTo;
  if (sentTo) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold">{m("checkEmailTitle")}</h1>
        <div role="status" className="flex items-start gap-3 rounded-card border border-border p-4">
          <MailCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
          <p className="text-sm">
            {checkEmailFor
              ? m("checkEmailBody", { email: `\u2068${sentTo}\u2069` })
              : m("resetSentBody", { email: `\u2068${sentTo}\u2069` })}
          </p>
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive-text">
            {error}
          </p>
        )}
        {status && !error && (
          <p role="status" className="text-sm text-muted-foreground">
            {status}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {checkEmailFor && (
            <Button
              type="button"
              variant="outline"
              disabled={pending || Math.max(resendIn, waitIn) > 0}
              onClick={() => resendConfirmation(checkEmailFor)}
            >
              {Math.max(resendIn, waitIn) > 0
                ? m("resendIn", { seconds: Math.max(resendIn, waitIn) })
                : m("resendConfirmation")}
            </Button>
          )}
          <Button type="button" variant="ghost" onClick={() => switchView("signin")}>
            {m("backToSignIn")}
          </Button>
        </div>
      </div>
    );
  }

  const passwordField = view === "signin" || view === "signup";
  const submitLabel = pending
    ? m("working")
    : view === "signup"
      ? m("signUp")
      : view === "forgot"
        ? m("sendResetLink")
        : view === "code"
          ? codeSentTo
            ? forCheckout
              ? m("checkoutVerify")
              : m("verifyCode")
            : m("sendCode")
          : m("signIn");
  const describedBy = error ? errorId : undefined;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">{title}</h1>
        <p className="text-sm text-muted-foreground">
          {view === "forgot" ? m("forgotIntro") : checkoutCode ? m("checkoutIntro") : m("intro")}
        </p>
      </div>

      {notice && (
        <p role="status" className="rounded-card border border-border bg-warning p-3 text-sm">
          {m(`notices.${notice}`)}
        </p>
      )}

      {view !== "forgot" && (
        <>
          <GoogleButton
            label={m("google")}
            busyLabel={m("googleWorking")}
            busy={googleBusy}
            disabled={pending}
            onClick={google}
          />
          <div className="flex items-center gap-3 text-xs text-muted-foreground" aria-hidden>
            <span className="h-px flex-1 bg-border" />
            {m("or")}
            <span className="h-px flex-1 bg-border" />
          </div>
        </>
      )}

      <form
        className="space-y-5"
        noValidate
        aria-busy={pending}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {codeSentTo ? (
          <>
            <p role="status" className="text-sm">
              {m("codeSentBody", { email: `\u2068${codeSentTo}\u2069` })}
            </p>
            <div className="space-y-2">
              <label htmlFor={`${id}-code`} className="block text-sm">
                {m("codeLabel")}
              </label>
              <Input
                id={`${id}-code`}
                ref={codeRef}
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                value={code}
                onChange={(e) => setCode(cleanEmailCode(e.target.value))}
                maxLength={EMAIL_CODE_MAX + 6}
                dir="ltr"
                className="font-mono tracking-widest"
                aria-invalid={!!error}
                aria-describedby={describedBy}
              />
            </div>
          </>
        ) : (
          <div className="space-y-2">
            <label htmlFor={`${id}-email`} className="block text-sm">
              {m("email")}
            </label>
            <Input
              id={`${id}-email`}
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={m("emailPlaceholder")}
              maxLength={254}
              dir="ltr"
              className="text-start rtl:text-end"
              aria-invalid={!!error}
              aria-describedby={describedBy}
            />
          </div>
        )}

        {passwordField && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor={`${id}-password`} className="block text-sm">
                {m("password")}
              </label>
              {view === "signin" && (
                <Button
                  type="button"
                  variant="link"
                  className="text-sm"
                  onClick={() => switchView("forgot")}
                >
                  {m("forgotLink")}
                </Button>
              )}
            </div>
            <Input
              id={`${id}-password`}
              type="password"
              autoComplete={view === "signup" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              maxLength={72}
              dir="ltr"
              aria-invalid={!!error}
              aria-describedby={
                [view === "signup" ? `${id}-password-help` : "", describedBy ?? ""]
                  .filter(Boolean)
                  .join(" ") || undefined
              }
            />
            {view === "signup" && (
              <p id={`${id}-password-help`} className="text-xs text-muted-foreground">
                {m("newPasswordHelp", { min: MEMBER_PASSWORD_MIN })}
              </p>
            )}
          </div>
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
          disabled={pending || googleBusy || (!codeSentTo && waitIn > 0)}
        >
          {submitLabel}
        </Button>

        {needsConfirm && view === "signin" && (
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={pending || Math.max(resendIn, waitIn) > 0}
            onClick={() => resendConfirmation(email)}
          >
            {Math.max(resendIn, waitIn) > 0
              ? m("resendIn", { seconds: Math.max(resendIn, waitIn) })
              : m("resendConfirmation")}
          </Button>
        )}

        {codeSentTo && (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="ghost"
              disabled={pending}
              onClick={() => {
                setCodeSentTo(null);
                setCode("");
                setError("");
                setStatus("");
              }}
            >
              {m("changeEmail")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={pending || Math.max(resendIn, waitIn) > 0}
              onClick={resendCode}
            >
              {Math.max(resendIn, waitIn) > 0
                ? m("resendIn", { seconds: Math.max(resendIn, waitIn) })
                : m("resendCode")}
            </Button>
          </div>
        )}
        {!codeSentTo && waitIn > 0 && (
          <p className="text-sm text-muted-foreground">
            {m("waitBeforeRetry", { seconds: waitIn })}
          </p>
        )}
      </form>

      <div className="flex flex-col items-start gap-1 text-sm">
        {view === "signin" && (
          <>
            <Button type="button" variant="link" onClick={() => switchView("code")}>
              {m("useCode")}
            </Button>
            <Button type="button" variant="link" onClick={() => switchView("signup")}>
              {m("toSignUp")}
            </Button>
          </>
        )}
        {view === "signup" && (
          <Button type="button" variant="link" onClick={() => switchView("signin")}>
            {m("toSignIn")}
          </Button>
        )}
        {(view === "code" || view === "forgot") && (
          <Button type="button" variant="link" onClick={() => switchView("signin")}>
            {m("backToSignIn")}
          </Button>
        )}
      </div>

      <p className="text-xs text-muted-foreground">{t("terms")}</p>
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
