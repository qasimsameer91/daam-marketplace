"use client";

import { Heart, Smartphone } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import type { CaseStudioMode } from "@/lib/store/case-couple";
import type { CaseMaterialId } from "@/lib/store/case-materials";
import { cn } from "@/lib/utils";
import { CaseCoupleStudio } from "./case-couple-studio";
import { CASE_MODEL_EVENT, CaseStudio, type CaseModel } from "./case-studio";

/** "Single" / "Couple" switch above the case studio; only the chosen studio is on the page. */
export function CaseStudioModes({
  models,
  initialMode,
  initialSlug,
  initialMaterial,
  initialLeft,
  initialRight,
}: {
  models: CaseModel[];
  initialMode: CaseStudioMode;
  initialSlug?: string;
  initialMaterial?: CaseMaterialId;
  initialLeft?: string;
  initialRight?: string;
}) {
  const t = useTranslations("CaseCouple");
  const [mode, setMode] = useState<CaseStudioMode>(initialMode);
  const [singleSlug, setSingleSlug] = useState(initialSlug);

  function choose(next: CaseStudioMode) {
    setMode(next);
    const url = new URL(window.location.href);
    if (next === "couple") url.searchParams.set("mode", "couple");
    else url.searchParams.delete("mode");
    url.hash = "";
    window.history.replaceState(null, "", url);
  }

  // "Popular phones" picks a phone for a single case: switch back to it with that phone.
  useEffect(() => {
    if (mode !== "couple") return;
    function onPick(e: Event) {
      const slug = (e as CustomEvent<string>).detail;
      if (typeof slug !== "string") return;
      setSingleSlug(slug);
      choose("single");
    }
    window.addEventListener(CASE_MODEL_EVENT, onPick);
    return () => window.removeEventListener(CASE_MODEL_EVENT, onPick);
  });

  const modes = [
    { id: "single", Icon: Smartphone, label: t("modeSingle") },
    { id: "couple", Icon: Heart, label: t("modeCouple") },
  ] as const;

  return (
    <div className="flex flex-col gap-4">
      <div
        role="radiogroup"
        aria-label={t("modeLabel")}
        className="grid w-full grid-cols-2 gap-1 rounded-full bg-sand p-1 sm:w-fit"
      >
        {modes.map(({ id, Icon, label }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={mode === id}
            onClick={() => choose(id)}
            className={cn(
              "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[14px] font-semibold",
              mode === id ? "bg-plum text-paper" : "text-ink",
            )}
          >
            <Icon aria-hidden className="size-4 shrink-0" />
            {label}
          </button>
        ))}
      </div>
      {mode === "couple" ? (
        <>
          <p className="max-w-[70ch] text-[14px] text-muted-foreground">{t("intro")}</p>
          <CaseCoupleStudio
            models={models}
            initialLeft={initialLeft ?? singleSlug}
            initialRight={initialRight}
            initialMaterial={initialMaterial}
          />
        </>
      ) : (
        <CaseStudio
          key={singleSlug ?? ""}
          models={models}
          initialSlug={singleSlug}
          initialMaterial={initialMaterial}
        />
      )}
    </div>
  );
}
