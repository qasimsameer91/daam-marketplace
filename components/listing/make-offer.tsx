"use client";

import { HandCoins, Info, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAccountSession } from "@/lib/auth/account-session";
import { offerChips, offerPercentBelow, validateOffer, type OfferError } from "@/lib/domain/offer";
import { formatPKR, PRICE_MAX_PKR, PRICE_MIN_PKR } from "@/lib/domain/pricing";
import { Link, useRouter } from "@/lib/i18n/navigation";
import { savePendingOffer } from "@/lib/listings/offer-thread";
import { cn } from "@/lib/utils";

interface MakeOfferProps {
  /** `/messages/<threadId>`: the preview chat for this listing. */
  threadId: string;
  model: string;
  askingPkr: number;
  negotiable: boolean;
  /** Offers go through chat: off when the seller turned chat off. */
  chatEnabled: boolean;
  /** `bar`: full-width row in the mobile sticky contact bar. */
  variant?: "inline" | "bar";
  className?: string;
}

/**
 * "Make an offer" on a marketplace listing (plan §8: an offer is a chat message of kind `offer`).
 * Real chat is not built yet, so Send opens the preview chat for this listing with the offer added
 * there; nothing is sent and the seller is not notified. With real sign-in on, a signed-out buyer
 * gets the sign-in prompt first and the offer waits in this tab until they come back.
 */
export function MakeOffer({
  threadId,
  model,
  askingPkr,
  negotiable,
  chatEnabled,
  variant = "inline",
  className,
}: MakeOfferProps) {
  const t = useTranslations("Offer");
  const router = useRouter();
  const session = useAccountSession();
  const fieldId = useId();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<OfferError | null>(null);
  const [sending, setSending] = useState(false);
  const [loginFor, setLoginFor] = useState<number | null>(null);

  const chips = offerChips(askingPkr);
  const checked = validateOffer(amount, askingPkr);
  const below = checked.ok ? offerPercentBelow(checked.amount, askingPkr) : null;
  const checkingSession = session.status === "loading";
  const chatPath = `/messages/${threadId}`;
  const bar = variant === "bar";

  const errorText = (e: OfferError) =>
    e === "range"
      ? t("errors.range", { min: formatPKR(PRICE_MIN_PKR), max: formatPKR(PRICE_MAX_PKR) })
      : e === "above_asking"
        ? t("errors.above_asking", { price: formatPKR(askingPkr) })
        : t(`errors.${e}`);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setError(null);
      setSending(false);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending || checkingSession) return;
    const result = validateOffer(amount, askingPkr);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    savePendingOffer(threadId, result.amount);
    if (session.status === "signed_out") {
      // Same gate as Chat: sign in first. The offer waits in this tab and opens in the chat after.
      setOpen(false);
      setLoginFor(result.amount);
      return;
    }
    setSending(true);
    router.push(chatPath);
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={!chatEnabled}
        title={chatEnabled ? undefined : t("chatOff")}
        onClick={() => setOpen(true)}
        className={cn("w-full bg-sand hover:bg-mist", bar && "min-w-0", className)}
      >
        <HandCoins aria-hidden />
        <span className="truncate">{t("button")}</span>
        {!chatEnabled ? <span className="sr-only">({t("chatOff")})</span> : null}
      </Button>

      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("title")}</DialogTitle>
            <DialogDescription>{t("description", { model })}</DialogDescription>
          </DialogHeader>

          <form noValidate onSubmit={submit} className="flex flex-col gap-4">
            <p className="flex items-baseline justify-between gap-3 rounded-xl bg-sand px-3 py-2">
              <span className="text-muted-foreground">{t("asking")}</span>
              <bdi dir="ltr" className="font-mono text-base font-semibold text-ink">
                {formatPKR(askingPkr)}
              </bdi>
            </p>

            <div className="flex flex-col gap-1.5">
              <label htmlFor={fieldId} className="font-medium">
                {t("amountLabel")}
              </label>
              <Input
                id={fieldId}
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (error) setError(null);
                }}
                inputMode="numeric"
                autoComplete="off"
                dir="ltr"
                maxLength={20}
                placeholder={t("amountPlaceholder")}
                aria-invalid={error !== null}
                aria-describedby={`${fieldId}-hint ${fieldId}-error`}
                className="h-11 font-mono text-base"
              />
              <p id={`${fieldId}-hint`} className="text-xs text-muted-foreground">
                {checked.ok ? (
                  <>
                    <bdi dir="ltr" className="font-mono">
                      {formatPKR(checked.amount)}
                    </bdi>
                    {" · "}
                    {below ? t("percentBelow", { percent: below }) : t("atAsking")}
                  </>
                ) : (
                  t("amountHint")
                )}
              </p>
              <p
                id={`${fieldId}-error`}
                role="alert"
                className={cn("text-sm text-destructive-text", !error && "sr-only")}
              >
                {error ? errorText(error) : null}
              </p>
            </div>

            {chips.length > 0 ? (
              <div role="group" aria-label={t("chipsLabel")} className="flex flex-wrap gap-2">
                {chips.map((chip) => {
                  const picked = checked.ok && checked.amount === chip.amount;
                  return (
                    <button
                      key={chip.percent}
                      type="button"
                      aria-pressed={picked}
                      onClick={() => {
                        setAmount(String(chip.amount));
                        setError(null);
                      }}
                      className={cn(
                        "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition-[transform,opacity] duration-(--duration-fast) ease-standard active:scale-[0.98] reduced-motion:active:scale-100",
                        picked
                          ? "border-ink bg-ink text-paper"
                          : "border-border bg-surface text-ink hover:bg-muted",
                      )}
                    >
                      <bdi dir="ltr" className="font-mono font-semibold">
                        {formatPKR(chip.amount)}
                      </bdi>
                      <span className={cn(picked ? "text-paper/80" : "text-muted-foreground")}>
                        {t("chip", { percent: 100 - chip.percent })}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}

            {!negotiable ? (
              <p className="text-sm text-muted-foreground">{t("fixedPrice")}</p>
            ) : null}

            <p className="flex items-start gap-2 rounded-xl border border-border px-3 py-2 text-xs text-muted-foreground">
              <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span>{t("previewNote")}</span>
            </p>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {t("cancel")}
              </Button>
              <Button type="submit" disabled={sending || checkingSession} aria-busy={sending}>
                {sending || checkingSession ? (
                  <LoaderCircle aria-hidden className="animate-spin reduced-motion:animate-none" />
                ) : (
                  <HandCoins aria-hidden />
                )}
                {checkingSession ? t("checkingSignIn") : sending ? t("sending") : t("send")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={loginFor !== null} onOpenChange={(next) => !next && setLoginFor(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("loginTitle")}</DialogTitle>
            <DialogDescription>
              {t("loginBody", { amount: formatPKR(loginFor ?? 0) })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLoginFor(null)}>
              {t("close")}
            </Button>
            <Button asChild>
              <Link href={`/login?next=${chatPath}`}>{t("loginCta")}</Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
