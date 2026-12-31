import { Suspense } from "react";
import { MessageCircle } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/daam/empty-state";
import { Button } from "@/components/ui/button";
import { getAuthMode } from "@/lib/auth/auth-mode";
import { getSeedContentBlocks } from "@/lib/content/seed-content-blocks";
import {
  getConversation,
  getMessagingViewer,
  listConversations,
  type ConversationSummary,
} from "@/lib/data/messaging";
import { Link } from "@/lib/i18n/navigation";
import { isAppLocale } from "@/lib/i18n/routing";
import { resolvePreviewThread } from "@/lib/listings/offer-thread";
import { uuidSchema } from "@/lib/validation/messaging";
import { cn } from "@/lib/utils";
import { ChatThread } from "./chat-thread";
import { ConversationList } from "./conversation-list";
import { InboxLiveRefresh } from "./inbox-live-refresh";
import { MessagesScreen } from "./messages-screen";
import { MessagingNotice } from "./messaging-notice";
import { MessagingSkeleton } from "./messaging-skeleton";

/**
 * Messages. Real sign-in on (`NEXT_PUBLIC_AUTH_MODE=real`): the member's real conversations from
 * Supabase (RLS: participants only), plain-text bubbles, live refresh. Sample threads
 * (`/messages/s…`) and a sample listing's offer chat (`/messages/l-<shortId>`) keep the browser
 * preview chat, clearly labelled. Demo mode: the preview chat exactly as before.
 */
export async function MessagesPage({ threadId }: { threadId?: string }) {
  const locale = await getLocale();
  const content = await getSeedContentBlocks(isAppLocale(locale) ? locale : "en");
  const safety = content.get("safety.chat_start") ?? "";
  const sampleThread = threadId ? resolvePreviewThread(threadId) : null;
  if (getAuthMode() !== "real" || sampleThread) {
    return <MessagesScreen key={threadId} threadId={threadId} safety={safety} />;
  }
  return <RealMessages threadId={threadId} safety={safety} />;
}

async function RealMessages({ threadId, safety }: { threadId?: string; safety: string }) {
  const [t, shell] = await Promise.all([getTranslations("Messages"), getTranslations("Shell")]);
  return (
    <div className="ap ap-account mx-auto w-full max-w-7xl space-y-5 px-4 py-6 md:px-6 md:py-8 lg:px-8">
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-3",
          threadId && "hidden md:flex",
        )}
      >
        <h1 className="ap-acc-title">{t("title")}</h1>
        <Button asChild variant="ghost">
          <Link href="/dashboard">{shell("openDashboard")}</Link>
        </Button>
      </div>
      <Suspense fallback={<MessagingSkeleton />}>
        <Inbox threadId={threadId} safety={safety} />
      </Suspense>
    </div>
  );
}

async function Inbox({ threadId, safety }: { threadId?: string; safety: string }) {
  const t = await getTranslations("Messages");
  const retryHref = threadId ? `/messages/${threadId}` : "/messages";
  const viewer = await getMessagingViewer();
  if (viewer.state !== "signed_in") {
    return <MessagingNotice scope="Messages" state={viewer.state} retryHref={retryHref} />;
  }

  let conversations: ConversationSummary[];
  let thread: Awaited<ReturnType<typeof getConversation>> = null;
  try {
    const validId = threadId && uuidSchema.safeParse(threadId).success ? threadId : null;
    [conversations, thread] = await Promise.all([
      listConversations(viewer.client, viewer.userId),
      validId ? getConversation(viewer.client, viewer.userId, validId) : Promise.resolve(null),
    ]);
  } catch {
    return <MessagingNotice scope="Messages" state="error" retryHref={retryHref} />;
  }

  const open = Boolean(threadId);
  return (
    <main className="grid min-w-0 gap-5 md:grid-cols-[300px_minmax(0,1fr)]">
      <InboxLiveRefresh userId={viewer.userId} />
      <nav aria-label={t("title")} className={cn(open && "hidden md:block")}>
        <ConversationList conversations={conversations} activeId={threadId} />
      </nav>
      {!open ? (
        conversations.length > 0 ? (
          <div className="hidden md:block">
            <EmptyState icon={MessageCircle} title={t("choose")} />
          </div>
        ) : null
      ) : thread ? (
        <ChatThread
          key={thread.summary.id}
          conversation={thread.summary}
          initialMessages={thread.messages}
          viewerId={viewer.userId}
          safety={safety}
        />
      ) : (
        <MessagingNotice scope="Messages" state="not_found" retryHref={retryHref} />
      )}
    </main>
  );
}
