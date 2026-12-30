"use client";

import { useEffect, type RefObject } from "react";
import type { CaseBox } from "@/lib/store/case-images";
import {
  CASE_TEXT_SIZES,
  type CaseMaterial,
  type CaseTextSize,
  type CaseTextStyle,
} from "@/lib/store/case-materials";
import { CASE_FONTS, type CaseShape } from "@/lib/store/case-shape";
import { cn } from "@/lib/utils";
import { paintName, paintRim, paintSheen, paintTexture } from "./case-material-swatch";

/** A loaded blank-case picture and the box around the case inside it. */
export interface CaseTemplate {
  img: HTMLImageElement;
  box: CaseBox;
}

export type CaseFont = keyof typeof CASE_FONTS;

/** Everything the customer chose, drawn on the case. */
export interface CaseDesign {
  material: CaseMaterial;
  /** Case colour (for clear cases: the phone's colour behind it). */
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
  textSize: CaseTextSize;
  textStyle: CaseTextStyle;
  /** Text height as a fraction of the case height. */
  textY: number;
}

/** Logical drawing width in CSS pixels; the canvas is shown smaller on phones by CSS. */
const DRAW_W = 280;
/** Corner radius as a share of the case width (the drawn case and the template estimate). */
const RADIUS = 0.14;

function drawPhoto(ctx: CanvasRenderingContext2D, W: number, H: number, d: CaseDesign) {
  const photo = d.photo;
  if (!photo) return;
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

/** Material, colour, photo, name and light over the whole W×H area (the caller clips it). */
function drawDesign(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  d: CaseDesign,
  onPicture = false,
) {
  const m = d.material;
  const f = m.finish;
  const r = W * RADIUS;
  ctx.fillStyle = d.colour;
  ctx.fillRect(0, 0, W, H);
  if (f.surface === "clear") {
    // Clear plastic over the phone: a faint cool haze; the print sits inside the clear edge,
    // so the phone's own colour shows around it (and through any transparent part of a PNG).
    ctx.fillStyle = "rgba(225,235,245,0.14)";
    ctx.fillRect(0, 0, W, H);
    if (d.photo && m.design.photo) {
      const inset = W * 0.065;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(inset, inset, W - inset * 2, H - inset * 2, Math.max(4, r - inset));
      ctx.clip();
      drawPhoto(ctx, W, H, d);
      ctx.restore();
    }
  } else {
    paintTexture(ctx, W, H, f);
    if (m.design.photo) drawPhoto(ctx, W, H, d);
  }
  const text = [...d.text.trim()].slice(0, m.maxText).join("");
  if (text && m.design.text) {
    const fit = Math.min(W * 0.12, (W * 1.5) / Math.max([...text].length, 1));
    const size = fit * CASE_TEXT_SIZES[d.textSize];
    ctx.font = CASE_FONTS[d.font].replace("1em", `${size}px`);
    const style = m.textStyles.includes(d.textStyle) ? d.textStyle : m.textStyles[0]!;
    paintName(ctx, text, W / 2, H * d.textY, W * 0.86, style, d.colour, d.textColour, f);
  }
  // Glossy / matte prints get their light over the photo too.
  paintSheen(ctx, W, H, f);
  paintRim(ctx, W, H, r, f, d.colour, onPicture ? 0 : r);
}

/** The drawn case: rounded outline from the phone's size and a rough camera block. */
function drawDrawnCase(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  shape: CaseShape,
  d: CaseDesign,
) {
  const r = W * RADIUS;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(1, 1, W - 2, H - 2, r);
  ctx.clip();
  drawDesign(ctx, W, H, d);
  // Camera area (rough position; the print is fitted to the exact model).
  const c = shape.camera;
  const cx = c.x * W;
  const cy = c.y * H;
  const cw = c.w * W;
  const ch = c.h * H;
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, ch, Math.min(cw, ch) * 0.28);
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
    ctx.fillStyle = "rgb(44,44,48)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lx, ly, lens * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = "rgb(8,8,10)";
    ctx.fill();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(1, 1, W - 2, H - 2, r);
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
  drawDesign(ctx, W, H, d, true);
  ctx.globalCompositeOperation = "destination-in";
  paint();
  ctx.globalCompositeOperation = "multiply";
  paint();
  // Multiply can't add alpha outside the case, but trim once more so edges stay clean.
  ctx.globalCompositeOperation = "destination-in";
  paint();
  ctx.restore();
}

/** Draws the whole case at W wide (height from the template or the phone's size); returns H. */
export function drawCase(
  ctx: CanvasRenderingContext2D,
  W: number,
  shape: CaseShape,
  template: CaseTemplate | null,
  d: CaseDesign,
): number {
  const H = template
    ? Math.round((W * template.box.h) / Math.max(template.box.w, 1))
    : Math.round((W * shape.height) / shape.width);
  if (template) drawOnTemplate(ctx, W, H, template, d);
  else drawDrawnCase(ctx, W, H, shape, d);
  return H;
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
  } = design;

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
    };
    if (template) drawOnTemplate(ctx, W, H, template, d);
    else drawDrawnCase(ctx, W, H, shape, d);
  }, [
    canvasRef,
    shape,
    template,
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
