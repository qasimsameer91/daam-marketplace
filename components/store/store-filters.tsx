"use client";
import { useId, useState, type ReactNode } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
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
import "./store-filters.css";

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
  onChange: (next: StoreFilters) => void;
}

/**
 * Store home filters. Laptop: labelled pill groups above the grid. Phones: one sideways row
 * (Filters, Reset, 5G, price bands) and the full set in a bottom sheet. Pills apply at once;
 * the parent keeps the state in the URL.
 */
export function StoreFilterBar({ filters, count, onChange }: StoreFiltersProps) {
  const t = useTranslations("DaamStore");
  const uid = useId();
  const [open, setOpen] = useState(false);
  const active = activeFilterCount(filters);

  const sizeLabel = (gb: number, top: boolean) => (
    <bdi dir="ltr">
      {formatSize(gb)}
      {top ? "+" : ""}
    </bdi>
  );

  const pill = (key: string, pressed: boolean, label: ReactNode, onClick: () => void) => (
    <button key={key} type="button" className="sf-pill" aria-pressed={pressed} onClick={onClick}>
      {label}
    </button>
  );

  const pricePills = PRICE_BANDS.map((b) =>
    pill(`p-${b.id}`, filters.price.includes(b.id), t(PRICE_KEY[b.id]), () =>
      onChange({
        ...filters,
        price: toggle(
          filters.price,
          b.id,
          PRICE_BANDS.map((x) => x.id),
        ),
      }),
    ),
  );
  const ramPills = RAM_OPTIONS.map((gb, i) =>
    pill(`r-${gb}`, filters.ram.includes(gb), sizeLabel(gb, i === RAM_OPTIONS.length - 1), () =>
      onChange({ ...filters, ram: toggle(filters.ram, gb, RAM_OPTIONS) }),
    ),
  );
  const storagePills = STORAGE_OPTIONS.map((gb, i) =>
    pill(
      `s-${gb}`,
      filters.storage.includes(gb),
      sizeLabel(gb, i === STORAGE_OPTIONS.length - 1),
      () => onChange({ ...filters, storage: toggle(filters.storage, gb, STORAGE_OPTIONS) }),
    ),
  );
  const fiveGPill = pill("5g", filters.fiveG, t("filter5g"), () =>
    onChange({ ...filters, fiveG: !filters.fiveG }),
  );
  const reset = (className = "") => (
    <button
      type="button"
      className={`sf-pill sf-reset ${className}`}
      onClick={() => onChange(NO_FILTERS)}
    >
      <RotateCcw aria-hidden className="size-[14px]" />
      {t("filterReset")}
    </button>
  );

  const group = (id: string, label: string, pills: ReactNode) => (
    <div className="sf-group" role="group" aria-labelledby={`${uid}-${id}`}>
      <span id={`${uid}-${id}`} className="sf-label">
        {label}
      </span>
      <div className="sf-pills">{pills}</div>
    </div>
  );
  const groups = (where: string) => (
    <>
      {group(`${where}p`, t("filterPrice"), pricePills)}
      {group(`${where}r`, t("filterRam"), ramPills)}
      {group(`${where}s`, t("filterStorage"), storagePills)}
      {group(`${where}n`, t("filterNetwork"), fiveGPill)}
    </>
  );

  return (
    <div className="sf" aria-label={t("filtersTitle")} role="region">
      {/* LAPTOP: every group in view */}
      <div className="sf-desk">
        <div className="sf-groups">{groups("d")}</div>
        <div className="sf-foot">
          <span className="sf-count" aria-live="polite">
            {t("results", { count })}
          </span>
          {active > 0 ? reset() : null}
        </div>
      </div>

      {/* PHONES: one sideways row, the rest in a bottom sheet */}
      <div className="sf-mob">
        <button
          type="button"
          className="sf-pill sf-open"
          aria-pressed={active > 0}
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <SlidersHorizontal aria-hidden className="size-[15px]" />
          {t("filtersTitle")}
          {active > 0 ? (
            <span className="sf-badge" aria-label={t("filtersActive", { count: active })}>
              {active}
            </span>
          ) : null}
        </button>
        {active > 0 ? reset() : null}
        {fiveGPill}
        {pricePills}
      </div>

      <Drawer open={open} onOpenChange={setOpen} direction="bottom">
        <DrawerContent className="sf-sheet">
          <DrawerHeader className="sf-sheet-head">
            <DrawerTitle className="sf-sheet-title">{t("filtersTitle")}</DrawerTitle>
            <DrawerDescription className="sr-only">{t("filtersHint")}</DrawerDescription>
          </DrawerHeader>
          <div className="sf-sheet-body">{groups("m")}</div>
          <DrawerFooter className="sf-sheet-foot">
            {active > 0 ? reset("sf-reset-lg") : null}
            <button type="button" className="sf-show" onClick={() => setOpen(false)}>
              {t("filterShow", { count })}
            </button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
