"use client";

import { Info, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useMemo, useState } from "react";
import { ChipGroup } from "@/components/sell/chip-group";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { searchModels } from "@/lib/domain/catalog-search";
import { storageLabel } from "@/lib/domain/variant";
import { Link } from "@/lib/i18n/navigation";
import { sellHref } from "@/lib/phone-doctor/sell-link";
import type { DoctorCatalog, DoctorModel } from "@/lib/phone-doctor/types";
import { cn } from "@/lib/utils";

interface Props {
  catalog: DoctorCatalog;
  model: DoctorModel | null;
  storageGb: number | null;
  onModel: (slug: string | null) => void;
  onStorage: (gb: number) => void;
  showProblems: boolean;
}

/** Step 1: model search (same alias search as the sell wizard) → storage size. */
export function DoctorModelStep({
  catalog,
  model,
  storageGb,
  onModel,
  onStorage,
  showProblems,
}: Props) {
  const t = useTranslations("PhoneDoctor.phone");
  const tr = useTranslations("PhoneDoctor.result");
  const id = useId();
  const [query, setQuery] = useState("");
  const results = useMemo(
    () => searchModels(catalog.models, query, { limit: 10 }),
    [catalog.models, query],
  );
  const brandName = (slug: string) => catalog.brands.find((b) => b.slug === slug)?.name ?? "";

  if (model) {
    const storages = [...new Set(model.variants.map((v) => v.storageGb))];
    const storageMissing = showProblems && storages.length > 1 && storageGb === null;
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-3 rounded-card border-2 border-border bg-muted p-4">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{t("selected")}</p>
            <p className="truncate font-display text-lg font-bold">{model.name}</p>
            <p className="text-xs text-muted-foreground">{brandName(model.brandSlug)}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-2"
            onClick={() => onModel(null)}
          >
            <X aria-hidden />
            {t("change")}
          </Button>
        </div>

        {!model.priced ? (
          <div className="flex flex-col gap-3 rounded-card border-2 border-ink bg-warning p-4 text-ink">
            <p className="flex gap-2 text-sm">
              <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
              {t("noPrice")}
            </p>
            <Link
              href={sellHref(model.slug, null)}
              prefetch={false}
              className="self-start border-b-2 border-ink pb-0.5 text-sm font-bold"
            >
              {tr("sellCta")}
            </Link>
          </div>
        ) : storages.length > 1 ? (
          <div className="flex flex-col gap-2">
            <ChipGroup
              name="doctor-storage"
              legend={t("storageTitle")}
              options={storages.map((gb) => ({
                value: String(gb),
                label: <span className="font-mono">{storageLabel(gb)}</span>,
              }))}
              value={storageGb ? String(storageGb) : null}
              onChange={(v) => onStorage(Number(v))}
              invalid={storageMissing}
              describedBy={`${id}-storage-hint`}
            />
            <p
              id={`${id}-storage-hint`}
              className={cn(
                "text-xs",
                storageMissing ? "text-destructive-text" : "text-muted-foreground",
              )}
            >
              {storageMissing ? t("pickStorage") : t("storageHint")}
            </p>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <label htmlFor={`${id}-search`} className="text-sm font-semibold">
        {t("searchLabel")}
      </label>
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id={`${id}-search`}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("searchPlaceholder")}
          autoComplete="off"
          className="h-12 border-2 ps-9"
          aria-controls={`${id}-results`}
          aria-describedby={showProblems ? `${id}-problem` : undefined}
          data-doctor-invalid={showProblems || undefined}
        />
      </div>
      {showProblems ? (
        <p id={`${id}-problem`} className="text-sm text-destructive-text">
          {t("pickModel")}
        </p>
      ) : null}
      {!query ? <p className="text-xs text-muted-foreground">{t("popular")}</p> : null}
      {results.length === 0 ? (
        <p className="py-4 text-sm text-muted-foreground" role="status">
          {t("noModels")}
        </p>
      ) : (
        <ul id={`${id}-results`} className="grid gap-2 sm:grid-cols-2">
          {results.map((m) => (
            <li key={m.slug}>
              <button
                type="button"
                onClick={() => {
                  onModel(m.slug);
                  setQuery("");
                }}
                className="flex min-h-12 w-full items-center justify-between gap-2 rounded-button border-2 border-input bg-surface px-4 text-start text-sm transition-transform duration-(--duration-fast) outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99] reduced-motion:active:scale-100"
              >
                <span className="font-medium">{m.name}</span>
                <span className="text-xs text-muted-foreground">{brandName(m.brandSlug)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
