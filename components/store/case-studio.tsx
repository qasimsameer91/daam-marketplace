"use client";

import { Download, ImagePlus, RotateCw, Search, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CASE_COLOURS,
  CASE_FONTS,
  CASE_TEXT_COLOURS,
  type CaseShape,
} from "@/lib/store/case-shape";
import { cn } from "@/lib/utils";

export interface CaseModel {
  slug: string;
  name: string;
  brand: string;
  shape: CaseShape;
}

type Finish = "soft" | "glossy" | "matte";
type Font = keyof typeof CASE_FONTS;

const PREVIEW_W = 280;
const MAX_PHOTO_BYTES = 15 * 1024 * 1024;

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

/** Custom case designer: pick the phone, add a photo / colour / name, see it on that phone's case. */
export function CaseStudio({ models, initialSlug }: { models: CaseModel[]; initialSlug?: string }) {
  const t = useTranslations("CaseStudio");
  const [model, setModel] = useState<CaseModel>(
    () => models.find((m) => m.slug === initialSlug) ?? models[0]!,
  );
  const [query, setQuery] = useState("");
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offX, setOffX] = useState(0);
  const [offY, setOffY] = useState(0);
  const [turns, setTurns] = useState(0);
  const [colour, setColour] = useState<string>(CASE_COLOURS[1].value);
  const [text, setText] = useState("");
  const [textColour, setTextColour] = useState<string>(CASE_TEXT_COLOURS[0]);
  const [font, setFont] = useState<Font>("sans");
  const [textY, setTextY] = useState(0.78);
  const [finish, setFinish] = useState<Finish>("glossy");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const photoUrl = useRef<string | null>(null);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return models.filter((m) => m.name.toLowerCase().includes(q)).slice(0, 8);
  }, [models, query]);

  useEffect(
    () => () => {
      if (photoUrl.current) URL.revokeObjectURL(photoUrl.current);
    },
    [],
  );

  // Draw the case whenever anything changes.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = PREVIEW_W;
    const H = Math.round((PREVIEW_W * model.shape.height) / model.shape.width);
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const r = W * 0.14;

    ctx.save();
    roundRect(ctx, 1, 1, W - 2, H - 2, r);
    ctx.clip();
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, W, H);
    if (photo) {
      ctx.save();
      ctx.translate(W / 2 + offX * W, H / 2 + offY * H);
      ctx.rotate((turns * Math.PI) / 2);
      const sideways = turns % 2 === 1;
      const iw = sideways ? photo.naturalHeight : photo.naturalWidth;
      const ih = sideways ? photo.naturalWidth : photo.naturalHeight;
      const cover = Math.max(W / iw, H / ih) * zoom;
      ctx.drawImage(
        photo,
        (-photo.naturalWidth * cover) / 2,
        (-photo.naturalHeight * cover) / 2,
        photo.naturalWidth * cover,
        photo.naturalHeight * cover,
      );
      ctx.restore();
    }
    if (text.trim()) {
      const size = Math.min(W * 0.12, (W * 1.5) / Math.max(text.length, 1));
      ctx.font = CASE_FONTS[font].replace("1em", `${size}px`);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.25)";
      ctx.shadowBlur = 6;
      ctx.fillStyle = textColour;
      ctx.fillText(text.trim(), W / 2, H * textY, W * 0.86);
      ctx.shadowBlur = 0;
    }
    // Camera area (rough position; the print is fitted to the exact model).
    const c = model.shape.camera;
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
    if (finish !== "matte") {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, `rgba(255,255,255,${finish === "glossy" ? 0.22 : 0.1})`);
      g.addColorStop(0.45, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
    roundRect(ctx, 1, 1, W - 2, H - 2, r);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(0,0,0,0.28)";
    ctx.stroke();
  }, [model, photo, zoom, offX, offY, turns, colour, text, textColour, font, textY, finish]);

  function onPhoto(file: File | undefined) {
    setPhotoError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) return setPhotoError(t("photoType"));
    if (file.size > MAX_PHOTO_BYTES) return setPhotoError(t("photoTooBig"));
    if (photoUrl.current) URL.revokeObjectURL(photoUrl.current);
    const url = URL.createObjectURL(file);
    photoUrl.current = url;
    const img = new Image();
    img.onload = () => {
      setPhoto(img);
      setZoom(1);
      setOffX(0);
      setOffY(0);
      setTurns(0);
    };
    img.onerror = () => setPhotoError(t("photoType"));
    img.src = url;
  }

  function download() {
    canvasRef.current?.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `daam-case-${model.slug}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, "image/png");
  }

  const range = (
    id: string,
    label: string,
    value: number,
    set: (n: number) => void,
    min: number,
    max: number,
    step: number,
  ) => (
    <label htmlFor={id} className="flex flex-col gap-1 text-[13px] font-semibold">
      {label}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        className="h-11 accent-[var(--color-ink)]"
      />
    </label>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* PREVIEW */}
      <div className="flex flex-col items-center gap-4 self-start rounded-[14px] border border-border bg-sand p-6 lg:sticky lg:top-24">
        <canvas ref={canvasRef} role="img" aria-label={t("previewAlt", { model: model.name })} />
        <p className="text-center text-[12px] text-muted-foreground">
          {model.shape.fromSpecs ? t("sizeFromSpecs") : t("sizeTypical")} {t("cameraNote")}
        </p>
        <button
          type="button"
          onClick={download}
          className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-border bg-white px-4 text-[14px] font-bold"
        >
          <Download aria-hidden className="size-4" />
          {t("download")}
        </button>
      </div>

      {/* CONTROLS */}
      <div className="flex flex-col gap-6">
        <section aria-labelledby="cs-model" className="flex flex-col gap-2">
          <h2 id="cs-model" className="font-display text-[18px] font-extrabold">
            {t("modelLabel")}: <span className="font-mono">{model.name}</span>
          </h2>
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 opacity-60"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("modelSearch")}
              aria-label={t("modelSearch")}
              className="min-h-11 w-full rounded-[10px] border border-border bg-white ps-9 pe-3 text-[14px]"
            />
          </div>
          {query.trim() ? (
            matches.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {matches.map((m) => (
                  <li key={m.slug}>
                    <button
                      type="button"
                      onClick={() => {
                        setModel(m);
                        setQuery("");
                      }}
                      className="min-h-11 rounded-full border border-border bg-white px-4 text-[13px] font-semibold hover:bg-lime hover:text-ink"
                    >
                      {m.name}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] text-muted-foreground">{t("noMatch")}</p>
            )
          ) : null}
        </section>

        <section aria-labelledby="cs-photo" className="flex flex-col gap-3">
          <h2 id="cs-photo" className="font-display text-[18px] font-extrabold">
            {t("photo")}
          </h2>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[10px] border border-border bg-lime px-4 text-[14px] font-bold text-ink">
              <ImagePlus aria-hidden className="size-4" />
              {t("uploadPhoto")}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => onPhoto(e.target.files?.[0])}
              />
            </label>
            {photo ? (
              <>
                <button
                  type="button"
                  onClick={() => setTurns((n) => (n + 1) % 4)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-border bg-white px-4 text-[14px] font-semibold"
                >
                  <RotateCw aria-hidden className="size-4" />
                  {t("rotate")}
                </button>
                <button
                  type="button"
                  onClick={() => setPhoto(null)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-border bg-white px-4 text-[14px] font-semibold text-danger"
                >
                  <Trash2 aria-hidden className="size-4" />
                  {t("removePhoto")}
                </button>
              </>
            ) : null}
          </div>
          {photoError ? (
            <p role="alert" className="text-[13px] font-semibold text-danger">
              {photoError}
            </p>
          ) : null}
          <p className="text-[12px] text-muted-foreground">{t("photoPrivate")}</p>
          {photo ? (
            <div className="grid gap-3 sm:grid-cols-3">
              {range("cs-zoom", t("zoom"), zoom, setZoom, 1, 3, 0.01)}
              {range("cs-x", t("moveX"), offX, setOffX, -0.5, 0.5, 0.005)}
              {range("cs-y", t("moveY"), offY, setOffY, -0.5, 0.5, 0.005)}
            </div>
          ) : null}
        </section>

        <section aria-labelledby="cs-colour" className="flex flex-col gap-3">
          <h2 id="cs-colour" className="font-display text-[18px] font-extrabold">
            {t("colour")}
          </h2>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("colour")}>
            {CASE_COLOURS.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={colour === c.value}
                aria-label={t(`colours.${c.id}`)}
                title={t(`colours.${c.id}`)}
                onClick={() => setColour(c.value)}
                style={{ background: c.value }}
                className={cn(
                  "size-11 rounded-full border border-border",
                  colour === c.value && "ring-2 ring-ink ring-offset-2",
                )}
              />
            ))}
          </div>
        </section>

        <section aria-labelledby="cs-text" className="flex flex-col gap-3">
          <h2 id="cs-text" className="font-display text-[18px] font-extrabold">
            {t("text")}
          </h2>
          <input
            value={text}
            maxLength={24}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("textPlaceholder")}
            aria-label={t("text")}
            className="min-h-11 rounded-[10px] border border-border bg-white px-3 text-[14px]"
          />
          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(CASE_FONTS) as Font[]).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={font === f}
                onClick={() => setFont(f)}
                className={cn(
                  "min-h-11 rounded-full border border-border px-4 text-[13px] font-semibold",
                  font === f ? "bg-ink text-paper" : "bg-white",
                )}
              >
                {t(`fonts.${f}`)}
              </button>
            ))}
            {CASE_TEXT_COLOURS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={t("textColour")}
                aria-pressed={textColour === c}
                onClick={() => setTextColour(c)}
                style={{ background: c }}
                className={cn(
                  "size-11 rounded-full border border-border",
                  textColour === c && "ring-2 ring-ink ring-offset-2",
                )}
              />
            ))}
          </div>
          {text.trim()
            ? range("cs-ty", t("textPosition"), textY, setTextY, 0.25, 0.95, 0.005)
            : null}
        </section>

        <section aria-labelledby="cs-finish" className="flex flex-col gap-3">
          <h2 id="cs-finish" className="font-display text-[18px] font-extrabold">
            {t("finish")}
          </h2>
          <div className="flex flex-wrap gap-2">
            {(["glossy", "matte", "soft"] as Finish[]).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={finish === f}
                onClick={() => setFinish(f)}
                className={cn(
                  "min-h-11 rounded-full border border-border px-4 text-[13px] font-semibold",
                  finish === f ? "bg-ink text-paper" : "bg-white",
                )}
              >
                {t(`finishes.${f}`)}
              </button>
            ))}
          </div>
        </section>

        <div className="rounded-[14px] border border-border bg-white p-4">
          <button
            type="button"
            disabled
            className="min-h-12 w-full rounded-[10px] bg-lime text-[15px] font-bold text-ink disabled:opacity-60"
          >
            {t("order")}
          </button>
          <p className="mt-2 text-[13px] text-muted-foreground">{t("orderSoon")}</p>
        </div>
      </div>
    </div>
  );
}
