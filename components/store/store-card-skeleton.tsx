import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading placeholder shaped like a Daam Store grid card (photo, name, price, two buttons), so
 * nothing shifts when the grid arrives. The shimmer is the shared skeleton one (paused under
 * reduced motion).
 */
export function StoreCardSkeleton() {
  const t = useTranslations("Common");
  return (
    <div
      role="status"
      aria-label={t("loading")}
      className="flex flex-col border-2 border-ink/20 bg-white"
    >
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="flex flex-col px-[13px] pt-[12px] pb-[13px]">
        <Skeleton className="h-5 w-3/4 rounded-none" />
        <Skeleton className="mt-[9px] h-6 w-24 rounded-none" />
        <div className="mt-[13px] flex gap-2">
          <Skeleton className="h-11 flex-1 rounded-none" />
          <Skeleton className="h-11 flex-1 rounded-none" />
        </div>
      </div>
    </div>
  );
}
