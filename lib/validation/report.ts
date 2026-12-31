import { z } from "zod";

/** Mirrors the `report_reason` enum (plan §17.1). */
export const REPORT_REASONS = [
  "fake_listing",
  "wrong_pta_status",
  "stolen_device",
  "scam_or_fraud",
  "misleading_price",
  "duplicate",
  "offensive",
  "prohibited_item",
  "other",
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

/** Matches the `reports.details` check (≤ 1000 characters); stored and shown as plain text. */
export const reportListingSchema = z.object({
  listingId: z.string().uuid(),
  reason: z.enum(REPORT_REASONS),
  details: z
    .string()
    .max(1000)
    .transform((v) => v.trim())
    .optional()
    .default(""),
});
