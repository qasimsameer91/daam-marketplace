"use client";

import { Check, RotateCw, TriangleAlert } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { CalligraphyFontsState } from "@/hooks/use-calligraphy-fonts";
import {
  CALLIGRAPHY_FINISHES,
  calligraphySwatch,
  foilCss,
  type CalligraphyFinish,
  type CalligraphyScript,
  type CalligraphyStyle,
  type CalligraphyStyleId,
} from "@/lib/store/case-calligraphy";
import { cn } from "@/lib/utils";

const chip = "min-h-11 rounded-full border border-border px-4 text-[13px] font-semibold";

/** One style tile: Muse's swatch picture when there is one, else the name live in that style. */
function StyleTile({
  style,
  finish,
  family,
  sample,
}: {
  style: CalligraphyStyle;
  finish: CalligraphyFinish;
  family: string;
  sample: string;
}) {
  const swatch = calligraphySwatch(style.id, finish);
  const [failed, setFailed] = useState<string | null>(null);
  if (swatch && failed !== swatch) {
    return (
      <span aria-hidden className="relative block h-16 w-full overflow-hidden rounded-[10px]">
        <Image
          src={swatch}
          alt=""
          fill
          sizes="(max-width: 640px) 46vw, 220px"
          className="object-cover"
          onError={() => setFailed(swatch)}
        />
      </span>
    );
  }
  const rtl = style.script === "arabic";
  return (
    <span
      aria-hidden
      className="flex h-16 w-full items-center justify-center overflow-hidden rounded-[10px] bg-plum px-2"
    >
      <span
        dir={rtl ? "rtl" : "ltr"}
        lang={rtl ? "ur" : "en"}
        // Foil colours are product colours (lib/store/case-calligraphy.ts), shown in the font.
        style={{
          fontFamily: family,
          fontWeight: style.weight,
          backgroundImage: foilCss(finish),
        }}
        className="max-w-full truncate bg-clip-text py-2 text-[22px] leading-[1.6] text-transparent"
      >
        {sample}
      </span>
    </span>
  );
}

/** The calligraphy part of the case studio's Text step: style and foil finish. */
export function CaseCalligraphyPicker({
  text,
  script,
  styles,
  active,
  finish,
  fonts,
  onStyle,
  onFinish,
  onRetry,
  tooLong,
}: {
  text: string;
  /** Script of the offered styles (from what the customer typed, or the page language). */
  script: CalligraphyScript;
  styles: readonly CalligraphyStyle[];
  active: CalligraphyStyleId;
  finish: CalligraphyFinish;
  fonts: CalligraphyFontsState;
  onStyle: (id: CalligraphyStyleId) => void;
  onFinish: (f: CalligraphyFinish) => void;
  onRetry: () => void;
  tooLong: boolean;
}) {
  const t = useTranslations("CaseStudio.calligraphy");
  const sample = text.trim() || (script === "arabic" ? t("sampleArabic") : t("sampleLatin"));

  let grid;
  if (fonts.kind === "error") {
    grid = (
      <div role="alert" className="flex flex-col items-start gap-2 rounded-[14px] bg-sand p-4">
        <p className="flex items-start gap-2 text-[13px] font-semibold text-danger-ink">
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t("loadFailed")}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className={cn(chip, "inline-flex items-center gap-2 bg-paper")}
        >
          <RotateCw aria-hidden className="size-4" />
          {t("retry")}
        </button>
      </div>
    );
  } else if (fonts.kind !== "ready") {
    grid = (
      <div role="status" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <span className="sr-only">{t("loading")}</span>
        {styles.map((s) => (
          <span
            key={s.id}
            aria-hidden
            className="block h-[100px] rounded-[14px] bg-sand motion-safe:animate-pulse"
          />
        ))}
      </div>
    );
  } else if (styles.length === 0) {
    grid = <p className="text-[13px] text-muted-foreground">{t("noStyles")}</p>;
  } else {
    grid = (
      <div
        role="radiogroup"
        aria-label={t("styleLabel")}
        className="grid grid-cols-2 gap-2 sm:grid-cols-3"
      >
        {styles.map((s) => {
          const on = s.id === active;
          return (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onStyle(s.id)}
              className={cn(
                "relative flex min-h-11 flex-col gap-1.5 rounded-[14px] border bg-paper p-2 text-start motion-safe:transition-transform motion-safe:duration-200 motion-safe:active:scale-[0.98]",
                on ? "border-plum ring-2 ring-plum" : "border-border hover:bg-sand",
              )}
            >
              <StyleTile style={s} finish={finish} family={fonts.families[s.id]} sample={sample} />
              {on ? (
                <span
                  aria-hidden
                  className="absolute end-3 top-3 grid size-6 place-items-center rounded-full bg-paper text-plum"
                >
                  <Check className="size-3.5" />
                </span>
              ) : null}
              <span className="px-1 pb-0.5 text-[13px] leading-tight font-semibold">
                {t(`styles.${s.id}`)}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-[13px] font-semibold">{t("styleLabel")}</legend>
        <p className="text-[12px] text-muted-foreground" aria-live="polite">
          {script === "arabic" ? t("scriptArabic") : t("scriptLatin")}
        </p>
        {grid}
      </fieldset>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] font-semibold">{t("finishLabel")}</legend>
        <div role="radiogroup" aria-label={t("finishLabel")} className="flex flex-wrap gap-2">
          {CALLIGRAPHY_FINISHES.map((f) => {
            const on = f === finish;
            return (
              <button
                key={f}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onFinish(f)}
                className={cn(
                  chip,
                  "inline-flex items-center gap-2",
                  on ? "border-plum bg-plum text-paper" : "bg-paper",
                )}
              >
                <span
                  aria-hidden
                  style={{ backgroundImage: foilCss(f) }}
                  className="size-4 shrink-0 rounded-full border border-border"
                />
                {on ? <Check aria-hidden className="size-3.5" /> : null}
                {t(`finishes.${f}`)}
              </button>
            );
          })}
        </div>
      </fieldset>
      <div aria-live="polite">
        {tooLong ? (
          <p className="flex items-start gap-2 rounded-[14px] bg-warning p-3 text-[13px] font-semibold text-warning-ink">
            <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            {t("tooLong")}
          </p>
        ) : null}
      </div>
    </div>
  );
}
