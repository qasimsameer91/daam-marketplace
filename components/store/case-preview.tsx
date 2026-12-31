"use client";

import { useEffect, type RefObject } from "react";
import type { CaseShape } from "@/lib/store/case-shape";
import { cn } from "@/lib/utils";
import {
  renderCase,
  type CaseDesign,
  type CaseRenderLayers,
  type CaseRenderResult,
  type CaseTemplate,
} from "./case-render";

export type {
  CaseCalligraphyDraw,
  CaseDesign,
  CaseFont,
  CasePhoto,
  CaseRenderResult,
  CaseTemplate,
} from "./case-render";

/** Logical drawing width of the case in CSS pixels; the canvas is shown smaller on phones. */
const DRAW_W = 280;

/** Canvas preview of the customer's case; redraws whenever the design changes. */
export function CasePreview({
  shape,
  template,
  layers,
  design,
  label,
  canvasRef,
  className,
  onRender,
}: {
  shape: CaseShape;
  /** Loaded blank-case picture for this model, or null to draw the case. */
  template: CaseTemplate | null;
  /** Muse's texture / lighting layers for the material, or null for the drawn ones. */
  layers: CaseRenderLayers | null;
  design: CaseDesign;
  label: string;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  className?: string;
  /** Told after each redraw what the render found (e.g. a calligraphy name too long to fit). */
  onRender?: (result: CaseRenderResult) => void;
}) {
  const {
    material,
    colour,
    photo,
    zoom,
    offX,
    offY,
    turns,
    text,
    textColour,
    font,
    textSize,
    textStyle,
    textY,
    calligraphy,
  } = design;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const result = renderCase(canvas, {
      W: DRAW_W,
      dpr: Math.min(window.devicePixelRatio || 1, 3),
      shape,
      template,
      layers,
      design: {
        material,
        colour,
        photo,
        zoom,
        offX,
        offY,
        turns,
        text,
        textColour,
        font,
        textSize,
        textStyle,
        textY,
        calligraphy,
      },
    });
    onRender?.(result);
  }, [
    canvasRef,
    shape,
    template,
    layers,
    material,
    colour,
    photo,
    zoom,
    offX,
    offY,
    turns,
    text,
    textColour,
    font,
    textSize,
    textStyle,
    textY,
    calligraphy,
    onRender,
  ]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      // Phones: a fixed height so the preview stays small enough to keep on screen while editing.
      // The canvas has a margin for the case's drop shadow, so it is a little wider than the case.
      className={cn("block h-[min(28svh,226px)] w-auto lg:h-auto lg:w-[314px]", className)}
    />
  );
}
