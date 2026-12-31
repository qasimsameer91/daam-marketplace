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
        ? "پاکستان میں سیکنڈ ہینڈ موبائل برائے فروخت — پی ٹی اے اور قیمت | پاکفون"
        : "Second Hand Mobiles for Sale in Pakistan — Used Phone Prices, PTA | Pakfon",
    description:
      locale === "ur"
        ? "پاکفون پر پاکستان میں سیکنڈ ہینڈ اور ری فربشڈ موبائل دیکھیں: پی ٹی اے اور نان پی ٹی اے فون، اصل حالت اور روپے میں قیمت پہلے سے۔"
        : "Second hand and refurbished mobiles for sale in Pakistan on Pakfon: PTA approved and non PTA phones, real condition and the used mobile price in Rs shown upfront.",
  });
}

export default function Page() {
  return <BrowsePage searchFirst />;
}
