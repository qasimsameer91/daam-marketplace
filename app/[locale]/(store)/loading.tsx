import { useTranslations } from "next-intl";
import { DaamSignatureLoader } from "@/components/motion/daam-signature/daam-signature-mark";
import { StoreCardSkeleton } from "@/components/store/store-card-skeleton";

/** Store loading: the looping Pakfon signature mark over the card skeletons. */
export default function StoreLoading() {
  const t = useTranslations("Common");
  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-10 md:px-8 lg:px-10">
      <DaamSignatureLoader label={t("loading")} className="mb-8" />
      <div aria-hidden className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <StoreCardSkeleton key={n} />
        ))}
      </div>
    </main>
  );
}
