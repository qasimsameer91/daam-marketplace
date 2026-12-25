/**
 * Phone Doctor AI grader: a small provider interface so the vision model can be switched on
 * later without touching the page or the route.
 *
 * STATUS: no provider is switched on. The Vercel AI SDK (`ai`) is not a dependency of this repo,
 * so `getConfiguredGrader()` returns null and the check route answers "AI check isn't switched on
 * yet"; the page then uses the owner's own answers. To switch it on (see PROJECT_HANDOFF.md):
 * add the AI SDK (owner approval needed for a new dependency), implement `PhoneGrader` with a
 * vision model through Vercel AI Gateway, return it below when the env vars are set, and keep
 * every result going through `gradePhotos()` so it is validated before it is shown.
 * Every AI check costs money (pay per request / per token, three images each).
 */
import type { PhotoSlot } from "./schema";
import { gradeResultSchema, type GradeResult } from "./schema";

export interface GradingPhoto {
  slot: PhotoSlot;
  /** Always a re-encoded image (EXIF removed), held in memory only; never stored. */
  mediaType: "image/webp";
  data: Uint8Array;
}

export interface GradingContext {
  /** e.g. "Apple iPhone 13 Pro". Helps the model know what it is looking at. */
  modelName: string;
}

export interface PhoneGrader {
  /** Short id for logs, e.g. "ai-gateway:<model>". Never contains secrets. */
  readonly id: string;
  /** Returns the model's raw answer; `gradePhotos()` validates it. */
  grade(photos: GradingPhoto[], context: GradingContext, signal: AbortSignal): Promise<unknown>;
}

export type GradeOutcome =
  | { status: "graded"; result: GradeResult; grader: string }
  | { status: "off" }
  | { status: "failed"; reason: "invalid_output" | "error" | "timeout" };

export const GRADE_TIMEOUT_MS = 30_000;

/** Instruction for the vision model (kept here so any provider uses the same rubric). */
export const GRADER_INSTRUCTIONS = [
  "You grade the physical condition of a used mobile phone from three photos: front, back, sides.",
  "Screen: flawless | minor_scratches | visible_scratches | cracked | replaced (aftermarket panel).",
  "Body: flawless | minor_marks | visible_marks | dents_or_cracks.",
  "Only judge what you can see. Do not guess battery health, PTA status, IMEI or price.",
  "notes: up to 5 short plain-English observations a seller would understand.",
  "confidence: 0 to 1; lower it for blurry, dark, cropped or mismatched photos.",
].join("\n");

/**
 * The grader to use, or null when none is configured. No provider is implemented yet (see the
 * file comment), so this is always null for now; `env` is accepted so a provider can be chosen
 * from env vars without changing callers.
 */
export function getConfiguredGrader(
  env: Record<string, string | undefined> = process.env,
): PhoneGrader | null {
  void env;
  return null;
}

export function isAiCheckEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return getConfiguredGrader(env) !== null;
}

/**
 * Runs a grader with a timeout and validates its answer. A result that fails validation is a
 * failure, never shown as an AI grade.
 */
export async function gradePhotos(
  grader: PhoneGrader | null,
  photos: GradingPhoto[],
  context: GradingContext,
  timeoutMs = GRADE_TIMEOUT_MS,
): Promise<GradeOutcome> {
  if (!grader) return { status: "off" };
  const signal = AbortSignal.timeout(timeoutMs);
  try {
    const raw = await Promise.race([
      grader.grade(photos, context, signal),
      new Promise<never>((_, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      }),
    ]);
    const parsed = gradeResultSchema.safeParse(raw);
    if (!parsed.success) return { status: "failed", reason: "invalid_output" };
    return { status: "graded", result: parsed.data, grader: grader.id };
  } catch (error) {
    const timedOut =
      signal.aborted ||
      (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError"));
    return { status: "failed", reason: timedOut ? "timeout" : "error" };
  }
}
