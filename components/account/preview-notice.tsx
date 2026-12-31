import { useTranslations } from "next-intl";
import { getAuthMode } from "@/lib/auth/auth-mode";

/** Demo mode only: says the account area is a sample. Real accounts show their own data. */
export function PreviewNotice() {
  const t = useTranslations("Shell");
  if (getAuthMode() === "real") return null;
  return <p className="ap-acc-note">{t("notice")}</p>;
}
