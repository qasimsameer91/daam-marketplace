"use client";

import { Check, Loader2, Monitor, Wrench } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { Slider } from "@/components/ui/slider";
import { formatPKR, formatPKRShort } from "@/lib/domain/pricing";
import { useRouter } from "@/lib/i18n/navigation";
import {
  autoRequestQuery,
  BUDGET_MAX,
  BUDGET_MIN,
  BUDGET_STEP,
  BUILD_USES,
  QUICK_BUDGETS,
  type AutoRequest,
  type BuildUse,
} from "@/lib/store/pc-build";

/** "Build for me": budget + use (+ monitor). The answer is worked out on the server from the URL. */
export function PcBuildForm({ initial }: { initial: AutoRequest }) {
  const t = useTranslations("PcBuild");
  const router = useRouter();
  const [budget, setBudget] = useState(initial.budget);
  const [use, setUse] = useState<BuildUse>(initial.use);
  const [monitor, setMonitor] = useState(initial.monitor);
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    startTransition(() => {
      router.push(`/store/pc/build?${autoRequestQuery({ budget, use, monitor })}#pc-build-result`);
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-7 p-5 md:p-7">
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-lg font-semibold">{t("budgetTitle")}</legend>
        <p className="text-3xl font-semibold tracking-tight" aria-live="polite">
          {t("budgetUpTo", { price: formatPKR(budget) })}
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
            <button key={b} type="button" onClick={() => setBudget(b)} aria-pressed={budget === b}>
              <bdi dir="ltr">{formatPKRShort(b)}</bdi>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-lg font-semibold">{t("useTitle")}</legend>
        <div className="flex flex-wrap gap-2">
          {BUILD_USES.map((u) => (
            <button key={u} type="button" onClick={() => setUse(u)} aria-pressed={use === u}>
              {use === u ? <Check aria-hidden className="size-3.5" /> : null}
              {t(`use.${u}`)}
            </button>
          ))}
        </div>
        <p className="text-sm text-slate">{t(`useHint.${use}`)}</p>
      </fieldset>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setMonitor((m) => !m)}
          aria-pressed={monitor}
          className="self-start"
        >
          {monitor ? (
            <Check aria-hidden className="size-3.5" />
          ) : (
            <Monitor aria-hidden className="size-3.5" />
          )}
          {t("monitorToggle")}
        </button>
        <p className="text-sm text-slate">{t("monitorHint")}</p>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-12 items-center justify-center gap-2 self-start bg-lime px-6 py-3 text-base font-semibold text-ink transition-transform duration-(--duration-fast) active:scale-[0.98] disabled:opacity-60 reduced-motion:active:scale-100"
      >
        {pending ? (
          <Loader2 aria-hidden className="size-4 animate-spin" />
        ) : (
          <Wrench aria-hidden className="size-4" />
        )}
        {pending ? t("building") : t("build")}
      </button>
    </form>
  );
}
