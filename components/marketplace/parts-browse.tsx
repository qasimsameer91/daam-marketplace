"use client";

import { PackageSearch } from "lucide-react";
import { useTranslations } from "next-intl";
import { parseAsString, useQueryStates } from "nuqs";
import { PartListingCard } from "@/components/daam/part-listing-card";
import { EmptyState } from "@/components/daam/empty-state";
import {
  FacetFilterBar,
  type FilterGroup,
  type FilterPill,
} from "@/components/store/facet-filter-bar";
import { Button } from "@/components/ui/button";
import { browseReveal } from "@/lib/browse/motion";
import {
  PART_PRICE_BANDS,
  PART_SORTS,
  cleanPartFilters,
  countBy,
  filterParts,
  type PartBrowseFilters,
} from "@/lib/domain/part-browse";
import {
  MARKET_PART_CATEGORIES,
  PART_CONDITIONS,
  type MarketPartCategory,
  type PartCondition,
} from "@/lib/domain/part-listing";
import { Link } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";

export interface PartsBrowseItem {
  id: string;
  category: MarketPartCategory;
  title: string;
  specLabel: string;
  condition: PartCondition;
  pricePkr: number;
  citySlug: string;
  publishedAt: string;
  usedForMining: boolean | null;
  warrantyMonths: number | null;
  hasDeadPixels: boolean | null;
  isDemo?: boolean;
}

const parsers = {
  category: parseAsString.withDefault(""),
  condition: parseAsString.withDefault(""),
  city: parseAsString.withDefault(""),
  price: parseAsString.withDefault(""),
  sort: parseAsString.withDefault(""),
};
type FilterKey = "category" | "condition" | "city" | "price";

/**
 * /parts grid: the store's filter frame (FacetFilterBar) with filters in the URL, the
 * marketplace card look for parts, and empty / sample states. Must sit inside <Suspense>.
 */
export function PartsBrowse({ items }: { items: PartsBrowseItem[] }) {
  const t = useTranslations("PartSell");
  const market = useTranslations("Market");
  const [query, setQuery] = useQueryStates(parsers, { history: "push", shallow: true });
  const filters: PartBrowseFilters = cleanPartFilters(query);
  const results = filterParts(items, filters);
  const cities = [...new Set(items.map((p) => p.citySlug))];
  const cityName = (slug: string) =>
    market.has(`cities.${slug}` as "cities.lahore")
      ? market(`cities.${slug}` as "cities.lahore")
      : slug;

  const set = (values: Partial<Record<FilterKey | "sort", string>> | null) => void setQuery(values);
  const pills = (key: FilterKey, values: readonly string[], label: (v: string) => string) => {
    const counts = countBy(items, filters, key, values);
    return values.map((v): FilterPill => ({
      key: v,
      label: (
        <>
          {label(v)}
          <span className="ms-1 font-mono text-xs opacity-60">{counts[v]}</span>
        </>
      ),
      pressed: filters[key] === v,
      onClick: () => set({ [key]: filters[key] === v ? "" : v }),
    }));
  };
  const groups: FilterGroup[] = [
    {
      id: "category",
      label: t("browse.groups.category"),
      pills: pills("category", MARKET_PART_CATEGORIES, (c) =>
        t(`category.${c as MarketPartCategory}`),
      ),
    },
    {
      id: "condition",
      label: t("browse.groups.condition"),
      pills: pills("condition", PART_CONDITIONS, (c) => t(`condition.${c as PartCondition}`)),
    },
    { id: "city", label: t("browse.groups.city"), pills: pills("city", cities, cityName) },
    {
      id: "price",
      label: t("browse.groups.price"),
      pills: pills("price", PART_PRICE_BANDS, (b) =>
        t(`browse.bands.${b as (typeof PART_PRICE_BANDS)[number]}`),
      ),
    },
  ];
  const active = (["category", "condition", "city", "price"] as const).filter(
    (k) => filters[k],
  ).length;
  const count = t("browse.count", { count: results.length });

  return (
    <div className="flex flex-col gap-6">
      <FacetFilterBar
        groups={groups}
        quickPills={groups[0]!.pills}
        active={active}
        resultsLabel={count}
        showLabel={t("browse.show", { count: results.length })}
        hint={t("browse.hint")}
        onReset={() => set(null)}
      />
      <div className="flex flex-wrap items-center gap-3">
        <p role="status" aria-live="polite" className="me-auto text-sm text-muted-foreground">
          {count}
        </p>
        <label className="flex items-center gap-2 text-sm">
          <span className="sr-only">{t("browse.sortLabel")}</span>
          <select
            aria-label={t("browse.sortLabel")}
            value={filters.sort}
            onChange={(e) => set({ sort: e.target.value === "newest" ? "" : e.target.value })}
            className="mk-sort h-11 max-w-48 rounded-lg border border-input bg-background px-3"
          >
            {PART_SORTS.map((s) => (
              <option key={s} value={s}>
                {t(`browse.sorts.${s}`)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {results.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title={t("browse.emptyTitle")}
          description={t("browse.emptyBody")}
          action={<Button onClick={() => set(null)}>{t("browse.clear")}</Button>}
        />
      ) : (
        <ul
          key={`${filters.category}|${filters.condition}|${filters.city}|${filters.price}|${filters.sort}`}
          className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {results.map((p, index) => {
            const reveal = browseReveal(index, 4);
            return (
              <li key={p.id} style={reveal.style} className={cn("min-w-0", reveal.className)}>
                <PartListingCard
                  headingLevel={2}
                  listing={{ ...p, city: cityName(p.citySlug), imageUrl: null }}
                />
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex flex-col items-start gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Button asChild>
          <Link href="/sell?kind=pc_part">{t("browse.sell")}</Link>
        </Button>
        <Link
          href="/store/pc"
          className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4 hover:decoration-2"
        >
          {t("browse.store")}
        </Link>
      </div>
    </div>
  );
}
