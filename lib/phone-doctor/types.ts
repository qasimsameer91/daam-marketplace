/** Phone Doctor types shared by the server and the browser (no server-only imports). */
import type { BodyCondition, ScreenCondition } from "@/lib/domain/condition";
import type { Estimate } from "./estimate";

/** What the page sends to the browser for the model picker (no prices). */
export interface DoctorModel {
  slug: string;
  brandSlug: string;
  name: string;
  aliases: string[];
  popularity: number;
  variants: { ramGb: number | null; storageGb: number }[];
  /** False when Daam has no price for this model, so no estimate is possible. */
  priced: boolean;
}

export interface DoctorCatalog {
  brands: { slug: string; name: string }[];
  models: DoctorModel[];
}

export type AiState = "graded" | "off" | "failed" | "skipped";

export interface ShownGrade {
  /** "ai" only when a configured grader returned a validated result for these photos. */
  source: "ai" | "self";
  screen: ScreenCondition;
  body: BodyCondition;
  notes: string[];
  confidence: number | null;
}

export type CheckResponse =
  | {
      status: "result";
      modelName: string;
      modelSlug: string;
      storageGb: number | null;
      ai: AiState;
      grade: ShownGrade | null;
      estimate: Estimate;
    }
  | { status: "needs_self_assessment"; ai: "off" | "failed" }
  | {
      status: "error";
      code: "rate_limited" | "bad_request" | "too_large" | "unknown_model" | "bad_photo";
      retryAfterSeconds?: number;
    };
