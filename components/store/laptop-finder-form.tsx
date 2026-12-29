"use client";

import {
  Briefcase,
  Check,
  Clapperboard,
  Code2,
  Feather,
  Gamepad2,
  GraduationCap,
  Loader2,
  Search,
  type LucideIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { Slider } from "@/components/ui/slider";
import { formatPKR, formatPKRShort } from "@/lib/domain/pricing";
import { useRouter } from "@/lib/i18n/navigation";
import {
  BUDGET_STEP,
  LAPTOP_USES,
  SCREEN_PREFS,
  laptopFinderSearch,
  type BudgetRange,
  type LaptopFinderInput,
  type LaptopUse,
} from "@/lib/store/laptop-finder";

const USE_ICONS: Record<LaptopUse, LucideIcon> = {
  office: Briefcase,
  student: GraduationCap,
  gaming: Gamepad2,
  creative: Clapperboard,
  programming: Code2,
};

/** The id of the results heading the page renders; focused after a search. */
export const LAPTOP_FINDER_RESULTS_ID = "laptop-finder-results";

/**
 * "Which laptop should I buy?" answers. Submitting writes them to the URL, so the server page
 * picks the laptops and a result can be shared as a link.
 */
export function LaptopFinderForm({
  initial,
  range,
  chips,
  brands,
}: {
  initial: LaptopFinderInput;
  range: BudgetRange;
  chips: number[];
  brands: { slug: string; name: string }[];
}) {
  const t = useTranslations("LaptopFinder");
  const locale = useLocale();
  const router = useRouter();
  const [budget, setBudget] = useState<number | null>(initial.budget);
  const [use, setUse] = useState<LaptopUse>(initial.use);
  const [screen, setScreen] = useState(initial.screen);
  const [brand, setBrand] = useState(initial.brand ?? "");
  const [light, setLight] = useState(initial.light);
  // A new URL (a shared link, "Show laptops up to …", back/forward) resets the answers to it.
  const initialKey = laptopFinderSearch(initial);
  const [shownKey, setShownKey] = useState(initialKey);
  if (shownKey !== initialKey) {
    setShownKey(initialKey);
    setBudget(initial.budget);
    setUse(initial.use);
    setScreen(initial.screen);
    setBrand(initial.brand ?? "");
    setLight(initial.light);
  }
  const [pending, startTransition] = useTransition();
  const searched = useRef(false);

  // After a search lands, move focus (and the view) to the results heading.
  useEffect(() => {
    if (pending || !searched.current) return;
    searched.current = false;
    document.getElementById(LAPTOP_FINDER_RESULTS_ID)?.focus();
  }, [pending]);

  const sliderValue = budget ?? range.max;
  const budgetLabel = budget === null ? t("budgetNoLimit") : formatPKR(budget);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const qs = laptopFinderSearch({ budget, use, screen, brand: brand || null, light });
    searched.current = true;
    startTransition(() => {
      router.push(`/store/laptops/finder?${qs}`, { scroll: false });
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-7 p-5 md:p-7">
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 font-display text-lg font-bold">{t("budgetTitle")}</legend>
        <p className="font-display text-3xl font-semibold tracking-tight" aria-live="polite">
          {budget === null ? budgetLabel : <bdi>{t("budgetUpTo", { price: budgetLabel })}</bdi>}
        </p>
        <Slider
          min={range.min}
          max={range.max}
          step={BUDGET_STEP}
          value={[sliderValue]}
          dir={locale === "ur" ? "rtl" : "ltr"}
          onValueChange={(v) => {
            const next = v[0] ?? sliderValue;
            setBudget(next >= range.max ? null : next);
          }}
          aria-label={t("budgetTitle")}
          className="py-3"
        />
        <div className="flex flex-wrap gap-2">
          {chips.map((b) => (
            <button key={b} type="button" onClick={() => setBudget(b)} aria-pressed={budget === b}>
              <bdi dir="ltr">{formatPKRShort(b)}</bdi>
            </button>
          ))}
          <button type="button" onClick={() => setBudget(null)} aria-pressed={budget === null}>
            {t("budgetChipMax")}
          </button>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 font-display text-lg font-bold">{t("useTitle")}</legend>
        <div className="flex flex-wrap gap-2">
          {LAPTOP_USES.map((u) => {
            const Icon = USE_ICONS[u];
            return (
              <button key={u} type="button" onClick={() => setUse(u)} aria-pressed={use === u}>
                <Icon aria-hidden className="size-4 shrink-0" />
                {t(`use.${u}`)}
              </button>
            );
          })}
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {t(`rule.${use}`)}
        </p>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 font-display text-lg font-bold">{t("screenTitle")}</legend>
        <div className="flex flex-wrap gap-2">
          {SCREEN_PREFS.map((s) => (
            <button key={s} type="button" onClick={() => setScreen(s)} aria-pressed={screen === s}>
              {s === "any" ? t("screen.any") : <bdi dir="ltr">{t(`screen.${s}`)}</bdi>}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="font-display text-lg font-bold">{t("brandTitle")}</span>
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="min-h-11 border border-border bg-surface px-3 text-sm font-medium"
          >
            <option value="">{t("brandAny")}</option>
            {brands.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 font-display text-lg font-bold">{t("weightTitle")}</legend>
          <div>
            <button type="button" onClick={() => setLight((v) => !v)} aria-pressed={light}>
              {light ? (
                <Check aria-hidden className="size-4 shrink-0" />
              ) : (
                <Feather aria-hidden className="size-4 shrink-0" />
              )}
              {t("light")}
            </button>
          </div>
          <p className="text-sm text-muted-foreground">{t("lightHint")}</p>
        </fieldset>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-12 items-center justify-center gap-2 self-stretch bg-lime px-6 py-3 font-display text-base font-bold text-ink transition-transform duration-(--duration-fast) active:scale-[0.98] disabled:opacity-60 sm:self-start reduced-motion:active:scale-100"
      >
        {pending ? (
          <Loader2 aria-hidden className="size-4 animate-spin motion-reduce:animate-none" />
        ) : (
          <Search aria-hidden className="size-4" />
        )}
        {pending ? t("finding") : t("find")}
      </button>
    </form>
  );
}
