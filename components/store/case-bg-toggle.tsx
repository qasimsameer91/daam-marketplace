"use client";

import { AlertCircle, Check, Loader2, RotateCw } from "lucide-react";
import { useTranslations } from "next-intl";
import type { BgMode, BgStatus } from "@/hooks/use-bg-removal";
import { cn } from "@/lib/utils";

const MODES: readonly BgMode[] = ["original", "removed"];

/**
 * Before / after switch for the case photo: "Original" or "Remove background" (runs on the
 * device the first time it is picked), with progress, the result and any error in words.
 */
export function CaseBgToggle({
  mode,
  status,
  done,
  onChoose,
}: {
  mode: BgMode;
  status: BgStatus;
  /** A cut-out exists for the current photo. */
  done: boolean;
  onChoose: (mode: BgMode) => void;
}) {
  const t = useTranslations("CaseRender");
  const busy = status.kind === "busy";
  const pct =
    busy && status.progress?.stage === "download" ? Math.round(status.progress.share * 100) : null;

  return (
    <div className="flex flex-col gap-2 rounded-[14px] bg-sand p-3">
      <p id="cs-bg-label" className="text-[13px] font-semibold">
        {t("bgLegend")}
      </p>
      <div
        role="radiogroup"
        aria-labelledby="cs-bg-label"
        aria-describedby="cs-bg-status"
        className="grid grid-cols-2 gap-1 rounded-full bg-paper p-1"
      >
        {MODES.map((m) => {
          const on = mode === m;
          return (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChoose(m)}
              className={cn(
                "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-semibold motion-safe:transition-colors motion-safe:duration-200",
                on ? "bg-plum text-paper" : "text-ink hover:bg-sand",
              )}
            >
              {on ? <Check aria-hidden className="size-3.5 shrink-0" /> : null}
              {m === "original" ? t("bgOriginal") : t("bgRemoved")}
            </button>
          );
        })}
      </div>
      <div id="cs-bg-status" aria-live="polite" className="min-h-5 text-[12px]">
        {busy ? (
          <p className="flex items-center gap-2 font-semibold">
            <Loader2 aria-hidden className="size-4 shrink-0 motion-safe:animate-spin" />
            <span>
              {t("bgWorking")}
              {pct !== null ? (
                <span className="font-normal text-muted-foreground">
                  {" "}
                  {t("bgDownloading", { pct })}
                </span>
              ) : null}
            </span>
          </p>
        ) : status.kind === "error" ? (
          <div role="alert" className="flex flex-wrap items-center gap-2">
            <p className="flex items-start gap-2 font-semibold text-danger-ink">
              <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
              {status.reason === "load"
                ? t("bgErrorLoad")
                : status.reason === "no-subject"
                  ? t("bgErrorNoSubject")
                  : t("bgErrorRun")}
            </p>
            <button
              type="button"
              onClick={() => onChoose("removed")}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-paper px-4 text-[13px] font-semibold"
            >
              <RotateCw aria-hidden className="size-3.5" />
              {t("bgRetry")}
            </button>
          </div>
        ) : mode === "removed" && done ? (
          <p className="flex items-start gap-2 font-semibold">
            <Check aria-hidden className="mt-0.5 size-4 shrink-0" />
            {t("bgDone")}
          </p>
        ) : (
          <p className="text-muted-foreground">{t("bgNote")}</p>
        )}
      </div>
    </div>
  );
}
