"use client";

import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId } from "react";
import { ChipGroup } from "@/components/sell/chip-group";
import { Input } from "@/components/ui/input";
import { BODY_CONDITIONS, SCREEN_CONDITIONS } from "@/lib/domain/condition";
import type { BodyCondition, ScreenCondition } from "@/lib/domain/condition";
import { PTA_STATUSES, type PtaStatus } from "@/lib/domain/pta";
import { Link } from "@/lib/i18n/navigation";
import {
  AGE_ANSWERS,
  BOX_ANSWERS,
  type AgeAnswer,
  type BoxAnswer,
} from "@/lib/phone-doctor/schema";

export interface DraftAnswers {
  batteryText: string;
  pta: PtaStatus | null;
  box: BoxAnswer | null;
  charger: "yes" | "no" | null;
  age: AgeAnswer | null;
  screen: ScreenCondition | null;
  body: BodyCondition | null;
}

export function emptyDraftAnswers(): DraftAnswers {
  return {
    batteryText: "",
    pta: null,
    box: null,
    charger: null,
    age: null,
    screen: null,
    body: null,
  };
}

/** "" → null (don't know); "88" → 88; anything else → NaN (invalid). */
export function parseBattery(text: string): number | null {
  const s = text.trim().replace(/%$/, "").trim();
  if (!s) return null;
  if (!/^\d{1,3}$/.test(s)) return Number.NaN;
  const n = Number(s);
  return n >= 40 && n <= 100 ? n : Number.NaN;
}

export type AnswerField = "screen" | "body" | "battery" | "pta" | "box" | "charger" | "age";

export function answersProblems(a: DraftAnswers, needSelf: boolean): AnswerField[] {
  const problems: AnswerField[] = [];
  if (needSelf && !a.screen) problems.push("screen");
  if (needSelf && !a.body) problems.push("body");
  if (Number.isNaN(parseBattery(a.batteryText))) problems.push("battery");
  if (!a.pta) problems.push("pta");
  if (!a.box) problems.push("box");
  if (!a.charger) problems.push("charger");
  if (!a.age) problems.push("age");
  return problems;
}

interface Props {
  answers: DraftAnswers;
  onChange: (next: DraftAnswers) => void;
  needSelf: boolean;
  aiFailed: boolean;
  showProblems: boolean;
}

/** Step 3: what photos can't show (battery, PTA, box, age) + self-check when there's no AI grade. */
export function DoctorQuestionsStep({
  answers,
  onChange,
  needSelf,
  aiFailed,
  showProblems,
}: Props) {
  const t = useTranslations("PhoneDoctor.questions");
  const id = useId();
  const problems = new Set(showProblems ? answersProblems(answers, needSelf) : []);
  const set = <K extends keyof DraftAnswers>(key: K, value: DraftAnswers[K]) =>
    onChange({ ...answers, [key]: value });

  const required = (field: AnswerField) =>
    problems.has(field) ? (
      <p id={`${id}-${field}-err`} className="text-sm text-destructive-text">
        {field === "battery" ? t("batteryInvalid") : t("required")}
      </p>
    ) : null;
  const invalidProps = (field: AnswerField) => ({
    invalid: problems.has(field),
    describedBy: problems.has(field) ? `${id}-${field}-err` : undefined,
  });
  // The first invalid group receives focus on submit.
  const firstProblem = [...problems][0];
  const marker = (field: AnswerField) =>
    firstProblem === field ? { "data-doctor-invalid": "true" } : {};

  return (
    <div className="flex flex-col gap-8">
      {needSelf ? (
        <div
          id="doctor-self"
          tabIndex={-1}
          className="flex flex-col gap-6 rounded-card border-2 border-border bg-muted/60 p-4 outline-none md:p-5"
        >
          <div className="flex flex-col gap-1">
            <h3 className="font-display text-lg font-bold">{t("selfTitle")}</h3>
            {aiFailed ? (
              <p role="status" className="flex gap-2 text-sm">
                <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
                {t("aiFailed")}
              </p>
            ) : null}
            <p className="text-sm text-muted-foreground">{t("selfIntro")}</p>
          </div>
          <div {...marker("screen")} tabIndex={-1} className="flex flex-col gap-1 outline-none">
            <ChipGroup
              name="doctor-screen"
              legend={t("screen")}
              options={SCREEN_CONDITIONS.map((v) => ({ value: v, label: t(`screenValues.${v}`) }))}
              value={answers.screen}
              onChange={(v) => set("screen", v as ScreenCondition)}
              {...invalidProps("screen")}
            />
            {required("screen")}
          </div>
          <div {...marker("body")} tabIndex={-1} className="flex flex-col gap-1 outline-none">
            <ChipGroup
              name="doctor-body"
              legend={t("body")}
              options={BODY_CONDITIONS.map((v) => ({ value: v, label: t(`bodyValues.${v}`) }))}
              value={answers.body}
              onChange={(v) => set("body", v as BodyCondition)}
              {...invalidProps("body")}
            />
            {required("body")}
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-battery`} className="text-sm font-semibold">
          {t("battery")}
        </label>
        <Input
          id={`${id}-battery`}
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          value={answers.batteryText}
          onChange={(e) => set("batteryText", e.target.value)}
          placeholder={t("batteryPlaceholder")}
          className="h-12 max-w-40 border-2 font-mono"
          aria-invalid={problems.has("battery") || undefined}
          aria-describedby={
            problems.has("battery") ? `${id}-battery-hint ${id}-battery-err` : `${id}-battery-hint`
          }
          {...marker("battery")}
        />
        <p id={`${id}-battery-hint`} className="text-xs text-muted-foreground">
          {t("batteryHint")}
        </p>
        {required("battery")}
      </div>

      <div {...marker("pta")} tabIndex={-1} className="flex flex-col gap-1 outline-none">
        <ChipGroup
          name="doctor-pta"
          legend={t("pta")}
          options={PTA_STATUSES.map((v) => ({ value: v, label: t(`ptaValues.${v}`) }))}
          value={answers.pta}
          onChange={(v) => set("pta", v as PtaStatus)}
          {...invalidProps("pta")}
        />
        {required("pta")}
        <Link
          href="/pta-guide"
          prefetch={false}
          target="_blank"
          className="self-start text-xs font-semibold underline underline-offset-4"
        >
          {t("ptaHelp")}
        </Link>
      </div>

      <div {...marker("box")} tabIndex={-1} className="flex flex-col gap-1 outline-none">
        <ChipGroup
          name="doctor-box"
          legend={t("box")}
          options={BOX_ANSWERS.map((v) => ({ value: v, label: t(`boxValues.${v}`) }))}
          value={answers.box}
          onChange={(v) => set("box", v as BoxAnswer)}
          {...invalidProps("box")}
        />
        {required("box")}
      </div>

      <div {...marker("charger")} tabIndex={-1} className="flex flex-col gap-1 outline-none">
        <ChipGroup
          name="doctor-charger"
          legend={t("charger")}
          options={(["yes", "no"] as const).map((v) => ({
            value: v,
            label: t(`chargerValues.${v}`),
          }))}
          value={answers.charger}
          onChange={(v) => set("charger", v as "yes" | "no")}
          {...invalidProps("charger")}
        />
        {required("charger")}
      </div>

      <div {...marker("age")} tabIndex={-1} className="flex flex-col gap-1 outline-none">
        <ChipGroup
          name="doctor-age"
          legend={t("age")}
          options={AGE_ANSWERS.map((v) => ({ value: v, label: t(`ageValues.${v}`) }))}
          value={answers.age}
          onChange={(v) => set("age", v as AgeAnswer)}
          {...invalidProps("age")}
        />
        {required("age")}
      </div>
    </div>
  );
}
