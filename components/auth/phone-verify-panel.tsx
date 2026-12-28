"use client";
import { useEffect, useId, useRef, useState, useTransition, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCountdown } from "@/hooks/use-countdown";
import { refreshAccountSession } from "@/lib/auth/account-session";
import { cleanOtp, isCompleteOtp, OTP_LENGTH, parseLoginPhone } from "@/lib/auth/phone-login";
import { sendPhoneVerifyCode, verifyPhoneVerifyCode } from "@/lib/auth/user-auth-actions";
import type { UserAuthErrorCode } from "@/lib/auth/user-auth-errors";
import { formatPakistaniMobile } from "@/lib/domain/phone";

/**
 * "Verify your phone to post": a signed-in member (Google / email) confirms a Pakistani mobile
 * with an SMS code (Supabase phone_change); the server then creates their profile. Only shown with
 * `NEXT_PUBLIC_PHONE_VERIFY=on`. Lives inside the sell wizard's <form>, so it has no form of its
 * own: Enter in its fields runs its own step instead of submitting the wizard.
 */
export function PhoneVerifyPanel({ onVerified }: { onVerified: () => void }) {
  const p = useTranslations("PhoneVerify");
  const u = useTranslations("UserAuth");
  const id = useId();
  const errorId = `${id}-error`;
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [e164, setE164] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [resendIn, startResendTimer] = useCountdown();
  const [waitIn, startWait] = useCountdown();
  const [pending, startTransition] = useTransition();
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step === "code") codeRef.current?.focus();
  }, [step]);

  const showError = (failure: UserAuthErrorCode, retryIn?: number) => {
    if (retryIn) startWait(retryIn);
    setError(u(`errors.${failure}`, { seconds: retryIn ?? 0, min: 2, max: 40 }));
  };

  const done = async () => {
    setStatus(p("verified"));
    await refreshAccountSession();
    onVerified();
  };

  const send = (target?: string) => {
    setError("");
    setStatus("");
    const normalised = target ?? parseLoginPhone(phone);
    if (!normalised) return setError(u("errors.invalid_phone"));
    startTransition(async () => {
      const result = await sendPhoneVerifyCode({ phone: normalised });
      if (!result.ok) return showError(result.error, result.retryIn);
      if (result.data.status === "verified") return done();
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
    if (!isCompleteOtp(code)) return setError(u("errors.invalid_code"));
    startTransition(async () => {
      const result = await verifyPhoneVerifyCode({ phone: e164, code });
      if (!result.ok) {
        if (result.error === "code_wrong") setCode("");
        return showError(result.error, result.retryIn);
      }
      setCode("");
      await done();
    });
  };

  const onEnter = (run: () => void) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    e.stopPropagation();
    if (!pending) run();
  };

  const wait = Math.max(resendIn, waitIn);

  return (
    <section
      aria-labelledby={`${id}-title`}
      aria-busy={pending}
      className="space-y-4 rounded-card border border-border bg-card p-4 md:p-5"
    >
      <div className="flex items-start gap-3">
        <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
        <div className="space-y-1">
          <h3 id={`${id}-title`} className="font-semibold">
            {p("title")}
          </h3>
          <p className="text-sm text-muted-foreground">{p("body")}</p>
        </div>
      </div>

      {step === "phone" ? (
        <div className="space-y-2">
          <label htmlFor={`${id}-phone`} className="block text-sm">
            {p("phone")}
          </label>
          <Input
            id={`${id}-phone`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onKeyDown={onEnter(() => send())}
            placeholder={p("phonePlaceholder")}
            maxLength={24}
            dir="ltr"
            className="text-start rtl:text-end"
            aria-invalid={!!error}
            aria-describedby={error ? errorId : undefined}
          />
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-sm">
            {/* FSI…PDI keeps the number's digit groups in order inside Urdu text. */}
            {p("codeBody", { phone: `\u2068${e164 ? formatPakistaniMobile(e164) : ""}\u2069` })}
          </p>
          <label htmlFor={`${id}-code`} className="block text-sm">
            {p("codeLabel")}
          </label>
          <Input
            id={`${id}-code`}
            ref={codeRef}
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            value={code}
            onChange={(e) => setCode(cleanOtp(e.target.value))}
            onKeyDown={onEnter(verify)}
            maxLength={OTP_LENGTH + 6}
            dir="ltr"
            className="font-mono tracking-widest"
            aria-invalid={!!error}
            aria-describedby={error ? errorId : undefined}
          />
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

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={pending || (step === "phone" && waitIn > 0)}
          onClick={() => (step === "phone" ? send() : verify())}
        >
          {pending ? u("working") : step === "phone" ? p("sendCode") : p("verify")}
        </Button>
        {step === "code" && (
          <>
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
              {p("changeNumber")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={pending || wait > 0}
              onClick={() => send(e164 ?? undefined)}
            >
              {wait > 0 ? p("resendIn", { seconds: wait }) : p("resend")}
            </Button>
          </>
        )}
      </div>
      {step === "phone" && waitIn > 0 && (
        <p className="text-sm text-muted-foreground">{u("waitBeforeRetry", { seconds: waitIn })}</p>
      )}
    </section>
  );
}
