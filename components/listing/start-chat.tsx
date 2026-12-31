"use client";

import { Loader2, MessagesSquare } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { MessagingError } from "@/lib/domain/messaging";
import { Link, useRouter } from "@/lib/i18n/navigation";
import { startConversation } from "@/lib/messaging/actions";
import { cn } from "@/lib/utils";

type Problem = "login" | "own" | "unavailable" | "error";

function problemFor(error: MessagingError): Problem {
  if (error === "signed_out") return "login";
  if (error === "own_listing") return "own";
  if (error === "not_allowed") return "unavailable";
  return "error";
}

const TEXT = {
  login: ["chatLoginTitle", "chatLoginBody"],
  own: ["chatOwnTitle", "chatOwnBody"],
  unavailable: ["chatUnavailableTitle", "chatUnavailableBody"],
  error: ["chatErrorTitle", "chatErrorBody"],
} as const;

/**
 * "Chat with seller" on a real listing: opens (or reopens) the buyer's conversation through the
 * `startConversation` server action (login + RLS + start_conversation) and goes to it. No phone
 * number is involved anywhere. `bar`: the fixed mobile contact bar.
 */
export function StartChat({
  listingId,
  enabled,
  variant = "inline",
}: {
  listingId: string;
  enabled: boolean;
  variant?: "inline" | "bar";
}) {
  const t = useTranslations("Listing");
  const common = useTranslations("Common");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [problem, setProblem] = useState<Problem | null>(null);
  const bar = variant === "bar";

  const open = () => {
    if (!enabled || pending) return;
    startTransition(async () => {
      const result = await startConversation({ listingId }).catch(() => null);
      if (result?.ok) {
        router.push(`/messages/${result.data.id}`);
        return;
      }
      setProblem(result ? problemFor(result.error) : "error");
    });
  };

  const button = (
    <Button
      onClick={open}
      disabled={!enabled || pending}
      aria-busy={pending || undefined}
      title={enabled ? undefined : t("contactOff")}
      className={cn("w-full", bar && "min-w-0")}
    >
      {pending ? <Loader2 aria-hidden className="animate-spin" /> : <MessagesSquare aria-hidden />}
      <span className={cn(bar && "truncate")}>
        {pending ? t("chatOpening") : t("chatWithSeller")}
      </span>
      {!enabled ? <span className="sr-only">({t("contactOff")})</span> : null}
    </Button>
  );

  return (
    <>
      {bar ? (
        <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-border bg-background/95 p-3 backdrop-blur md:hidden">
          {button}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {button}
          <p className="text-xs text-muted-foreground">{t("chatOnlyNote")}</p>
        </div>
      )}

      <Dialog open={problem !== null} onOpenChange={(value) => !value && setProblem(null)}>
        <DialogContent>
          {problem ? (
            <>
              <DialogHeader>
                <DialogTitle>{t(TEXT[problem][0])}</DialogTitle>
                <DialogDescription>{t(TEXT[problem][1])}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setProblem(null)}>
                  {common("close")}
                </Button>
                {problem === "login" ? (
                  <Button asChild>
                    <Link href="/login?next=/messages">{t("logInCta")}</Link>
                  </Button>
                ) : problem === "own" ? (
                  <Button asChild>
                    <Link href="/messages">{t("chatOwnCta")}</Link>
                  </Button>
                ) : null}
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
