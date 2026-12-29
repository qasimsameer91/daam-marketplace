"use client";

import { ArrowRight, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { CardSpecLine } from "@/components/store/card-spec-line";
import { PartIcon } from "@/components/store/part-icon";
import { PcBuildThumb } from "@/components/store/pc-build-thumb";
import { formatPKR } from "@/lib/domain/pricing";
import { Link, useRouter } from "@/lib/i18n/navigation";
import type { BuildSlot } from "@/lib/store/pc-build";

export interface PickerOption {
  slug: string;
  name: string;
  price: number;
  /** False when this part would clash with a part already chosen. */
  fits: boolean;
}

export interface PickerSlot {
  slot: BuildSlot;
  optional: boolean;
  options: PickerOption[];
  selected: {
    slug: string;
    name: string;
    price: number;
    href: string;
    specs: string[];
    image: string | null;
  } | null;
}

/**
 * "Pick my own": one select per slot. The choice goes into the URL; the server re-runs the
 * fit checks and marks options that would clash ("doesn't fit"), in words, not colour.
 */
export function PcBuildPicker({ slots }: { slots: PickerSlot[] }) {
  const t = useTranslations("PcBuild");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function choose(slot: BuildSlot, slug: string) {
    const q = new URLSearchParams(window.location.search);
    q.set("mode", "pick");
    if (slug) q.set(slot, slug);
    else q.delete(slot);
    startTransition(() => {
      router.replace(`/store/pc/build?${q.toString()}`, { scroll: false });
    });
  }

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      aria-busy={pending}
      className="flex flex-col gap-5 p-5 md:p-7"
    >
      <p aria-live="polite" className="min-h-5 text-sm text-slate">
        {pending ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 aria-hidden className="size-4 animate-spin" />
            {t("updating")}
          </span>
        ) : null}
      </p>
      {slots.map(({ slot, optional, options, selected }) => {
        const id = `pc-pick-${slot}`;
        const none =
          slot === "gpu" ? t("noneGpu") : slot === "monitor" ? t("noneMonitor") : t("choose");
        return (
          <div key={slot} className="flex flex-col gap-2">
            <label htmlFor={id} className="flex items-center gap-2 font-semibold">
              <PartIcon category={slot} className="size-5 text-plum" />
              {t(`slot.${slot}`)}
              {optional ? (
                <span className="text-xs font-normal text-slate">({t("optional")})</span>
              ) : null}
            </label>
            {options.length === 0 ? (
              <p className="text-sm text-slate">{t("noOptions")}</p>
            ) : (
              <select
                id={id}
                value={selected?.slug ?? ""}
                disabled={pending}
                onChange={(e) => choose(slot, e.target.value)}
                className="w-full min-w-0 text-sm"
              >
                <option value="">{none}</option>
                {options.map((o) => (
                  <option key={o.slug} value={o.slug}>
                    {`${o.name} · ${formatPKR(o.price)}${o.fits ? "" : ` · ${t("noFit")}`}`}
                  </option>
                ))}
              </select>
            )}
            {selected ? (
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-[14px] bg-white px-3 py-2">
                <PcBuildThumb slot={slot} image={selected.image} />
                <div className="min-w-0 flex-1">
                  <CardSpecLine values={selected.specs} />
                  <span className="font-mono text-sm font-semibold" dir="ltr">
                    {formatPKR(selected.price)}
                  </span>
                </div>
                <Link
                  href={selected.href}
                  prefetch={false}
                  className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline underline-offset-4"
                >
                  {t("viewPart")}
                  <ArrowRight aria-hidden className="size-3.5 rtl:rotate-180" />
                </Link>
              </div>
            ) : null}
          </div>
        );
      })}
    </form>
  );
}
