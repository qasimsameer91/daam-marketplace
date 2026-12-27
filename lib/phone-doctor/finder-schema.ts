import { z } from "zod";
import {
  BUDGET_MAX,
  BUDGET_MIN,
  FINDER_PRIORITIES,
  FINDER_SOURCES,
  MAX_PRIORITIES,
  PTA_NEEDS,
} from "./finder";

/** Answers from the "Which phone should I buy?" form, re-checked on the server. */
export const finderInputSchema = z.object({
  budget: z.number().int().min(BUDGET_MIN).max(BUDGET_MAX).nullable(),
  priorities: z
    .array(z.enum(FINDER_PRIORITIES))
    .max(MAX_PRIORITIES)
    .refine((list) => new Set(list).size === list.length, "duplicate priority"),
  pta: z.enum(PTA_NEEDS),
  source: z.enum(FINDER_SOURCES),
  brand: z
    .string()
    .regex(/^[a-z0-9-]{1,40}$/)
    .nullable(),
});
