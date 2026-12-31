/*
 * Layered case renderer (canvas). The order and blend settings are in lib/store/case-render.ts;
 * this file loads Muse's layer pictures and paints. Anything missing (no layer in
 * CASE_RENDER_LAYERS, a picture that fails to load) falls back to the drawn texture and light
 * from case-material-swatch.tsx, so the preview never breaks.
 *
 * Colours here are product shading (light and shadow on a case), not UI tokens.
 */

import {
  CASE_TEXT_SIZES,
  renderLayers,
  type CaseMaterial,
  type CaseMaterialId,
  type CaseTextSize,
  type CaseTextStyle,
} from "@/lib/store/case-materials";
import {
  HIGHLIGHT_GAIN,
  TEXTURE_STRENGTH,
  TEXTURE_TILE_SHARE,
  cropRgba,
  nameOverTexture,
  plateMode,
  plateNeutral,
  shadowPad,
  splitLighting,
  textureBlend,
  tileScale,
} from "@/lib/store/case-render";
import {
  CALLIGRAPHY_FOILS,
  calligraphyAllowed,
  fitCalligraphy,
  type CalligraphyFinish,
  type CalligraphyStyle,
} from "@/lib/store/case-calligraphy";
import { alphaBounds, type CaseBox } from "@/lib/store/case-images";
import { CASE_FONTS, type CaseShape } from "@/lib/store/case-shape";
import { paintName, paintRim, paintSheen, paintTexture } from "./case-material-swatch";

/** A loaded blank-case picture and the box around the case inside it. */
export interface CaseTemplate {
  img: HTMLImageElement;
  box: CaseBox;
}

export type CaseFont = keyof typeof CASE_FONTS;

/** The customer's photo: the original picture, or its background-free cut-out. */
export type CasePhoto = HTMLImageElement | HTMLCanvasElement;

/** A calligraphy name: the style, the foil and the loaded font's CSS family. */
export interface CaseCalligraphyDraw {
  style: CalligraphyStyle;
  finish: CalligraphyFinish;
  /** CSS font-family of the style's font (next/font's family name). */
  family: string;
  /** Changes when the font file finishes loading, so the preview redraws in the real font. */
  loaded?: number;
}

/** What a render found out that the studio shows in words. */
export interface CaseRenderResult {
  /** The calligraphy name had to be drawn below the legible size to fit the case width. */
  calligraphyTooLong: boolean;
}

/** Everything the customer chose, drawn on the case. */
export interface CaseDesign {
  material: CaseMaterial;
  /** Case colour (for clear cases: the phone's colour behind it). */
  colour: string;
  photo: CasePhoto | null;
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
  /** The name in calligraphy with a foil finish, instead of the plain name; null for plain. */
  calligraphy: CaseCalligraphyDraw | null;
}

/** A texture tile ready to paint: split around its grey average, or used as it is. */
export type CaseTexture =
  | { mode: "split"; shadow: HTMLCanvasElement; highlight: HTMLCanvasElement; px: number }
  | { mode: "soft-light" | "source-over"; img: HTMLImageElement; px: number };

/** A lighting plate ready to paint: shadow + highlight layers, or the surface itself. */
export type CaseLighting =
  | { mode: "shade"; shadow: HTMLCanvasElement; highlight: HTMLCanvasElement }
  | { mode: "base"; plate: HTMLCanvasElement };

/** Muse's layers for one material, ready to paint (null where missing or unusable). */
export interface CaseRenderLayers {
  materialId: CaseMaterialId;
  texture: CaseTexture | null;
  lighting: CaseLighting | null;
}

/** Corner radius as a share of the case width (the drawn case and the template estimate). */
const RADIUS = 0.14;
/** Lighting plates are split at most this size (they're soft light; enlarging is fine). */
const LIGHT_MAX = { w: 600, h: 1200 };

function photoSize(p: CasePhoto) {
  return p instanceof HTMLImageElement
    ? { w: p.naturalWidth, h: p.naturalHeight }
    : { w: p.width, h: p.height };
}

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img.naturalWidth > 0 ? img : null);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function canvasFrom(data: Uint8ClampedArray, w: number, h: number) {
  const c = makeCanvas(w, h);
  c.getContext("2d")?.putImageData(new ImageData(new Uint8ClampedArray(data), w, h), 0, 0);
  return c;
}

/** Read a picture's pixels at most `maxW`x`maxH`; null when it can't be read (no CORS). */
function pixels(img: HTMLImageElement, maxW: number, maxH: number) {
  const s = Math.min(1, maxW / img.naturalWidth, maxH / img.naturalHeight);
  const w = Math.max(1, Math.round(img.naturalWidth * s));
  const h = Math.max(1, Math.round(img.naturalHeight * s));
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h);
  try {
    return { data: ctx.getImageData(0, 0, w, h).data, w, h };
  } catch {
    // No CORS on the picture: it would block "Download preview", so it isn't used.
    return null;
  } finally {
    c.width = c.height = 0;
  }
}

/** The tile as the material blends it ("multiply" = split around the tile's grey average). */
function textureFrom(id: CaseMaterialId, img: HTMLImageElement): CaseTexture | null {
  const blend = textureBlend(id);
  if (blend !== "multiply") {
    // Still check it's readable, or the canvas couldn't be downloaded.
    return pixels(img, 8, 8) ? { mode: blend, img, px: img.naturalWidth } : null;
  }
  const px = pixels(img, 1024, 1024);
  if (!px) return null;
  const { shadow, highlight } = splitLighting(px.data, plateNeutral(px.data, 0));
  return {
    mode: "split",
    shadow: canvasFrom(shadow, px.w, px.h),
    highlight: canvasFrom(highlight, px.w, px.h),
    px: px.w,
  };
}

/** The plate cropped to its own case outline, as shade layers or as the surface itself. */
function lightingFrom(id: CaseMaterialId, img: HTMLImageElement): CaseLighting | null {
  const px = pixels(img, LIGHT_MAX.w, LIGHT_MAX.h);
  if (!px) return null;
  const box = alphaBounds(px.data, px.w, px.h, 8);
  if (!box) return null;
  const crop = cropRgba(px.data, px.w, box);
  if (plateMode(id) === "base") return { mode: "base", plate: canvasFrom(crop, box.w, box.h) };
  const { shadow, highlight } = splitLighting(crop, plateNeutral(crop), HIGHLIGHT_GAIN);
  return {
    mode: "shade",
    shadow: canvasFrom(shadow, box.w, box.h),
    highlight: canvasFrom(highlight, box.w, box.h),
  };
}

const layerCache = new Map<CaseMaterialId, Promise<CaseRenderLayers>>();

/** Load (once per material) the texture tile and lighting plate listed in CASE_RENDER_LAYERS. */
export function loadRenderLayers(id: CaseMaterialId): Promise<CaseRenderLayers> {
  const hit = layerCache.get(id);
  if (hit) return hit;
  const urls = renderLayers(id);
  const job = Promise.all([
    urls.texture ? loadImage(urls.texture) : Promise.resolve(null),
    urls.lighting ? loadImage(urls.lighting) : Promise.resolve(null),
  ]).then(([tile, plate]) => ({
    materialId: id,
    texture: tile ? textureFrom(id, tile) : null,
    lighting: plate ? lightingFrom(id, plate) : null,
  }));
  layerCache.set(id, job);
  return job;
}

/** True when a material has any layer listed (so the studio knows to load them). */
export function hasRenderLayers(id: CaseMaterialId): boolean {
  const u = renderLayers(id);
  return Boolean(u.texture || u.lighting);
}

function drawPhoto(ctx: CanvasRenderingContext2D, W: number, H: number, d: CaseDesign) {
  const photo = d.photo;
  if (!photo) return;
  const { w, h } = photoSize(photo);
  if (!w || !h) return;
  ctx.save();
  ctx.translate(W / 2 + d.offX * W, H / 2 + d.offY * H);
  ctx.rotate((d.turns * Math.PI) / 2);
  const sideways = d.turns % 2 === 1;
  const iw = sideways ? h : w;
  const ih = sideways ? w : h;
  const cover = Math.max(W / iw, H / ih) * d.zoom;
  ctx.drawImage(photo, (-w * cover) / 2, (-h * cover) / 2, w * cover, h * cover);
  ctx.restore();
}

/**
 * Wood and carbon in the chosen colour: the wood keeps its grain but takes the colour's hue
 * and some of its depth; the carbon weave is darkened toward black, graphite or navy.
 */
function tintSurface(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  m: CaseMaterial,
  colour: string,
) {
  ctx.save();
  ctx.fillStyle = colour;
  if (m.id === "wood") {
    ctx.globalCompositeOperation = "color";
    ctx.globalAlpha = 0.45;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = 0.3;
    ctx.fillRect(0, 0, W, H);
  } else if (m.id === "carbon") {
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = 0.6;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/** Muse's texture tile over the case, blended the way the material takes light. */
function applyTexture(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  m: CaseMaterial,
  tex: CaseTexture,
  colour: string,
) {
  const k = tileScale(W, tex.px, TEXTURE_TILE_SHARE[m.id]);
  const fill = (src: HTMLCanvasElement | HTMLImageElement, op: GlobalCompositeOperation) => {
    const pattern = ctx.createPattern(src, "repeat");
    if (!pattern) return;
    pattern.setTransform(new DOMMatrix().scale(k));
    ctx.globalCompositeOperation = op;
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, W, H);
  };
  ctx.save();
  ctx.globalAlpha = TEXTURE_STRENGTH[m.id];
  if (tex.mode === "split") {
    fill(tex.shadow, "multiply");
    fill(tex.highlight, "screen");
  } else {
    fill(tex.img, tex.mode);
  }
  ctx.restore();
  if (tex.mode === "source-over") tintSurface(ctx, W, H, m, colour);
}

/** The lighting plate stretched over the case: shadows multiplied, highlights screened. */
function applyLighting(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  light: Extract<CaseLighting, { mode: "shade" }>,
) {
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.drawImage(light.shadow, 0, 0, W, H);
  ctx.globalCompositeOperation = "screen";
  ctx.drawImage(light.highlight, 0, 0, W, H);
  ctx.restore();
}

/** Reused full-size scratch canvases for pressed names (no new canvas per slider step). */
const scratch: HTMLCanvasElement[] = [];
function scratchCanvas(i: number, w: number, h: number) {
  let c = scratch[i];
  if (!c) {
    c = makeCanvas(w, h);
    scratch[i] = c;
  }
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  } else {
    c.getContext("2d")?.clearRect(0, 0, w, h);
  }
  return c;
}

/**
 * A name pressed into (deboss) or raised from (emboss) the material: no ink, only light and
 * shadow on the letter walls, so the leather's own grain shows inside the letters.
 */
function paintPressedName(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  size: number,
  style: "emboss" | "deboss",
) {
  const dev = ctx.canvas;
  const tf = ctx.getTransform();
  const dpr = Math.hypot(tf.a, tf.b) || 1;
  const e = Math.max(0.6, size * 0.035);
  const setup = (g: CanvasRenderingContext2D) => {
    g.setTransform(tf);
    g.font = ctx.font;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.direction = "inherit";
  };
  const mask = scratchCanvas(0, dev.width, dev.height);
  const mg = mask.getContext("2d");
  const inv = scratchCanvas(1, dev.width, dev.height);
  const ig = inv.getContext("2d");
  if (!mg || !ig) return;
  setup(mg);
  mg.fillStyle = "rgb(0,0,0)";
  mg.fillText(text, x, y, maxW);
  ig.setTransform(1, 0, 0, 1, 0, 0);
  ig.fillStyle = "rgb(0,0,0)";
  ig.fillRect(0, 0, inv.width, inv.height);
  ig.globalCompositeOperation = "destination-out";
  ig.drawImage(mask, 0, 0);
  ig.globalCompositeOperation = "source-over";

  /** Shadow of everything around the letters, falling inside them (an inner shadow). */
  const inner = (colour: string, dx: number, dy: number, blur: number) => {
    const layer = scratchCanvas(2, dev.width, dev.height);
    const lg = layer.getContext("2d");
    if (!lg) return;
    lg.setTransform(1, 0, 0, 1, 0, 0);
    lg.shadowColor = colour;
    lg.shadowOffsetX = dx * dpr;
    lg.shadowOffsetY = dy * dpr;
    lg.shadowBlur = blur * dpr;
    lg.drawImage(inv, 0, 0);
    lg.shadowColor = "rgba(0,0,0,0)";
    lg.globalCompositeOperation = "destination-in";
    lg.drawImage(mask, 0, 0);
    lg.globalCompositeOperation = "source-over";
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(layer, 0, 0);
    ctx.restore();
  };

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = "inherit";
  if (style === "deboss") {
    // Pressed in, light from the top-left: the floor is a little darker, the top-left walls
    // are in shadow and the bottom-right walls catch the light.
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    ctx.fillText(text, x, y, maxW);
    ctx.restore();
    inner("rgba(0,0,0,0.7)", e, e * 1.2, e * 1.2);
    inner("rgba(255,255,255,0.35)", -e * 0.8, -e, e * 0.8);
    return;
  }
  // Raised: a soft shadow falls bottom-right outside the letters (drawn from text placed far
  // off the canvas so only its shadow lands here), the letter tops catch a little light.
  const far = 10000;
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowOffsetX = (far + e * 0.9) * dpr;
  ctx.shadowOffsetY = e * 1.2 * dpr;
  ctx.shadowBlur = e * 1.6 * dpr;
  ctx.fillStyle = "rgb(0,0,0)";
  ctx.fillText(text, x - far, y, maxW);
  ctx.shadowColor = "rgba(0,0,0,0)";
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  ctx.fillText(text, x, y, maxW);
  ctx.restore();
  inner("rgba(255,255,255,0.5)", e * 0.8, e * 0.8, e);
  inner("rgba(0,0,0,0.42)", -e * 0.8, -e * 0.9, e);
}

/**
 * A calligraphy name hot-stamped in metal foil: a metallic gradient across the letters, a bright
 * top-left and a dark bottom-right letter edge (the foil is pressed a little into the case), one
 * soft specular streak and a small shadow. Arabic-script styles are drawn right to left, so the
 * browser shapes and orders the letters correctly. `ctx.font` must already be set.
 */
function paintFoilName(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  d: CaseCalligraphyDraw,
) {
  const dev = ctx.canvas;
  const tf = ctx.getTransform();
  const dpr = Math.hypot(tf.a, tf.b) || 1;
  const foil = CALLIGRAPHY_FOILS[d.finish];
  const dir: CanvasDirection = d.style.script === "arabic" ? "rtl" : "ltr";
  const setup = (g: CanvasRenderingContext2D) => {
    g.setTransform(tf);
    g.font = ctx.font;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.direction = dir;
  };
  const layer = scratchCanvas(3, dev.width, dev.height);
  const g = layer.getContext("2d");
  const edge = scratchCanvas(4, dev.width, dev.height);
  const eg = edge.getContext("2d");
  if (!g || !eg) return;
  setup(g);
  const m = g.measureText(text);
  const half = m.width / 2;
  const top = y - (m.actualBoundingBoxAscent || size * 0.6);
  const bottom = y + (m.actualBoundingBoxDescent || size * 0.4);

  // 1. The foil: a metallic gradient running diagonally across the whole name.
  const grad = g.createLinearGradient(x - half, top, x + half, bottom);
  for (const [at, c] of foil.stops) grad.addColorStop(at, c);
  g.fillStyle = grad;
  g.fillText(text, x, y);

  // 2. Letter edges: the letters minus a shifted copy leave a thin rim on one side.
  const e = Math.max(0.5, size * 0.028);
  const rim = (colour: string, dx: number, dy: number) => {
    eg.setTransform(1, 0, 0, 1, 0, 0);
    eg.globalCompositeOperation = "source-over";
    eg.clearRect(0, 0, edge.width, edge.height);
    setup(eg);
    eg.fillStyle = colour;
    eg.fillText(text, x, y);
    eg.globalCompositeOperation = "destination-out";
    eg.fillStyle = "rgb(0,0,0)";
    eg.fillText(text, x + dx, y + dy);
    eg.globalCompositeOperation = "source-over";
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-atop";
    g.drawImage(edge, 0, 0);
    g.restore();
  };
  rim(foil.edgeLight, e, e);
  rim(foil.edgeDark, -e, -e);

  // 3. One soft specular streak across the metal (only on the letters).
  g.save();
  g.globalCompositeOperation = "source-atop";
  const streak = g.createLinearGradient(x - half, top, x + half * 0.4, bottom);
  streak.addColorStop(0, "rgba(255,255,255,0)");
  streak.addColorStop(0.42, "rgba(255,255,255,0)");
  streak.addColorStop(0.5, "rgba(255,255,255,0.5)");
  streak.addColorStop(0.58, "rgba(255,255,255,0)");
  streak.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = streak;
  g.fillRect(x - half - size, top - size, (half + size) * 2, bottom - top + size * 2);
  g.restore();

  // 4. Onto the case with a small, soft shadow.
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowOffsetX = e * 0.6 * dpr;
  ctx.shadowOffsetY = e * 0.9 * dpr;
  ctx.shadowBlur = e * 1.5 * dpr;
  ctx.drawImage(layer, 0, 0);
  ctx.restore();
}

/**
 * Font and size for a calligraphy name on a W-wide case: the asked-for size, drawn smaller
 * (never squeezed) when the name is wider than the case allows.
 */
function setCalligraphyFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  W: number,
  textSize: CaseTextSize,
  c: CaseCalligraphyDraw,
): { size: number; tooLong: boolean } {
  const font = (px: number) => `${c.style.weight} ${px}px ${c.family}`;
  const ref = 100;
  ctx.font = font(ref);
  const before = ctx.direction;
  ctx.direction = c.style.script === "arabic" ? "rtl" : "ltr";
  const measured = ctx.measureText(text).width;
  ctx.direction = before;
  const wanted = W * 0.17 * CASE_TEXT_SIZES[textSize] * c.style.scale;
  const fit = fitCalligraphy({ measured, refSize: ref, W, wanted });
  ctx.font = font(fit.size);
  return fit;
}

/** Material, colour, photo, name and light over the whole W×H area (the caller clips it). */
function drawDesign(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  d: CaseDesign,
  layers: CaseRenderLayers | null,
  onPicture: boolean,
): CaseRenderResult {
  const m = d.material;
  const f = m.finish;
  const r = W * RADIUS;
  const mine = layers && layers.materialId === m.id ? layers : null;
  const light = mine?.lighting ?? null;
  const base = light?.mode === "base" ? light : null;
  const shade = light?.mode === "shade" ? light : null;
  // A surface plate (wood, carbon) already is the texture.
  const tile = base ? null : (mine?.texture ?? null);

  // 1. The design: case colour, photo, printed name.
  ctx.fillStyle = d.colour;
  ctx.fillRect(0, 0, W, H);
  if (f.surface === "clear") {
    // Clear plastic over the phone: a faint cool haze; the print sits inside the clear edge,
    // so the phone's own colour shows around it (and through any transparent part).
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
  } else if (base) {
    // Wood / carbon: Muse's plate is the surface, in the chosen colour.
    ctx.drawImage(base.plate, 0, 0, W, H);
    tintSurface(ctx, W, H, m, d.colour);
    if (m.design.photo) drawPhoto(ctx, W, H, d);
  } else {
    // Without Muse's tile, the drawn texture goes under the print, as before.
    if (!tile) paintTexture(ctx, W, H, f);
    if (m.design.photo) drawPhoto(ctx, W, H, d);
  }
  const text = m.design.text ? [...d.text.trim()].slice(0, m.maxText).join("") : "";
  const style = m.textStyles.includes(d.textStyle) ? d.textStyle : m.textStyles[0]!;
  const foil = text && d.calligraphy && calligraphyAllowed(m) ? d.calligraphy : null;
  let size = 0;
  let tooLong = false;
  if (text && foil) {
    const fit = setCalligraphyFont(ctx, text, W, d.textSize, foil);
    size = fit.size;
    tooLong = fit.tooLong;
  } else if (text) {
    const fit = Math.min(W * 0.12, (W * 1.5) / Math.max([...text].length, 1));
    size = fit * CASE_TEXT_SIZES[d.textSize];
    ctx.font = CASE_FONTS[d.font].replace("1em", `${size}px`);
    if (!nameOverTexture(style)) {
      paintName(ctx, text, W / 2, H * d.textY, W * 0.86, style, d.colour, d.textColour, f);
    }
  }

  // 2. Muse's texture over the design.
  if (tile) applyTexture(ctx, W, H, m, tile, d.colour);

  // 3. Names made in the material itself; foil is stamped on top of the surface.
  if (foil) {
    paintFoilName(ctx, text, W / 2, H * d.textY, size, foil);
  } else if (text && nameOverTexture(style)) {
    if (style === "emboss" || style === "deboss") {
      paintPressedName(ctx, text, W / 2, H * d.textY, W * 0.86, size, style);
    } else {
      paintName(ctx, text, W / 2, H * d.textY, W * 0.86, style, d.colour, d.textColour, f);
    }
  }

  // 4. Light: Muse's plate, or the drawn glare / sheen.
  if (shade) applyLighting(ctx, W, H, shade);
  else if (!base) paintSheen(ctx, W, H, f);

  // 5. The case's edge: Muse's plates carry their own (bumpers, stitching, clear rim);
  //    otherwise the drawn one (on a template the picture's own outline trims it).
  if (!light) paintRim(ctx, W, H, r, f, d.colour, onPicture ? 0 : r);
  return { calligraphyTooLong: tooLong };
}

/** The drawn case: rounded outline from the phone's size and a rough camera block. */
function drawDrawnCase(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  shape: CaseShape,
  d: CaseDesign,
  layers: CaseRenderLayers | null,
): CaseRenderResult {
  const r = W * RADIUS;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(1, 1, W - 2, H - 2, r);
  ctx.clip();
  const result = drawDesign(ctx, W, H, d, layers, false);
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
  return result;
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
  layers: CaseRenderLayers | null,
): CaseRenderResult {
  const { img, box } = template;
  const paint = () => ctx.drawImage(img, box.x, box.y, box.w, box.h, 0, 0, W, H);
  ctx.save();
  const result = drawDesign(ctx, W, H, d, layers, true);
  ctx.globalCompositeOperation = "destination-in";
  paint();
  ctx.globalCompositeOperation = "multiply";
  paint();
  // Multiply can't add alpha outside the case, but trim once more so edges stay clean.
  ctx.globalCompositeOperation = "destination-in";
  paint();
  ctx.restore();
  return result;
}

/** Case height for a W-wide drawing (from the template picture or the phone's size). */
export function caseHeight(W: number, shape: CaseShape, template: CaseTemplate | null): number {
  return template
    ? Math.round((W * template.box.h) / Math.max(template.box.w, 1))
    : Math.round((W * shape.height) / shape.width);
}

let caseLayer: HTMLCanvasElement | null = null;

/**
 * Render the whole case onto `out`: the case W drawing-pixels wide, a margin for its soft drop
 * shadow on every side, at `dpr` device pixels per drawing pixel. The preview and "Download
 * preview" use this same canvas.
 */
export function renderCase(
  out: HTMLCanvasElement,
  opts: {
    W: number;
    dpr: number;
    shape: CaseShape;
    template: CaseTemplate | null;
    design: CaseDesign;
    layers: CaseRenderLayers | null;
  },
): CaseRenderResult {
  const { W, dpr, shape, template, design, layers } = opts;
  const H = caseHeight(W, shape, template);
  const pad = shadowPad(W);
  out.width = Math.round((W + pad * 2) * dpr);
  out.height = Math.round((H + pad * 2) * dpr);
  const none: CaseRenderResult = { calligraphyTooLong: false };
  const octx = out.getContext("2d");
  if (!octx) return none;

  // The case on its own layer (so the shadow is cast by its exact outline).
  caseLayer ??= makeCanvas(1, 1);
  caseLayer.width = Math.round(W * dpr);
  caseLayer.height = Math.round(H * dpr);
  const cctx = caseLayer.getContext("2d");
  if (!cctx) return none;
  cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cctx.clearRect(0, 0, W, H);
  const result = template
    ? drawOnTemplate(cctx, W, H, template, design, layers)
    : drawDrawnCase(cctx, W, H, shape, design, layers);

  octx.setTransform(1, 0, 0, 1, 0, 0);
  octx.clearRect(0, 0, out.width, out.height);
  octx.save();
  octx.shadowColor = "rgba(0,0,0,0.28)";
  octx.shadowBlur = W * 0.045 * dpr;
  octx.shadowOffsetY = W * 0.018 * dpr;
  octx.drawImage(caseLayer, pad * dpr, pad * dpr, caseLayer.width, caseLayer.height);
  octx.restore();
  return result;
}
