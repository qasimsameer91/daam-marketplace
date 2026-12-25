/**
 * Phone Doctor shapes (shared by the page, the check route and the estimate). Pure: no React,
 * no I/O. The value shown is an ESTIMATE for the owner's own information, never an offer.
 */
import { z } from "zod";
import { BODY_CONDITIONS, SCREEN_CONDITIONS } from "@/lib/domain/condition";
import { PTA_STATUSES } from "@/lib/domain/pta";

export const PHOTO_SLOTS = ["front", "back", "sides"] as const;
export type PhotoSlot = (typeof PHOTO_SLOTS)[number];

/** Per photo, after browser compression (WebP ≤1600px is usually 150–600 KB). */
export const MAX_PHOTO_BYTES = 2.5 * 1024 * 1024;
/** Whole request (3 photos + a few fields). */
export const MAX_REQUEST_BYTES = 9 * 1024 * 1024;
export const ACCEPTED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export const BOX_ANSWERS = ["box_matching_imei", "box_not_matching", "no_box"] as const;
export type BoxAnswer = (typeof BOX_ANSWERS)[number];

/** How long the owner has had the phone. "unknown" falls back to the model's release year. */
export const AGE_ANSWERS = ["under_1", "1_2", "2_3", "3_plus", "unknown"] as const;
export type AgeAnswer = (typeof AGE_ANSWERS)[number];

/** What an AI grader must return. Anything else is rejected, never shown as an AI result. */
export const gradeResultSchema = z.object({
  screen: z.enum(SCREEN_CONDITIONS),
  body: z.enum(BODY_CONDITIONS),
  notes: z.array(z.string().trim().min(1).max(200)).max(5),
  confidence: z.number().min(0).max(1),
});
export type GradeResult = z.infer<typeof gradeResultSchema>;

export const batteryHealthSchema = z.number().int().min(40).max(100).nullable();

/** The questions the owner answers (photos can't show battery, PTA or the box). */
export const answersSchema = z.object({
  batteryHealth: batteryHealthSchema,
  pta: z.enum(PTA_STATUSES),
  box: z.enum(BOX_ANSWERS),
  charger: z.boolean(),
  age: z.enum(AGE_ANSWERS),
  /** Self-assessment, used only when no AI grade is available. */
  screen: z.enum(SCREEN_CONDITIONS).nullable(),
  body: z.enum(BODY_CONDITIONS).nullable(),
});
export type DoctorAnswers = z.infer<typeof answersSchema>;

export const checkFieldsSchema = z.object({
  modelSlug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  storageGb: z.number().int().positive().max(4096).nullable(),
  answers: answersSchema,
});
export type CheckFields = z.infer<typeof checkFieldsSchema>;

export function emptyAnswers(): DoctorAnswers {
  return {
    batteryHealth: null,
    pta: "unknown",
    box: "no_box",
    charger: false,
    age: "unknown",
    screen: null,
    body: null,
  };
}
