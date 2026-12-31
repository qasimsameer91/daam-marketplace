import { z } from "zod";

/** Admin console inputs. Notes and reasons are stored and shown as plain text. */

const note = (max: number) =>
  z
    .string()
    .max(max)
    .transform((v) => v.replace(/\s+/g, " ").trim());

export const reviewListingSchema = z
  .object({
    listingId: z.string().uuid(),
    decision: z.enum(["approve", "reject"]),
    note: note(500).optional().default(""),
  })
  // A rejection always tells the seller why (the database checks this too).
  .refine((v) => v.decision === "approve" || v.note.length >= 3, {
    path: ["note"],
    message: "reason_required",
  });

export const memberSuspensionSchema = z
  .object({
    userId: z.string().uuid(),
    suspended: z.boolean(),
    reason: note(500).optional().default(""),
  })
  .refine((v) => !v.suspended || v.reason.length >= 3, {
    path: ["reason"],
    message: "reason_required",
  });

export const REPORT_DECISIONS = ["reviewing", "actioned", "dismissed"] as const;
export const reportDecisionSchema = z.object({
  reportId: z.string().uuid(),
  status: z.enum(REPORT_DECISIONS),
  note: note(500).optional().default(""),
});

/** The marketplace rules on /admin/settings (keys match app_settings). */
export const settingsSchema = z
  .object({
    phone_required_to_post: z.boolean(),
    premoderation_enabled: z.boolean(),
    allow_cpid_listings: z.boolean(),
    max_free_listings_individual: z.number().int().min(1).max(20),
    listing_expiry_days: z.number().int().min(7).max(120),
  })
  .strict();
export type SettingsInput = z.infer<typeof settingsSchema>;
