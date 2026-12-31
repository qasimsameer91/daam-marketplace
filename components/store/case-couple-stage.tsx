"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import type { LoadedCaseTemplate } from "@/hooks/use-case-template";
import { COUPLE_GAP_MM, type CoupleSplit, type Rect } from "@/lib/store/case-couple";
import { CASE_MATERIAL_COLOURS, type CaseMaterial } from "@/lib/store/case-materials";
import { shadowPad } from "@/lib/store/case-render";
import type { CaseShape } from "@/lib/store/case-shape";
import { CASE_TEXT_COLOURS } from "@/lib/store/case-shape";
import { cn } from "@/lib/utils";
import {
  caseHeight,
  renderCase,
  type CaseDesign,
  type CasePhoto,
  type CaseRenderLayers,
} from "./case-render";

/** Drawing width of the wider of the two cases; the other is drawn to the same mm scale. */
const DRAW_MAX = 240;
/** How far each case slides out in "Apart", as a share of the wider case. */
const APART_SHARE = 0.16;
/** Most device pixels a half is cut at (the case preview never needs more). */
const CROP_MAX = 1200;

export interface CoupleSide {
  shape: CaseShape;
  template: LoadedCaseTemplate | null;
  layers: CaseRenderLayers | null;
  material: CaseMaterial;
  /** Accessible name of this case's canvas. */
  label: string;
}

/** Both cases in drawing pixels, at one shared mm scale, plus the gap between them. */
export function coupleDrawSizes(left: CoupleSide, right: CoupleSide) {
  const k = DRAW_MAX / Math.max(left.shape.width, right.shape.width, 1);
  const lw = left.shape.width * k;
  const rw = right.shape.width * k;
  return {
    left: { w: lw, h: caseHeight(lw, left.shape, left.template) },
    right: { w: rw, h: caseHeight(rw, right.shape, right.template) },
    gap: COUPLE_GAP_MM * k,
  };
}

/** The camera area of a side, as fractions of its case. */
export function sideCamera(side: CoupleSide): Rect {
  return side.template?.camera ?? side.shape.camera;
}

function photoSize(p: CasePhoto) {
  return p instanceof HTMLImageElement
    ? { w: p.naturalWidth, h: p.naturalHeight }
    : { w: p.width, h: p.height };
}

/** Cut `src` (picture pixels) out of the artwork into `out`, sized for a w×h case at `dpr`. */
function cutHalf(
  out: HTMLCanvasElement,
  art: CasePhoto,
  src: Rect,
  w: number,
  h: number,
  dpr: number,
) {
  const s = Math.min(1, CROP_MAX / Math.max(w * dpr, h * dpr));
  out.width = Math.max(1, Math.round(w * dpr * s));
  out.height = Math.max(1, Math.round(h * dpr * s));
  const ctx = out.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, out.width, out.height);
  // Keep the source inside the picture (float rounding), so every browser draws it.
  const { w: iw, h: ih } = photoSize(art);
  const x = Math.max(0, Math.min(iw, src.x));
  const y = Math.max(0, Math.min(ih, src.y));
  const sw = Math.min(iw - x, src.w);
  const sh = Math.min(ih - y, src.h);
  if (sw <= 0 || sh <= 0) return;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(art, x, y, sw, sh, 0, 0, out.width, out.height);
}

function designFor(material: CaseMaterial, photo: CasePhoto | null): CaseDesign {
  return {
    material,
    colour: CASE_MATERIAL_COLOURS[material.colours[0]!],
    photo,
    zoom: 1,
    offX: 0,
    offY: 0,
    turns: 0,
    text: "",
    textColour: CASE_TEXT_COLOURS[0].value,
    font: "sans",
    textSize: "m",
    textStyle: material.textStyles[0]!,
    textY: 0.78,
    calligraphy: null,
  };
}

function prefersReducedMotion() {
  return (
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true ||
    document.querySelector('[data-reduced-motion="true"]') !== null
  );
}

/**
 * The two cases side by side with the picture split across them, and an "Apart / Together"
 * switch that slides them together (transform only; reduced motion: a quick fade instead).
 * The stage is always laid out left → right (the picture's left half is the left phone),
 * in Urdu too.
 */
export function CaseCoupleStage({
  left,
  right,
  artwork,
  split,
  label,
}: {
  left: CoupleSide;
  right: CoupleSide;
  artwork: CasePhoto | null;
  split: CoupleSplit | null;
  label: string;
}) {
  const t = useTranslations("CaseCouple");
  const [together, setTogether] = useState(true);
  const [faded, setFaded] = useState(false);
  const fadeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leftRef = useRef<HTMLCanvasElement | null>(null);
  const rightRef = useRef<HTMLCanvasElement | null>(null);
  const crops = useRef<{ left: HTMLCanvasElement | null; right: HTMLCanvasElement | null }>({
    left: null,
    right: null,
  });

  const size = coupleDrawSizes(left, right);

  useEffect(
    () => () => {
      if (fadeTimer.current) clearTimeout(fadeTimer.current);
    },
    [],
  );

  useEffect(() => {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const draw = (
      canvas: HTMLCanvasElement | null,
      side: CoupleSide,
      key: "left" | "right",
      w: number,
      h: number,
    ) => {
      if (!canvas) return;
      let photo: HTMLCanvasElement | null = null;
      if (artwork && split) {
        crops.current[key] ??= document.createElement("canvas");
        photo = crops.current[key];
        cutHalf(photo, artwork, split[key], w, h, dpr);
      }
      renderCase(canvas, {
        W: w,
        dpr,
        shape: side.shape,
        template: side.template,
        layers: side.layers,
        design: designFor(side.material, photo),
      });
    };
    draw(leftRef.current, left, "left", size.left.w, size.left.h);
    draw(rightRef.current, right, "right", size.right.w, size.right.h);
  }, [left, right, artwork, split, size.left.w, size.left.h, size.right.w, size.right.h]);

  function show(next: boolean) {
    if (next === together) return;
    if (fadeTimer.current) clearTimeout(fadeTimer.current);
    if (!prefersReducedMotion()) {
      setTogether(next);
      return;
    }
    // Reduced motion: fade out, swap the layout, fade back in (opacity only).
    setFaded(true);
    fadeTimer.current = setTimeout(() => {
      setTogether(next);
      setFaded(false);
    }, 120);
  }

  // Layout in drawing pixels, turned into percentages so the stage scales to any width.
  const padL = shadowPad(size.left.w);
  const padR = shadowPad(size.right.w);
  const pad = Math.max(padL, padR);
  const apart = Math.round(APART_SHARE * Math.max(size.left.w, size.right.w));
  const caseH = Math.max(size.left.h, size.right.h);
  const stageW = 2 * (pad + apart) + size.left.w + size.gap + size.right.w;
  const stageH = caseH + 2 * pad;
  const x0 = pad + apart;
  const box = (x: number, y: number, w: number, h: number): CSSProperties => ({
    insetInlineStart: `${(x / stageW) * 100}%`,
    top: `${(y / stageH) * 100}%`,
    width: `${(w / stageW) * 100}%`,
    height: `${(h / stageH) * 100}%`,
  });
  const lw = size.left.w + 2 * padL;
  const rw = size.right.w + 2 * padR;
  const slide = (dir: -1 | 1, w: number): CSSProperties => ({
    transform: together ? "translateX(0)" : `translateX(${((dir * apart) / w) * 100}%)`,
  });
  const moving =
    "transition-transform duration-(--duration-hero) ease-[cubic-bezier(0.2,0,0,1)] reduced-motion:transition-none";

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div
        role="group"
        aria-label={label}
        dir="ltr"
        // Phones: the pair is scaled down to fit the width and about a quarter of the screen height.
        style={{
          aspectRatio: `${stageW} / ${stageH}`,
          maxWidth: `min(100%, calc(27svh * ${stageW / stageH}))`,
        }}
        className={cn(
          "relative w-full transition-opacity duration-(--duration-fast) lg:max-w-full!",
          faded ? "opacity-0" : "opacity-100",
        )}
      >
        <canvas
          ref={leftRef}
          role="img"
          aria-label={left.label}
          style={{
            ...box(x0 - padL, pad + caseH - size.left.h - padL, lw, size.left.h + 2 * padL),
            ...slide(-1, lw),
          }}
          className={cn("absolute block", moving)}
        />
        <canvas
          ref={rightRef}
          role="img"
          aria-label={right.label}
          style={{
            ...box(
              x0 + size.left.w + size.gap - padR,
              pad + caseH - size.right.h - padR,
              rw,
              size.right.h + 2 * padR,
            ),
            ...slide(1, rw),
          }}
          className={cn("absolute block", moving)}
        />
      </div>
      <div
        role="radiogroup"
        aria-label={t("viewLabel")}
        className="inline-flex gap-1 rounded-full bg-sand p-1"
      >
        {(
          [
            [false, t("apart")],
            [true, t("together")],
          ] as const
        ).map(([value, text]) => (
          <button
            key={String(value)}
            type="button"
            role="radio"
            aria-checked={together === value}
            onClick={() => show(value)}
            className={cn(
              "min-h-11 rounded-full px-5 text-[13px] font-semibold",
              together === value ? "bg-plum text-paper" : "text-ink",
            )}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
