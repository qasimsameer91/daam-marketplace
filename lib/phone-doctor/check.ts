import "server-only";
import { displayName, findDoctorModel, referencePriceFor } from "./catalog";
import { estimateValue } from "./estimate";
import { gradePhotos, type GradingPhoto, type PhoneGrader } from "./grader";
import type { CheckFields, PhotoSlot } from "./schema";
import type { AiState, CheckResponse, ShownGrade } from "./types";

export type { AiState, CheckResponse, ShownGrade } from "./types";

export interface UploadedPhoto {
  slot: PhotoSlot;
  type: string;
  bytes: Uint8Array;
}

export interface CheckDeps {
  grader: PhoneGrader | null;
  currentYear: number;
  preparePhoto: (bytes: Uint8Array, type: string) => Promise<Uint8Array>;
}

/**
 * The whole check, minus HTTP: grade photos if a grader is configured, otherwise use the owner's
 * own answers, then estimate. Photos stay in memory for this call only.
 */
export async function runCheck(
  fields: CheckFields,
  photos: UploadedPhoto[],
  deps: CheckDeps,
): Promise<CheckResponse> {
  const found = await findDoctorModel(fields.modelSlug);
  if (!found) return { status: "error", code: "unknown_model" };
  const { model, catalog } = found;
  const storageGb =
    fields.storageGb !== null && model.variants.some((v) => v.storageGb === fields.storageGb)
      ? fields.storageGb
      : null;
  const reference = referencePriceFor(model, catalog, storageGb);
  const modelName = displayName(model, catalog);
  const base = { status: "result" as const, modelName, modelSlug: model.slug, storageGb };

  // No Daam price → no estimate either way; don't spend an AI check on it.
  if (!reference) {
    return {
      ...base,
      ai: "skipped",
      grade: null,
      estimate: { ok: false, reason: "no_reference_price" },
    };
  }

  let ai: AiState = deps.grader ? "skipped" : "off";
  let grade: ShownGrade | null = null;

  if (deps.grader && photos.length === 3) {
    let prepared: GradingPhoto[];
    try {
      prepared = await Promise.all(
        photos.map(async (p) => ({
          slot: p.slot,
          mediaType: "image/webp" as const,
          data: await deps.preparePhoto(p.bytes, p.type),
        })),
      );
    } catch {
      return { status: "error", code: "bad_photo" };
    }
    const outcome = await gradePhotos(deps.grader, prepared, { modelName });
    if (outcome.status === "graded") {
      ai = "graded";
      grade = { source: "ai", ...outcome.result };
    } else {
      ai = outcome.status === "off" ? "off" : "failed";
    }
  }

  if (!grade) {
    const { screen, body } = fields.answers;
    if (!screen || !body) {
      return { status: "needs_self_assessment", ai: ai === "failed" ? "failed" : "off" };
    }
    grade = { source: "self", screen, body, notes: [], confidence: null };
  }

  const multipleVariants = new Set(model.variants.map((v) => v.storageGb)).size > 1;
  const estimate = estimateValue({
    reference,
    releaseYear: model.releaseYear,
    currentYear: deps.currentYear,
    multipleVariants,
    screen: grade.screen,
    body: grade.body,
    gradeSource: grade.source,
    aiConfidence: grade.confidence,
    batteryHealth: fields.answers.batteryHealth,
    pta: fields.answers.pta,
    box: fields.answers.box,
    charger: fields.answers.charger,
    age: fields.answers.age,
  });
  return { ...base, ai, grade, estimate };
}
