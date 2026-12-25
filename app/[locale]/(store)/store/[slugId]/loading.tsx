import { useTranslations } from "next-intl";
import { DaamSignatureMark } from "@/components/motion/daam-signature/daam-signature-mark";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Product page placeholder: the looping Daam signature mark, then the gallery on one side and the
 * buy panel on the other (shimmer).
 */
export default function StoreProductLoading() {
  const t = useTranslations("Common");
  return (
    <main
      role="status"
      aria-label={t("loading")}
      className="mx-auto w-full max-w-[1440px] px-5 pt-6 pb-16 md:px-8 lg:px-10"
    >
      <div className="mb-5 flex items-center justify-between">
        <Skeleton className="h-11 w-40 rounded-none" />
        <DaamSignatureMark play="loop" className="text-[1.5rem] text-foreground" />
      </div>
      <div className="grid gap-8 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12">
        <Skeleton className="aspect-square w-full rounded-none" />
        <div className="flex flex-col gap-5 self-start border-2 border-ink/20 bg-white p-5 md:p-7">
          <div className="flex gap-2">
            <Skeleton className="h-6 w-28 rounded-none" />
            <Skeleton className="h-6 w-20 rounded-none" />
          </div>
          <Skeleton className="h-12 w-4/5 rounded-none" />
          <Skeleton className="h-11 w-44 rounded-none" />
          <div className="flex gap-3">
            <Skeleton className="h-12 flex-1 rounded-none" />
            <Skeleton className="h-12 flex-1 rounded-none" />
          </div>
          <div className="flex flex-col gap-3 border-t-2 border-ink/20 pt-5">
            <Skeleton className="h-5 w-2/3 rounded-none" />
            <Skeleton className="h-5 w-1/2 rounded-none" />
            <Skeleton className="h-5 w-3/5 rounded-none" />
          </div>
        </div>
      </div>
    </main>
  );
}
