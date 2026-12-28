"use client";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Eye,
  Loader2,
  RotateCcw,
  UserRound,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { PhoneVerifyPanel } from "@/components/auth/phone-verify-panel";
import { WizardStepper } from "@/components/daam/wizard-stepper";
import { Button } from "@/components/ui/button";
import { usePrefersReducedMotion } from "@/hooks/use-daam-motion";
import { usePublishListing, type PublishActions } from "@/hooks/use-publish-listing";
import { useSellDraft } from "@/hooks/use-sell-draft";
import { isRealAuthMode } from "@/lib/auth/auth-mode";
import { decidePhoneGate } from "@/lib/auth/phone-gate";
import { isPhoneVerifyOn } from "@/lib/auth/phone-verify-mode";
import { getSellerPhoneStatus } from "@/lib/auth/user-auth-actions";
import { Link } from "@/lib/i18n/navigation";
import { createListing, uploadListingPhoto } from "@/lib/listings/actions";
import type { CreatedListing, SellActionFailure } from "@/lib/listings/create-listing-result";
import { duration, ease } from "@/lib/motion";
import {
  STEP_FIELDS,
  WIZARD_STEPS,
  createListingSchema,
  createStepSchema,
  emptyListingDraft,
  type ListingField,
  type ListingInput,
  type WizardStep,
} from "@/lib/validation/listing";
import { variantLabel } from "@/lib/domain/variant";
import { parseSellPrefill } from "@/lib/phone-doctor/sell-link";
import { SellFormProvider, type SellData } from "./sell-form-context";
import { SellPreview } from "./sell-preview";
import { SellSuccess } from "./sell-success";
import { StepCondition } from "./step-condition";
import { StepExtras } from "./step-extras";
import { StepPhone } from "./step-phone";
import { StepPhotos } from "./step-photos";
import { StepPrice } from "./step-price";
import { StepPta } from "./step-pta";

type Screen = number | "preview" | "success";
/**
 * Real mode: what stands between a signed-in member and publishing. `verify` = the SMS step
 * (NEXT_PUBLIC_PHONE_VERIFY=on), `soon` = that step isn't open yet, `details` = name/city first.
 */
type PhoneGate = null | "checking" | "verify" | "soon" | "details";
const LAST = WIZARD_STEPS.length - 1;
/** Server actions used when NEXT_PUBLIC_AUTH_MODE=real (stable reference for the hook). */
const PUBLISH_ACTIONS: PublishActions = { uploadListingPhoto, createListing };

function currentMonth(now: Date) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * Sell wizard (plan §8): 6 screens with a progress bar, horizontal slide between screens,
 * per-screen Zod validation (shared schema), local autosave, preview and a stamp on publish.
 */
export function SellWizard(data: SellData) {
  const t = useTranslations("Sell");
  const r = useTranslations("Redesign");
  const tSteps = useTranslations("Sell.steps");
  const common = useTranslations("Common");
  const rtl = useLocale() === "ur";
  const reduced = usePrefersReducedMotion();
  // `/sell?model=<slug>&storage=<gb>` (from Phone Doctor) pre-picks the phone. A saved draft,
  // if there is one, still wins: the seller sees "draft restored" and can start over.
  const searchParams = useSearchParams();
  const form = useForm<ListingInput>({
    defaultValues: {
      ...emptyListingDraft(),
      ...parseSellPrefill(searchParams, data.catalog.models),
    },
  });
  const [screen, setScreen] = useState<Screen>(0);
  const [direction, setDirection] = useState(1);
  const [publishedTitle, setPublishedTitle] = useState("");
  const [now] = useState(() => new Date());
  const headingRef = useRef<HTMLHeadingElement>(null);
  const stepIndex = typeof screen === "number" ? screen : LAST;
  const draft = useSellDraft(form, stepIndex, (n) => setScreen(n));
  // Real saving only behind the flag; otherwise the wizard is the local preview it always was.
  const real = isRealAuthMode();
  const publisher = usePublishListing(PUBLISH_ACTIONS);
  const [saved, setSaved] = useState<CreatedListing | null>(null);
  const [submitError, setSubmitError] = useState<SellActionFailure | null>(null);
  const [gate, setGate] = useState<PhoneGate>(null);
  const busy = publisher.progress.phase !== "idle" || gate === "checking";

  // Free photo blob URLs when the wizard goes away.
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

  /** Apply Zod issues to the form and focus the first invalid field. */
  const applyIssues = (
    issues: { path: PropertyKey[]; message: string }[],
    fields: readonly ListingField[],
  ) => {
    form.clearErrors(fields as ListingField[]);
    let first: ListingField | null = null;
    for (const issue of issues) {
      const field = issue.path[0] as ListingField;
      if (!fields.includes(field) || form.getFieldState(field).error) continue;
      form.setError(field, { type: "zod", message: issue.message });
      first ??= field;
    }
    if (first) requestAnimationFrame(() => document.getElementById(`field-${first}`)?.focus());
    return first;
  };

  const validateStep = (step: WizardStep) => {
    const result = createStepSchema(step, { now }).safeParse(form.getValues());
    if (result.success) {
      form.clearErrors([...STEP_FIELDS[step]]);
      return true;
    }
    applyIssues(result.error.issues, STEP_FIELDS[step]);
    return false;
  };

  const next = () => {
    if (typeof screen !== "number") return;
    const step = WIZARD_STEPS[screen];
    if (!step || !validateStep(step)) return;
    go(screen === LAST ? "preview" : screen + 1);
  };

  /** Send the seller to the first screen with a problem. */
  const showIssues = (issues: { path: PropertyKey[]; message: string }[]) => {
    const fields = new Set(issues.map((i) => i.path[0] as ListingField));
    const target = WIZARD_STEPS.findIndex((s) => STEP_FIELDS[s].some((f) => fields.has(f)));
    const index = Math.max(target, 0);
    go(index);
    const step = WIZARD_STEPS[index]!;
    requestAnimationFrame(() => applyIssues(issues, STEP_FIELDS[step]));
  };

  const publish = async ({ phoneChecked = false }: { phoneChecked?: boolean } = {}) => {
    if (busy) return;
    const values = form.getValues();
    const result = createListingSchema({ now }).safeParse(values);
    if (!result.success) {
      showIssues(result.error.issues);
      return;
    }
    const model = data.catalog.models.find((m) => m.slug === values.modelSlug);
    const name = model?.name ?? `${values.customBrand} ${values.customModel}`.trim();
    const title = values.storageGb
      ? `${name} ${variantLabel(values.ramGb ?? null, values.storageGb)}`
      : name;
    if (real) {
      setSubmitError(null);
      // Posting needs a verified phone (profiles row). Check before uploading any photo.
      if (!phoneChecked) {
        setGate("checking");
        const status = await getSellerPhoneStatus().catch(() => null);
        if (!status || !status.ok) {
          setGate(null);
          setSubmitError({
            ok: false,
            error:
              status?.ok === false && status.error === "no_session"
                ? "not_signed_in"
                : "save_failed",
          });
          return;
        }
        const decision = decidePhoneGate(status.data, isPhoneVerifyOn());
        if (decision !== "publish") {
          setGate(decision);
          return;
        }
        setGate(null);
      }
      const outcome = await publisher.publish(values);
      if (!outcome.ok && outcome.error === "no_profile") {
        setGate(isPhoneVerifyOn() ? "verify" : "soon");
        return;
      }
      if (!outcome.ok) {
        const fieldIssues = (outcome.issues ?? []).filter((i) =>
          WIZARD_STEPS.some((s) => (STEP_FIELDS[s] as readonly string[]).includes(i.field)),
        );
        if (outcome.error === "invalid" && fieldIssues.length) {
          showIssues(fieldIssues.map((i) => ({ path: [i.field], message: i.code })));
        }
        setSubmitError(outcome);
        return;
      }
      setSaved(outcome.data);
    }
    setPublishedTitle(title);
    draft.clear();
    go("success");
  };

  const startOver = () => {
    publisher.reset();
    setGate(null);
    setSaved(null);
    setSubmitError(null);
    form.getValues("photos")?.forEach((p) => URL.revokeObjectURL(p.url));
    form.reset(emptyListingDraft());
    draft.clear();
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

  const stepNames = WIZARD_STEPS.map((s) => tSteps(s));
  const heading =
    screen === "preview"
      ? t("preview.title")
      : screen === "success"
        ? t("success.title")
        : stepNames[stepIndex];

  return (
    <SellFormProvider form={form} data={data}>
      <div className="flex flex-col gap-6">
        <header className="sell-head mb-5 flex flex-col items-center gap-4 text-center">
          <p className="text-[0.65rem] font-bold tracking-[0.18em] text-clay-ink uppercase">
            {r("sellEyebrow")}
          </p>
          <h1 className="text-[clamp(2.2rem,4vw,3.5rem)] leading-tight font-semibold tracking-[-0.05em] rtl:leading-[1.8]">
            {t("title")}
          </h1>
          <p className="text-muted-foreground">{t("intro")}</p>
          <p className="text-xs text-muted-foreground">
            {real ? t("real.note") : t("previewNote")}
          </p>
        </header>

        {draft.restored && screen !== "success" ? (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-muted p-3 text-sm"
          >
            {t("draftRestored")}
            <Button type="button" variant="outline" size="sm" onClick={startOver}>
              <RotateCcw aria-hidden />
              {t("startOver")}
            </Button>
          </div>
        ) : null}

        {typeof screen === "number" ? <WizardStepper steps={stepNames} current={screen} /> : null}

        <div className="grid items-start gap-6 lg:grid-cols-[0.75fr_1.25fr]">
          <aside className="relative overflow-hidden rounded-card bg-sand p-6 lg:sticky lg:top-28 lg:min-h-[600px] lg:p-9">
            <span className="font-mono text-xs text-clay-ink">0{stepIndex + 1} / 06</span>
            <h2 className="mt-5 text-2xl leading-tight font-semibold tracking-display md:text-3xl rtl:leading-[1.8]">
              {r("sellAside")}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {r("sellAsideBody")}
            </p>
          </aside>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (screen === "preview") void publish();
              else next();
            }}
            className="flex min-w-0 flex-col gap-6 rounded-card border border-border bg-surface p-5 pb-28 md:p-8"
          >
            <h2
              ref={headingRef}
              tabIndex={-1}
              className={screen === "success" ? "sr-only" : "text-xl font-semibold outline-none"}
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
                  {screen === 0 ? <StepPhone /> : null}
                  {screen === 1 ? <StepPta /> : null}
                  {screen === 2 ? <StepCondition /> : null}
                  {screen === 3 ? <StepExtras maxMonth={currentMonth(now)} /> : null}
                  {screen === 4 ? <StepPhotos /> : null}
                  {screen === 5 ? <StepPrice /> : null}
                  {screen === "preview" ? (
                    <SellPreview now={now} onEdit={(s) => go(WIZARD_STEPS.indexOf(s))} />
                  ) : null}
                  {screen === "success" ? (
                    <SellSuccess
                      title={publishedTitle}
                      onAnother={startOver}
                      saved={saved ?? undefined}
                    />
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </div>

            {real && screen === "preview" && gate === "soon" ? (
              <div
                role="status"
                className="flex gap-3 rounded-card border border-border bg-warning p-4 text-sm"
              >
                <Clock aria-hidden className="mt-0.5 size-5 shrink-0" />
                <div className="flex flex-col gap-1">
                  <p className="font-semibold">{t("real.phoneSoonTitle")}</p>
                  <p>{t("real.phoneSoonBody")}</p>
                </div>
              </div>
            ) : null}
            {real && screen === "preview" && gate === "details" ? (
              <div
                role="status"
                className="flex gap-3 rounded-card border border-border bg-card p-4 text-sm"
              >
                <UserRound aria-hidden className="mt-0.5 size-5 shrink-0" />
                <div className="flex flex-col gap-1">
                  <p className="font-semibold">{t("real.detailsTitle")}</p>
                  <p>{t("real.detailsBody")}</p>
                  <Link
                    href="/login?next=/sell"
                    className="font-semibold underline underline-offset-4 hover:decoration-2"
                  >
                    {t("real.detailsCta")}
                  </Link>
                </div>
              </div>
            ) : null}
            {real && screen === "preview" && gate === "verify" ? (
              <PhoneVerifyPanel
                onVerified={() => {
                  setGate(null);
                  void publish({ phoneChecked: true });
                }}
              />
            ) : null}
            {real && screen === "preview" && submitError ? (
              <div
                role="alert"
                className="flex gap-3 rounded-card border border-destructive/40 bg-destructive/10 p-4 text-sm"
              >
                <AlertCircle aria-hidden className="mt-0.5 size-5 shrink-0 text-destructive-text" />
                <div className="flex flex-col gap-1">
                  <p className="font-semibold">{t("real.errorTitle")}</p>
                  <p>{t(`real.errors.${submitError.error}`, { limit: submitError.limit ?? 3 })}</p>
                  {submitError.error === "not_signed_in" ? (
                    <Link
                      href="/login"
                      className="font-semibold underline underline-offset-4 hover:decoration-2"
                    >
                      {t("real.signIn")}
                    </Link>
                  ) : null}
                </div>
              </div>
            ) : null}
            {real && busy ? (
              <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 aria-hidden className="size-4 animate-spin reduced-motion:animate-none" />
                {gate === "checking"
                  ? t("real.checkingAccount")
                  : publisher.progress.phase === "uploading"
                    ? t("real.progressPhoto", {
                        n: publisher.progress.n,
                        total: publisher.progress.total,
                      })
                    : t("real.progressSaving")}
              </p>
            ) : null}

            {screen !== "success" ? (
              <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 flex gap-3 border-t border-border bg-background/95 p-3 backdrop-blur md:static md:z-auto md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 md:flex-none"
                  disabled={screen === 0 || busy}
                  onClick={() =>
                    go(screen === "preview" ? LAST : Math.max(0, (screen as number) - 1))
                  }
                >
                  <ArrowLeft aria-hidden className="rtl:rotate-180" />
                  {common("back")}
                </Button>
                <Button
                  type="submit"
                  className="flex-1 md:ms-auto md:flex-none"
                  disabled={busy}
                  aria-busy={busy || undefined}
                >
                  {screen === "preview" ? (
                    <>
                      {busy ? (
                        <Loader2 aria-hidden className="animate-spin reduced-motion:animate-none" />
                      ) : (
                        <Check aria-hidden />
                      )}
                      {real ? t("real.publish") : t("publish")}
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
    </SellFormProvider>
  );
}
