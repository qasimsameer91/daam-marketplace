import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { StoreCardSkeleton } from "@/components/store/store-card-skeleton";
import { PartIcon } from "@/components/store/part-icon";
import { SectionGrid, type SectionGridItem } from "@/components/store/section-grid";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import type { PartCategory } from "@/lib/mock/daam-pc-parts";
import {
  isPartCategory,
  listParts,
  PART_CATEGORIES,
  partCounts,
  partHref,
} from "@/lib/store/pc-parts";
import {
  PART_FACET_KEYS,
  PART_FACET_ORDER,
  partCardSpecs,
  partFacets,
  partOptionLabels,
} from "@/lib/store/section-facets";
import { buildFacetGroups } from "@/lib/store/section-filters";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("StorePc");
  return { title: `${t("title")} | Daam Store`, description: t("intro") };
}

export default async function PcPartsPage({ searchParams }: PageProps<"/[locale]/store/pc">) {
  const sp = await searchParams;
  const t = await getTranslations("StorePc");
  const cat: PartCategory = isPartCategory(sp.cat) ? sp.cat : "gpu";
  const counts = partCounts();
  const list = listParts(cat, "all", "default");
  const items: SectionGridItem[] = list.map((p) => ({
    id: `pc-${p.slug}`,
    href: partHref(p),
    name: p.name,
    price: p.price,
    priceLabel: formatPKR(p.price),
    available: p.available,
    comingSoon: false,
    image: null,
    specs: partCardSpecs(p),
    facets: partFacets(p),
  }));
  const groups = buildFacetGroups(
    items,
    PART_FACET_KEYS[cat],
    partOptionLabels(list),
    PART_FACET_ORDER,
  );
  const q = (c: PartCategory) => (c === "gpu" ? "/store/pc" : `/store/pc?cat=${c}`);
  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-[13px] font-semibold",
      active ? "bg-ink text-paper" : "bg-white hover:bg-lime hover:text-ink",
    );

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 md:px-8 lg:px-10">
      <h1 className="font-display text-[clamp(28px,3.6vw,46px)] font-extrabold tracking-[-1px]">
        {t("title")}
      </h1>
      <p className="mt-2 max-w-[640px] text-[15px] text-muted-foreground">{t("intro")}</p>

      <nav aria-label={t("categories")} className="mt-6 flex flex-wrap gap-2">
        {PART_CATEGORIES.map((c) => (
          <Link
            key={c}
            href={q(c)}
            prefetch={false}
            aria-current={c === cat ? "page" : undefined}
            className={chip(c === cat)}
          >
            <PartIcon category={c} className="size-4" />
            {t(`cats.${c}`)}
            <span className="font-mono text-[11px] opacity-70">{counts[c]}</span>
          </Link>
        ))}
      </nav>
      <Suspense
        fallback={
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <StoreCardSkeleton key={i} />
            ))}
          </div>
        }
      >
        <SectionGrid
          key={cat}
          kind="pc"
          items={items}
          groups={groups}
          title={t(`cats.${cat}`)}
          placeholder={<PartIcon category={cat} className="size-14" />}
        />
      </Suspense>
      <p className="mt-6 text-[12px] text-muted-foreground">{t("photoSoon")}</p>
    </main>
  );
}
