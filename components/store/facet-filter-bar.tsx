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
import "./store-filters.css";

export interface FilterPill {
  key: string;
  label: ReactNode;
  pressed: boolean;
  onClick: () => void;
}

export interface FilterGroup {
  id: string;
  label: string;
  pills: FilterPill[];
}

/**
 * The store's filter frame, shared by every section. Laptop: labelled pill groups above the grid.
 * Phones: one sideways row (Filters, Reset, quick pills) and every group in a bottom sheet.
 * Pills apply at once; the parent keeps the state in the URL.
 */
export function FacetFilterBar({
  groups,
  quickPills,
  active,
  resultsLabel,
  showLabel,
  hint,
  onReset,
}: {
  groups: FilterGroup[];
  /** The pills shown in the phone's sideways row next to "Filters". */
  quickPills: FilterPill[];
  /** Number of picked pills. */
  active: number;
  /** "128 phones": the filtered count, one number. */
  resultsLabel: string;
  /** Bottom-sheet button: "Show 128". */
  showLabel: string;
  hint: string;
  onReset: () => void;
}) {
  const t = useTranslations("DaamStore");
  const uid = useId();
  const [open, setOpen] = useState(false);

  const pill = (p: FilterPill, where: string) => (
    <button
      key={`${where}-${p.key}`}
      type="button"
      className="sf-pill"
      aria-pressed={p.pressed}
      onClick={p.onClick}
    >
      {p.label}
    </button>
  );
  const reset = (className = "") => (
    <button type="button" className={`sf-pill sf-reset ${className}`} onClick={onReset}>
      <RotateCcw aria-hidden className="size-[14px]" />
      {t("filterReset")}
    </button>
  );
  const renderGroups = (where: string) =>
    groups.map((g) => (
      <div
        key={`${where}${g.id}`}
        className="sf-group"
        role="group"
        aria-labelledby={`${uid}-${where}${g.id}`}
      >
        <span id={`${uid}-${where}${g.id}`} className="sf-label">
          {g.label}
        </span>
        <div className="sf-pills">{g.pills.map((p) => pill(p, where))}</div>
      </div>
    ));

  return (
    <div className="sf" aria-label={t("filtersTitle")} role="region">
      {/* LAPTOP: every group in view */}
      <div className="sf-desk">
        <div className="sf-groups">{renderGroups("d")}</div>
        <div className="sf-foot">
          <span className="sf-count" aria-live="polite">
            {resultsLabel}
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
        {quickPills.map((p) => pill(p, "q"))}
      </div>

      <Drawer open={open} onOpenChange={setOpen} direction="bottom">
        <DrawerContent className="sf-sheet">
          <DrawerHeader className="sf-sheet-head">
            <DrawerTitle className="sf-sheet-title">{t("filtersTitle")}</DrawerTitle>
            <DrawerDescription className="sr-only">{hint}</DrawerDescription>
          </DrawerHeader>
          <div className="sf-sheet-body">{renderGroups("m")}</div>
          <DrawerFooter className="sf-sheet-foot">
            {active > 0 ? reset("sf-reset-lg") : null}
            <button type="button" className="sf-show" onClick={() => setOpen(false)}>
              {showLabel}
            </button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
