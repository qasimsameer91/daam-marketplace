"use client";
import { useTranslations } from "next-intl";
import { FacetFilterBar, type FilterPill } from "./facet-filter-bar";
import {
  activeFilterCount,
  NO_FILTERS,
  PRICE_BANDS,
  RAM_OPTIONS,
  STORAGE_OPTIONS,
  toggle,
  type PriceBand,
  type StoreFilters,
} from "@/lib/store/filters";
import { formatSize } from "@/lib/store/variants";

const PRICE_KEY = {
  u30: "filterPriceU30",
  "30-60": "filterPrice30to60",
  "60-100": "filterPrice60to100",
  "100-200": "filterPrice100to200",
  "200p": "filterPrice200p",
} as const satisfies Record<PriceBand, string>;

interface StoreFiltersProps {
  filters: StoreFilters;
  /** Phones shown with the current filters, search and brand. */
  count: number;
  /** Results line shown in the bar; defaults to "# phones" from `count`. */
  resultsLabel?: string;
  onChange: (next: StoreFilters) => void;
}

/**
 * Store home filters. Laptop: labelled pill groups above the grid. Phones: one sideways row
 * (Filters, Reset, 5G, price bands) and the full set in a bottom sheet. Pills apply at once;
 * the parent keeps the state in the URL.
 */
export function StoreFilterBar({ filters, count, resultsLabel, onChange }: StoreFiltersProps) {
  const t = useTranslations("DaamStore");

  const sizeLabel = (gb: number, top: boolean) => (
    <bdi dir="ltr">
      {formatSize(gb)}
      {top ? "+" : ""}
    </bdi>
  );

  const pricePills: FilterPill[] = PRICE_BANDS.map((b) => ({
    key: `p-${b.id}`,
    label: t(PRICE_KEY[b.id]),
    pressed: filters.price.includes(b.id),
    onClick: () =>
      onChange({
        ...filters,
        price: toggle(
          filters.price,
          b.id,
          PRICE_BANDS.map((x) => x.id),
        ),
      }),
  }));
  const ramPills: FilterPill[] = RAM_OPTIONS.map((gb, i) => ({
    key: `r-${gb}`,
    label: sizeLabel(gb, i === RAM_OPTIONS.length - 1),
    pressed: filters.ram.includes(gb),
    onClick: () => onChange({ ...filters, ram: toggle(filters.ram, gb, RAM_OPTIONS) }),
  }));
  const storagePills: FilterPill[] = STORAGE_OPTIONS.map((gb, i) => ({
    key: `s-${gb}`,
    label: sizeLabel(gb, i === STORAGE_OPTIONS.length - 1),
    pressed: filters.storage.includes(gb),
    onClick: () => onChange({ ...filters, storage: toggle(filters.storage, gb, STORAGE_OPTIONS) }),
  }));
  const fiveGPill: FilterPill = {
    key: "5g",
    label: t("filter5g"),
    pressed: filters.fiveG,
    onClick: () => onChange({ ...filters, fiveG: !filters.fiveG }),
  };

  return (
    <FacetFilterBar
      groups={[
        { id: "p", label: t("filterPrice"), pills: pricePills },
        { id: "r", label: t("filterRam"), pills: ramPills },
        { id: "s", label: t("filterStorage"), pills: storagePills },
        { id: "n", label: t("filterNetwork"), pills: [fiveGPill] },
      ]}
      quickPills={[fiveGPill, ...pricePills]}
      active={activeFilterCount(filters)}
      resultsLabel={resultsLabel ?? t("results", { count })}
      showLabel={t("filterShow", { count })}
      hint={t("filtersHint")}
      onReset={() => onChange(NO_FILTERS)}
    />
  );
}
