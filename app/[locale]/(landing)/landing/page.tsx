import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DaamLanding } from "@/components/landing/daam-landing";
import { getLandingProps } from "@/lib/landing/data";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Landing");
  return { title: `${t("metaTitle")} | Pakfon`, description: t("metaDescription") };
}

export default function LandingPage() {
  return <DaamLanding {...getLandingProps()} />;
}
