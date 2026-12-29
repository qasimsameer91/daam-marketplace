import { useTranslations } from "next-intl";
import type { CardSpecs } from "@/lib/store/card-specs";
import { cn } from "@/lib/utils";

const FIELDS = [
  ["storage", "storage"],
  ["battery", "battery"],
  ["screen", "display"],
] as const;

/**
 * One quiet grey line of key specs under a store phone's name: `256GB · 5000 mAh · 6.7"`.
 * Unknown fields are left out; nothing renders when none are known.
 */
export function CardSpecLine({
  specs,
  values,
  omitStorage = false,
  className,
}: {
  specs?: CardSpecs;
  /** Ready-made values (laptops, PC parts): shown in order, joined with dots. */
  values?: string[];
  /** The storage is already shown (e.g. in the name's variant). */
  omitStorage?: boolean;
  className?: string;
}) {
  const t = useTranslations("DaamStore.specLabels");
  if (values) {
    if (values.length === 0) return null;
    return (
      // The values are Latin (sizes, codes): an LTR box so the ellipsis falls at their end,
      // inside a block that still lines up with the name in Urdu.
      <span className={cn("block text-[12px] leading-snug text-[#86868b]", className)}>
        <span dir="ltr" className="inline-block max-w-full truncate align-top">
          {values.join(" · ")}
        </span>
      </span>
    );
  }
  const parts = FIELDS.filter(([key]) => specs?.[key] && !(omitStorage && key === "storage"));
  if (!specs || parts.length === 0) return null;
  return (
    <span className={cn("block truncate text-[12px] leading-snug text-[#86868b]", className)}>
      {parts.map(([key, label], i) => (
        <span key={key}>
          {i > 0 ? <span aria-hidden> · </span> : null}
          <span className="sr-only">{t(label)}: </span>
          <bdi dir="ltr">{specs[key]}</bdi>
        </span>
      ))}
    </span>
  );
}
