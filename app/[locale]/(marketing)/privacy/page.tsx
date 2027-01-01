import { pageMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";
import { getTranslations, getLocale } from "next-intl/server";
import { LegalPage } from "@/components/marketplace/legal-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pages.privacy");
  return pageMetadata({
    locale: await getLocale(),
    path: "/privacy",
    title: `${t("title")} | Pakfon`,
  });
}

export default function PrivacyPage() {
  return <LegalPage namespace="privacy" />;
}
