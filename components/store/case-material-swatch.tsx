"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  CASE_MATERIAL_COLOURS,
  luminance,
  materialSwatch,
  seededRandom,
  type CaseMaterial,
  type CaseMaterialFinish,
  type CaseTextStyle,
} from "@/lib/store/case-materials";
import { cn } from "@/lib/utils";

/*
 * Canvas painters shared by the material swatches and the case preview. Every texture is drawn
 * here from numbers (no pictures), so the canvas stays untainted and "Download preview" works.
 * Colours inside are product shading (light and shadow), not UI tokens.
 */

/** Tiles are drawn at 2× and scaled down, so grain stays fine on sharp screens. */
const TILE_SCALE = 2;
const tiles = new Map<string, HTMLCanvasElement>();

function tile(key: "noise" | "pebble" | "weave", size: number) {
  const hit = tiles.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = size * TILE_SCALE;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const rnd = seededRandom(key.length * 977);
  if (key === "noise") {
    const img = ctx.createImageData(c.width, c.height);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = rnd() < 0.5 ? 0 : 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = Math.round(rnd() * 30);
    }
    ctx.putImageData(img, 0, 0);
  } else if (key === "pebble") {
    // Leather: a fine network of creases between small rounded pebbles, each lit from above.
    const S = c.width;
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.fillRect(0, 0, S, S);
    const pebbles: [number, number, number, number, number][] = [];
    for (let i = 0; i < 760; i++) {
      const rx = (1 + rnd() * 1.3) * TILE_SCALE;
      pebbles.push([rnd() * S, rnd() * S, rx, rx * (0.7 + rnd() * 0.4), rnd() * Math.PI]);
    }
    // Draw again across the edges so the tile repeats without seams.
    const each = (draw: (x: number, y: number, rx: number, ry: number, rot: number) => void) => {
      for (const [x, y, rx, ry, rot] of pebbles) {
        for (const dx of [-S, 0, S]) {
          for (const dy of [-S, 0, S]) {
            const px = x + dx;
            const py = y + dy;
            if (px < -rx * 2 || px > S + rx * 2 || py < -rx * 2 || py > S + rx * 2) continue;
            draw(px, py, rx, ry, rot);
          }
        }
      }
    };
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,0.85)";
    each((x, y, rx, ry, rot) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    each((x, y, rx, ry, rot) => {
      ctx.beginPath();
      ctx.ellipse(x - rx * 0.2, y - ry * 0.25, rx * 0.55, ry * 0.45, rot, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    // Carbon fibre: a 2×2 weave, threads running across and along in turn.
    const cell = c.width / 2;
    for (let cx = 0; cx < 2; cx++) {
      for (let cy = 0; cy < 2; cy++) {
        const across = (cx + cy) % 2 === 0;
        const x = cx * cell;
        const y = cy * cell;
        const g = across
          ? ctx.createLinearGradient(x, y, x, y + cell)
          : ctx.createLinearGradient(x, y, x + cell, y);
        g.addColorStop(0, "rgba(0,0,0,0.34)");
        g.addColorStop(0.35, "rgba(255,255,255,0.14)");
        g.addColorStop(0.6, "rgba(255,255,255,0.05)");
        g.addColorStop(1, "rgba(0,0,0,0.38)");
        ctx.fillStyle = g;
        ctx.fillRect(x, y, cell, cell);
      }
    }
  }
  tiles.set(key, c);
  return c;
}

function fillTile(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  key: "noise" | "pebble" | "weave",
  size: number,
  alpha = 1,
) {
  const pattern = ctx.createPattern(tile(key, size), "repeat");
  if (!pattern) return;
  pattern.setTransform(new DOMMatrix().scale(1 / TILE_SCALE));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/** Wood grain: long wavy lines along the case, drawn the same way every time. */
function woodGrain(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const rnd = seededRandom(31);
  const lines = Math.max(24, Math.round(W / 4));
  ctx.save();
  for (let i = 0; i < lines; i++) {
    let x = (W * (i + rnd())) / lines;
    const freq = 0.01 + rnd() * 0.02;
    const phase = rnd() * Math.PI * 2;
    const amp = 0.6 + rnd() * 2.2;
    ctx.beginPath();
    ctx.moveTo(x, -4);
    for (let y = 0; y <= H + 8; y += 6) {
      x += (rnd() - 0.5) * 0.35;
      ctx.lineTo(x + Math.sin(y * freq + phase) * amp, y);
    }
    const dark = rnd() < 0.75;
    ctx.strokeStyle = dark
      ? `rgba(40,18,4,${0.05 + rnd() * 0.14})`
      : `rgba(255,235,200,${0.04 + rnd() * 0.08})`;
    ctx.lineWidth = 0.5 + rnd() * 1.6;
    ctx.stroke();
  }
  ctx.restore();
}

/** The material's own surface, drawn over its base colour and under any text. */
export function paintTexture(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  finish: CaseMaterialFinish,
) {
  switch (finish.surface) {
    case "matte":
      fillTile(ctx, W, H, "noise", 64, 0.9);
      break;
    case "soft":
      fillTile(ctx, W, H, "noise", 64, 0.45);
      break;
    case "leather":
      fillTile(ctx, W, H, "pebble", 60);
      fillTile(ctx, W, H, "noise", 64, 0.6);
      break;
    case "carbon":
      fillTile(ctx, W, H, "weave", 9);
      break;
    case "wood":
      woodGrain(ctx, W, H);
      fillTile(ctx, W, H, "noise", 64, 0.5);
      break;
    default:
      break;
  }
}

/** Light on top of everything: a sharp glare for gloss, a soft sheen for silicone, none for matte. */
export function paintSheen(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  finish: CaseMaterialFinish,
) {
  ctx.save();
  const s = finish.surface;
  if (s === "glossy" || s === "clear" || s === "carbon") {
    const k = s === "carbon" ? 0.55 : 1;
    const top = ctx.createLinearGradient(0, 0, W * 0.7, H * 0.45);
    top.addColorStop(0, `rgba(255,255,255,${0.26 * k})`);
    top.addColorStop(0.35, `rgba(255,255,255,${0.06 * k})`);
    top.addColorStop(0.5, "rgba(255,255,255,0)");
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, W, H);
    // A narrow specular band across the case.
    const band = ctx.createLinearGradient(0, H * 0.2, W, H * 0.62);
    band.addColorStop(0.4, "rgba(255,255,255,0)");
    band.addColorStop(0.5, `rgba(255,255,255,${0.3 * k})`);
    band.addColorStop(0.56, `rgba(255,255,255,${0.08 * k})`);
    band.addColorStop(0.64, "rgba(255,255,255,0)");
    ctx.fillStyle = band;
    ctx.fillRect(0, 0, W, H);
  } else if (s === "soft" || s === "leather") {
    const g = ctx.createRadialGradient(W * 0.3, H * 0.12, 0, W * 0.3, H * 0.12, Math.max(W, H));
    g.addColorStop(0, `rgba(255,255,255,${s === "soft" ? 0.16 : 0.1})`);
    g.addColorStop(0.6, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const edge = ctx.createRadialGradient(
      W / 2,
      H / 2,
      Math.min(W, H) * 0.35,
      W / 2,
      H / 2,
      H * 0.62,
    );
    edge.addColorStop(0, "rgba(0,0,0,0)");
    edge.addColorStop(1, `rgba(0,0,0,${s === "soft" ? 0.12 : 0.2})`);
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, W, H);
  } else if (s === "matte") {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "rgba(255,255,255,0.05)");
    g.addColorStop(1, "rgba(0,0,0,0.05)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  } else if (s === "wood") {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "rgba(255,255,255,0.08)");
    g.addColorStop(1, "rgba(0,0,0,0.1)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/**
 * The case edge: a thin lip for most cases, a thick rim with fatter corners for shockproof, and
 * a stitched border for leather. `r` is the outer corner radius.
 */
export function paintRim(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  r: number,
  finish: CaseMaterialFinish,
  base: string,
  /** Outer corner of the bumper ring; 0 on a case picture, whose own outline trims it. */
  outerR = r,
) {
  const rim = W * finish.rim;
  ctx.save();
  if (finish.bumpers) {
    // Ring between the outer edge and an inner edge with bigger corners = thicker corners.
    const innerR = r + W * 0.07;
    ctx.beginPath();
    ctx.roundRect(0, 0, W, H, outerR);
    ctx.roundRect(rim, rim, W - rim * 2, H - rim * 2, innerR);
    ctx.fillStyle = base;
    ctx.fill("evenodd");
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.fill("evenodd");
    fillTileClip(ctx, W, H);
    // Light on the raised rim, shadow where it meets the back.
    ctx.beginPath();
    ctx.roundRect(rim * 0.45, rim * 0.45, W - rim * 0.9, H - rim * 0.9, (r + innerR) / 2);
    ctx.lineWidth = Math.max(1, rim * 0.22);
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(rim, rim, W - rim * 2, H - rim * 2, innerR);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.roundRect(rim / 2, rim / 2, W - rim, H - rim, Math.max(0, r - rim / 2));
    ctx.lineWidth = rim;
    ctx.strokeStyle = finish.surface === "clear" ? "rgba(255,255,255,0.32)" : "rgba(0,0,0,0.16)";
    ctx.stroke();
    if (finish.surface === "clear") {
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.stroke();
    }
  }
  if (finish.stitch) {
    const inset = rim + W * 0.035;
    ctx.beginPath();
    ctx.roundRect(inset, inset, W - inset * 2, H - inset * 2, Math.max(2, r - inset * 0.8));
    ctx.setLineDash([3.2, 2.4]);
    ctx.lineWidth = 1.1;
    const darkLeather = luminance(base) < 0.2;
    ctx.strokeStyle = darkLeather ? "rgba(236,222,196,0.6)" : "rgba(52,30,16,0.55)";
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowOffsetY = 0.6;
    ctx.stroke();
  }
  ctx.restore();
}

/** Keep the shockproof rim matte (fine grain inside the current path). */
function fillTileClip(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.save();
  ctx.clip("evenodd");
  fillTile(ctx, W, H, "noise", 64, 0.9);
  ctx.restore();
}

/**
 * A name drawn the way the material is made: printed ink, raised (emboss) or pressed in
 * (deboss) leather, or laser-engraved (darker on wood, lighter on carbon).
 */
export function paintName(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  style: CaseTextStyle,
  base: string,
  ink: string,
  finish: CaseMaterialFinish,
) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = "inherit";
  const put = (fill: string, dx = 0, dy = 0) => {
    ctx.fillStyle = fill;
    ctx.fillText(text, x + dx, y + dy, maxW);
  };
  if (style === "print") {
    ctx.shadowColor = "rgba(0,0,0,0.25)";
    ctx.shadowBlur = 6;
    put(ink);
  } else if (style === "emboss") {
    // Raised: light from the top-left catches the letters, a shadow falls bottom-right.
    put("rgba(0,0,0,0.42)", 0.9, 1.2);
    put("rgba(255,255,255,0.32)", -0.7, -0.7);
    put(base);
    put("rgba(255,255,255,0.1)");
  } else if (style === "deboss") {
    // Pressed in: the top-left wall is in shadow, the bottom-right wall catches light.
    put("rgba(255,255,255,0.3)", 0.9, 1);
    put("rgba(0,0,0,0.6)", -0.8, -0.9);
    put(base);
    put("rgba(0,0,0,0.34)");
  } else {
    const light = finish.engraveInk === "light";
    put(light ? "rgba(0,0,0,0.45)" : "rgba(255,240,215,0.22)", 0, 0.8);
    put(light ? "rgba(226,228,232,0.78)" : "rgba(48,22,6,0.8)");
  }
  ctx.restore();
}

/** A picture of the material: Muse's macro photo when there is one, otherwise drawn honestly. */
export function CaseMaterialSwatch({
  material,
  className,
}: {
  material: CaseMaterial;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const photo = materialSwatch(material.id);
  const [photoFailed, setPhotoFailed] = useState(false);
  const usePhoto = photo !== null && !photoFailed;

  useEffect(() => {
    if (usePhoto) return;
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const W = 160;
    const H = 96;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const base = CASE_MATERIAL_COLOURS[material.swatch];
    const f = material.finish;
    if (f.surface === "clear") {
      // Clear: a transparency checker seen through the plastic.
      const cell = 8;
      for (let y = 0; y < H; y += cell) {
        for (let x = 0; x < W; x += cell) {
          ctx.fillStyle = (x / cell + y / cell) % 2 === 0 ? "rgb(255,255,255)" : "rgb(227,227,230)";
          ctx.fillRect(x, y, cell, cell);
        }
      }
      ctx.fillStyle = "rgba(200,220,235,0.12)";
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, W, H);
    }
    paintTexture(ctx, W, H, f);
    paintSheen(ctx, W, H, f);
    // A case corner in the swatch shows the edge: thin lip, thick bumper or stitching.
    ctx.save();
    ctx.translate(W * 0.42, H * 0.28);
    paintRim(ctx, W, H, 22, f, base);
    ctx.restore();
  }, [material, usePhoto]);

  return (
    <span
      aria-hidden
      className={cn("relative block aspect-[5/3] w-full overflow-hidden rounded-[10px]", className)}
    >
      {usePhoto ? (
        <Image
          src={photo}
          alt=""
          fill
          // Resized by next/image: the 2000px originals are ~5 MB each and left the cards empty
          // on phones while they downloaded.
          sizes="(max-width: 640px) 92vw, 360px"
          className="object-cover"
          onError={() => setPhotoFailed(true)}
        />
      ) : (
        <canvas ref={ref} className="block size-full" />
      )}
    </span>
  );
}
