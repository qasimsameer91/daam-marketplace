"use client";

import {
  AlertTriangle,
  Check,
  ImagePlus,
  Info,
  Layers,
  Loader2,
  RotateCw,
  Search,
  ShoppingCart,
  Smartphone,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useBgRemoval } from "@/hooks/use-bg-removal";
import { useCaseTemplate } from "@/hooks/use-case-template";
import { formatPKR } from "@/lib/domain/pricing";
import { addToCart } from "@/lib/store/cart";
import {
  COUPLE_MAX_ZOOM,
  coupleCameraWarnings,
  newPairNonce,
  pairLineId,
  pairPrice,
  splitArtwork,
  type CartCasePair,
  type Rect,
} from "@/lib/store/case-couple";
import {
  coupleDesignId,
  coupleDesignUrl,
  readyCoupleDesigns,
  type CoupleDesign,
} from "@/lib/store/case-couple-designs";
import { alphaBounds } from "@/lib/store/case-images";
import {
  CASE_MATERIALS,
  materialById,
  type CaseMaterial,
  type CaseMaterialId,
} from "@/lib/store/case-materials";
import { customCasePrice } from "@/lib/store/case-price";
import { cn } from "@/lib/utils";
import { CaseBgToggle } from "./case-bg-toggle";
import { CaseCoupleStage, coupleDrawSizes, sideCamera, type CoupleSide } from "./case-couple-stage";
import { CaseMaterialSwatch } from "./case-material-swatch";
import { hasRenderLayers, loadRenderLayers, type CaseRenderLayers } from "./case-render";
import type { CaseModel } from "./case-studio";

const MAX_PHOTO_BYTES = 15 * 1024 * 1024;
const TABS = ["phones", "material", "design"] as const;
type Tab = (typeof TABS)[number];
type Side = "left" | "right";
const TAB_ICONS: Record<Tab, typeof Smartphone> = {
  phones: Smartphone,
  material: Layers,
  design: ImagePlus,
};

/** Couple sets print edge to edge, so only materials that take a photo. */
const COUPLE_MATERIALS: readonly CaseMaterial[] = CASE_MATERIALS.filter((m) => m.design.photo);

function coupleMaterial(id: string | undefined): CaseMaterialId {
  const m = materialById(id);
  return m.design.photo ? m.id : COUPLE_MATERIALS[0]!.id;
}

const chip = "min-h-11 rounded-full border border-border px-4 text-[13px] font-semibold";
const softBtn =
  "inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-paper px-4 text-[14px] font-semibold";

type Source = { kind: "upload" } | { kind: "ready"; design: CoupleDesign };
type ReadyState =
  | { status: "idle" }
  | { status: "loading"; id: string }
  | { status: "ready"; id: string; img: HTMLImageElement }
  | { status: "error"; id: string };

/** The cut-out's subject box, in picture pixels (read from a small copy), or null. */
function subjectBox(cutout: HTMLCanvasElement): Rect | null {
  const { width: w, height: h } = cutout;
  if (!w || !h) return null;
  const scale = Math.min(1, 300 / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * scale));
  c.height = Math.max(1, Math.round(h * scale));
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  try {
    ctx.drawImage(cutout, 0, 0, c.width, c.height);
    const box = alphaBounds(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height, 24);
    return box ? { x: box.x / scale, y: box.y / scale, w: box.w / scale, h: box.h / scale } : null;
  } catch {
    return null;
  } finally {
    c.width = c.height = 0;
  }
}

function sizeOf(p: HTMLImageElement | HTMLCanvasElement) {
  return p instanceof HTMLImageElement
    ? { w: p.naturalWidth, h: p.naturalHeight }
    : { w: p.width, h: p.height };
}

/** Phone search for one side of the pair. */
function ModelPicker({
  id,
  side,
  models,
  model,
  onPick,
}: {
  id: string;
  side: string;
  models: CaseModel[];
  model: CaseModel;
  onPick: (m: CaseModel) => void;
}) {
  const t = useTranslations("CaseCouple");
  const ts = useTranslations("CaseStudio");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const matches = q ? models.filter((m) => m.name.toLowerCase().includes(q)).slice(0, 8) : [];
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[14px]">
        <span className="text-muted-foreground">{side}: </span>
        <span className="font-mono font-bold break-words">{model.name}</span>
      </p>
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 opacity-60"
        />
        <input
          id={id}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={ts("modelSearch")}
          aria-label={t("searchFor", { side })}
          className="min-h-11 w-full rounded-full border border-border bg-paper ps-10 pe-4 text-[16px] lg:text-[14px]"
        />
      </div>
      {q ? (
        matches.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {matches.map((m) => (
              <li key={m.slug}>
                <button
                  type="button"
                  onClick={() => {
                    onPick(m);
                    setQuery("");
                  }}
                  className={cn(chip, "bg-paper hover:bg-sand")}
                >
                  {m.name}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[13px] text-muted-foreground">{ts("noMatch")}</p>
        )
      ) : null}
    </div>
  );
}

/** Material cards for one case (or both). */
function MaterialPicker({
  label,
  value,
  onPick,
}: {
  label: string;
  value: CaseMaterialId;
  onPick: (id: CaseMaterialId) => void;
}) {
  const ts = useTranslations("CaseStudio");
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[13px] font-semibold">{label}</p>
      <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {COUPLE_MATERIALS.map((m) => {
          const on = m.id === value;
          return (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onPick(m.id)}
              className={cn(
                "relative flex min-h-11 flex-col gap-1.5 rounded-[14px] border bg-paper p-2 text-start motion-safe:transition-transform motion-safe:duration-200 motion-safe:active:scale-[0.98]",
                on ? "border-plum ring-2 ring-plum" : "border-border hover:bg-sand",
              )}
            >
              <CaseMaterialSwatch material={m} />
              {on ? (
                <span
                  aria-hidden
                  className="absolute end-3 top-3 grid size-6 place-items-center rounded-full bg-plum text-paper"
                >
                  <Check className="size-3.5" />
                </span>
              ) : null}
              <span className="px-1 pb-1 text-[13px] leading-tight font-semibold">
                {ts(m.labelKey)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Couple / matching cases: two phones (they can differ), a material per case and ONE picture,
 * split down the middle across both cases (lib/store/case-couple.ts).
 */
export function CaseCoupleStudio({
  models,
  initialLeft,
  initialRight,
  initialMaterial,
}: {
  models: CaseModel[];
  initialLeft?: string;
  initialRight?: string;
  initialMaterial?: CaseMaterialId;
}) {
  const t = useTranslations("CaseCouple");
  const ts = useTranslations("CaseStudio");
  const ready = useMemo(() => readyCoupleDesigns(), []);

  const [left, setLeft] = useState<CaseModel>(
    () => models.find((m) => m.slug === initialLeft) ?? models[0]!,
  );
  const [right, setRight] = useState<CaseModel>(
    () => models.find((m) => m.slug === initialRight) ?? models[1] ?? models[0]!,
  );
  const [tab, setTab] = useState<Tab>("phones");
  const [same, setSame] = useState(true);
  const [leftMat, setLeftMat] = useState<CaseMaterialId>(() => coupleMaterial(initialMaterial));
  const [rightMatOwn, setRightMat] = useState<CaseMaterialId>(() =>
    coupleMaterial(initialMaterial),
  );
  const rightMat = same ? leftMat : rightMatOwn;
  const [source, setSource] = useState<Source>({ kind: "upload" });
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [readyState, setReadyState] = useState<ReadyState>({ status: "idle" });
  const [zoom, setZoom] = useState(1);
  const [offX, setOffX] = useState(0);
  const [offY, setOffY] = useState(0);
  const [layers, setLayers] = useState<Partial<Record<CaseMaterialId, CaseRenderLayers>>>({});
  const [cart, setCart] = useState<"idle" | "added" | "failed">("idle");
  const photoUrl = useRef<string | null>(null);
  const bg = useBgRemoval(photo);
  const leftTemplate = useCaseTemplate(left.template);
  const rightTemplate = useCaseTemplate(right.template);

  useEffect(
    () => () => {
      if (photoUrl.current) URL.revokeObjectURL(photoUrl.current);
    },
    [],
  );

  // Muse's texture / lighting layers for each chosen material (once per material).
  useEffect(() => {
    let live = true;
    for (const id of new Set([leftMat, rightMat])) {
      if (!hasRenderLayers(id)) continue;
      void loadRenderLayers(id).then((l) => {
        if (live) setLayers((prev) => (prev[id] === l ? prev : { ...prev, [id]: l }));
      });
    }
    return () => {
      live = false;
    };
  }, [leftMat, rightMat]);

  const leftMaterial = materialById(leftMat);
  const rightMaterial = materialById(rightMat);
  const leftLabel = t("caseAlt", { side: t("left"), model: left.name });
  const rightLabel = t("caseAlt", { side: t("right"), model: right.name });
  const leftSide = useMemo<CoupleSide>(
    () => ({
      shape: left.shape,
      template: leftTemplate,
      layers: layers[leftMat] ?? null,
      material: leftMaterial,
      label: leftLabel,
    }),
    [left.shape, leftTemplate, layers, leftMat, leftMaterial, leftLabel],
  );
  const rightSide = useMemo<CoupleSide>(
    () => ({
      shape: right.shape,
      template: rightTemplate,
      layers: layers[rightMat] ?? null,
      material: rightMaterial,
      label: rightLabel,
    }),
    [right.shape, rightTemplate, layers, rightMat, rightMaterial, rightLabel],
  );

  const readyImg =
    source.kind === "ready" &&
    readyState.status === "ready" &&
    readyState.id === coupleDesignId(source.design)
      ? readyState.img
      : null;
  const artwork = source.kind === "upload" ? bg.shown : readyImg;

  const size = coupleDrawSizes(leftSide, rightSide);
  const artW = artwork ? sizeOf(artwork).w : 0;
  const artH = artwork ? sizeOf(artwork).h : 0;
  const split = useMemo(
    () =>
      artW && artH
        ? splitArtwork({ w: artW, h: artH }, size.left, size.right, size.gap, {
            zoom,
            offX,
            offY,
          })
        : null,
    // Sizes are plain numbers; list them so a new object each render doesn't re-split.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [artW, artH, size.left.w, size.left.h, size.right.w, size.right.h, size.gap, zoom, offX, offY],
  );

  // The subject (from "Remove background") decides the camera warning.
  const cutout = source.kind === "upload" && bg.mode === "removed" ? bg.cutout : null;
  const subject = useMemo(() => (cutout ? subjectBox(cutout) : null), [cutout]);
  const warnings =
    split && subject
      ? coupleCameraWarnings(split, subject, {
          left: sideCamera(leftSide),
          right: sideCamera(rightSide),
        })
      : { left: false, right: false };

  const price = pairPrice(customCasePrice(leftMat), customCasePrice(rightMat));
  const pairName = t("pairName", { left: left.name, right: right.name });

  function setParam(key: "left" | "right" | "material", value: string) {
    const url = new URL(window.location.href);
    url.searchParams.set(key, value);
    url.hash = "";
    window.history.replaceState(null, "", url);
  }

  function pick(side: Side, m: CaseModel) {
    (side === "left" ? setLeft : setRight)(m);
    setCart("idle");
    setParam(side, m.slug);
  }

  function pickMaterial(side: Side, id: CaseMaterialId) {
    setCart("idle");
    if (side === "left" || same) {
      setLeftMat(id);
      setParam("material", id);
    }
    if (side === "right" || same) setRightMat(id);
  }

  function resetPlacement() {
    setZoom(1);
    setOffX(0);
    setOffY(0);
  }

  function onPhoto(file: File | undefined) {
    setPhotoError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) return setPhotoError(ts("photoType"));
    if (file.size > MAX_PHOTO_BYTES) return setPhotoError(ts("photoTooBig"));
    if (photoUrl.current) URL.revokeObjectURL(photoUrl.current);
    const url = URL.createObjectURL(file);
    photoUrl.current = url;
    const img = new window.Image();
    img.onload = () => {
      setPhoto(img);
      setSource({ kind: "upload" });
      setCart("idle");
      resetPlacement();
    };
    img.onerror = () => setPhotoError(ts("photoType"));
    img.src = url;
  }

  function loadReady(design: CoupleDesign) {
    const id = coupleDesignId(design);
    setSource({ kind: "ready", design });
    setCart("idle");
    resetPlacement();
    if (readyState.status === "ready" && readyState.id === id) return;
    setReadyState({ status: "loading", id });
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () =>
      setReadyState((s) =>
        s.status === "loading" && s.id === id ? { status: "ready", id, img } : s,
      );
    img.onerror = () =>
      setReadyState((s) => (s.status === "loading" && s.id === id ? { status: "error", id } : s));
    img.src = coupleDesignUrl(design);
  }

  function addPair() {
    if (price === null || !artwork) return;
    const pair: CartCasePair = {
      left: { model: left.slug, modelName: left.name, material: leftMat },
      right: { model: right.slug, modelName: right.name, material: rightMat },
      design: source.kind === "ready" ? coupleDesignId(source.design) : "upload",
    };
    try {
      addToCart({
        id: pairLineId(pair, newPairNonce()),
        name: pairName,
        price,
        image: null,
        href: `/store/cases?mode=couple&left=${encodeURIComponent(left.slug)}&right=${encodeURIComponent(right.slug)}`,
        pair,
      });
      setCart("added");
    } catch {
      setCart("failed");
    }
  }

  function onTabKey(e: KeyboardEvent<HTMLDivElement>) {
    const rtl = document.documentElement.dir === "rtl";
    const step =
      e.key === (rtl ? "ArrowLeft" : "ArrowRight")
        ? 1
        : e.key === (rtl ? "ArrowRight" : "ArrowLeft")
          ? -1
          : 0;
    if (!step) return;
    e.preventDefault();
    const next = TABS[(TABS.indexOf(tab) + step + TABS.length) % TABS.length]!;
    setTab(next);
    document.getElementById(`cc-tab-${next}`)?.focus();
  }

  const range = (
    id: string,
    label: string,
    value: number,
    set: (n: number) => void,
    min: number,
    max: number,
    step: number,
    ltr = false,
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
        dir={ltr ? "ltr" : undefined}
        onChange={(e) => set(Number(e.target.value))}
        className="h-11 w-full accent-[var(--color-plum)]"
      />
    </label>
  );

  const panel = (id: Tab, children: ReactNode) => (
    <section
      id={`cc-panel-${id}`}
      role="tabpanel"
      aria-labelledby={`cc-h-${id}`}
      className={cn(
        "flex-col gap-3 rounded-[28px] bg-paper p-5 lg:flex lg:p-7",
        tab === id ? "flex" : "hidden",
      )}
    >
      <h3 id={`cc-h-${id}`} className="text-[19px] font-semibold tracking-[-0.01em]">
        {t(`sections.${id}`)}
      </h3>
      {children}
    </section>
  );

  const readyLoading = source.kind === "ready" && readyState.status === "loading";
  const readyFailed = source.kind === "ready" && readyState.status === "error";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
      {/* PREVIEW: pinned on phones so it stays in view while editing. */}
      <div className="sticky top-16 z-20 self-start rounded-[28px] bg-paper p-3 shadow-[0_8px_24px_-16px_rgb(0_0_0/0.35)] lg:top-24 lg:p-8 lg:shadow-none">
        <div className="relative">
          <CaseCoupleStage
            left={leftSide}
            right={rightSide}
            artwork={artwork}
            split={split}
            label={t("previewAlt", { left: left.name, right: right.name })}
          />
          {readyLoading ? (
            <p
              role="status"
              className="absolute inset-x-0 top-2 mx-auto flex w-fit items-center gap-2 rounded-full bg-paper px-3 py-1 text-[12px] font-semibold"
            >
              <Loader2 aria-hidden className="size-3.5 animate-spin reduced-motion:animate-none" />
              {t("designLoading")}
            </p>
          ) : null}
        </div>
        <p
          className="mt-2 hidden text-center font-mono text-[13px] font-bold break-words lg:block"
          aria-live="polite"
        >
          {pairName}
        </p>
        {!artwork && !readyLoading ? (
          <p className="mt-1 text-center text-[12px] text-muted-foreground">{t("emptyDesign")}</p>
        ) : null}

        {/* Phones: one part of the set at a time, right under the preview. */}
        <div
          role="tablist"
          aria-label={t("tabsLabel")}
          onKeyDown={onTabKey}
          className="mt-3 grid grid-cols-3 gap-1 rounded-full bg-sand p-1 lg:hidden"
        >
          {TABS.map((id) => {
            const Icon = TAB_ICONS[id];
            const on = tab === id;
            return (
              <button
                key={id}
                id={`cc-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`cc-panel-${id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setTab(id)}
                className={cn(
                  "flex min-h-11 min-w-0 flex-col items-center justify-center gap-0.5 rounded-full px-1 text-[11px] leading-tight font-semibold",
                  on ? "bg-plum text-paper" : "text-ink",
                )}
              >
                <Icon aria-hidden className="size-4" />
                <span className="max-w-full truncate">{t(`tabs.${id}`)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* CONTROLS */}
      <div className="flex flex-col gap-4">
        {panel(
          "phones",
          <>
            <ModelPicker
              id="cc-left-search"
              side={t("left")}
              models={models}
              model={left}
              onPick={(m) => pick("left", m)}
            />
            <ModelPicker
              id="cc-right-search"
              side={t("right")}
              models={models}
              model={right}
              onPick={(m) => pick("right", m)}
            />
          </>,
        )}

        {panel(
          "material",
          <>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[14px] font-semibold">
              <input
                type="checkbox"
                checked={same}
                onChange={(e) => {
                  setSame(e.target.checked);
                  // Both ways the right case starts from the left one's material.
                  setRightMat(leftMat);
                  setCart("idle");
                }}
                className="size-5 accent-[var(--color-plum)]"
              />
              {t("sameMaterial")}
            </label>
            {same ? (
              <MaterialPicker
                label={ts("materialLabel")}
                value={leftMat}
                onPick={(id) => pickMaterial("left", id)}
              />
            ) : (
              <>
                <MaterialPicker
                  label={t("materialFor", { side: t("left") })}
                  value={leftMat}
                  onPick={(id) => pickMaterial("left", id)}
                />
                <MaterialPicker
                  label={t("materialFor", { side: t("right") })}
                  value={rightMat}
                  onPick={(id) => pickMaterial("right", id)}
                />
              </>
            )}
            <p className="flex items-start gap-2 text-[12px] text-muted-foreground">
              <Info aria-hidden className="mt-0.5 size-3.5 shrink-0" />
              {t("photoOnly")}
            </p>
          </>,
        )}

        {panel(
          "design",
          <>
            <p className="text-[13px] text-muted-foreground">{t("splitNote")}</p>
            {ready.length > 0 ? (
              <div className="flex flex-col gap-2">
                <p className="text-[13px] font-semibold">{t("readyTitle")}</p>
                <ul className="flex gap-2 overflow-x-auto pb-1">
                  {ready.map((d, n) => {
                    const id = coupleDesignId(d);
                    const on = source.kind === "ready" && coupleDesignId(source.design) === id;
                    return (
                      <li key={id} className="shrink-0">
                        <button
                          type="button"
                          aria-pressed={on}
                          aria-label={t("readyAlt", { n: n + 1 })}
                          onClick={() => loadReady(d)}
                          className={cn(
                            "relative block h-20 w-24 overflow-hidden rounded-[14px] border bg-sand",
                            on ? "border-plum ring-2 ring-plum" : "border-border",
                          )}
                        >
                          <Image
                            src={coupleDesignUrl(d)}
                            alt=""
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="text-[13px] font-semibold">{t("orUpload")}</p>
              </div>
            ) : null}
            {readyFailed && source.kind === "ready" ? (
              <div
                role="alert"
                className="flex flex-wrap items-center gap-2 rounded-[14px] bg-sand p-3 text-[13px] font-semibold"
              >
                <AlertTriangle aria-hidden className="size-4 shrink-0 text-danger-ink" />
                <span className="flex-1">{t("designFailed")}</span>
                <button type="button" onClick={() => loadReady(source.design)} className={softBtn}>
                  <RotateCw aria-hidden className="size-4" />
                  {t("retry")}
                </button>
              </div>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-lime px-5 text-[14px] font-semibold text-ink focus-within:ring-2 focus-within:ring-ink focus-within:ring-offset-2">
                <ImagePlus aria-hidden className="size-4" />
                {photo ? ts("changePhoto") : ts("uploadPhoto")}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    onPhoto(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
              {photo && source.kind === "upload" ? (
                <button
                  type="button"
                  onClick={() => {
                    setPhoto(null);
                    setCart("idle");
                  }}
                  className={cn(softBtn, "text-danger-ink")}
                >
                  <Trash2 aria-hidden className="size-4" />
                  {ts("removePhoto")}
                </button>
              ) : null}
              {photo && source.kind === "ready" ? (
                <button
                  type="button"
                  onClick={() => {
                    setSource({ kind: "upload" });
                    resetPlacement();
                  }}
                  className={softBtn}
                >
                  <ImagePlus aria-hidden className="size-4" />
                  {t("designUpload")}
                </button>
              ) : null}
            </div>
            {photoError ? (
              <p role="alert" className="text-[13px] font-semibold text-danger-ink">
                {photoError}
              </p>
            ) : null}
            <p className="text-[12px] text-muted-foreground">{ts("photoPrivate")}</p>
            {photo && source.kind === "upload" ? (
              <CaseBgToggle
                mode={bg.mode}
                status={bg.status}
                done={bg.cutout !== null}
                onChoose={bg.choose}
              />
            ) : null}
            {artwork ? (
              <div className="grid gap-x-4 gap-y-1 sm:grid-cols-3">
                {range("cc-zoom", ts("zoom"), zoom, setZoom, 1, COUPLE_MAX_ZOOM, 0.01)}
                {range("cc-x", ts("moveX"), offX, setOffX, -0.5, 0.5, 0.005, true)}
                {range("cc-y", ts("moveY"), offY, setOffY, -0.5, 0.5, 0.005)}
              </div>
            ) : null}
            {artwork ? (
              <div aria-live="polite" className="flex flex-col gap-2">
                {(
                  [
                    ["left", left.name],
                    ["right", right.name],
                  ] as const
                ).map(([side, name]) =>
                  warnings[side] ? (
                    <p
                      key={side}
                      className="flex items-start gap-2 rounded-[14px] bg-sand p-3 text-[13px] font-semibold"
                    >
                      <AlertTriangle
                        aria-hidden
                        className="mt-0.5 size-4 shrink-0 text-danger-ink"
                      />
                      {t("cameraWarn", { model: name })}
                    </p>
                  ) : null,
                )}
                {!subject ? (
                  <p className="flex items-start gap-2 text-[12px] text-muted-foreground">
                    <Info aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                    {t("cameraHint")}
                  </p>
                ) : null}
              </div>
            ) : null}
          </>,
        )}

        {/* ORDER: the two cases' normal prices added; off while custom case prices aren't set. */}
        <div className="rounded-[28px] bg-paper p-5 lg:p-7">
          <h3 className="text-[17px] font-semibold">{t("summaryTitle")}</h3>
          <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-[14px]">
            <dt className="text-muted-foreground">{t("left")}</dt>
            <dd className="font-semibold break-words">
              <span className="font-mono">{left.name}</span> · {ts(leftMaterial.labelKey)}
            </dd>
            <dt className="text-muted-foreground">{t("right")}</dt>
            <dd className="font-semibold break-words">
              <span className="font-mono">{right.name}</span> · {ts(rightMaterial.labelKey)}
            </dd>
            <dt className="text-muted-foreground">{t("summaryDesign")}</dt>
            <dd className="font-semibold">
              {source.kind === "ready"
                ? t("designReady")
                : photo
                  ? t("designUpload")
                  : ts("summaryNone")}
            </dd>
          </dl>
          <p className="mt-4 flex items-baseline justify-between gap-3 border-t border-border pt-4 text-[14px]">
            <span className="text-muted-foreground">{ts("priceLabel")}</span>
            <span className="font-mono font-bold">
              {price === null ? ts("priceSoon") : formatPKR(price)}
            </span>
          </p>
          {price !== null ? (
            <p className="mt-1 text-[12px] text-muted-foreground">{t("priceNote")}</p>
          ) : null}
          <button
            type="button"
            onClick={addPair}
            disabled={price === null || !artwork}
            aria-describedby="cc-order-note"
            className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-lime text-[15px] font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ShoppingCart aria-hidden className="size-4" />
            {t("addPair")}
          </button>
          <p id="cc-order-note" role="status" className="mt-2 text-[13px] text-muted-foreground">
            {cart === "added" ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                <Check aria-hidden className="size-4" />
                {t("added")}
              </span>
            ) : cart === "failed" ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-danger-ink">
                <AlertTriangle aria-hidden className="size-4" />
                {t("addFailed")}
              </span>
            ) : price === null ? (
              t("orderSoon")
            ) : !artwork ? (
              t("emptyDesign")
            ) : null}
          </p>
        </div>
      </div>
    </div>
  );
}
