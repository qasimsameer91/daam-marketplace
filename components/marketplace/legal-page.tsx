import { getFormatter, getTranslations } from "next-intl/server";
import { PageSection, StaticPage } from "./static-page";

/** Draft legal copy was last revised on this date (update with the lawyer-reviewed version). */
const LEGAL_REVISED = new Date("2026-11-10T00:00:00Z");
const SECTIONS = ["s1", "s2", "s3", "s4", "s5", "s6"] as const;

/** Store policies drafted for the card-payment bank review (Dec 30, 2026); not yet approved by the owner. */
const STORE_POLICY_REVISED = new Date("2026-12-30T00:00:00Z");

/**
 * Terms / privacy / store refund and delivery pages: six titled sections from
 * `Pages.<namespace>`, flagged as a legal draft.
 */
export async function LegalPage({
  namespace,
}: {
  namespace: "terms" | "privacy" | "refund" | "delivery";
}) {
  const revised =
    namespace === "refund" || namespace === "delivery" ? STORE_POLICY_REVISED : LEGAL_REVISED;
  const [t, pages, format] = await Promise.all([
    getTranslations(`Pages.${namespace}`),
    getTranslations("Pages"),
    getFormatter(),
  ]);
  return (
    <StaticPage title={t("title")} legalDraft>
      <p className="-mt-6 text-sm text-muted-foreground">
        {pages("lastUpdated", {
          date: format.dateTime(revised, { day: "numeric", month: "long", year: "numeric" }),
        })}
      </p>
      {SECTIONS.map((s) => (
        <PageSection key={s} id={s} title={t(s)}>
          <p className="text-muted-foreground">{t(`${s}Body`)}</p>
        </PageSection>
      ))}
    </StaticPage>
  );
}
