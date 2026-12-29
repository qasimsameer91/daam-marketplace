import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { StoreCheckoutDone } from "@/components/store/store-checkout-done";
import { alfalahConfig } from "@/lib/payments/alfalah";
import { findOrder } from "@/lib/store/orders-db";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("DaamStore");
  return {
    title: `${t("checkoutPage.title")} | ${t("storeName")}`,
    robots: { index: false, follow: false },
  };
}

/** Result after Bank Alfalah: the status comes from our saved order, never from the URL. */
export default async function CheckoutDonePage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order: ref = "" } = await searchParams;
  const order = alfalahConfig() ? await findOrder(ref).catch(() => null) : null;
  const status = order?.status ?? "failed";
  return (
    <div className="ap ap-cart ap-checkout">
      <main className="mx-auto w-full max-w-[720px] px-5 py-12 md:px-8">
        <StoreCheckoutDone status={status} orderRef={order ? order.order_ref : null} />
      </main>
    </div>
  );
}
