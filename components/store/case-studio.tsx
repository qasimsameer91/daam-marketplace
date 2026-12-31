"use client";

import {
  Check,
  Download,
  Feather,
  ImagePlus,
  Info,
  Layers,
  Palette,
  PenLine,
  RotateCw,
  Search,
  Smartphone,
  Stamp,
  Trash2,
  Type,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useCalligraphyFonts } from "@/hooks/use-calligraphy-fonts";
import {
  calligraphyAllowed,
  calligraphyMaxLetters,
  calligraphyStyle,
  cleanCalligraphyName,
  letterCount,
  scriptFor,
  detectScript,
  stylesFor,
  type CaseCalligraphyChoice,
  type CalligraphyFinish,
  type CalligraphyStyleId,
} from "@/lib/store/case-calligraphy";
import { alphaBounds } from "@/lib/store/case-images";
import {
  CASE_MATERIAL_COLOURS,
  CASE_MATERIALS,
  CASE_TEXT_SIZES,
  coloursFor,
  designKind,
  fitToMaterial,
  materialAngles,
  materialById,
  type CaseColourId,
  type CaseMaterialId,
  type CaseTextSize,
  type CaseTextStyle,
} from "@/lib/store/case-materials";
import { CASE_FONTS, CASE_TEXT_COLOURS, type CaseShape } from "@/lib/store/case-shape";
import { useBgRemoval } from "@/hooks/use-bg-removal";
import { cn } from "@/lib/utils";
import { CaseAngleRow } from "./case-angle-row";
import { CaseBgToggle } from "./case-bg-toggle";
import { CaseCalligraphyPicker } from "./case-calligraphy-picker";
import { CaseMaterialSwatch } from "./case-material-swatch";
import {
  CasePreview,
  type CaseCalligraphyDraw,
  type CaseFont,
  type CaseRenderResult,
  type CaseTemplate,
} from "./case-preview";
import { hasRenderLayers, loadRenderLayers, type CaseRenderLayers } from "./case-render";

export interface CaseModel {
  slug: string;
  name: string;
  brand: string;
  shape: CaseShape;
  /** Realistic blank-case picture (lib/store/case-images.ts), or null to draw the case. */
  template: string | null;
}

/** Fired by the "Popular phones" row to pick a model without reloading the page. */
export const CASE_MODEL_EVENT = "daam:case-model";

const MAX_PHOTO_BYTES = 15 * 1024 * 1024;
const TABS = ["phone", "material", "photo", "colour", "text"] as const;
type Tab = (typeof TABS)[number];
const TAB_ICONS: Record<Tab, typeof Smartphone> = {
  phone: Smartphone,
  material: Layers,
  photo: ImagePlus,
  colour: Palette,
  text: Type,
};
const SUPPORT_ICONS = { photo: ImagePlus, text: Type, emboss: Stamp, engrave: PenLine } as const;

const chip = "min-h-11 rounded-full border border-border px-4 text-[13px] font-semibold";
const softBtn =
  "inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-paper px-4 text-[14px] font-semibold";

/** Where the case sits inside its picture (the PNGs have empty margins), or null if unreadable. */
function templateBox(img: HTMLImageElement) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) return null;
  // Read a small copy: enough to find the edges, cheap on phones.
  const scale = Math.min(1, 400 / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * scale));
  c.height = Math.max(1, Math.round(h * scale));
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, c.width, c.height);
  try {
    const box = alphaBounds(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
    if (!box) return null;
    return { x: box.x / scale, y: box.y / scale, w: box.w / scale, h: box.h / scale };
  } catch {
    // Picture without CORS: the canvas couldn't be downloaded either, so keep the drawn case.
    return null;
  }
}

/** Custom case designer: pick the phone, add a photo / colour / name, see it on that phone's case. */
export function CaseStudio({
  models,
  initialSlug,
  initialMaterial,
}: {
  models: CaseModel[];
  initialSlug?: string;
  initialMaterial?: CaseMaterialId;
}) {
  const t = useTranslations("CaseStudio");
  const locale = useLocale();
  const initial = models.find((m) => m.slug === initialSlug);
  const [model, setModel] = useState<CaseModel>(() => initial ?? models[0]!);
  const [tab, setTab] = useState<Tab>(initial ? "material" : "phone");
  const [materialId, setMaterialId] = useState<CaseMaterialId>(
    () => materialById(initialMaterial).id,
  );
  const [query, setQuery] = useState("");
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offX, setOffX] = useState(0);
  const [offY, setOffY] = useState(0);
  const [turns, setTurns] = useState(0);
  const [colourId, setColourId] = useState<CaseColourId>(
    () => materialById(initialMaterial).colours[0]!,
  );
  const [text, setText] = useState("");
  const [textColour, setTextColour] = useState<string>(CASE_TEXT_COLOURS[0].value);
  const [font, setFont] = useState<CaseFont>("sans");
  const [textSize, setTextSize] = useState<CaseTextSize>("m");
  const [textStyle, setTextStyle] = useState<CaseTextStyle>(
    () => materialById(initialMaterial).textStyles[0]!,
  );
  const [textY, setTextY] = useState(0.78);
  // Calligraphy name: off until the customer opens it; the fonts load only then.
  const [callOn, setCallOn] = useState(false);
  const [callStyle, setCallStyle] = useState<CalligraphyStyleId>(() =>
    locale === "ur" ? "nastaliq" : "script",
  );
  const [callFinish, setCallFinish] = useState<CalligraphyFinish>("gold");
  const [callTooLong, setCallTooLong] = useState(false);
  const [loadedTemplate, setLoadedTemplate] = useState<(CaseTemplate & { url: string }) | null>(
    null,
  );
  const [loadedLayers, setLoadedLayers] = useState<CaseRenderLayers | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const photoUrl = useRef<string | null>(null);
  const bg = useBgRemoval(photo);

  const q = query.trim().toLowerCase();
  const matches = q ? models.filter((m) => m.name.toLowerCase().includes(q)).slice(0, 8) : [];
  const template = loadedTemplate && loadedTemplate.url === model.template ? loadedTemplate : null;
  const material = materialById(materialId);
  const layers = loadedLayers?.materialId === material.id ? loadedLayers : null;
  const photoOk = material.design.photo;
  const colourLabel = t(`colours.${colourId}`);
  const shownText = [...text.trim()].slice(0, material.maxText).join("");

  // Calligraphy: styles for the script typed (the page language until a letter is typed); a
  // chosen style that doesn't fit the name now shows as the first one that does.
  const callFallback = locale === "ur" ? "arabic" : "latin";
  const callScript = scriptFor(detectScript(text), callFallback);
  const callStyles = stylesFor(text, callFallback);
  const callActive: CalligraphyStyleId = callStyles.some((s) => s.id === callStyle)
    ? callStyle
    : (callStyles[0]?.id ?? callStyle);
  const callOk = calligraphyAllowed(material);
  const callShown = callOn && callOk;
  const callMax = calligraphyMaxLetters(material);
  const fonts = useCalligraphyFonts(callShown, callActive, text);
  const callFamily = fonts.families?.[callActive];
  const callLoaded = fonts.loaded;
  // Only when it really changes, so the canvas isn't redrawn on unrelated studio updates.
  const calligraphy = useMemo<CaseCalligraphyDraw | null>(
    () =>
      callOn && calligraphyAllowed(materialById(materialId)) && callFamily
        ? {
            style: calligraphyStyle(callActive),
            finish: callFinish,
            family: callFamily,
            loaded: callLoaded,
          }
        : null,
    [callOn, materialId, callFamily, callActive, callFinish, callLoaded],
  );
  /** The calligraphy part of the case design (carried into the order once ordering opens). */
  const callChoice: CaseCalligraphyChoice | null = callShown
    ? { style: callActive, finish: callFinish }
    : null;
  const onRender = useCallback((r: CaseRenderResult) => setCallTooLong(r.calligraphyTooLong), []);

  useEffect(
    () => () => {
      if (photoUrl.current) URL.revokeObjectURL(photoUrl.current);
    },
    [],
  );

  // A real blank-case picture, when this model has one. If it fails to load, the drawn case stays.
  useEffect(() => {
    const url = model.template;
    if (!url) return;
    let live = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!live) return;
      const box = templateBox(img);
      if (box) setLoadedTemplate({ url, img, box });
    };
    img.src = url;
    return () => {
      live = false;
    };
  }, [model.template]);

  // Muse's texture / lighting layers for this material, when listed; the drawn ones until then.
  useEffect(() => {
    if (!hasRenderLayers(materialId)) return;
    let live = true;
    void loadRenderLayers(materialId).then((l) => {
      if (live) setLoadedLayers(l);
    });
    return () => {
      live = false;
    };
  }, [materialId]);

  /** Keep the choice in the address (?model=…&material=…) so it can be shared or reloaded. */
  function setParam(key: "model" | "material", value: string) {
    const url = new URL(window.location.href);
    url.searchParams.set(key, value);
    url.hash = "";
    window.history.replaceState(null, "", url);
  }

  function pickModel(m: CaseModel) {
    setModel(m);
    setQuery("");
    setDownloadError(false);
    setParam("model", m.slug);
  }

  function pickMaterial(id: CaseMaterialId) {
    const next = materialById(id);
    const fit = fitToMaterial(next, { colour: colourId, textStyle, text });
    setMaterialId(next.id);
    setColourId(fit.colour);
    setTextStyle(fit.textStyle);
    setText(
      callOn && calligraphyAllowed(next)
        ? cleanCalligraphyName(fit.text, calligraphyMaxLetters(next))
        : fit.text,
    );
    setDownloadError(false);
    setParam("material", next.id);
  }

  // "Popular phones" above the studio: pick the model here, keep the photo and text.
  useEffect(() => {
    function onPick(e: Event) {
      const slug = (e as CustomEvent<string>).detail;
      const m = models.find((x) => x.slug === slug);
      if (!m) return;
      pickModel(m);
      setTab("material");
    }
    window.addEventListener(CASE_MODEL_EVENT, onPick);
    return () => window.removeEventListener(CASE_MODEL_EVENT, onPick);
  });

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
    setDownloadError(false);
    try {
      canvasRef.current?.toBlob((blob) => {
        if (!blob) return setDownloadError(true);
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `daam-case-${model.slug}.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }, "image/png");
    } catch {
      setDownloadError(true);
    }
  }

  function toggleCalligraphy() {
    if (callOn) return setCallOn(false);
    setCallOn(true);
    setText((v) => cleanCalligraphyName(v, callMax));
    fonts.load();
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
    document.getElementById(`cs-tab-${next}`)?.focus();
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
        // Left / right moves the photo the way the finger moves, in Urdu too.
        dir={ltr ? "ltr" : undefined}
        onChange={(e) => set(Number(e.target.value))}
        className="h-11 w-full accent-[var(--color-plum)]"
      />
    </label>
  );

  const panel = (id: Tab, children: ReactNode, title?: string) => (
    <section
      id={`cs-panel-${id}`}
      role="tabpanel"
      aria-labelledby={`cs-h-${id}`}
      className={cn(
        "flex-col gap-3 rounded-[28px] bg-paper p-5 lg:flex lg:p-7",
        tab === id ? "flex" : "hidden",
      )}
    >
      <h3 id={`cs-h-${id}`} className="text-[19px] font-semibold tracking-[-0.01em]">
        {title ?? t(`sections.${id}`)}
      </h3>
      {children}
    </section>
  );

  const shapeNote = template
    ? t("templateNote")
    : `${model.shape.fromSpecs ? t("sizeFromSpecs") : t("sizeTypical")} ${t("cameraNote")}`;

  return (
    // One column on phones that can't grow past the screen (the angle-photo row scrolls inside).
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10">
      {/* PREVIEW: pinned under the header on phones so it stays in view while editing. */}
      <div className="sticky top-16 z-20 self-start rounded-[28px] bg-paper p-3 shadow-[0_8px_24px_-16px_rgb(0_0_0/0.35)] lg:top-24 lg:p-8 lg:shadow-none">
        <div className="flex items-center gap-4 lg:flex-col lg:gap-5">
          <div className="shrink-0">
            <CasePreview
              canvasRef={canvasRef}
              shape={model.shape}
              template={template}
              layers={layers}
              design={{
                material,
                colour: CASE_MATERIAL_COLOURS[colourId],
                photo: bg.shown,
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
              }}
              onRender={onRender}
              label={t("previewAlt", { model: model.name })}
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col items-start gap-2 lg:items-center lg:text-center">
            <p className="text-[12px] text-muted-foreground">{t("modelLabel")}</p>
            <p className="font-mono text-[15px] font-bold break-words" aria-live="polite">
              {model.name}
            </p>
            <p className="text-[13px] font-semibold" aria-live="polite">
              {t(material.labelKey)}
            </p>
            <p className="hidden max-w-[34ch] text-[12px] text-muted-foreground lg:block">
              {shapeNote}
            </p>
            <button type="button" onClick={download} className={softBtn}>
              <Download aria-hidden className="size-4" />
              {t("download")}
            </button>
            {downloadError ? (
              <p role="alert" className="text-[12px] font-semibold text-danger-ink">
                {t("downloadFailed")}
              </p>
            ) : null}
          </div>
        </div>

        {/* Phones: one part of the design at a time, right under the preview. */}
        <div
          role="tablist"
          aria-label={t("tabsLabel")}
          onKeyDown={onTabKey}
          className="mt-3 grid grid-cols-5 gap-1 rounded-full bg-sand p-1 lg:hidden"
        >
          {TABS.map((id) => {
            const Icon = TAB_ICONS[id];
            const on = tab === id;
            return (
              <button
                key={id}
                id={`cs-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`cs-panel-${id}`}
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
          "phone",
          <>
            <p className="text-[14px]">
              <span className="text-muted-foreground">{t("modelLabel")}: </span>
              <span className="font-mono font-bold">{model.name}</span>
            </p>
            <div className="relative">
              <Search
                aria-hidden
                className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 opacity-60"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("modelSearch")}
                aria-label={t("modelSearch")}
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
                        onClick={() => pickModel(m)}
                        className={cn(chip, "bg-paper hover:bg-sand")}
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
            <p className="text-[12px] text-muted-foreground lg:hidden">{shapeNote}</p>
          </>,
        )}

        {panel(
          "material",
          <>
            <div
              role="radiogroup"
              aria-label={t("materialLabel")}
              className="grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4"
            >
              {CASE_MATERIALS.map((m) => {
                const on = m.id === materialId;
                const kind = designKind(m);
                const SupportIcon = SUPPORT_ICONS[kind];
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-describedby={on ? "cs-material-desc" : undefined}
                    onClick={() => pickMaterial(m.id)}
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
                    <span className="px-1 text-[13px] leading-tight font-semibold">
                      {t(m.labelKey)}
                    </span>
                    <span className="inline-flex items-center gap-1 px-1 pb-1 text-[11px] leading-tight text-muted-foreground">
                      <SupportIcon aria-hidden className="size-3.5 shrink-0" />
                      {t(`supports.${kind}`)}
                    </span>
                  </button>
                );
              })}
            </div>
            <p
              id="cs-material-desc"
              aria-live="polite"
              className="text-[13px] text-muted-foreground"
            >
              <span className="font-semibold text-ink">{t(material.labelKey)}: </span>
              {t(material.descKey)}
            </p>
            <CaseAngleRow
              key={material.id}
              materialName={t(material.labelKey)}
              photos={materialAngles(material.id)}
            />
          </>,
        )}

        {panel(
          "photo",
          photoOk ? (
            <>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-lime px-5 text-[14px] font-semibold text-ink focus-within:ring-2 focus-within:ring-ink focus-within:ring-offset-2">
                  <ImagePlus aria-hidden className="size-4" />
                  {photo ? t("changePhoto") : t("uploadPhoto")}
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
                {photo ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setTurns((n) => (n + 1) % 4)}
                      className={softBtn}
                    >
                      <RotateCw aria-hidden className="size-4" />
                      {t("rotate")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhoto(null)}
                      className={cn(softBtn, "text-danger-ink")}
                    >
                      <Trash2 aria-hidden className="size-4" />
                      {t("removePhoto")}
                    </button>
                  </>
                ) : null}
              </div>
              {photoError ? (
                <p role="alert" className="text-[13px] font-semibold text-danger-ink">
                  {photoError}
                </p>
              ) : null}
              <p className="text-[12px] text-muted-foreground">{t("photoPrivate")}</p>
              {photo ? (
                <CaseBgToggle
                  mode={bg.mode}
                  status={bg.status}
                  done={bg.cutout !== null}
                  onChoose={bg.choose}
                />
              ) : null}
              {photo ? (
                <div className="grid gap-x-4 gap-y-1 sm:grid-cols-3">
                  {range("cs-zoom", t("zoom"), zoom, setZoom, 1, 3, 0.01)}
                  {range("cs-x", t("moveX"), offX, setOffX, -0.5, 0.5, 0.005, true)}
                  {range("cs-y", t("moveY"), offY, setOffY, -0.5, 0.5, 0.005)}
                </div>
              ) : null}
            </>
          ) : (
            <>
              <p className="flex items-start gap-2 rounded-[14px] bg-sand p-4 text-[14px]">
                <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>{t("photoOff", { material: t(material.labelKey) })}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setTab("text")}
                  className={cn(softBtn, "lg:hidden")}
                >
                  <Type aria-hidden className="size-4" />
                  {t("sections.text")}
                </button>
                <button
                  type="button"
                  onClick={() => setTab("material")}
                  className={cn(softBtn, "lg:hidden")}
                >
                  <Layers aria-hidden className="size-4" />
                  {t("sections.material")}
                </button>
              </div>
              {photo ? <p className="text-[12px] text-muted-foreground">{t("photoKept")}</p> : null}
            </>
          ),
        )}

        {panel(
          "colour",
          <>
            <div className="flex flex-wrap gap-3" role="radiogroup" aria-label={t("colour")}>
              {coloursFor(material).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={colourId === c.id}
                  aria-label={t(`colours.${c.id}`)}
                  title={t(`colours.${c.id}`)}
                  onClick={() => setColourId(c.id)}
                  style={{ background: c.value }}
                  className={cn(
                    "size-11 rounded-full border border-border",
                    colourId === c.id && "ring-2 ring-ink ring-offset-2",
                  )}
                />
              ))}
            </div>
            <p className="text-[13px]" aria-live="polite">
              <span className="text-muted-foreground">
                {material.colourIsPhone ? t("summaryPhoneColour") : t("summaryColour")}:{" "}
              </span>
              <span className="font-semibold">{colourLabel}</span>
            </p>
            {material.colourIsPhone ? (
              <p className="flex items-start gap-2 text-[12px] text-muted-foreground">
                <Info aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                {t("clearNote")}
              </p>
            ) : null}
          </>,
          material.colourIsPhone ? t("sections.phoneColour") : undefined,
        )}

        {panel(
          "text",
          <>
            <div className="relative">
              <input
                value={text}
                maxLength={material.maxText}
                onChange={(e) =>
                  setText(
                    callShown ? cleanCalligraphyName(e.target.value, callMax) : e.target.value,
                  )
                }
                placeholder={callShown ? t("calligraphy.placeholder") : t("textPlaceholder")}
                aria-label={t("text")}
                aria-describedby="cs-text-count"
                dir="auto"
                className="min-h-11 w-full rounded-full border border-border bg-paper ps-4 pe-16 text-[16px] lg:text-[14px]"
              />
              <span
                id="cs-text-count"
                className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 font-mono text-[12px] text-muted-foreground"
              >
                <span aria-hidden dir="ltr">
                  {callShown ? letterCount(text) : [...text].length}/
                  {callShown ? callMax : material.maxText}
                </span>
                <span className="sr-only">
                  {callShown
                    ? t("textCount", { n: letterCount(text), max: callMax })
                    : t("textCount", { n: [...text].length, max: material.maxText })}
                </span>
              </span>
            </div>
            {callOk ? (
              <button
                type="button"
                aria-pressed={callOn}
                aria-controls="cs-calligraphy"
                onClick={toggleCalligraphy}
                className={cn(
                  chip,
                  "inline-flex items-center gap-2 self-start",
                  callOn ? "border-plum bg-plum text-paper" : "bg-paper",
                )}
              >
                {callOn ? (
                  <Check aria-hidden className="size-4" />
                ) : (
                  <Feather aria-hidden className="size-4" />
                )}
                {t("calligraphy.toggle")}
              </button>
            ) : (
              <p className="flex items-start gap-2 text-[12px] text-muted-foreground">
                <Info aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                {t("calligraphy.notOnMaterial", { material: t(material.labelKey) })}
              </p>
            )}
            {callShown ? (
              <div id="cs-calligraphy">
                <CaseCalligraphyPicker
                  text={text}
                  script={callScript}
                  styles={callStyles}
                  active={callActive}
                  finish={callFinish}
                  fonts={fonts.state}
                  onStyle={setCallStyle}
                  onFinish={setCallFinish}
                  onRetry={fonts.load}
                  tooLong={callTooLong && text.trim() !== ""}
                />
              </div>
            ) : null}
            {!callShown && (material.textStyles.length > 1 || textStyle !== "print") ? (
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 text-[13px] font-semibold">{t("textStyle")}</legend>
                <div className="flex flex-wrap items-center gap-2">
                  {material.textStyles.map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={textStyle === s}
                      onClick={() => setTextStyle(s)}
                      className={cn(
                        chip,
                        "inline-flex items-center gap-1.5",
                        textStyle === s ? "border-plum bg-plum text-paper" : "bg-paper",
                      )}
                    >
                      {textStyle === s ? <Check aria-hidden className="size-3.5" /> : null}
                      {t(`textStyles.${s}`)}
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : null}
            <div className={cn("flex flex-wrap items-center gap-2", callShown && "hidden")}>
              {(Object.keys(CASE_FONTS) as CaseFont[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={font === f}
                  onClick={() => setFont(f)}
                  className={cn(chip, font === f ? "border-plum bg-plum text-paper" : "bg-paper")}
                >
                  {t(`fonts.${f}`)}
                </button>
              ))}
            </div>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-[13px] font-semibold">{t("textSize")}</legend>
              <div className="flex flex-wrap items-center gap-2">
                {(Object.keys(CASE_TEXT_SIZES) as CaseTextSize[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={textSize === s}
                    onClick={() => setTextSize(s)}
                    className={cn(
                      chip,
                      textSize === s ? "border-plum bg-plum text-paper" : "bg-paper",
                    )}
                  >
                    {t(`textSizes.${s}`)}
                  </button>
                ))}
              </div>
            </fieldset>
            {textStyle === "print" && !callShown ? (
              <div
                className="flex flex-wrap items-center gap-3"
                role="radiogroup"
                aria-label={t("textColour")}
              >
                {CASE_TEXT_COLOURS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={textColour === c.value}
                    aria-label={t(`textColours.${c.id}`)}
                    title={t(`textColours.${c.id}`)}
                    onClick={() => setTextColour(c.value)}
                    style={{ background: c.value }}
                    className={cn(
                      "size-11 rounded-full border border-border",
                      textColour === c.value && "ring-2 ring-ink ring-offset-2",
                    )}
                  />
                ))}
              </div>
            ) : null}
            {text.trim()
              ? range("cs-ty", t("textPosition"), textY, setTextY, 0.25, 0.95, 0.005)
              : null}
          </>,
        )}

        {/* ORDER: off until the owner sets a price for custom cases. */}
        <div className="rounded-[28px] bg-paper p-5 lg:p-7">
          <h3 className="text-[17px] font-semibold">{t("summaryTitle")}</h3>
          <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-[14px]">
            <dt className="text-muted-foreground">{t("modelLabel")}</dt>
            <dd className="font-mono font-semibold break-words">{model.name}</dd>
            <dt className="text-muted-foreground">{t("summaryMaterial")}</dt>
            <dd className="font-semibold">{t(material.labelKey)}</dd>
            <dt className="text-muted-foreground">
              {material.colourIsPhone ? t("summaryPhoneColour") : t("summaryColour")}
            </dt>
            <dd className="font-semibold">{colourLabel}</dd>
            <dt className="text-muted-foreground">{t("summaryText")}</dt>
            <dd className="font-semibold break-words">
              {shownText ? (
                <>
                  <bdi>{shownText}</bdi> ·{" "}
                  {callChoice
                    ? t("calligraphy.summary", {
                        style: t(`calligraphy.styles.${callChoice.style}`),
                        finish: t(`calligraphy.finishes.${callChoice.finish}`),
                      })
                    : t(`textStyles.${textStyle}`)}
                </>
              ) : (
                t("summaryNone")
              )}
            </dd>
          </dl>
          <p className="mt-4 flex items-baseline justify-between gap-3 border-t border-border pt-4 text-[14px]">
            <span className="text-muted-foreground">{t("priceLabel")}</span>
            <span className="font-mono font-bold">{t("priceSoon")}</span>
          </p>
          <button
            type="button"
            disabled
            aria-describedby="cs-order-note"
            className="mt-3 min-h-12 w-full cursor-not-allowed rounded-full bg-lime text-[15px] font-semibold text-ink opacity-60"
          >
            {t("order")}
          </button>
          <p id="cs-order-note" className="mt-2 text-[13px] text-muted-foreground">
            {t("orderSoon")}
          </p>
        </div>
      </div>
    </div>
  );
}
