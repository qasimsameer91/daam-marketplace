import { getTranslations } from "next-intl/server";
import { PartsBrowseSkeleton } from "@/components/marketplace/parts-browse-skeleton";

export default async function Loading() {
  const t = await getTranslations("PartSell.browse");
  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-12 md:px-8 lg:px-10">
      <PartsBrowseSkeleton label={t("loading")} />
    </main>
  );
}
