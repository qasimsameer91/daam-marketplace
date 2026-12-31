import { AlertTriangle, LogIn, PlugZap, SearchX } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/daam/empty-state";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/i18n/navigation";

export type NoticeState = "unconfigured" | "signed_out" | "error" | "not_found";

/**
 * Honest state for real Messages when there is nothing real to show.
 * No sample conversations or notifications are ever rendered here.
 */
export async function MessagingNotice({
  scope,
  state,
  retryHref,
}: {
  scope: "Messages";
  state: NoticeState;
  retryHref: string;
}) {
  const t = await getTranslations(scope);
  const common = await getTranslations("Common");
  const messages = await getTranslations("Messages");
  if (state === "signed_out") {
    return (
      <EmptyState
        icon={LogIn}
        title={t("signedOutTitle")}
        description={t("signedOutBody")}
        action={
          <Button asChild>
            <Link href="/login">{t("loginCta")}</Link>
          </Button>
        }
      />
    );
  }
  if (state === "unconfigured") {
    return (
      <EmptyState
        icon={PlugZap}
        title={t("unconfiguredTitle")}
        description={t("unconfiguredBody")}
      />
    );
  }
  if (state === "not_found") {
    return (
      <EmptyState
        icon={SearchX}
        title={messages("notFoundTitle")}
        description={messages("notFoundBody")}
        action={
          <Button asChild variant="outline">
            <Link href="/messages">{messages("back")}</Link>
          </Button>
        }
      />
    );
  }
  return (
    <EmptyState
      variant="error"
      icon={AlertTriangle}
      title={t("errorTitle")}
      description={t("errorBody")}
      action={
        <Button asChild variant="outline">
          <Link href={retryHref}>{common("retry")}</Link>
        </Button>
      }
    />
  );
}
