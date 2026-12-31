"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { ArrowLeft, Check, CheckCheck, Send, ShieldAlert, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@/lib/i18n/navigation";
import { useRealtimeRows } from "@/hooks/use-realtime-rows";
import { formatPKR } from "@/lib/domain/pricing";
import { hasPaymentKeyword, type MessagingError } from "@/lib/domain/messaging";
import { MESSAGE_MAX_LENGTH } from "@/lib/validation/messaging";
import type { ChatMessage, ConversationSummary } from "@/lib/data/messaging";
import { markConversationRead, sendMessage } from "@/lib/messaging/actions";
import { cn } from "@/lib/utils";

const ERROR_KEY: Record<
  MessagingError,
  "sendFailed" | "notAllowed" | "rateLimited" | "signedOutError"
> = {
  invalid: "sendFailed",
  failed: "sendFailed",
  unconfigured: "sendFailed",
  own_listing: "notAllowed",
  not_allowed: "notAllowed",
  rate_limited: "rateLimited",
  signed_out: "signedOutError",
};

function merge(list: ChatMessage[], incoming: ChatMessage): ChatMessage[] {
  const i = list.findIndex((m) => m.id === incoming.id);
  if (i === -1) {
    return [...list, incoming].sort(
      (a, b) => new Date(a.created_at ?? 0).getTime() - new Date(b.created_at ?? 0).getTime(),
    );
  }
  const next = list.slice();
  next[i] = { ...next[i]!, ...incoming };
  return next;
}

function isChatMessage(row: Partial<ChatMessage>): row is ChatMessage {
  return typeof row.id === "string" && typeof row.conversation_id === "string";
}

export function ChatThread({
  conversation,
  initialMessages,
  viewerId,
  safety,
}: {
  conversation: ConversationSummary;
  initialMessages: ChatMessage[];
  viewerId: string;
  safety: string;
}) {
  const t = useTranslations("Messages");
  const format = useFormatter();
  const [messages, setMessages] = useState(initialMessages);
  const [text, setText] = useState("");
  const [error, setError] = useState<MessagingError | null>(null);
  const [pending, startTransition] = useTransition();
  const logEnd = useRef<HTMLDivElement>(null);
  const conversationId = conversation.id;

  const markRead = useCallback(() => {
    void markConversationRead({ conversationId });
  }, [conversationId]);

  useEffect(() => {
    markRead();
  }, [markRead]);

  useEffect(() => {
    logEnd.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  const onRow = useCallback(
    (row: Partial<ChatMessage>, event: "INSERT" | "UPDATE" | "DELETE") => {
      if (event === "DELETE") {
        setMessages((old) => old.filter((m) => m.id !== row.id));
        return;
      }
      if (!isChatMessage(row)) return;
      setMessages((old) => merge(old, row));
      if (event === "INSERT" && row.sender_id !== viewerId) markRead();
    },
    [viewerId, markRead],
  );
  useRealtimeRows({
    channel: `chat:${conversationId}`,
    table: "messages",
    filter: `conversation_id=eq.${conversationId}`,
    onRow,
  });

  const send = () => {
    const body = text.trim();
    if (!body || pending) return;
    setError(null);
    startTransition(async () => {
      const result = await sendMessage({ conversationId, body });
      if (result.ok) {
        setMessages((old) => merge(old, result.data));
        setText("");
      } else {
        setError(result.error);
      }
    });
  };

  const name = conversation.otherName ?? t("unknownUser");
  const lastMine = [...messages].reverse().find((m) => m.sender_id === viewerId);
  const risky = hasPaymentKeyword(text);

  return (
    <section className="flex min-h-[70dvh] min-w-0 flex-col border border-border bg-card md:h-[72vh] md:min-h-0">
      <header className="flex items-center gap-3 border-b border-border bg-sand/60 p-3">
        <Link
          href="/messages"
          aria-label={t("back")}
          className="grid size-11 shrink-0 place-items-center md:hidden"
        >
          <ArrowLeft aria-hidden className="size-5 rtl:rotate-180" />
        </Link>
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface font-semibold"
        >
          {name.charAt(0)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate leading-tight font-semibold">{name}</h2>
          <p className="truncate text-xs text-muted-foreground">
            {conversation.listingHref ? (
              <Link href={conversation.listingHref} className="underline underline-offset-2">
                {conversation.listingTitle}
              </Link>
            ) : (
              t("unknownListing")
            )}
          </p>
        </div>
      </header>

      <div
        role="log"
        aria-label={t("title")}
        aria-live="polite"
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-muted/20 p-4"
      >
        {safety ? (
          <p className="mx-auto flex items-center gap-1.5 border border-border bg-sand/60 px-3 py-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck aria-hidden className="size-3.5 shrink-0" /> {safety}
          </p>
        ) : null}
        {messages.map((m) => {
          if (m.sender_id === null) {
            return (
              <p
                key={m.id}
                className="mx-auto max-w-[85%] text-center text-xs whitespace-pre-wrap text-muted-foreground"
              >
                {m.body}
              </p>
            );
          }
          const mine = m.sender_id === viewerId;
          return (
            <div
              key={m.id}
              className={cn(
                "w-fit max-w-[85%] border border-border p-3 text-sm",
                mine ? "ms-auto bg-ink text-paper" : "bg-surface",
              )}
            >
              {/* Plain text only: user content is never rendered as HTML. */}
              {m.kind === "offer" && m.offer_pkr ? (
                <span dir="ltr" className="font-mono font-bold">
                  {t("offer")}: {formatPKR(m.offer_pkr)}
                </span>
              ) : m.kind === "image" ? (
                <span className="italic">{t("photoMessage")}</span>
              ) : (
                <span className="break-words whitespace-pre-wrap">{m.body}</span>
              )}
              {m.flagged && !mine ? (
                <span className="mt-2 flex items-start gap-1 border-t border-ink/20 pt-2 text-xs">
                  <ShieldAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                  {t("flagged")}
                </span>
              ) : null}
              {m.created_at ? (
                <time
                  dateTime={m.created_at}
                  className={cn(
                    "mt-1 block text-[10px]",
                    mine ? "text-paper/70" : "text-muted-foreground",
                  )}
                >
                  {format.dateTime(new Date(m.created_at), {
                    timeStyle: "short",
                    timeZone: "Asia/Karachi",
                  })}
                </time>
              ) : null}
            </div>
          );
        })}
        {lastMine ? (
          <p className="ms-auto flex items-center gap-1 pe-1 text-[11px] text-muted-foreground">
            {lastMine.read_at ? (
              <CheckCheck aria-hidden className="size-3.5" />
            ) : (
              <Check aria-hidden className="size-3.5" />
            )}
            {lastMine.read_at ? t("seen") : t("sent")}
          </p>
        ) : null}
        <div ref={logEnd} />
      </div>

      <div className="border-t border-border p-3">
        {risky ? (
          <p role="alert" className="mb-2 border border-border bg-warning p-2 text-xs text-ink">
            {t("scamBody")}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="mb-2 text-sm text-destructive-text">
            {t(ERROR_KEY[error])}
          </p>
        ) : null}
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }}
            maxLength={MESSAGE_MAX_LENGTH}
            rows={1}
            placeholder={t("composer")}
            aria-label={t("composer")}
            className="max-h-32 min-h-11 min-w-0 flex-1 resize-none"
          />
          <Button
            type="submit"
            size="icon"
            aria-label={pending ? t("sending") : t("send")}
            disabled={pending || !text.trim()}
            className="size-11 shrink-0"
          >
            <Send aria-hidden className="rtl:-scale-x-100" />
          </Button>
        </form>
        <p className="mt-2 text-[11px] text-muted-foreground">{t("plainTextNote")}</p>
      </div>
    </section>
  );
}
