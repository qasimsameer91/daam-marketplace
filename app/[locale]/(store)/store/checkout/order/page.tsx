import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { StoreOrderView } from "@/components/store/store-order-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return {
    title: `${t("StoreGift.orderPage.metaTitle")} | ${t("DaamStore.storeName")}`,
    robots: { index: false, follow: false },
  };
}

export default function StoreOrderPage() {
  return (
    <div className="ap ap-cart ap-checkout">
      <main className="mx-auto w-full max-w-[1180px] px-5 py-8 md:px-8">
        <StoreOrderView />
      </main>
    </div>
  );
}
