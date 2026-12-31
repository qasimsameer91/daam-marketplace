import { z } from "zod";
import { GIFT_MESSAGE_MAX, GIFT_OCCASIONS, GIFT_RECIPIENT_MAX } from "@/lib/store/gift";

/**
 * Shared Zod schemas for a Daam Store order. Today the order lives only in the buyer's browser
 * (no card gateway yet, no orders table); the same schemas will guard the server action that
 * hands the order to the gateway.
 */

export const giftDetailsSchema = z.object({
  occasion: z.enum(GIFT_OCCASIONS),
  message: z.string().max(GIFT_MESSAGE_MAX),
  recipient: z.string().max(GIFT_RECIPIENT_MAX),
  hidePrices: z.boolean(),
});

const pkr = z.number().int().min(0).max(100_000_000);

export const orderLineSchema = z.object({
  id: z.string().min(1).max(200),
  name: z.string().min(1).max(200),
  qty: z.number().int().min(1).max(5),
  price: pkr,
  color: z.string().max(60).optional(),
  variant: z.string().max(40).optional(),
});

export const checkoutDetailsSchema = z.object({
  fullName: z.string().trim().min(3).max(80),
  phone: z.string().regex(/^\+923\d{9}$/),
  email: z.string().trim().max(120),
  city: z.string().trim().min(1).max(60),
  address: z.string().trim().min(10).max(300),
  notes: z.string().max(300),
});

/** What the checkout builds on Pay: the buyer's details, the lines, totals and the gift. */
export const storeOrderDraftSchema = z.object({
  details: checkoutDetailsSchema,
  lines: z.array(orderLineSchema).min(1).max(50),
  subtotal: pkr,
  giftWrap: pkr,
  total: pkr,
  gift: giftDetailsSchema.nullable(),
});

/**
 * What the order page keeps in this browser tab: no name, phone, email or address, only what
 * the order and gift card need.
 */
export const orderSummarySchema = z.object({
  version: z.literal(1),
  createdAt: z.string().max(40),
  lines: z.array(orderLineSchema).min(1).max(50),
  subtotal: pkr,
  giftWrap: pkr,
  total: pkr,
  city: z.string().max(60),
  gift: giftDetailsSchema.nullable(),
});

export type StoreOrderDraftInput = z.infer<typeof storeOrderDraftSchema>;
export type OrderSummaryInput = z.infer<typeof orderSummarySchema>;
