import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { pageMetadata } from "@/lib/seo/metadata";

import { brands } from "@/lib/mock/marketplace";
import { BrowsePage } from "@/components/marketplace/browse-page";
import { getCatalog } from "@/lib/data/catalog";
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/phones/[brand]">): Promise<Metadata> {
  const [{ brand }, locale] = await Promise.all([params, getLocale()]);
  const catalog = await getCatalog();
  const entry = (catalog?.brands ?? brands).find((b) => b.slug === brand);
  const name = entry?.name ?? brand;
  return pageMetadata({
    locale,
    path: `/phones/${brand}`,
    title:
      locale === "ur"
        ? `${name} فون پاکستان میں برائے فروخت — قیمتیں اور پی ٹی اے اسٹیٹس | پاکفون`
        : `${name} Phones for Sale in Pakistan — Prices & PTA Status | Pakfon`,
    description:
      locale === "ur"
        ? `پاکفون پر پاکستان میں ${name} کے سیکنڈ ہینڈ اور نئے موبائل: پی ٹی اے اسٹیٹس، اصل حالت اور روپوں میں قیمت پہلے سے۔`
        : `Second hand and new ${name} mobiles for sale in Pakistan on Pakfon, with PTA status, real condition and the price in rupees shown upfront.`,
  });
}

export default async function Page({ params }: PageProps<"/[locale]/phones/[brand]">) {
  const { brand } = await params;
  const catalog = await getCatalog();
  const entry = (catalog?.brands ?? brands).find((b) => b.slug === brand);
  if (!entry) notFound();
  return <BrowsePage title={entry.name} scope={{ brand }} />;
}
