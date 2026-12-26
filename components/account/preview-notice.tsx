import { useTranslations } from "next-intl";
import { getAuthMode } from "@/lib/auth/auth-mode";
export function PreviewNotice() {
  const t = useTranslations("Shell");
  // Real sign-in on: the session is real, but listings, chats and stats here are still samples.
  return (
    <p className="rounded-card border border-border bg-muted/50 p-4 text-sm text-muted-foreground">
      {getAuthMode() === "real" ? t("noticeRealSession") : t("notice")}
    </p>
  );
}
