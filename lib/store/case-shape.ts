import type { StoreSpecs } from "@/lib/mock/daam-store-specs";

/** Back-of-case outline used by the custom case studio, in millimetres. */
export interface CaseShape {
  width: number;
  height: number;
  /** True when the size came from the phone's own spec sheet. */
  fromSpecs: boolean;
  /** Rough camera area, as fractions of the case width/height, measured from the top-left. */
  camera: { x: number; y: number; w: number; h: number; lenses: number };
}

const DEFAULT = { width: 75, height: 162 };

/** "157.4 x 75.8 x 7.6 mm" → { height: 157.4, width: 75.8 }; null when it doesn't look like a phone. */
export function parseDimensions(raw: string | undefined): { width: number; height: number } | null {
  if (!raw) return null;
  const nums = (raw.match(/\d+(?:\.\d+)?/g) ?? []).map(Number).slice(0, 3);
  if (nums.length < 2) return null;
  const [a, b] = [Math.max(nums[0]!, nums[1]!), Math.min(nums[0]!, nums[1]!)];
  // Phones and keypad phones: 90–200 mm tall, 40–90 mm wide, taller than wide.
  if (a < 90 || a > 200 || b < 40 || b > 90 || a / b < 1.2 || a / b > 2.6) return null;
  return { height: a, width: b };
}

/** How many camera lenses the spec lists ("50 MP + 12 MP + 10 MP" → 3), 1–4. */
export function lensCount(mainCamera: string | undefined): number {
  if (!mainCamera) return 2;
  const word = mainCamera.match(/\b(dual|triple|quad)\b/i)?.[1]?.toLowerCase();
  if (word) return { dual: 2, triple: 3, quad: 4 }[word as "dual" | "triple" | "quad"];
  // "48 + 48 + 48 MP" and "50 MP + 12 MP" both list one number per lens, joined by "+".
  const n = mainCamera.split("+").filter((part) => /\d/.test(part)).length;
  return Math.min(4, Math.max(1, n || 1));
}

/** Case outline for one store phone, from its specs (or a typical phone when unknown). */
export function caseShape(brand: string, specs: StoreSpecs | undefined): CaseShape {
  const dims = parseDimensions(specs?.dimensions);
  const lenses = lensCount(specs?.main_camera);
  const { width, height } = dims ?? DEFAULT;
  // Camera area shown roughly: a square block for Apple, a tall strip for Samsung, a block otherwise.
  const camera =
    brand === "samsung"
      ? { x: 0.08, y: 0.04, w: 0.2, h: 0.04 + lenses * 0.065, lenses }
      : brand === "apple"
        ? { x: 0.06, y: 0.03, w: lenses > 1 ? 0.42 : 0.24, h: lenses > 1 ? 0.2 : 0.11, lenses }
        : { x: 0.07, y: 0.035, w: 0.34, h: lenses > 2 ? 0.2 : 0.15, lenses };
  return { width, height, fromSpecs: dims !== null, camera };
}

/** Case colours offered in the studio (product colours, drawn on the canvas — not UI tokens). */
export const CASE_COLOURS = [
  { id: "clear", value: "rgba(255,255,255,0.18)" },
  { id: "black", value: "#151515" },
  { id: "plum", value: "#2b0f1c" },
  { id: "ivory", value: "#f4efe4" },
  { id: "lime", value: "#d8f500" },
  { id: "navy", value: "#1d2a4a" },
  { id: "rose", value: "#e9b8c2" },
  { id: "sage", value: "#9fb59a" },
] as const;

export const CASE_TEXT_COLOURS = [
  { id: "white", value: "#ffffff" },
  { id: "black", value: "#151515" },
  { id: "lime", value: "#d8f500" },
  { id: "plum", value: "#2b0f1c" },
] as const;

export const CASE_FONTS = {
  sans: "700 1em system-ui, sans-serif",
  serif: "700 1em Georgia, 'Times New Roman', serif",
  mono: "700 1em ui-monospace, Menlo, monospace",
} as const;
