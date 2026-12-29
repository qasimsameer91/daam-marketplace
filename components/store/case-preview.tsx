"use client";

import { useEffect, type RefObject } from "react";
import type { CaseBox } from "@/lib/store/case-images";
import { CASE_FONTS, type CaseShape } from "@/lib/store/case-shape";
import { cn } from "@/lib/utils";

/** A loaded blank-case picture and the box around the case inside it. */
export interface CaseTemplate {
  img: HTMLImageElement;
  box: CaseBox;
}

export type CaseFinish = "soft" | "glossy" | "matte";
export type CaseFont = keyof typeof CASE_FONTS;

/** Everything the customer chose, drawn on the case. */
export interface CaseDesign {
  colour: string;
  photo: HTMLImageElement | null;
  zoom: number;
  offX: number;
  offY: number;
  /** Quarter turns of the photo, 0–3. */
  turns: number;
  text: string;
  textColour: string;
  font: CaseFont;
  /** Text height as a fraction of the case height. */
  textY: number;
  finish: CaseFinish;
}

/** Logical drawing width in CSS pixels; the canvas is shown smaller on phones by CSS. */
const DRAW_W = 280;

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Colour, photo, text and finish over the whole W×H area (the caller clips it to the case). */
function drawDesign(ctx: CanvasRenderingContext2D, W: number, H: number, d: CaseDesign) {
  ctx.fillStyle = d.colour;
  ctx.fillRect(0, 0, W, H);
  if (d.photo) {
    const photo = d.photo;
    ctx.save();
    ctx.translate(W / 2 + d.offX * W, H / 2 + d.offY * H);
    ctx.rotate((d.turns * Math.PI) / 2);
    const sideways = d.turns % 2 === 1;
    const iw = sideways ? photo.naturalHeight : photo.naturalWidth;
    const ih = sideways ? photo.naturalWidth : photo.naturalHeight;
    const cover = Math.max(W / iw, H / ih) * d.zoom;
    ctx.drawImage(
      photo,
      (-photo.naturalWidth * cover) / 2,
      (-photo.naturalHeight * cover) / 2,
      photo.naturalWidth * cover,
      photo.naturalHeight * cover,
    );
    ctx.restore();
  }
  const text = d.text.trim();
  if (text) {
    const size = Math.min(W * 0.12, (W * 1.5) / Math.max(text.length, 1));
    ctx.save();
    ctx.font = CASE_FONTS[d.font].replace("1em", `${size}px`);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = "inherit";
    ctx.shadowColor = "rgba(0,0,0,0.25)";
    ctx.shadowBlur = 6;
    ctx.fillStyle = d.textColour;
    ctx.fillText(text, W / 2, H * d.textY, W * 0.86);
    ctx.restore();
  }
  if (d.finish !== "matte") {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, `rgba(255,255,255,${d.finish === "glossy" ? 0.22 : 0.1})`);
    g.addColorStop(0.45, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
}

/** The drawn case: rounded outline from the phone's size and a rough camera block. */
function drawDrawnCase(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  shape: CaseShape,
  d: CaseDesign,
) {
  const r = W * 0.14;
  ctx.save();
  roundRect(ctx, 1, 1, W - 2, H - 2, r);
  ctx.clip();
  drawDesign(ctx, W, H, d);
  // Camera area (rough position; the print is fitted to the exact model).
  const c = shape.camera;
  const cx = c.x * W;
  const cy = c.y * H;
  const cw = c.w * W;
  const ch = c.h * H;
  roundRect(ctx, cx, cy, cw, ch, Math.min(cw, ch) * 0.28);
  ctx.fillStyle = "rgba(18,18,18,0.92)";
  ctx.fill();
  const cols = cw > ch ? Math.min(c.lenses, 2) : 1;
  const rows = Math.ceil(c.lenses / cols);
  const lens = Math.min(cw / cols, ch / rows) * 0.36;
  for (let i = 0; i < c.lenses; i++) {
    const lx = cx + (cw / cols) * ((i % cols) + 0.5);
    const ly = cy + (ch / rows) * (Math.floor(i / cols) + 0.5);
    ctx.beginPath();
    ctx.arc(lx, ly, lens, 0, Math.PI * 2);
    ctx.fillStyle = "#2c2c30";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lx, ly, lens * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = "#08080a";
    ctx.fill();
  }
  ctx.restore();
  roundRect(ctx, 1, 1, W - 2, H - 2, r);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(0,0,0,0.28)";
  ctx.stroke();
}

/**
 * A real blank-case picture: the design is kept only where the template is opaque (the case,
 * not the camera hole), then the template is multiplied on top for its edges and shading.
 */
function drawOnTemplate(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  template: CaseTemplate,
  d: CaseDesign,
) {
  const { img, box } = template;
  const paint = () => ctx.drawImage(img, box.x, box.y, box.w, box.h, 0, 0, W, H);
  ctx.save();
  drawDesign(ctx, W, H, d);
  ctx.globalCompositeOperation = "destination-in";
  paint();
  ctx.globalCompositeOperation = "multiply";
  paint();
  // Multiply can't add alpha outside the case, but trim once more so edges stay clean.
  ctx.globalCompositeOperation = "destination-in";
  paint();
  ctx.restore();
}

/** Canvas preview of the customer's case; redraws whenever the design changes. */
export function CasePreview({
  shape,
  template,
  design,
  label,
  canvasRef,
  className,
}: {
  shape: CaseShape;
  /** Loaded blank-case picture for this model, or null to draw the case. */
  template: CaseTemplate | null;
  design: CaseDesign;
  label: string;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  className?: string;
}) {
  const { colour, photo, zoom, offX, offY, turns, text, textColour, font, textY, finish } = design;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = DRAW_W;
    const H = template
      ? Math.round((W * template.box.h) / Math.max(template.box.w, 1))
      : Math.round((W * shape.height) / shape.width);
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const d: CaseDesign = {
      colour,
      photo,
      zoom,
      offX,
      offY,
      turns,
      text,
      textColour,
      font,
      textY,
      finish,
    };
    if (template) drawOnTemplate(ctx, W, H, template, d);
    else drawDrawnCase(ctx, W, H, shape, d);
  }, [
    canvasRef,
    shape,
    template,
    colour,
    photo,
    zoom,
    offX,
    offY,
    turns,
    text,
    textColour,
    font,
    textY,
    finish,
  ]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      // Phones: a fixed height so the preview stays small enough to keep on screen while editing.
      className={cn("block h-[min(26svh,210px)] w-auto lg:h-auto lg:w-[280px]", className)}
    />
  );
}
