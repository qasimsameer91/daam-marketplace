import { useTranslations } from "next-intl";
import { getAuthMode } from "@/lib/auth/auth-mode";
export function PreviewNotice() {
  const t = useTranslations("Shell");
  // Real sign-in on: the session is real, but listings, chats and stats here are still samples.
  return (
    <p className="ap-acc-note">{getAuthMode() === "real" ? t("noticeRealSession") : t("notice")}</p>
  );
}
