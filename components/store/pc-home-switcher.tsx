import { getTranslations } from "next-intl/server";
import { PartIcon } from "@/components/store/part-icon";
import { Link } from "@/lib/i18n/navigation";
import type { PartCategory } from "@/lib/mock/daam-pc-parts";
import { categoryHref } from "@/lib/store/pc-home";
import { PART_CATEGORIES } from "@/lib/store/pc-parts";

/** Compact one-row category switcher right above the grid: one tap to change category. */
export async function PcHomeSwitcher({
  active,
  counts,
}: {
  active: PartCategory;
  counts: Record<PartCategory, number>;
}) {
  const [t, tHome] = await Promise.all([getTranslations("StorePc"), getTranslations("PcHome")]);
  return (
    <nav aria-label={tHome("switcherLabel")} className="pc-switch">
      <ul>
        {PART_CATEGORIES.map((c) => (
          <li key={c}>
            <Link
              href={categoryHref(c)}
              prefetch={false}
              aria-current={c === active ? "page" : undefined}
              className="pc-switch-pill"
            >
              <PartIcon category={c} className="size-4" />
              <span>{t(`cats.${c}`)}</span>
              <bdi dir="ltr" className="pc-switch-count">
                {counts[c]}
              </bdi>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
