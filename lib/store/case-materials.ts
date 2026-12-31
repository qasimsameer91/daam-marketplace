/**
 * Case materials for the custom case studio.
 *
 * Printing is print-on-demand by a local supplier: UV print on hard cases, print on soft and
 * clear cases, a pressed-in (or raised) name on PU leather, laser engraving on wood and on the
 * carbon-fibre-texture case. Each material says which designs it can take, which text styles
 * and colours make sense, and how the preview should draw its surface.
 *
 * No prices here: custom case prices aren't set yet.
 */

import { caseAngleSet, caseAngleView, type CaseAngleView } from "@/lib/store/case-angles";

export const CASE_MATERIAL_IDS = [
  "glossy-hard",
  "matte-hard",
  "silicone",
  "clear",
  "shockproof",
  "leather",
  "carbon",
  "wood",
] as const;
export type CaseMaterialId = (typeof CASE_MATERIAL_IDS)[number];

/** How the name is put on the case. */
export type CaseTextStyle = "print" | "emboss" | "deboss" | "engrave";

/** How the preview draws the surface. */
export type CaseSurface = "glossy" | "matte" | "soft" | "clear" | "leather" | "carbon" | "wood";

/** What a material can carry. */
export interface CaseDesignSupport {
  /** A photo printed edge to edge. */
  photo: boolean;
  /** A name or short text (in one of `textStyles`). */
  text: boolean;
}

export interface CaseMaterialFinish {
  surface: CaseSurface;
  /** Edge thickness of the case, as a fraction of its width (shockproof is thicker). */
  rim: number;
  /** Raised corner bumpers (shockproof). */
  bumpers: boolean;
  /** Stitched border (leather). */
  stitch: boolean;
  /** Engraved text reads darker (burnt wood) or lighter (laser on carbon). */
  engraveInk: "dark" | "light";
}

export interface CaseMaterial {
  id: CaseMaterialId;
  /** next-intl key under CaseStudio. */
  labelKey: `materials.${CaseMaterialId}.label`;
  /** next-intl key under CaseStudio: one short line on what it is. */
  descKey: `materials.${CaseMaterialId}.desc`;
  design: CaseDesignSupport;
  /** Allowed text styles; the first is the default. */
  textStyles: readonly CaseTextStyle[];
  /** Most letters that fit well for this way of making the case. */
  maxText: number;
  /** Colour ids from CASE_MATERIAL_COLOURS; the first is the default. */
  colours: readonly CaseColourId[];
  /** For clear cases the colour is the phone's own colour showing through, not the case's. */
  colourIsPhone: boolean;
  /** Colour the drawn swatch uses (one of `colours`, picked to show the surface well). */
  swatch: CaseColourId;
  finish: CaseMaterialFinish;
}

/**
 * Every colour a case (or, for clear cases, the phone behind it) can have. These are product
 * colours drawn on the canvas, not UI tokens.
 */
export const CASE_MATERIAL_COLOURS = {
  black: "#151515",
  plum: "#2b0f1c",
  ivory: "#f4efe4",
  lime: "#d8f500",
  navy: "#1d2a4a",
  rose: "#e9b8c2",
  sage: "#9fb59a",
  graphite: "#4a4b50",
  white: "#f7f7f5",
  tan: "#b9814f",
  brown: "#5b3a24",
  burgundy: "#5e1a2a",
  walnut: "#6b4428",
  maple: "#d9b98c",
  rosewood: "#8a4b36",
} as const;
export type CaseColourId = keyof typeof CASE_MATERIAL_COLOURS;

const BASE_FINISH = {
  rim: 0.02,
  bumpers: false,
  stitch: false,
  engraveInk: "dark",
} as const satisfies Omit<CaseMaterialFinish, "surface">;

const PRINT_COLOURS = [
  "black",
  "plum",
  "ivory",
  "lime",
  "navy",
  "rose",
  "sage",
] as const satisfies readonly CaseColourId[];

export const CASE_MATERIALS: readonly CaseMaterial[] = [
  {
    id: "glossy-hard",
    swatch: "plum",
    labelKey: "materials.glossy-hard.label",
    descKey: "materials.glossy-hard.desc",
    design: { photo: true, text: true },
    textStyles: ["print"],
    maxText: 24,
    colours: PRINT_COLOURS,
    colourIsPhone: false,
    finish: { ...BASE_FINISH, surface: "glossy" },
  },
  {
    id: "matte-hard",
    swatch: "sage",
    labelKey: "materials.matte-hard.label",
    descKey: "materials.matte-hard.desc",
    design: { photo: true, text: true },
    textStyles: ["print"],
    maxText: 24,
    colours: PRINT_COLOURS,
    colourIsPhone: false,
    finish: { ...BASE_FINISH, surface: "matte" },
  },
  {
    id: "silicone",
    swatch: "rose",
    labelKey: "materials.silicone.label",
    descKey: "materials.silicone.desc",
    design: { photo: true, text: true },
    textStyles: ["print"],
    maxText: 24,
    colours: ["black", "plum", "navy", "ivory", "rose", "sage", "lime"],
    colourIsPhone: false,
    finish: { ...BASE_FINISH, surface: "soft", rim: 0.026 },
  },
  {
    id: "clear",
    swatch: "white",
    labelKey: "materials.clear.label",
    descKey: "materials.clear.desc",
    design: { photo: true, text: true },
    textStyles: ["print"],
    maxText: 24,
    colours: ["black", "white", "graphite", "navy", "rose", "sage", "plum"],
    colourIsPhone: true,
    finish: { ...BASE_FINISH, surface: "clear" },
  },
  {
    id: "shockproof",
    swatch: "graphite",
    labelKey: "materials.shockproof.label",
    descKey: "materials.shockproof.desc",
    design: { photo: true, text: true },
    textStyles: ["print"],
    maxText: 24,
    colours: ["black", "graphite", "navy", "plum", "ivory", "rose"],
    colourIsPhone: false,
    finish: { ...BASE_FINISH, surface: "matte", rim: 0.05, bumpers: true },
  },
  {
    id: "leather",
    swatch: "tan",
    labelKey: "materials.leather.label",
    descKey: "materials.leather.desc",
    design: { photo: false, text: true },
    textStyles: ["deboss", "emboss"],
    maxText: 14,
    colours: ["tan", "brown", "black", "navy", "burgundy"],
    colourIsPhone: false,
    finish: { ...BASE_FINISH, surface: "leather", rim: 0.024, stitch: true },
  },
  {
    id: "carbon",
    swatch: "black",
    labelKey: "materials.carbon.label",
    descKey: "materials.carbon.desc",
    design: { photo: false, text: true },
    textStyles: ["engrave", "print"],
    maxText: 18,
    colours: ["black", "graphite", "navy"],
    colourIsPhone: false,
    finish: { ...BASE_FINISH, surface: "carbon", engraveInk: "light" },
  },
  {
    id: "wood",
    swatch: "walnut",
    labelKey: "materials.wood.label",
    descKey: "materials.wood.desc",
    design: { photo: false, text: true },
    textStyles: ["engrave"],
    maxText: 18,
    colours: ["walnut", "maple", "rosewood"],
    colourIsPhone: false,
    finish: { ...BASE_FINISH, surface: "wood", rim: 0.024 },
  },
];

export const DEFAULT_MATERIAL: CaseMaterialId = "glossy-hard";

/** The material with this id; unknown ids give the default (glossy hard case). */
export function materialById(id: string | null | undefined): CaseMaterial {
  return (
    CASE_MATERIALS.find((m) => m.id === id) ??
    CASE_MATERIALS.find((m) => m.id === DEFAULT_MATERIAL)!
  );
}

/** A ?material= value from the URL, or the default when it's missing or unknown. */
export function parseMaterial(raw: string | string[] | null | undefined): CaseMaterialId {
  const v = Array.isArray(raw) ? raw[0] : raw;
  return (CASE_MATERIAL_IDS as readonly string[]).includes(v ?? "")
    ? (v as CaseMaterialId)
    : DEFAULT_MATERIAL;
}

/** What designs this material can take (photo print, text). */
export function allowedDesign(material: CaseMaterial | CaseMaterialId): CaseDesignSupport {
  const m = typeof material === "string" ? materialById(material) : material;
  return m.design;
}

/** "photo" (photo + text), "text" (printed text only), "emboss" (name pressed into leather) or "engrave". */
export function designKind(
  material: CaseMaterial | CaseMaterialId,
): "photo" | "text" | "emboss" | "engrave" {
  const m = typeof material === "string" ? materialById(material) : material;
  if (m.design.photo) return "photo";
  const first = m.textStyles[0];
  if (first === "emboss" || first === "deboss") return "emboss";
  if (first === "engrave") return "engrave";
  return "text";
}

/** The colours ({ id, value }) that make sense for this material, default first. */
export function coloursFor(material: CaseMaterial): { id: CaseColourId; value: string }[] {
  return material.colours.map((id) => ({ id, value: CASE_MATERIAL_COLOURS[id] }));
}

/** What the customer picked, kept valid when they switch material. */
export interface CaseMaterialChoice {
  colour: CaseColourId;
  textStyle: CaseTextStyle;
  text: string;
}

/**
 * Keep the colour, text style and text when the new material allows them; otherwise use the
 * material's default colour / style and cut the text to what fits.
 */
export function fitToMaterial(
  material: CaseMaterial,
  choice: CaseMaterialChoice,
): CaseMaterialChoice {
  return {
    colour: material.colours.includes(choice.colour) ? choice.colour : material.colours[0]!,
    textStyle: material.textStyles.includes(choice.textStyle)
      ? choice.textStyle
      : material.textStyles[0]!,
    text: [...choice.text].slice(0, material.maxText).join(""),
  };
}

/**
 * Real macro photos of each material (Muse, 2000×2000; in-hand and flat-lay shots sit beside them
 * under cases/materials/<id>/). A material missing here gets a swatch drawn from its own texture.
 */
export const CASE_MATERIAL_SWATCHES: Readonly<Partial<Record<CaseMaterialId, string>>> = {
  "glossy-hard":
    "https://daam-photos.qzm-daam.workers.dev/cases/materials/glossy-hard/01-macro.png",
  "matte-hard": "https://daam-photos.qzm-daam.workers.dev/cases/materials/matte-hard/01-macro.png",
  silicone: "https://daam-photos.qzm-daam.workers.dev/cases/materials/silicone/01-macro.png",
  clear: "https://daam-photos.qzm-daam.workers.dev/cases/materials/clear/01-macro.png",
  shockproof: "https://daam-photos.qzm-daam.workers.dev/cases/materials/shockproof/01-macro.png",
  leather: "https://daam-photos.qzm-daam.workers.dev/cases/materials/leather/01-macro.png",
  carbon: "https://daam-photos.qzm-daam.workers.dev/cases/materials/carbon/01-macro.png",
  wood: "https://daam-photos.qzm-daam.workers.dev/cases/materials/wood/01-macro.png",
};

/** The swatch photo for a material, or null to draw it. Only https JPG/PNG/WebP. */
export function materialSwatch(
  id: CaseMaterialId,
  swatches: Readonly<Partial<Record<CaseMaterialId, string>>> = CASE_MATERIAL_SWATCHES,
): string | null {
  if (!Object.hasOwn(swatches, id)) return null;
  const url = swatches[id]?.trim();
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && /\.(png|jpe?g|webp)$/i.test(u.pathname) ? url : null;
  } catch {
    return null;
  }
}

/**
 * Product shots of each material as a finished case (Muse, R2 cases/materials/<id>/angles/):
 * back, front, left, right, top, bottom, a quality close-up and a name close-up. The sample
 * design and the example name ("Ayesha") on them are Muse's; the studio says so in words.
 */
export const CASE_MATERIAL_ANGLES: Readonly<Record<CaseMaterialId, readonly string[]>> =
  Object.fromEntries(
    CASE_MATERIAL_IDS.map((id) => [id, caseAngleSet(`cases/materials/${id}`, false).gallery]),
  ) as Record<CaseMaterialId, readonly string[]>;

/** A material's angle photos with the view each one shows, in gallery order. */
export function materialAngles(
  id: CaseMaterialId,
  angles: Readonly<Partial<Record<CaseMaterialId, readonly string[]>>> = CASE_MATERIAL_ANGLES,
): { src: string; view: CaseAngleView }[] {
  return (angles[id] ?? []).flatMap((src) => {
    const view = caseAngleView(src);
    return view ? [{ src, view }] : [];
  });
}

/** Photo layers that make the case preview look like a real photo (see `renderLayers`). */
export interface CaseRenderLayerUrls {
  /** T-<id>.png: a 1024×1024 seamless tile of the material's surface. */
  texture?: string;
  /** L-<id>.png: a 1200×2400 lighting plate with alpha (shadows dark, highlights light). */
  lighting?: string;
}

/**
 * Muse's render layers, by material (R2 cases/render/T-<id>.png and L-<id>.png, all eight
 * materials). A material or layer left out here (or one that fails to load) keeps today's drawn
 * texture and light, so this map is all that needs changing when the files change.
 *
 * The worker must send `Access-Control-Allow-Origin: *` (it does), or the canvas can't be
 * downloaded; a layer that fails to load also falls back to the drawn one.
 */
export const CASE_RENDER_LAYERS: Readonly<Partial<Record<CaseMaterialId, CaseRenderLayerUrls>>> =
  Object.fromEntries(
    CASE_MATERIAL_IDS.map((id) => [
      id,
      {
        texture: `https://daam-photos.qzm-daam.workers.dev/cases/render/T-${id}.png`,
        lighting: `https://daam-photos.qzm-daam.workers.dev/cases/render/L-${id}.png`,
      },
    ]),
  );

/** Only https PNG / WebP / JPG links count as layers, so a typo can't break the preview. */
function layerUrl(raw: string | undefined): string | null {
  const url = raw?.trim();
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && /\.(png|webp|jpe?g)$/i.test(u.pathname) ? url : null;
  } catch {
    return null;
  }
}

/** The usable texture / lighting links for a material (null where there is none). */
export function renderLayers(
  id: CaseMaterialId,
  layers: Readonly<Partial<Record<CaseMaterialId, CaseRenderLayerUrls>>> = CASE_RENDER_LAYERS,
): { texture: string | null; lighting: string | null } {
  const entry = Object.hasOwn(layers, id) ? layers[id] : undefined;
  return { texture: layerUrl(entry?.texture), lighting: layerUrl(entry?.lighting) };
}

/** Text size choices: a multiplier of the size that fits the case. */
export const CASE_TEXT_SIZES = { s: 0.72, m: 1, l: 1.3 } as const;
export type CaseTextSize = keyof typeof CASE_TEXT_SIZES;

/** Small, repeatable random numbers (mulberry32) so drawn textures don't flicker on redraw. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Relative luminance (0–1) of a #rrggbb colour; 0.5 for anything else. */
export function luminance(hex: string): number {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return 0.5;
  const n = parseInt(m[1]!, 16);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}
