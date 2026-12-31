import { Laptop } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import {
  StoreCompareView,
  type CompareColumn,
  type CompareGroup,
} from "@/components/store/store-compare-view";
import { formatPKR } from "@/lib/domain/pricing";
import { laptopImage } from "@/lib/store/section-images";
import type { StoreLaptop } from "@/lib/mock/daam-laptops";
import { bestIndexes, MAX_COMPARE, parseCompareParam } from "@/lib/store/compare";
import { laptopCompareGroups } from "@/lib/store/compare-rows";
import { findLaptop, laptopHref } from "@/lib/store/laptops";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SectionCompare");
  return { title: `${t("titleLaptops")} | Pakfon Store`, robots: { index: false, follow: false } };
}

export default async function LaptopComparePage({
  searchParams,
}: PageProps<"/[locale]/store/laptops/compare">) {
  const sp = await searchParams;
  const requested = parseCompareParam(sp.ids);
  const [t, ds, lt] = await Promise.all([
    getTranslations("SectionCompare"),
    getTranslations("DaamStore"),
    getTranslations("StoreLaptops"),
  ]);

  const laptops = requested
    .map((slug) => findLaptop(slug))
    .filter((l): l is StoreLaptop => l !== undefined);

  const columns: CompareColumn[] = laptops.map((l) => {
    const priceKnown = l.price > 0;
    return {
      key: l.slug,
      cartId: `laptop-${l.slug}`,
      name: l.name,
      href: laptopHref(l),
      price: l.price,
      priceLabel: priceKnown ? formatPKR(l.price) : ds("priceSoon"),
      image: laptopImage(l.slug),
      available: l.available && priceKnown,
      comingSoon: false,
    };
  });

  const groups: CompareGroup[] = laptopCompareGroups(laptops).map((g) => ({
    key: g.key,
    label: t(`groups.${g.key as "performance" | "screen" | "design"}`),
    rows: g.rows.map((r) => ({
      ...r,
      label: lt(
        `spec.${r.key as "processor" | "ram" | "storage" | "display" | "gpu" | "os" | "weight" | "colours"}`,
      ),
    })),
  }));

  const priceBest = bestIndexes(
    columns.map((c) => (c.price > 0 ? c.price : null)),
    "min",
  );

  return (
    <div className="ap ap-compare">
      <main className="mx-auto w-full max-w-[1440px] px-5 md:px-8 lg:px-10">
        <StoreCompareView
          requested={requested}
          columns={columns}
          groups={groups}
          priceBest={priceBest}
          intro={t.rich("introLaptops", {
            max: MAX_COMPARE,
            n: (chunks) => <bdi dir="ltr">{chunks}</bdi>,
          })}
          section={{
            kind: "laptops",
            group: null,
            listHref: "/store/laptops",
            placeholder: <Laptop aria-hidden className="size-14" strokeWidth={1.2} />,
            text: {
              title: t("titleLaptops"),
              back: t("backLaptops"),
              emptyTitle: t("emptyTitleLaptops"),
              emptyBody: t("emptyBodyLaptops"),
              browse: t("browseLaptops"),
              add: t("addLaptop"),
              addHint: t("addHintLaptops"),
              oneMore: t("oneMoreLaptops"),
              fullHint: t("fullHintLaptops"),
              tableLabel: t("tableLabelLaptops"),
              scrollHint: t("scrollHintLaptops"),
              differs: t("differs"),
              diffHint: t("diffHint"),
            },
          }}
        />
      </main>
    </div>
  );
}
