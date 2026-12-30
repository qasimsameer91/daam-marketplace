"use client";

import { ArrowLeft, ArrowRight, Check, Eye, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { WizardStepper } from "@/components/daam/wizard-stepper";
import { Button } from "@/components/ui/button";
import { usePrefersReducedMotion } from "@/hooks/use-daam-motion";
import type { SellCatalog } from "@/lib/catalog/seed-catalog";
import { duration, ease } from "@/lib/motion";
import {
  PART_STEPS,
  PART_STEP_FIELDS,
  createPartListingSchema,
  createPartStepSchema,
  emptyPartDraft,
  type PartListingField,
  type PartListingInput,
} from "@/lib/validation/part-listing";
import { PartSellPreview } from "./part-sell-preview";
import { PartStepCondition } from "./part-step-condition";
import { PartStepPart } from "./part-step-part";
import { PartStepPrice } from "./part-step-price";
import { StepPhotos } from "./step-photos";

type Screen = number | "preview" | "done";
const LAST = PART_STEPS.length - 1;
const PHOTO_TIPS = ["front", "label", "ports", "box", "test"] as const;

/**
 * The PC part sell form (behind NEXT_PUBLIC_PART_LISTINGS): 4 steps, per-step Zod checks from
 * the shared schema, the phone wizard's photo step, a preview card. Saving is not wired yet
 * (the `part_listings` table is a proposal), so finishing shows a "nothing was posted" screen.
 */
export function PartSellWizard({
  cities,
  onChangeKind,
}: {
  cities: SellCatalog["cities"];
  onChangeKind: () => void;
}) {
  const t = useTranslations("PartSell");
  const common = useTranslations("Common");
  const rtl = useLocale() === "ur";
  const reduced = usePrefersReducedMotion();
  const form = useForm<PartListingInput>({ defaultValues: emptyPartDraft() });
  const [screen, setScreen] = useState<Screen>(0);
  const [direction, setDirection] = useState(1);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const stepIndex = typeof screen === "number" ? screen : LAST;

  // Free photo blob URLs when the form goes away.
  useEffect(
    () => () => form.getValues("photos")?.forEach((p) => URL.revokeObjectURL(p.url)),
    [form],
  );

  const go = (next: Screen) => {
    const from = typeof screen === "number" ? screen : LAST + 1;
    const to = typeof next === "number" ? next : LAST + 1;
    setDirection(to >= from ? 1 : -1);
    setScreen(next);
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
  };

  const applyIssues = (
    issues: { path: PropertyKey[]; message: string }[],
    fields: readonly PartListingField[],
  ) => {
    form.clearErrors(fields as PartListingField[]);
    let first: PartListingField | null = null;
    for (const issue of issues) {
      const field = issue.path[0] as PartListingField;
      if (!fields.includes(field) || form.getFieldState(field).error) continue;
      form.setError(field, { type: "zod", message: issue.message });
      first ??= field;
    }
    if (first) requestAnimationFrame(() => document.getElementById(`field-${first}`)?.focus());
    return first;
  };

  const next = () => {
    if (typeof screen !== "number") return;
    const step = PART_STEPS[screen]!;
    const result = createPartStepSchema(step).safeParse(form.getValues());
    if (!result.success) {
      applyIssues(result.error.issues, PART_STEP_FIELDS[step]);
      return;
    }
    form.clearErrors([...PART_STEP_FIELDS[step]]);
    go(screen === LAST ? "preview" : screen + 1);
  };

  const finish = () => {
    const result = createPartListingSchema().safeParse(form.getValues());
    if (!result.success) {
      const fields = new Set(result.error.issues.map((i) => i.path[0] as PartListingField));
      const index = Math.max(
        PART_STEPS.findIndex((s) => PART_STEP_FIELDS[s].some((f) => fields.has(f))),
        0,
      );
      go(index);
      const step = PART_STEPS[index]!;
      requestAnimationFrame(() => applyIssues(result.error.issues, PART_STEP_FIELDS[step]));
      return;
    }
    // Nothing is saved yet: the table and server action come after the owner's review.
    go("done");
  };

  const startOver = () => {
    form.getValues("photos")?.forEach((p) => URL.revokeObjectURL(p.url));
    form.reset(emptyPartDraft());
    go(0);
  };

  const offset = (rtl ? -1 : 1) * direction * 24;
  const slide = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, x: offset },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -offset },
      };
  const stepNames = PART_STEPS.map((s) => t(`steps.${s}`));
  const heading =
    screen === "preview"
      ? t("preview.title")
      : screen === "done"
        ? t("success.title")
        : stepNames[stepIndex];

  return (
    <FormProvider {...form}>
      <div className="flex flex-col gap-6">
        <header className="sell-head mb-5 flex flex-col items-center gap-4 text-center">
          <h1 className="text-[clamp(2.2rem,4vw,3.5rem)] leading-tight font-semibold tracking-[-0.05em] rtl:leading-[1.8]">
            {t("title")}
          </h1>
          <p className="text-muted-foreground">{t("intro")}</p>
          <p className="text-xs text-muted-foreground">{t("previewNote")}</p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="min-h-11"
            onClick={onChangeKind}
          >
            <RotateCcw aria-hidden />
            {t("kind.change")}
          </Button>
        </header>

        {typeof screen === "number" ? <WizardStepper steps={stepNames} current={screen} /> : null}

        <div className="grid items-start gap-6 lg:grid-cols-[0.75fr_1.25fr]">
          <aside className="relative overflow-hidden rounded-card bg-sand p-6 lg:sticky lg:top-28 lg:p-9">
            <span className="font-mono text-xs text-clay-ink">
              <bdi dir="ltr">{t("stepCount", { n: stepIndex + 1, total: PART_STEPS.length })}</bdi>
            </span>
            <h2 className="mt-5 text-2xl leading-tight font-semibold tracking-display md:text-3xl rtl:leading-[1.8]">
              {t("aside")}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t("asideBody")}</p>
          </aside>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (screen === "preview") finish();
              else next();
            }}
            className="flex min-w-0 flex-col gap-6 rounded-card border border-border bg-surface p-5 pb-28 md:p-8"
          >
            <h2
              ref={headingRef}
              tabIndex={-1}
              className={screen === "done" ? "sr-only" : "text-xl font-semibold outline-none"}
            >
              {heading}
            </h2>

            <div className="overflow-x-clip">
              <AnimatePresence mode="wait" initial={false} custom={direction}>
                <motion.div
                  key={String(screen)}
                  {...slide}
                  transition={{ duration: duration.base, ease: ease.standard }}
                >
                  {screen === 0 ? <PartStepPart /> : null}
                  {screen === 1 ? <PartStepCondition /> : null}
                  {screen === 2 ? (
                    <StepPhotos
                      tips={{
                        title: t("photos.tipsTitle"),
                        items: PHOTO_TIPS.map((k) => t(`photos.${k}`)),
                      }}
                    />
                  ) : null}
                  {screen === 3 ? <PartStepPrice cities={cities} /> : null}
                  {screen === "preview" ? (
                    <PartSellPreview cities={cities} onEdit={(s) => go(PART_STEPS.indexOf(s))} />
                  ) : null}
                  {screen === "done" ? (
                    <div
                      role="status"
                      className="flex flex-col items-center gap-4 py-6 text-center"
                    >
                      <span className="flex size-14 items-center justify-center rounded-full bg-lime text-ink">
                        <Check aria-hidden className="size-7" />
                      </span>
                      <p className="text-2xl font-semibold tracking-display">
                        {t("success.title")}
                      </p>
                      <p className="max-w-md text-muted-foreground">{t("success.body")}</p>
                      <Button type="button" variant="outline" onClick={startOver}>
                        <RotateCcw aria-hidden />
                        {t("success.another")}
                      </Button>
                    </div>
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </div>

            {screen !== "done" ? (
              <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 flex gap-3 border-t border-border bg-background/95 p-3 backdrop-blur md:static md:z-auto md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 md:flex-none"
                  onClick={() =>
                    screen === 0
                      ? onChangeKind()
                      : go(screen === "preview" ? LAST : Math.max(0, (screen as number) - 1))
                  }
                >
                  <ArrowLeft aria-hidden className="rtl:rotate-180" />
                  {common("back")}
                </Button>
                <Button type="submit" className="flex-1 md:ms-auto md:flex-none">
                  {screen === "preview" ? (
                    <>
                      <Check aria-hidden />
                      {t("preview.finish")}
                    </>
                  ) : screen === LAST ? (
                    <>
                      <Eye aria-hidden />
                      {t("toPreview")}
                    </>
                  ) : (
                    <>
                      {common("next")}
                      <ArrowRight aria-hidden className="rtl:rotate-180" />
                    </>
                  )}
                </Button>
              </div>
            ) : null}
          </form>
        </div>
      </div>
    </FormProvider>
  );
}
