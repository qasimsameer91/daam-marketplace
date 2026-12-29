"use client";

import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Link } from "@/lib/i18n/navigation";
import { writeCart } from "@/lib/store/cart";

export function StoreCheckoutDone({
  status,
  orderRef,
}: {
  status: "paid" | "failed" | "pending";
  orderRef: string | null;
}) {
  const t = useTranslations("DaamStore.checkoutPage.done");
  useEffect(() => {
    if (status === "paid") writeCart([]);
  }, [status]);
  const Icon = status === "paid" ? CheckCircle2 : status === "pending" ? Clock : XCircle;
  return (
    <div className="ap-co-panel flex flex-col items-start gap-4">
      <Icon aria-hidden className="size-10" strokeWidth={1.6} />
      <h1 className="ap-co-title">{t(`${status}.title`)}</h1>
      <p className="text-[17px] text-[#6e6e73]">{t(`${status}.body`)}</p>
      {orderRef ? (
        <p className="text-[15px]">
          {t("ref")}{" "}
          <bdi dir="ltr" className="font-semibold">
            {orderRef}
          </bdi>
        </p>
      ) : null}
      <Link href={status === "paid" ? "/store" : "/store/checkout"} className="ap-co-pay">
        {status === "paid" ? t("shopMore") : t("tryAgain")}
      </Link>
    </div>
  );
}
