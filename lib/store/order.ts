import { randomBytes } from "node:crypto";
import { daamListings } from "@/lib/mock/marketplace";
import { DAAM_STORE_VARIANTS } from "@/lib/mock/daam-store-variants";
import { MAX_QTY } from "@/lib/store/cart";

/** What the browser sends: only ids and quantities. Prices are always looked up here. */
export interface OrderLineInput {
  id: string;
  qty: number;
  color?: string;
}

export interface PricedLine {
  phoneId: string;
  name: string;
  variant: string | null;
  color: string | null;
  qty: number;
  unitPkr: number;
}

export type PriceResult =
  | { ok: true; lines: PricedLine[]; totalPkr: number }
  | { ok: false; reason: "empty" | "unknown" | "unavailable" | "variant" | "qty" };

/**
 * Prices a cart on the server from the store catalogue. A line is refused if the phone is
 * unknown, not for sale, has no price, or asks for a variant other than the one the store
 * price belongs to (other variants show "price soon" and can't be bought yet).
 */
export function priceOrder(input: OrderLineInput[]): PriceResult {
  if (!Array.isArray(input) || input.length === 0 || input.length > 20)
    return { ok: false, reason: "empty" };
  const lines: PricedLine[] = [];
  for (const raw of input) {
    const [phoneId = "", ...opts] = String(raw.id ?? "").split("|");
    const phone = daamListings.find((l) => l.id === phoneId);
    if (!phone) return { ok: false, reason: "unknown" };
    if (phone.unavailable || phone.comingSoon || !(phone.pricePkr > 0))
      return { ok: false, reason: "unavailable" };
    const qty = Number(raw.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return { ok: false, reason: "qty" };
    const variant = opts.find((o) => o.startsWith("v:"))?.slice(2) ?? null;
    const priced = DAAM_STORE_VARIANTS[phone.modelName]?.priced ?? null;
    if (variant && variant !== priced) return { ok: false, reason: "variant" };
    const color =
      typeof raw.color === "string" && raw.color.trim() ? raw.color.trim().slice(0, 60) : null;
    lines.push({ phoneId, name: phone.modelName, variant, color, qty, unitPkr: phone.pricePkr });
  }
  return { ok: true, lines, totalPkr: lines.reduce((s, l) => s + l.unitPkr * l.qty, 0) };
}

/** Order reference sent to the bank: DAAM-YYMMDD-XXXXXX (letters/digits only). */
export function newOrderRef(now = new Date()): string {
  const d = now.toISOString().slice(2, 10).replace(/-/g, "");
  return `DAAM-${d}-${randomBytes(4).toString("hex").slice(0, 6).toUpperCase()}`;
}
