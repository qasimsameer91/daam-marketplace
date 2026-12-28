import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { StoreCartHot } from "@/components/store/store-cart-hot";
import { StoreCartView } from "@/components/store/store-cart-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("DaamStore");
  return { title: `${t("cartTitle")} | ${t("storeName")}`, robots: { index: false } };
}

export default function StoreCartPage() {
  return (
    <div className="ap ap-cart">
      <main className="mx-auto w-full max-w-[1180px] px-5 py-8 md:px-8">
        {/* Suggestions are rendered on the server; the cart shows them only while it is empty. */}
        <StoreCartView
          suggestions={
            <Suspense fallback={null}>
              <StoreCartHot />
            </Suspense>
          }
        />
      </main>
    </div>
  );
}
