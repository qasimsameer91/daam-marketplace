import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { StoreCheckout } from "@/components/store/store-checkout";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("DaamStore");
  return {
    title: `${t("checkoutPage.title")} | ${t("storeName")}`,
    robots: { index: false, follow: false },
  };
}

export default function StoreCheckoutPage() {
  return (
    <div className="ap ap-cart ap-checkout">
      <main className="mx-auto w-full max-w-[1180px] px-5 py-8 md:px-8">
        <StoreCheckout />
      </main>
    </div>
  );
}
