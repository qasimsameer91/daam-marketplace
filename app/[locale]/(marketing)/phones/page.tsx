import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { BrowsePage } from "@/components/marketplace/browse-page";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageMetadata({
    locale,
    path: "/phones",
    title:
      locale === "ur"
        ? "پاکستان میں استعمال شدہ فون برائے فروخت — پی ٹی اے منظور شدہ | پاکفون"
        : "Used Phones for Sale in Pakistan — PTA Approved | Pakfon",
    description:
      locale === "ur"
        ? "پاکفون پر پاکستان میں استعمال شدہ اور ری فربشڈ فون دیکھیں، پی ٹی اے اسٹیٹس، اصل حالت اور روپے میں قیمت کے ساتھ۔"
        : "Browse used and refurbished phones for sale in Pakistan on Pakfon, with PTA status, real condition and prices in Rs shown upfront.",
  });
}

export default function Page() {
  return <BrowsePage searchFirst />;
}
