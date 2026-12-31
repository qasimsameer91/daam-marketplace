import { ArrowUpRight, MessageCircle } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/daam/empty-state";
import { Button } from "@/components/ui/button";
import type { ConversationSummary } from "@/lib/data/messaging";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";

/** The signed-in user's conversations. All text is rendered as plain text. */
export async function ConversationList({
  conversations,
  activeId,
}: {
  conversations: ConversationSummary[];
  activeId?: string;
}) {
  const t = await getTranslations("Messages");
  const format = await getFormatter();
  if (conversations.length === 0) {
    return (
      <EmptyState
        icon={MessageCircle}
        title={t("empty")}
        description={t("realEmptyBody")}
        action={
          <Button asChild variant="outline">
            <Link href="/phones">{t("browseCta")}</Link>
          </Button>
        }
      />
    );
  }
  return (
    <ul className="space-y-3">
      {conversations.map((c) => {
        const name = c.otherName ?? t("unknownUser");
        return (
          <li key={c.id}>
            <Link
              href={`/messages/${c.id}`}
              aria-current={c.id === activeId ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-start gap-3 border border-border p-4 transition-colors hover:bg-muted/60",
                c.id === activeId ? "bg-muted" : "bg-card",
              )}
            >
              <span
                aria-hidden
                className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-sm font-semibold text-paper"
              >
                {name.charAt(0)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate font-semibold">{name}</span>
                  {c.lastMessageAt ? (
                    <time
                      dateTime={c.lastMessageAt}
                      className="ms-auto shrink-0 text-[11px] text-muted-foreground"
                    >
                      {format.dateTime(new Date(c.lastMessageAt), {
                        dateStyle: "short",
                        timeZone: "Asia/Karachi",
                      })}
                    </time>
                  ) : null}
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {c.listingTitle ?? t("unknownListing")}
                </span>
                {c.lastMessagePreview ? (
                  <span className="mt-1 block truncate text-sm">{c.lastMessagePreview}</span>
                ) : null}
              </span>
              {c.unread > 0 ? (
                <span className="shrink-0 rounded-full bg-lime px-2 py-0.5 font-mono text-xs font-bold text-ink">
                  <span aria-hidden>{c.unread}</span>
                  <span className="sr-only">{t("unread", { count: c.unread })}</span>
                </span>
              ) : (
                <ArrowUpRight
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground rtl:-scale-x-100"
                />
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
