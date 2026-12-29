import { randomBytes } from "node:crypto";
import { daamListings } from "@/lib/mock/marketplace";
import { DAAM_STORE_VARIANTS } from "@/lib/mock/daam-store-variants";
import { MAX_QTY } from "@/lib/store/cart";
import { findLaptop } from "@/lib/store/laptops";
import { findPart } from "@/lib/store/pc-parts";

/** What the browser sends: only ids and quantities. Prices are always looked up here. */
export interface OrderLineInput {
  id: string;
  qty: number;
  color?: string;
}

/** Which store section a cart line comes from (cart ids: daam-<n>, laptop-<slug>, pc-<slug>). */
export type OrderItemKind = "phone" | "laptop" | "pc";

export interface PricedLine {
  kind: OrderItemKind;
  /** The catalogue id without options: `daam-<n>`, `laptop-<slug>` or `pc-<slug>`. */
  itemId: string;
  name: string;
  variant: string | null;
  color: string | null;
  qty: number;
  unitPkr: number;
}

type Refusal = "empty" | "unknown" | "unavailable" | "variant" | "qty";

export type PriceResult =
  { ok: true; lines: PricedLine[]; totalPkr: number } | { ok: false; reason: Refusal };

type Found =
  | { ok: true; kind: OrderItemKind; name: string; unitPkr: number; priced: string | null }
  | { ok: false; reason: "unknown" | "unavailable" };

const LAPTOP_PREFIX = "laptop-";
const PC_PREFIX = "pc-";

/** A store price must be a whole number of rupees above zero; anything else can't be bought. */
function isPrice(n: number): boolean {
  return Number.isInteger(n) && n > 0;
}

/** Looks a cart id up in the server catalogue. Never reads a price from the browser. */
function findItem(itemId: string): Found {
  if (itemId.startsWith(LAPTOP_PREFIX)) {
    const laptop = findLaptop(itemId.slice(LAPTOP_PREFIX.length));
    if (!laptop) return { ok: false, reason: "unknown" };
    if (!laptop.available || !isPrice(laptop.price)) return { ok: false, reason: "unavailable" };
    return { ok: true, kind: "laptop", name: laptop.name, unitPkr: laptop.price, priced: null };
  }
  if (itemId.startsWith(PC_PREFIX)) {
    const part = findPart(itemId.slice(PC_PREFIX.length));
    if (!part) return { ok: false, reason: "unknown" };
    if (!part.available || !isPrice(part.price)) return { ok: false, reason: "unavailable" };
    return { ok: true, kind: "pc", name: part.name, unitPkr: part.price, priced: null };
  }
  const phone = daamListings.find((l) => l.id === itemId);
  if (!phone) return { ok: false, reason: "unknown" };
  if (phone.unavailable || phone.comingSoon || !isPrice(phone.pricePkr))
    return { ok: false, reason: "unavailable" };
  return {
    ok: true,
    kind: "phone",
    name: phone.modelName,
    unitPkr: phone.pricePkr,
    priced: DAAM_STORE_VARIANTS[phone.modelName]?.priced ?? null,
  };
}

/**
 * Prices a cart on the server from the store catalogue (phones, laptops and PC parts). A line is
 * refused if the item is unknown, not for sale, has no price, or asks for a variant other than
 * the one the store price belongs to (other phone variants show "price soon" and can't be bought
 * yet; laptops and PC parts have no variants to choose).
 */
export function priceOrder(input: OrderLineInput[]): PriceResult {
  if (!Array.isArray(input) || input.length === 0 || input.length > 20)
    return { ok: false, reason: "empty" };
  const lines: PricedLine[] = [];
  for (const raw of input) {
    const [itemId = "", ...opts] = String(raw?.id ?? "").split("|");
    const item = findItem(itemId);
    if (!item.ok) return { ok: false, reason: item.reason };
    const qty = Number(raw.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return { ok: false, reason: "qty" };
    const variant = opts.find((o) => o.startsWith("v:"))?.slice(2) ?? null;
    if (variant && variant !== item.priced) return { ok: false, reason: "variant" };
    const color =
      typeof raw.color === "string" && raw.color.trim() ? raw.color.trim().slice(0, 60) : null;
    lines.push({
      kind: item.kind,
      itemId,
      name: item.name,
      variant,
      color,
      qty,
      unitPkr: item.unitPkr,
    });
  }
  return { ok: true, lines, totalPkr: lines.reduce((s, l) => s + l.unitPkr * l.qty, 0) };
}

/** Order reference sent to the bank: DAAM-YYMMDD-XXXXXX (letters/digits only). */
export function newOrderRef(now = new Date()): string {
  const d = now.toISOString().slice(2, 10).replace(/-/g, "");
  return `DAAM-${d}-${randomBytes(4).toString("hex").slice(0, 6).toUpperCase()}`;
}
