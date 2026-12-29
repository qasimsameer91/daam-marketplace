import { Info } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/marketplace/contact-form";
import { PageSection, StaticPage } from "@/components/marketplace/static-page";
import { Link } from "@/lib/i18n/navigation";
import { BUSINESS_INFO } from "@/lib/business-info";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.contact");
  return { title: `${t("title")} | Daam`, description: t("intro") };
}

const DETAILS = ["name", "address", "phone", "email", "hours"] as const;

export default async function ContactPage() {
  const [t, market] = await Promise.all([
    getTranslations("Pages.contact"),
    getTranslations("Market.pages"),
  ]);
  return (
    <StaticPage title={t("title")} intro={t("intro")}>
      <PageSection id="business" title={t("business.title")}>
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[10rem_1fr]">
          {DETAILS.map((key) => (
            <div key={key} className="contents">
              <dt className="font-semibold">{t(`business.${key}`)}</dt>
              <dd className={BUSINESS_INFO[key] ? "" : "text-muted-foreground italic"}>
                {BUSINESS_INFO[key] || t("business.toBeAdded")}
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-sm">
          {t("business.policies")}:{" "}
          <Link href="/refund-policy" className="underline">
            {market("refund-policy")}
          </Link>
          {" · "}
          <Link href="/delivery-policy" className="underline">
            {market("delivery-policy")}
          </Link>
          {" · "}
          <Link href="/terms" className="underline">
            {market("terms")}
          </Link>
          {" · "}
          <Link href="/privacy" className="underline">
            {market("privacy")}
          </Link>
        </p>
      </PageSection>
      <ContactForm />
      <p className="flex gap-2 rounded-card bg-muted/60 p-4 text-sm">
        <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
        {t("reportNote")}
      </p>
    </StaticPage>
  );
}
