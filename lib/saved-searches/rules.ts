import { z } from "zod";
import type { BrowseFilters } from "@/lib/domain/browse";

/**
 * Saved searches (shared by client and server; no server imports). A saved search is the browse
 * filters a member had on when they tapped "Save search", without defaults and without the sort.
 */

export const MAX_SAVED_SEARCHES = 20;

const text = z.string().trim().max(80);
const slug = z
  .string()
  .trim()
  .max(80)
  .regex(/^[a-z0-9-]*$/);
const num = z.number().int().min(0).max(5_000_000);

export const savedQuerySchema = z
  .object({
    q: text,
    brand: slug,
    model: slug,
    city: slug,
    area: slug,
    pta: slug.or(z.string().regex(/^[a-z_]*$/)),
    lock: z
      .string()
      .regex(/^[a-z_]*$/)
      .max(40),
    condition: z
      .string()
      .regex(/^[a-z0-9_]*$/)
      .max(40),
    color: text,
    seller: z.enum(["", "shop", "individual"]),
    storage: num,
    ram: num,
    min: num,
    max: num,
    battery: z.number().int().min(0).max(100),
    warranty: z.boolean(),
    box: z.boolean(),
    imei: z.boolean(),
    checked: z.boolean(),
    exchange: z.boolean(),
  })
  .partial()
  .strip();

export type SavedQuery = z.infer<typeof savedQuerySchema>;

const ORDER = [
  "q",
  "brand",
  "model",
  "city",
  "area",
  "pta",
  "lock",
  "condition",
  "storage",
  "ram",
  "min",
  "max",
  "battery",
  "color",
  "seller",
  "warranty",
  "box",
  "imei",
  "checked",
  "exchange",
] as const;

/** Only the keys that narrow the search (empty strings, zeros and false are dropped). */
export function compactQuery(filters: Partial<BrowseFilters>): SavedQuery {
  const out: Record<string, unknown> = {};
  for (const key of ORDER) {
    const v = filters[key];
    if (v === undefined || v === "" || v === 0 || v === false || v === null) continue;
    out[key] = typeof v === "string" ? v.trim() : v;
  }
  const parsed = savedQuerySchema.safeParse(out);
  return parsed.success ? parsed.data : {};
}

export function isEmptyQuery(q: SavedQuery): boolean {
  return Object.keys(q).length === 0;
}

/** Stable key, so the same search isn't saved twice. */
export function queryKey(q: SavedQuery): string {
  return JSON.stringify(ORDER.filter((k) => q[k] !== undefined).map((k) => [k, q[k]]));
}

/** `/phones?brand=apple&max=150000` (locale-free; the i18n Link adds the locale). */
export function queryHref(q: SavedQuery): string {
  const params = new URLSearchParams();
  for (const key of ORDER) {
    const v = q[key];
    if (v === undefined) continue;
    params.set(key, String(v));
  }
  const s = params.toString();
  return s ? `/phones?${s}` : "/phones";
}

/** Full filter set for matching (defaults filled in). */
export function toFilters(q: SavedQuery): BrowseFilters {
  return {
    q: "",
    brand: "",
    model: "",
    city: "",
    area: "",
    pta: "",
    lock: "",
    condition: "",
    storage: 0,
    ram: 0,
    min: 0,
    max: 0,
    battery: 0,
    color: "",
    seller: "",
    warranty: false,
    box: false,
    imei: false,
    checked: false,
    days: 0,
    sort: "newest",
    ...q,
  };
}
