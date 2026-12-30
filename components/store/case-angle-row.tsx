"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { CaseAngleView } from "@/lib/store/case-angles";

export interface CaseAnglePhoto {
  src: string;
  view: CaseAngleView;
}

/**
 * "See this material": a row of product shots of a finished case (every side + close-ups).
 * Tapping one opens a full-screen viewer like the listing gallery's (arrows, arrow keys, counter).
 * Renders nothing when the material has no angle photos.
 */
export function CaseAngleRow({
  materialName,
  photos,
}: {
  materialName: string;
  photos: readonly CaseAnglePhoto[];
}) {
  const t = useTranslations("CaseAngles");
  const rtl = useLocale() === "ur";
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const total = photos.length;
  const current = photos[index] ?? photos[0];
  if (!current) return null;

  const go = (next: number) => setIndex(((next % total) + total) % total);
  const label = (p: CaseAnglePhoto) => t(`views.${p.view}`);
  const onViewerKey = (e: KeyboardEvent) => {
    if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) go(index + 1);
    if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) go(index - 1);
  };

  return (
    <section
      aria-labelledby="cs-angles-h"
      className="flex flex-col gap-2 border-t border-border pt-4"
    >
      <div>
        <h4 id="cs-angles-h" className="text-[15px] font-semibold">
          {t("see")}
        </h4>
        <p className="text-[12px] text-muted-foreground">{t("seeHint")}</p>
      </div>
      <ul className="-mx-1 flex snap-x [scrollbar-width:thin] gap-2 overflow-x-auto px-1 pb-1">
        {photos.map((p, i) => (
          <li key={p.src} className="w-[88px] shrink-0 snap-start sm:w-24">
            <button
              type="button"
              onClick={() => {
                setIndex(i);
                setOpen(true);
              }}
              aria-label={t("openView", { view: label(p) })}
              className="flex w-full flex-col gap-1 rounded-[10px] text-start outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="relative block aspect-square w-full overflow-hidden rounded-[10px] bg-sand">
                <Image
                  src={p.src}
                  alt={t("photoAlt", { name: materialName, view: label(p) })}
                  fill
                  sizes="96px"
                  className="object-cover motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:scale-[1.04]"
                />
              </span>
              <span className="px-0.5 text-[11px] leading-tight text-muted-foreground">
                {label(p)}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="text-[12px] text-muted-foreground">{t("exampleNote")}</p>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          onKeyDown={onViewerKey}
          className="flex h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] flex-col gap-3 p-3 sm:max-w-4xl"
        >
          <DialogTitle className="pe-10 text-sm">
            {t("viewerTitle", { material: materialName, view: label(current) })}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {t("counter", { n: index + 1, total })}
          </DialogDescription>
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-card bg-muted">
            <Image
              src={current.src}
              alt={t("photoAlt", { name: materialName, view: label(current) })}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
          <p className="text-center text-[12px] text-muted-foreground">{t("exampleNote")}</p>
          {total > 1 ? (
            <div className="flex items-center justify-between gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={() => go(index - 1)}
                aria-label={t("prev")}
              >
                <ChevronLeft aria-hidden className="rtl:rotate-180" />
              </Button>
              <span className="text-sm" aria-live="polite">
                <span className="font-semibold">{label(current)}</span>{" "}
                <span className="font-mono text-muted-foreground">
                  {index + 1}/{total}
                </span>
              </span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => go(index + 1)}
                aria-label={t("next")}
              >
                <ChevronRight aria-hidden className="rtl:rotate-180" />
              </Button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
