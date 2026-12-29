import { useTranslations } from "next-intl";
import { ApShell } from "@/components/landing/ap-shell";
import { Link } from "@/lib/i18n/navigation";

/** Localized 404 body (plan §15 #31), in the landing's look: big title, grey line, two pills. */
export function NotFoundView() {
  const t = useTranslations("NotFound");
  return (
    <ApShell className="ap-404 flex w-full flex-1 flex-col">
      <main className="ap-wrap ap-404-inner">
        <p aria-hidden className="ap-404-code ap-rise">
          404
        </p>
        <h1 className="ap-store-title ap-rise">{t("title")}</h1>
        <p className="ap-store-count ap-404-sub ap-rise">{t("body")}</p>
        <div className="ap-ctas ap-404-ctas ap-rise">
          <Link href="/phones" className="ap-btn">
            {t("browse")}
          </Link>
          <Link href="/" className="ap-btn ap-btn-ghost">
            {t("home")}
          </Link>
        </div>
      </main>
    </ApShell>
  );
}
