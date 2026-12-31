"use client";

import { ArrowRight, Check, Loader2, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, useTransition } from "react";
import { CatalogImage } from "@/components/daam/catalog-image";
import { Slider } from "@/components/ui/slider";
import { Link } from "@/lib/i18n/navigation";
import { formatPKR } from "@/lib/domain/pricing";
import {
  BUDGET_MAX,
  BUDGET_MIN,
  BUDGET_STEP,
  FINDER_PRIORITIES,
  MAX_PRIORITIES,
  type FinderPick,
  type FinderPriority,
  type FinderReason,
  type FinderResult,
  type PtaNeed,
} from "@/lib/phone-doctor/finder";
import { findPhonesAction } from "@/lib/phone-doctor/finder-action";
import type { FinderBrand } from "@/lib/phone-doctor/finder-catalog";

const QUICK_BUDGETS = [30_000, 50_000, 80_000, 120_000, 200_000, BUDGET_MAX] as const;
const PTA_OPTIONS: PtaNeed[] = ["yes", "any"];

export interface PhoneFinderProps {
  brands: FinderBrand[];
}

/** "Which phone should I buy?": budget + what matters → 3–5 Pakfon Store picks, scored on the server. */
export function PhoneFinder({ brands }: PhoneFinderProps) {
  const t = useTranslations("PhoneFinder");
  const [budget, setBudget] = useState(80_000);
  const [priorities, setPriorities] = useState<FinderPriority[]>([]);
  const [pta, setPta] = useState<PtaNeed>("any");
  const [brand, setBrand] = useState<string>("");
  const [result, setResult] = useState<FinderResult | null>(null);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const resultsRef = useRef<HTMLHeadingElement>(null);

  const noLimit = budget >= BUDGET_MAX;
  const budgetLabel = noLimit ? t("budgetNoLimit") : formatPKR(budget);

  function togglePriority(p: FinderPriority) {
    setPriorities((list) =>
      list.includes(p)
        ? list.filter((x) => x !== p)
        : list.length >= MAX_PRIORITIES
          ? [...list.slice(1), p]
          : [...list, p],
    );
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setFailed(false);
    startTransition(async () => {
      const res = await findPhonesAction({
        budget: noLimit ? null : budget,
        priorities,
        pta,
        source: "store",
        brand: brand || null,
      }).catch(() => null);
      if (!res || !res.ok) {
        setFailed(true);
        return;
      }
      setResult(res.data);
      requestAnimationFrame(() => resultsRef.current?.focus());
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <form
        onSubmit={submit}
        className="flex flex-col gap-7 rounded-card border border-border bg-surface p-5 md:p-7"
      >
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 font-display text-lg font-bold">{t("budgetTitle")}</legend>
          <p className="font-display text-3xl font-extrabold tracking-tight" aria-live="polite">
            {noLimit ? budgetLabel : t("budgetUpTo", { price: budgetLabel })}
          </p>
          <Slider
            min={BUDGET_MIN}
            max={BUDGET_MAX}
            step={BUDGET_STEP}
            value={[budget]}
            onValueChange={(v) => setBudget(v[0] ?? budget)}
            aria-label={t("budgetTitle")}
          />
          <div className="flex flex-wrap gap-2">
            {QUICK_BUDGETS.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBudget(b)}
                aria-pressed={budget === b}
                className="border border-border px-3 py-1 text-sm font-semibold aria-pressed:bg-lime"
              >
                {b >= BUDGET_MAX ? t("budgetChipMax") : t("budgetChip", { k: b / 1000 })}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 font-display text-lg font-bold">{t("prioritiesTitle")}</legend>
          <p className="text-sm text-muted-foreground">{t("prioritiesHint")}</p>
          <div className="flex flex-wrap gap-2">
            {FINDER_PRIORITIES.map((p) => {
              const on = priorities.includes(p);
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePriority(p)}
                  aria-pressed={on}
                  className="inline-flex items-center gap-1.5 border border-border px-3 py-1.5 text-sm font-semibold aria-pressed:bg-lime"
                >
                  {on ? <Check aria-hidden className="size-3.5" /> : null}
                  {t(`priority.${p}`)}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid gap-6 sm:grid-cols-2">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 font-display text-lg font-bold">{t("ptaTitle")}</legend>
            {PTA_OPTIONS.map((option) => (
              <label key={option} className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="radio"
                  name="pta"
                  value={option}
                  checked={pta === option}
                  onChange={() => setPta(option)}
                  className="size-4 accent-ink"
                />
                {t(`pta.${option}`)}
              </label>
            ))}
          </fieldset>
          <label className="flex flex-col gap-2">
            <span className="font-display text-lg font-bold">{t("brandTitle")}</span>
            <select
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="h-11 border border-border bg-surface px-3 text-sm font-medium"
            >
              <option value="">{t("brandAny")}</option>
              {brands.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center gap-2 self-start border border-border bg-lime px-6 py-3 font-display text-base font-bold text-ink transition-transform duration-(--duration-fast) active:scale-[0.98] disabled:opacity-60 reduced-motion:active:scale-100"
        >
          {pending ? (
            <Loader2 aria-hidden className="size-4 animate-spin" />
          ) : (
            <Search aria-hidden className="size-4" />
          )}
          {pending ? t("finding") : t("find")}
        </button>
        {failed ? (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {t("error")}
          </p>
        ) : null}
      </form>

      {result ? (
        <section aria-labelledby="finder-results" className="flex flex-col gap-4">
          <h2
            id="finder-results"
            ref={resultsRef}
            tabIndex={-1}
            className="font-display text-2xl font-extrabold tracking-tight outline-none"
          >
            {result.picks.length ? t("resultsTitle", { n: result.picks.length }) : t("emptyTitle")}
          </h2>
          {result.brandRelaxed ? (
            <p className="text-sm text-muted-foreground">{t("brandRelaxed")}</p>
          ) : null}
          {result.picks.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {result.cheapestPrice !== null
                ? t("emptyBody", { price: formatPKR(result.cheapestPrice) })
                : t("emptyBodyNone")}
            </p>
          ) : (
            <ol className="grid gap-4 md:grid-cols-2">
              {result.picks.map((pick, i) => (
                <PickCard key={pick.id} pick={pick} rank={i + 1} />
              ))}
            </ol>
          )}
          <p className="text-xs text-muted-foreground">{t("footnote")}</p>
        </section>
      ) : null}
    </div>
  );
}

function PickCard({ pick, rank }: { pick: FinderPick; rank: number }) {
  const t = useTranslations("PhoneFinder");
  return (
    <li
      className="finder-pick flex gap-4 rounded-card border border-border bg-surface p-4"
      style={{ "--i": rank - 1 } as React.CSSProperties}
    >
      <div className="relative size-24 shrink-0 overflow-hidden bg-sand">
        {pick.imageUrl ? (
          <CatalogImage
            src={pick.imageUrl}
            alt=""
            fill
            sizes="96px"
            className="object-contain p-1"
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <p className="text-xs font-bold tracking-[0.14em] text-clay-ink uppercase">
          {rank === 1 ? t("bestPick") : t("pickN", { n: rank })}
        </p>
        <h3 className="font-display text-lg leading-tight font-bold">{pick.name}</h3>
        <p className="font-display text-xl font-extrabold">
          {formatPKR(pick.price)}
          {pick.overBudget ? (
            <span className="ms-2 border border-border bg-sand px-1.5 py-0.5 align-middle text-[11px] font-bold">
              {t("overBudgetBadge")}
            </span>
          ) : null}
        </p>
        <ul className="flex flex-col gap-1 text-sm text-body">
          {pick.reasons.map((r, i) => (
            <li key={i} className="flex gap-1.5">
              <Check aria-hidden className="mt-0.5 size-3.5 shrink-0" />
              <span>{reasonText(t, r)}</span>
            </li>
          ))}
        </ul>
        <Link
          href={pick.href}
          prefetch={false}
          className="mt-1 inline-flex items-center gap-1 self-start text-sm font-bold underline underline-offset-4"
        >
          {t("view")}
          <ArrowRight aria-hidden className="size-3.5 rtl:rotate-180" />
        </Link>
      </div>
    </li>
  );
}

type T = ReturnType<typeof useTranslations<"PhoneFinder">>;

export function reasonText(t: T, r: FinderReason): string {
  switch (r.code) {
    case "camera":
      return r.cameras
        ? t("reason.cameraMulti", { mp: r.mp, n: r.cameras })
        : t("reason.camera", { mp: r.mp });
    case "battery":
      return t("reason.battery", { mah: r.mah.toLocaleString("en-US") });
    case "performance":
      return r.chipset
        ? r.ramGb
          ? t("reason.performanceRam", { chip: r.chipset, ram: r.ramGb })
          : t("reason.performance", { chip: r.chipset })
        : t("reason.ram", { ram: r.ramGb ?? 0 });
    case "display": {
      const parts = [
        r.inches ? `${r.inches}"` : null,
        r.panel === "oled" ? "AMOLED" : r.panel === "lcd" ? "LCD" : null,
        r.hz ? `${r.hz}Hz` : null,
      ].filter(Boolean);
      return t("reason.display", { spec: parts.join(" · ") });
    }
    case "compact": {
      const parts = [r.inches ? `${r.inches}"` : null, r.weightG ? `${r.weightG} g` : null].filter(
        Boolean,
      );
      return t("reason.compact", { spec: parts.join(" · ") });
    }
    case "underBudget":
      return t("reason.underBudget", { saving: formatPKR(r.saving) });
    case "fitsBudget":
      return t("reason.fitsBudget");
    case "overBudget":
      return t("reason.overBudget", { extra: formatPKR(r.extra) });
    case "ptaSealed":
      return t("reason.ptaSealed");
    case "brand":
      return t("reason.brand");
  }
}
