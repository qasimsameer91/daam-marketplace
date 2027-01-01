import { Bell, CircleAlert, LogIn } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { EmptyState } from "@/components/daam/empty-state";
import { Button } from "@/components/ui/button";
import type { AccountResult, MyNotification } from "@/lib/data/my-account";
import { Link } from "@/lib/i18n/navigation";
import { MarkNotificationsRead } from "./mark-notifications-read";

/** Notifications of a real signed-in member (own rows, written by database triggers). */
export function RealNotifications({ result }: { result: AccountResult<MyNotification[]> }) {
  const t = useTranslations("Notifications");
  const o = useTranslations("Dashboard.overview");
  const format = useFormatter();

  const text = (note: MyNotification) => {
    if (note.type === "new_message") {
      return note.senderName
        ? t("types.new_message", { name: note.senderName })
        : t("types.new_message_generic");
    }
    if (note.type === "saved_search_match") {
      return t("types.saved_search_match", { title: note.title });
    }
    return note.title;
  };

  let body: ReactNode;
  const notes = result.kind === "ok" ? result.data : [];
  if (result.kind === "signed_out") {
    body = (
      <EmptyState
        icon={LogIn}
        title={o("signedOutTitle")}
        description={o("signedOutBody")}
        action={
          <Button asChild>
            <Link href="/login?next=/notifications">{o("signIn")}</Link>
          </Button>
        }
      />
    );
  } else if (result.kind === "error") {
    body = (
      <EmptyState
        variant="error"
        icon={CircleAlert}
        title={t("errorTitle")}
        description={t("errorBody")}
      />
    );
  } else if (notes.length === 0) {
    body = <EmptyState icon={Bell} title={t("empty")} description={t("emptyBody")} />;
  } else {
    body = (
      <ul className="space-y-3">
        {notes.map((note) => {
          const inner = (
            <>
              <Bell aria-hidden className="mt-1 size-5 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm">{text(note)}</p>
                {note.body && (
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{note.body}</p>
                )}
                <p className="mt-2 text-xs text-muted-foreground">
                  {note.createdAt
                    ? format.dateTime(new Date(note.createdAt), {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Asia/Karachi",
                      })
                    : null}
                  {!note.read && (note.createdAt ? ` · ${t("unread")}` : t("unread"))}
                </p>
              </div>
              {!note.read && (
                <span aria-hidden className="ms-auto mt-2 size-2 shrink-0 rounded-full bg-info" />
              )}
            </>
          );
          return (
            <li key={note.id} className="rounded-card border border-border bg-card p-4">
              {note.link ? (
                <Link href={note.link} className="flex min-h-11 items-start gap-3">
                  {inner}
                </Link>
              ) : (
                <div className="flex min-h-11 items-start gap-3">{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <main className="ap ap-account mx-auto w-full max-w-3xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        {result.kind === "ok" && (
          <MarkNotificationsRead disabled={!notes.some((note) => !note.read)} />
        )}
      </div>
      {body}
    </main>
  );
}
