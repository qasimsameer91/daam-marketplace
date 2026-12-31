import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PartIcon } from "@/components/store/part-icon";
import {
  StoreCompareView,
  type CompareColumn,
  type CompareGroup,
} from "@/components/store/store-compare-view";
import { formatPKR } from "@/lib/domain/pricing";
import { partImage } from "@/lib/store/section-images";
import type { StorePart } from "@/lib/mock/daam-pc-parts";
import {
  bestIndexes,
  MAX_COMPARE,
  parseCompareParam,
  rowDiffers,
  sectionListHref,
} from "@/lib/store/compare";
import { partCompareRows, sameCategoryParts } from "@/lib/store/compare-rows";
import { findPart, partHref } from "@/lib/store/pc-parts";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SectionCompare");
  return { title: `${t("titlePcAll")} | Pakfon Store`, robots: { index: false, follow: false } };
}

export default async function PcPartComparePage({
  searchParams,
}: PageProps<"/[locale]/store/pc/compare">) {
  const sp = await searchParams;
  const requested = parseCompareParam(sp.ids);
  const [t, ds, pt] = await Promise.all([
    getTranslations("SectionCompare"),
    getTranslations("DaamStore"),
    getTranslations("StorePc"),
  ]);

  const found = requested
    .map((slug) => findPart(slug))
    .filter((p): p is StorePart => p !== undefined);
  // Only parts of one type side by side: the first part's type wins, the rest are named below.
  const { category, kept, left } = sameCategoryParts(found);

  const columns: CompareColumn[] = kept.map((p) => {
    const priceKnown = p.price > 0;
    return {
      key: p.slug,
      cartId: `pc-${p.slug}`,
      name: p.name,
      href: partHref(p),
      price: p.price,
      priceLabel: priceKnown ? formatPKR(p.price) : ds("priceSoon"),
      image: partImage(p.slug),
      available: p.available && priceKnown,
      comingSoon: false,
    };
  });

  type SpecKey = Parameters<typeof pt.has>[0];
  const specLabel = (key: string) =>
    pt.has(`spec.${key}` as SpecKey) ? pt(`spec.${key}` as SpecKey) : key.replace(/_/g, " ");

  const brands = kept.map((p) => p.brand);
  const groups: CompareGroup[] = category
    ? [
        {
          key: "specs",
          label: t("groups.specs"),
          rows: [
            { key: "brand", values: brands, best: [], diff: rowDiffers(brands) },
            ...partCompareRows(kept, category),
          ].map((r) => ({ ...r, label: r.key === "brand" ? t("brand") : specLabel(r.key) })),
        },
      ]
    : [];

  const priceBest = bestIndexes(
    columns.map((c) => (c.price > 0 ? c.price : null)),
    "min",
  );
  const catName = category ? t(`cats.${category}`) : null;

  return (
    <div className="ap ap-compare">
      <main className="mx-auto w-full max-w-[1440px] px-5 md:px-8 lg:px-10">
        <StoreCompareView
          requested={requested}
          columns={columns}
          groups={groups}
          priceBest={priceBest}
          intro={t.rich("introPc", {
            max: MAX_COMPARE,
            n: (chunks) => <bdi dir="ltr">{chunks}</bdi>,
          })}
          section={{
            kind: "pc",
            group: category,
            listHref: sectionListHref("pc", category),
            placeholder: <PartIcon category={category ?? "gpu"} className="size-14" />,
            text: {
              title: catName ? t("titlePc", { category: catName }) : t("titlePcAll"),
              back: t("backPc"),
              emptyTitle: t("emptyTitlePc"),
              emptyBody: t("emptyBodyPc"),
              browse: catName ? t("browsePc", { category: catName }) : t("browsePcAll"),
              add: t("addPart"),
              addHint: t("addHintPc"),
              oneMore: t("oneMorePc"),
              fullHint: t("fullHintPc"),
              tableLabel: t("tableLabelPc"),
              scrollHint: t("scrollHintPc"),
              differs: t("differs"),
              diffHint: t("diffHint"),
              notice: left.length > 0 ? t("leftOut", { count: left.length }) : null,
            },
          }}
        />
      </main>
    </div>
  );
}
