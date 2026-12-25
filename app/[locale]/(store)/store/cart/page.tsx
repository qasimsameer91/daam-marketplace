import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { StoreCartView } from "@/components/store/store-cart-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("DaamStore");
  return { title: `${t("cartTitle")} | ${t("storeName")}`, robots: { index: false } };
}

export default function StoreCartPage() {
  return (
    <main className="mx-auto w-full max-w-[1100px] px-5 py-8 md:px-8">
      <StoreCartView />
    </main>
  );
}
