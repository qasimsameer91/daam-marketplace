"use client";

import { ArrowLeft, ArrowRight, Loader2, Stethoscope } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { WizardStepper } from "@/components/daam/wizard-stepper";
import { Button } from "@/components/ui/button";
import { usePrefersReducedMotion } from "@/hooks/use-daam-motion";
import { PHOTO_SLOTS, type CheckFields, type PhotoSlot } from "@/lib/phone-doctor/schema";
import type { CheckResponse, DoctorCatalog } from "@/lib/phone-doctor/types";
import { DoctorModelStep } from "./doctor-model-step";
import { DoctorPhotoStep, type DoctorPhoto } from "./doctor-photo-step";
import {
  DoctorQuestionsStep,
  answersProblems,
  emptyDraftAnswers,
  parseBattery,
  type DraftAnswers,
} from "./doctor-questions-step";
import { DoctorResult } from "./doctor-result";

type Step = 0 | 1 | 2 | 3;
type Result = Extract<CheckResponse, { status: "result" }>;
type ErrorCode = Extract<CheckResponse, { status: "error" }>["code"] | "network";

export interface PhoneDoctorProps {
  catalog: DoctorCatalog;
  /** True only when the server has an AI grader configured. */
  aiEnabled: boolean;
  /** content_blocks copy for the CPID warning. */
  cpidCopy: string;
}

const EMPTY_PHOTOS: Record<PhotoSlot, DoctorPhoto | null> = {
  front: null,
  back: null,
  sides: null,
};

/**
 * Phone Doctor (estimate only, never an offer): model → photos → questions → result.
 * Photos are sent only when the AI check is switched on, and only for that one check.
 */
export function PhoneDoctor({ catalog, aiEnabled, cpidCopy }: PhoneDoctorProps) {
  const t = useTranslations("PhoneDoctor");
  const reduced = usePrefersReducedMotion();
  const [step, setStep] = useState<Step>(0);
  const [modelSlug, setModelSlug] = useState<string | null>(null);
  const [storageGb, setStorageGb] = useState<number | null>(null);
  const [photos, setPhotos] = useState(EMPTY_PHOTOS);
  const [answers, setAnswers] = useState<DraftAnswers>(emptyDraftAnswers);
  const [needSelf, setNeedSelf] = useState(!aiEnabled);
  const [aiFailed, setAiFailed] = useState(false);
  const [showProblems, setShowProblems] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ code: ErrorCode; minutes?: number } | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const photosRef = useRef(photos);

  const model = catalog.models.find((m) => m.slug === modelSlug) ?? null;
  const storages = model ? [...new Set(model.variants.map((v) => v.storageGb))] : [];
  const needsStorage = storages.length > 1;

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);
  // Free preview blob URLs when the page goes away.
  useEffect(
    () => () => {
      for (const p of Object.values(photosRef.current)) if (p) URL.revokeObjectURL(p.url);
    },
    [],
  );

  const go = (next: Step) => {
    setError(null);
    setShowProblems(false);
    setStep(next);
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
  };

  const chooseModel = (slug: string | null) => {
    setModelSlug(slug);
    const m = catalog.models.find((x) => x.slug === slug);
    const sizes = m ? [...new Set(m.variants.map((v) => v.storageGb))] : [];
    setStorageGb(sizes.length === 1 ? sizes[0]! : null);
  };

  const setPhoto = (slot: PhotoSlot, photo: DoctorPhoto | null) => {
    setPhotos((prev) => {
      const old = prev[slot];
      if (old) URL.revokeObjectURL(old.url);
      return { ...prev, [slot]: photo };
    });
  };

  const allPhotos = PHOTO_SLOTS.every((s) => photos[s]);
  const phoneReady = !!model && model.priced && (!needsStorage || storageGb !== null);

  const next = () => {
    if (step === 0) {
      if (!phoneReady) return setShowProblems(true);
      return go(1);
    }
    if (step === 1) {
      if (aiEnabled && !allPhotos) return setShowProblems(true);
      return go(2);
    }
  };

  const submit = async () => {
    if (!model) return go(0);
    if (answersProblems(answers, needSelf).length) {
      setShowProblems(true);
      requestAnimationFrame(() =>
        document.querySelector<HTMLElement>("[data-doctor-invalid='true']")?.focus(),
      );
      return;
    }
    const fields: CheckFields = {
      modelSlug: model.slug,
      storageGb,
      answers: {
        batteryHealth: parseBattery(answers.batteryText),
        pta: answers.pta!,
        box: answers.box!,
        charger: answers.charger === "yes",
        age: answers.age!,
        screen: needSelf ? answers.screen : null,
        body: needSelf ? answers.body : null,
      },
    };
    const form = new FormData();
    form.set("fields", JSON.stringify(fields));
    // Photos only go to the server when the AI check is on and hasn't failed already.
    if (aiEnabled && !needSelf) {
      for (const slot of PHOTO_SLOTS) {
        const p = photos[slot];
        if (p) form.set(slot, p.blob, `${slot}.webp`);
      }
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/phone-doctor/check", { method: "POST", body: form });
      const body = (await res.json()) as CheckResponse;
      if (body.status === "result") {
        setResult(body);
        go(3);
      } else if (body.status === "needs_self_assessment") {
        setNeedSelf(true);
        setAiFailed(body.ai === "failed");
        requestAnimationFrame(() => document.getElementById("doctor-self")?.focus());
      } else {
        setError({
          code: body.code,
          minutes: body.retryAfterSeconds ? Math.ceil(body.retryAfterSeconds / 60) : undefined,
        });
      }
    } catch {
      setError({ code: "network" });
    } finally {
      setBusy(false);
    }
  };

  const startOver = () => {
    for (const p of Object.values(photos)) if (p) URL.revokeObjectURL(p.url);
    setPhotos(EMPTY_PHOTOS);
    setAnswers(emptyDraftAnswers());
    setModelSlug(null);
    setStorageGb(null);
    setNeedSelf(!aiEnabled);
    setAiFailed(false);
    setResult(null);
    go(0);
  };

  const stepNames = [t("steps.phone"), t("steps.photos"), t("steps.questions"), t("steps.result")];

  return (
    <section
      aria-labelledby="doctor-step-heading"
      className="flex min-w-0 flex-col gap-6 rounded-card border-2 border-border bg-surface p-5 md:p-8"
    >
      <WizardStepper steps={stepNames} current={step} />

      <h2
        id="doctor-step-heading"
        ref={headingRef}
        tabIndex={-1}
        className="font-display text-2xl font-extrabold tracking-display outline-none rtl:leading-[1.8]"
      >
        {stepNames[step]}
      </h2>

      <div
        key={step}
        className="animate-in duration-300 ease-standard fade-in slide-in-from-bottom-2 reduced-motion:slide-in-from-bottom-0"
      >
        {step === 0 ? (
          <DoctorModelStep
            catalog={catalog}
            model={model}
            storageGb={storageGb}
            onModel={chooseModel}
            onStorage={setStorageGb}
            showProblems={showProblems}
          />
        ) : null}
        {step === 1 ? (
          <DoctorPhotoStep
            aiEnabled={aiEnabled}
            photos={photos}
            onPhoto={setPhoto}
            showProblems={showProblems}
          />
        ) : null}
        {step === 2 ? (
          <DoctorQuestionsStep
            answers={answers}
            onChange={setAnswers}
            needSelf={needSelf}
            aiFailed={aiFailed}
            showProblems={showProblems}
          />
        ) : null}
        {step === 3 && result ? (
          <DoctorResult result={result} cpidCopy={cpidCopy} onAgain={startOver} />
        ) : null}
      </div>

      <div role="alert" aria-live="assertive" className="empty:hidden">
        {error ? (
          <p className="rounded-card border-2 border-ink bg-danger p-3 text-sm text-ink">
            {t(`errors.${error.code}`, { minutes: error.minutes ?? 10 })}
          </p>
        ) : null}
      </div>

      {step < 3 ? (
        <div className="flex gap-3 border-t-2 border-border pt-5">
          <Button
            type="button"
            variant="outline"
            className="flex-1 border-2 md:flex-none"
            disabled={step === 0 || busy}
            onClick={() => go((step - 1) as Step)}
          >
            <ArrowLeft aria-hidden className="rtl:rotate-180" />
            {t("back")}
          </Button>
          {step === 2 ? (
            <Button
              type="button"
              className="flex-1 border-2 border-ink md:ms-auto md:flex-none"
              onClick={submit}
              disabled={busy}
              aria-busy={busy || undefined}
            >
              {busy ? (
                <Loader2 aria-hidden className="animate-spin reduced-motion:animate-none" />
              ) : (
                <Stethoscope aria-hidden />
              )}
              {busy ? t("checking") : t("check")}
            </Button>
          ) : (
            <Button
              type="button"
              className="flex-1 border-2 border-ink md:ms-auto md:flex-none"
              onClick={next}
              disabled={step === 0 && !!model && !model.priced}
            >
              {step === 1 && !aiEnabled ? t("photos.skip") : t("next")}
              <ArrowRight aria-hidden className="rtl:rotate-180" />
            </Button>
          )}
        </div>
      ) : null}
    </section>
  );
}
