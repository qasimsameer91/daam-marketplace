"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { CardSpecLine } from "@/components/store/card-spec-line";
import { FacetFilterBar } from "@/components/store/facet-filter-bar";
import { LeatherIcon } from "@/components/store/leather-icon";
import { StoreProductCard, type StoreCardItem } from "@/components/store/store-product-card";
import { useCardMotion } from "@/hooks/use-card-motion";
import { formatPKR } from "@/lib/domain/pricing";
import { useRouter } from "@/lib/i18n/navigation";
import {
  LEATHER_BRAND_NAMES,
  type LeatherModelGroup,
  type LeatherStyle,
} from "@/lib/store/leather-cases";
import {
  activeSectionFilterCount,
  matchesSectionFilters,
  parseSectionFilters,
  parseSectionSort,
  sortSectionItems,
  writeSectionFilters,
  type FacetGroup,
  type SectionFilters,
  type SectionSort,
} from "@/lib/store/section-filters";

/** One case style as the grid needs it. `prices` has the Pakfon price per phone model key. */
export interface LeatherGridItem extends StoreCardItem {
  slug: string;
  style: LeatherStyle;
  specs: string[];
  facets: Record<string, string[]>;
  prices: Record<string, number>;
}

const PAGE = 24;

/**
 * Leather cases grid: the store's card and filter frame, plus a "Your phone" picker. Picking a
 * phone shows only cases made for it, at that phone's price. Filters live in the URL. A case
 * needs a phone model and colour before it goes in the cart, so the card buttons open its page.
 */
export function LeatherGrid({
  items,
  groups,
  modelGroups,
  title,
}: {
  items: LeatherGridItem[];
  /** Pill groups (brand, style, colour, material, price) plus the `model` group for the picker. */
  groups: FacetGroup[];
  modelGroups: LeatherModelGroup[];
  title: string;
}) {
  const t = useTranslations("LeatherCases");
  const d = useTranslations("DaamStore");
  const router = useRouter();
  const cardMotion = useCardMotion();
  const [shown, setShown] = useState(PAGE);
  const searchParams = useSearchParams();
  // Price is a facet here ("tier"), so the section price bands are never used.
  const filters: SectionFilters = {
    ...parseSectionFilters(searchParams, "laptops", groups),
    price: [],
  };
  const sort = parseSectionSort(searchParams);
  const model = filters.facets.model?.[0] ?? null;

  function push(next: { filters?: SectionFilters; sort?: SectionSort }) {
    const q = writeSectionFilters(
      new URLSearchParams(window.location.search),
      groups,
      next.filters ?? filters,
      next.sort ?? sort,
    );
    const qs = q.toString();
    window.history.pushState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
    setShown(PAGE);
  }

  // Price filter and sort use the picked phone's price when there is one.
  const priced = items.map((i) => {
    const p = model ? i.prices[model] : undefined;
    return p === undefined
      ? i
      : { ...i, price: p, priceLabel: formatPKR(p), href: `${i.href}?model=${model}` };
  });
  const filtered = sortSectionItems(
    priced.filter((i) => matchesSectionFilters(i, filters, "laptops")),
    sort,
  );

  const toggleIn = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  type Key = Parameters<typeof t.has>[0];
  const optionLabel = (key: string, id: string, fallback: string) => {
    if (key === "tier") return formatPKR(Number(id));
    if (key === "brand") return fallback;
    const k = `opt.${key}.${id}` as Key;
    return t.has(k) ? t(k) : fallback;
  };

  const pillGroups = groups
    .filter((g) => g.key !== "model")
    .map((g) => ({
      id: g.key,
      label: t(`groups.${g.key}` as Key),
      pills: g.options.map((o) => ({
        key: `${g.key}-${o.id}`,
        label:
          g.key === "tier" ? (
            <bdi dir="ltr">{optionLabel(g.key, o.id, o.label)}</bdi>
          ) : (
            <bdi>{optionLabel(g.key, o.id, o.label)}</bdi>
          ),
        pressed: (filters.facets[g.key] ?? []).includes(o.id),
        onClick: () =>
          push({
            filters: {
              ...filters,
              facets: { ...filters.facets, [g.key]: toggleIn(filters.facets[g.key] ?? [], o.id) },
            },
          }),
      })),
    }));
  const quickPills = pillGroups.find((g) => g.id === "style")?.pills ?? [];

  const setModel = (key: string) => {
    const facets = { ...filters.facets };
    if (key) facets.model = [key];
    else delete facets.model;
    push({ filters: { ...filters, facets } });
  };

  const count = filtered.length;
  const reset = () => push({ filters: { price: [], facets: {} } });
  const openToPick = (item: LeatherGridItem) => {
    toast(t("pickToBuy"));
    router.push(item.href);
  };

  return (
    <div>
      <div className="mt-6 flex flex-wrap items-end gap-3">
        <label className="flex min-w-0 flex-1 flex-col gap-1 text-[13px] font-semibold sm:max-w-sm">
          {t("modelLabel")}
          <select
            value={model ?? ""}
            onChange={(e) => setModel(e.target.value)}
            className="min-h-11 w-full rounded-[10px] border border-border bg-white px-3 text-[15px] font-semibold text-ink"
          >
            <option value="">{t("modelAll")}</option>
            {modelGroups.map((g) => (
              <optgroup key={g.brand} label={LEATHER_BRAND_NAMES[g.brand]}>
                {g.models.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.model}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="ms-auto flex items-center gap-2 text-[13px] font-semibold">
          {d("sortLabel")}:
          <select
            value={sort}
            onChange={(e) => push({ sort: e.target.value as SectionSort })}
            className="min-h-11 border border-border bg-white px-3 text-[13px] font-semibold text-ink"
          >
            <option value="default">{t("sortDefault")}</option>
            <option value="low">{d("priceLow")}</option>
            <option value="high">{d("priceHigh")}</option>
          </select>
        </label>
      </div>

      <FacetFilterBar
        groups={pillGroups}
        quickPills={quickPills}
        active={activeSectionFilterCount(filters)}
        resultsLabel={t("results", { count })}
        showLabel={t("show", { count })}
        hint={t("hint")}
        onReset={reset}
      />

      <h2 className="mt-8 mb-4 font-display text-[clamp(18px,2.2vw,26px)] font-extrabold tracking-[-0.6px]">
        {title} <span className="text-slate">({t("results", { count })})</span>
      </h2>

      {count === 0 ? (
        <>
          <p role="status" className="border border-border bg-white p-6 text-sm text-slate">
            {t("empty")}
          </p>
          {activeSectionFilterCount(filters) > 0 ? (
            <button type="button" className="sf-pill sf-reset mt-4" onClick={reset}>
              {d("filterReset")}
            </button>
          ) : null}
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4" {...cardMotion}>
            {filtered.slice(0, shown).map((item, i) => (
              <StoreProductCard
                key={item.id}
                item={item}
                index={i}
                placeholder={<LeatherIcon style={item.style} className="size-14" />}
                specLine={<CardSpecLine values={item.specs} className="mt-1" />}
                inCart={false}
                onAdd={() => openToPick(item)}
                onBuy={() => openToPick(item)}
              />
            ))}
          </div>
          {shown < count ? (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShown((n) => n + PAGE)}
                className="store-press border border-border bg-white px-6 py-3 font-display font-bold text-ink hover:bg-lime"
              >
                {d("loadMore")}
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
