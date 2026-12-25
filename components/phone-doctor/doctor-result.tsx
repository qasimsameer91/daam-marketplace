"use client";

import { ArrowRight, Bot, ClipboardList, Info, RotateCcw, Tag } from "lucide-react";
import { useTranslations } from "next-intl";
import { CpidBanner } from "@/components/listing/cpid-banner";
import { Button } from "@/components/ui/button";
import { formatPKR } from "@/lib/domain/pricing";
import { storageLabel } from "@/lib/domain/variant";
import { Link } from "@/lib/i18n/navigation";
import type { Adjustment } from "@/lib/phone-doctor/estimate";
import { sellHref } from "@/lib/phone-doctor/sell-link";
import type { CheckResponse } from "@/lib/phone-doctor/types";

type Result = Extract<CheckResponse, { status: "result" }>;

function formatYears(years: number): string {
  return Number.isInteger(years) ? String(years) : years.toFixed(1);
}

/** Step 4: value range (estimate, never an offer), grades, what moved the price, sell CTA. */
export function DoctorResult({
  result,
  cpidCopy,
  onAgain,
}: {
  result: Result;
  cpidCopy: string;
  onAgain: () => void;
}) {
  const t = useTranslations("PhoneDoctor.result");
  const q = useTranslations("PhoneDoctor.questions");
  const { estimate, grade } = result;
  const model = result.storageGb
    ? `${result.modelName} ${storageLabel(result.storageGb)}`
    : result.modelName;

  const factorLabel = (a: Adjustment): string => {
    switch (a.factor) {
      case "used":
        return t("factors.used");
      case "age": {
        const years = formatYears(a.years);
        if (a.from === "release_year") return t("factors.ageRelease", { years });
        if (a.from === "assumed") return t("factors.ageAssumed", { years });
        return t("factors.age", { years });
      }
      case "screen":
        return t("factors.screen", { value: q(`screenValues.${a.value}`) });
      case "body":
        return t("factors.body", { value: q(`bodyValues.${a.value}`) });
      case "battery":
        return t("factors.battery", { value: t(`batteryValues.${a.value}`) });
      case "pta":
        return t("factors.pta", { value: q(`ptaValues.${a.value}`) });
      case "box":
        return t("factors.box", { value: q(`boxValues.${a.value}`) });
      case "charger":
        return t("factors.charger", {
          value: q(`chargerValues.${a.value === "included" ? "yes" : "no"}`),
        });
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Always first: this is an estimate, not an offer. Icon + words, not colour alone. */}
      <div className="flex gap-3 rounded-card border-2 border-ink bg-warning p-4 text-ink">
        <Info aria-hidden className="mt-0.5 size-5 shrink-0" />
        <div className="flex flex-col gap-1">
          <p className="font-semibold">{t("notOffer")}</p>
          <p className="text-sm">{t("notOfferBody")}</p>
        </div>
      </div>

      {estimate.ok ? (
        <div className="flex flex-col gap-2 border-2 border-ink bg-lime p-5 text-ink md:p-7">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Tag aria-hidden className="size-4" />
            {t("rangeLabel", { model })}
          </p>
          <p className="font-mono text-[clamp(1.9rem,6vw,3.25rem)] leading-tight font-extrabold tracking-[-0.03em]">
            <bdi>
              {t("range", { low: formatPKR(estimate.low), high: formatPKR(estimate.high) })}
            </bdi>
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2 rounded-card border-2 border-border bg-muted p-5">
          <p className="font-display text-lg font-bold">{t("noEstimateTitle")}</p>
          <p className="text-sm text-muted-foreground">{t("noEstimateBody", { model })}</p>
        </div>
      )}

      {grade ? (
        <section aria-labelledby="doctor-grade" className="flex flex-col gap-3">
          <h3 id="doctor-grade" className="font-display text-lg font-bold">
            {t("gradeTitle")}
          </h3>
          <p className="flex items-center gap-2 text-sm">
            {grade.source === "ai" ? (
              <Bot aria-hidden className="size-4 shrink-0" />
            ) : (
              <ClipboardList aria-hidden className="size-4 shrink-0" />
            )}
            {grade.source === "ai" ? t("gradeAi") : t("gradeSelf")}
          </p>
          {grade.source === "self" && result.ai === "off" ? (
            <p className="text-xs text-muted-foreground">{t("aiOff")}</p>
          ) : null}
          {grade.source === "self" && result.ai === "failed" ? (
            <p className="text-xs text-muted-foreground">{t("aiFailed")}</p>
          ) : null}
          <dl className="grid grid-cols-2 gap-3">
            <div className="rounded-card border-2 border-border p-3">
              <dt className="text-xs text-muted-foreground">{t("screen")}</dt>
              <dd className="font-semibold">{q(`screenValues.${grade.screen}`)}</dd>
            </div>
            <div className="rounded-card border-2 border-border p-3">
              <dt className="text-xs text-muted-foreground">{t("body")}</dt>
              <dd className="font-semibold">{q(`bodyValues.${grade.body}`)}</dd>
            </div>
          </dl>
          {grade.source === "ai" && grade.confidence !== null ? (
            <p className="text-sm text-muted-foreground">
              {t("confidence", { percent: Math.round(grade.confidence * 100) })}
            </p>
          ) : null}
          {grade.source === "ai" && grade.notes.length ? (
            <div className="flex flex-col gap-1">
              <p className="text-sm font-semibold">{t("aiNotes")}</p>
              <ul lang="en" dir="ltr" className="list-disc ps-5 text-start text-sm">
                {grade.notes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      {estimate.ok ? (
        <section aria-labelledby="doctor-why" className="flex flex-col gap-3">
          <h3 id="doctor-why" className="font-display text-lg font-bold">
            {t("whyTitle")}
          </h3>
          <p className="text-sm">
            {t(estimate.reference.source === "coming_soon" ? "startFromComingSoon" : "startFrom", {
              model: result.modelName,
              price: formatPKR(estimate.reference.amount),
            })}
          </p>
          <ul className="flex flex-col divide-y divide-mist border-y-2 border-border">
            {estimate.adjustments.map((a) => (
              <li key={a.factor} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                <span>{factorLabel(a)}</span>
                <span className="shrink-0 font-mono font-semibold">
                  {a.percent === 0 ? (
                    <span className="font-sans font-normal text-muted-foreground">
                      {t("noChange")}
                    </span>
                  ) : (
                    <bdi dir="ltr">
                      {a.percent > 0 ? `+${a.percent}%` : `−${Math.abs(a.percent)}%`}
                    </bdi>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">{t("stepsNote")}</p>
        </section>
      ) : null}

      {estimate.ok && estimate.notes.includes("cpid_warning") ? (
        <CpidBanner body={cpidCopy} />
      ) : null}

      {estimate.ok && estimate.notes.length ? (
        <section aria-labelledby="doctor-notes" className="flex flex-col gap-2">
          <h3 id="doctor-notes" className="font-display text-lg font-bold">
            {t("notesTitle")}
          </h3>
          <ul className="flex flex-col gap-2 text-sm">
            {estimate.notes.map((n) => (
              <li key={n} className="flex gap-2">
                <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                {t(`notes.${n}`)}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section
        aria-labelledby="doctor-sell"
        className="flex flex-col gap-4 border-2 border-ink bg-ink p-5 text-paper md:flex-row md:items-center md:justify-between md:p-7"
      >
        <div className="flex flex-col gap-1">
          <h3 id="doctor-sell" className="font-display text-xl font-extrabold">
            {t("sellTitle")}
          </h3>
          <p className="text-sm text-paper/80">{t("sellBody")}</p>
        </div>
        <Link
          href={sellHref(result.modelSlug, result.storageGb)}
          prefetch={false}
          className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-lime bg-lime px-5 font-display font-bold text-ink transition-transform duration-(--duration-fast) outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-ink active:scale-[0.98] reduced-motion:active:scale-100"
        >
          {t("sellCta")}
          <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
        </Link>
      </section>

      <Button type="button" variant="outline" className="self-start border-2" onClick={onAgain}>
        <RotateCcw aria-hidden />
        {t("again")}
      </Button>
    </div>
  );
}
