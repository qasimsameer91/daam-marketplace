import {
  orderSummarySchema,
  storeOrderDraftSchema,
  type OrderSummaryInput,
  type StoreOrderDraftInput,
} from "@/lib/validation/store-order";
import type { CartItem } from "./cart";
import { cartSummary } from "./cart";
import { normalizePkMobile, type CheckoutDetails } from "./checkout";
import { giftForOrder, giftWrapCharge, type GiftState } from "./gift";

/**
 * The Daam Store order the checkout builds on Pay. There is no orders table and no card
 * gateway yet, so it is only validated (Zod) and a contact-free summary is kept in this browser
 * tab for the order page. Nothing is sent to a server or charged.
 */
export type StoreOrderDraft = StoreOrderDraftInput;
export type OrderSummary = OrderSummaryInput;

export const ORDER_SUMMARY_KEY = "daam-order-summary-v1";

export type BuildOrderResult = { ok: true; data: StoreOrderDraft } | { ok: false; error: string };

export function buildOrderDraft(
  details: CheckoutDetails,
  items: CartItem[],
  gift: GiftState,
): BuildOrderResult {
  const { subtotal } = cartSummary(items);
  const giftDetails = giftForOrder(gift);
  const giftWrap = giftWrapCharge(giftDetails);
  const parsed = storeOrderDraftSchema.safeParse({
    details: {
      fullName: details.fullName.trim(),
      phone: normalizePkMobile(details.phone) ?? "",
      email: details.email.trim(),
      city: details.city.trim(),
      address: details.address.trim(),
      notes: details.notes,
    },
    lines: items.map((i) => ({
      id: i.id,
      name: i.name,
      qty: i.qty,
      price: i.price,
      ...(i.color ? { color: i.color } : {}),
      ...(i.variant ? { variant: i.variant } : {}),
    })),
    subtotal,
    giftWrap,
    total: subtotal + giftWrap,
    gift: giftDetails,
  });
  if (!parsed.success) return { ok: false, error: "invalid_order" };
  return { ok: true, data: parsed.data };
}

export function orderSummaryOf(draft: StoreOrderDraft, now: Date = new Date()): OrderSummary {
  return {
    version: 1,
    createdAt: now.toISOString(),
    lines: draft.lines,
    subtotal: draft.subtotal,
    giftWrap: draft.giftWrap,
    total: draft.total,
    city: draft.details.city,
    gift: draft.gift,
  };
}

export type StoredOrder =
  { kind: "none" } | { kind: "invalid" } | { kind: "ok"; order: OrderSummary };

/** Parse a stored summary; anything malformed or tampered with is "invalid", never trusted. */
export function parseStoredOrder(raw: string | null): StoredOrder {
  if (!raw) return { kind: "none" };
  try {
    const parsed = orderSummarySchema.safeParse(JSON.parse(raw));
    return parsed.success ? { kind: "ok", order: parsed.data } : { kind: "invalid" };
  } catch {
    return { kind: "invalid" };
  }
}

export function saveOrderSummary(summary: OrderSummary): boolean {
  try {
    window.sessionStorage.setItem(ORDER_SUMMARY_KEY, JSON.stringify(summary));
    return true;
  } catch {
    return false;
  }
}

export function readOrderSummary(): StoredOrder {
  if (typeof window === "undefined") return { kind: "none" };
  try {
    return parseStoredOrder(window.sessionStorage.getItem(ORDER_SUMMARY_KEY));
  } catch {
    return { kind: "invalid" };
  }
}
