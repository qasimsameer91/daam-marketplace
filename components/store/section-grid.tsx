"use client";
import { useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { CardSpecLine } from "@/components/store/card-spec-line";
import { FacetFilterBar, type FilterPill } from "@/components/store/facet-filter-bar";
import { StoreCompareCardToggle } from "@/components/store/store-compare-card-toggle";
import { StoreProductCard, type StoreCardItem } from "@/components/store/store-product-card";
import { useCardMotion } from "@/hooks/use-card-motion";
import { useAddToCartSignature } from "@/hooks/use-add-to-cart-signature";
import { useStoreCart } from "@/hooks/use-store-cart";
import { formatPKRShort } from "@/lib/domain/pricing";
import { useRouter } from "@/lib/i18n/navigation";
import { addToCart as addItem } from "@/lib/store/cart";
import { pcGroupFromParam } from "@/lib/store/compare";
import {
  activeSectionFilterCount,
  matchesSectionFilters,
  parseSectionFilters,
  parseSectionSort,
  SECTION_PRICE_BANDS,
  sortSectionItems,
  writeSectionFilters,
  type FacetGroup,
  type SectionFilters,
  type SectionKind,
  type SectionSort,
} from "@/lib/store/section-filters";

/** A laptop or PC part as the grid needs it: card fields, spec line values and facet ids. */
export interface SectionGridItem extends StoreCardItem {
  specs: string[];
  facets: Record<string, string[]>;
}

const PAGE = 24;

/**
 * Laptops and PC parts grid: the same card, filter frame and cart actions as the phone store.
 * Filters and sort live in the URL so a filtered view can be shared.
 */
export function SectionGrid({
  kind,
  items,
  groups,
  placeholder,
  title,
}: {
  kind: SectionKind;
  items: SectionGridItem[];
  groups: FacetGroup[];
  placeholder: ReactNode;
  title: string;
}) {
  const t = useTranslations("DaamStore");
  const s = useTranslations("SectionFilters");
  const router = useRouter();
  const cardMotion = useCardMotion();
  const cart = useStoreCart();
  const signature = useAddToCartSignature();
  const [shown, setShown] = useState(PAGE);
  const searchParams = useSearchParams();
  const filters = parseSectionFilters(searchParams, kind, groups);
  const sort = parseSectionSort(searchParams);
  // PC parts are compared within the category the page shows (`?cat=`, graphics cards by default).
  const compareGroup = kind === "pc" ? pcGroupFromParam(searchParams.get("cat")) : null;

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

  // The React Compiler memoizes this; no manual useMemo.
  const filtered = sortSectionItems(
    items.filter((i) => matchesSectionFilters(i, filters, kind)),
    sort,
  );

  const toggleIn = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const bandLabel = (min: number, max: number) =>
    min === 0
      ? s("priceUnder", { max: formatPKRShort(max) })
      : max === Infinity
        ? s("priceOver", { min: formatPKRShort(min) })
        : s("priceRange", { min: formatPKRShort(min), max: formatPKRShort(max) });

  const pricePills: FilterPill[] = SECTION_PRICE_BANDS[kind].map((b) => ({
    key: `p-${b.id}`,
    label: <bdi dir="ltr">{bandLabel(b.min, b.max)}</bdi>,
    pressed: filters.price.includes(b.id),
    onClick: () => push({ filters: { ...filters, price: toggleIn(filters.price, b.id) } }),
  }));

  // Option and group keys come from the data, so they are looked up by plain string.
  type Key = Parameters<typeof s.has>[0];
  const lookup = (key: string, fallback: string) => (s.has(key as Key) ? s(key as Key) : fallback);
  const optionLabel = (key: string, id: string, fallback: string) =>
    lookup(`opt.${key}.${id}`, fallback);
  const groupLabel = (key: string) => lookup(`groups.${key}`, key);

  const facetGroups = groups.map((g) => ({
    id: g.key,
    label: groupLabel(g.key),
    pills: g.options.map((o) => ({
      key: `${g.key}-${o.id}`,
      label: <bdi>{optionLabel(g.key, o.id, o.label)}</bdi>,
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

  const count = filtered.length;
  const inCart = (id: string) => cart.some((i) => i.id === id);
  const add = (item: SectionGridItem, silent = false) => {
    addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      href: item.href,
    });
    if (!silent) toast.success(t("addedToCart"));
  };

  return (
    <div>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <label className="ms-auto flex items-center gap-2 text-[13px] font-semibold">
          {t("sortLabel")}:
          <select
            value={sort}
            onChange={(e) => push({ sort: e.target.value as SectionSort })}
            className="min-h-11 border border-border bg-white px-3 text-[13px] font-semibold text-ink"
          >
            <option value="default">{s("sortDefault")}</option>
            <option value="low">{t("priceLow")}</option>
            <option value="high">{t("priceHigh")}</option>
          </select>
        </label>
      </div>

      <FacetFilterBar
        groups={[{ id: "price", label: s("groups.price"), pills: pricePills }, ...facetGroups]}
        quickPills={pricePills}
        active={activeSectionFilterCount(filters)}
        resultsLabel={s("results", { count })}
        showLabel={s("show", { count })}
        hint={s("hint")}
        onReset={() => push({ filters: { price: [], facets: {} } })}
      />

      <h2 className="mt-8 mb-4 font-display text-[clamp(18px,2.2vw,26px)] font-extrabold tracking-[-0.6px]">
        {title} <span className="text-slate">({s("results", { count })})</span>
      </h2>

      {count === 0 ? (
        <>
          <p className="border border-border bg-white p-6 text-sm text-slate">{s("empty")}</p>
          {activeSectionFilterCount(filters) > 0 ? (
            <button
              type="button"
              className="sf-pill sf-reset mt-4"
              onClick={() => push({ filters: { price: [], facets: {} } })}
            >
              {t("filterReset")}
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
                placeholder={placeholder}
                specLine={<CardSpecLine values={item.specs} className="mt-1" />}
                inCart={inCart(item.id)}
                onAdd={(button) => signature(button, () => add(item))}
                onBuy={() => {
                  add(item, true);
                  router.push("/store/cart");
                }}
                extra={
                  <StoreCompareCardToggle
                    section={kind}
                    href={item.href}
                    group={compareGroup}
                    name={item.name}
                  />
                }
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
                {t("loadMore")}
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
