import { NextResponse, type NextRequest } from "next/server";
import { runCheck, type CheckResponse, type UploadedPhoto } from "@/lib/phone-doctor/check";
import { getConfiguredGrader } from "@/lib/phone-doctor/grader";
import { prepareGradingPhoto } from "@/lib/phone-doctor/photo";
import { clientKey, createRateLimiter } from "@/lib/phone-doctor/rate-limit";
import {
  ACCEPTED_PHOTO_TYPES,
  MAX_PHOTO_BYTES,
  MAX_REQUEST_BYTES,
  PHOTO_SLOTS,
  checkFieldsSchema,
} from "@/lib/phone-doctor/schema";

/** 12 checks per 10 minutes per address (per server instance). */
const limiter = createRateLimiter({ limit: 12, windowMs: 10 * 60 * 1000 });

function reply(body: CheckResponse, status = 200, headers?: HeadersInit) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

/**
 * Phone Doctor check: `POST /api/phone-doctor/check` (multipart).
 * Fields: `fields` (JSON: modelSlug, storageGb, answers) and optional `front`, `back`, `sides`
 * photos. Photos are read into memory for this request only; nothing is stored or logged.
 */
export async function POST(request: NextRequest) {
  const limit = limiter.check(clientKey(request.headers));
  if (!limit.ok) {
    return reply(
      { status: "error", code: "rate_limited", retryAfterSeconds: limit.retryAfterSeconds },
      429,
      { "Retry-After": String(limit.retryAfterSeconds) },
    );
  }

  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > MAX_REQUEST_BYTES) return reply({ status: "error", code: "too_large" }, 413);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply({ status: "error", code: "bad_request" }, 400);
  }

  let fieldsJson: unknown;
  try {
    const raw = form.get("fields");
    fieldsJson = typeof raw === "string" ? JSON.parse(raw) : null;
  } catch {
    fieldsJson = null;
  }
  const fields = checkFieldsSchema.safeParse(fieldsJson);
  if (!fields.success) return reply({ status: "error", code: "bad_request" }, 400);

  const grader = getConfiguredGrader();
  const photos: UploadedPhoto[] = [];
  for (const slot of PHOTO_SLOTS) {
    const file = form.get(slot);
    if (!(file instanceof Blob)) continue;
    if (file.size > MAX_PHOTO_BYTES) return reply({ status: "error", code: "too_large" }, 413);
    if (!(ACCEPTED_PHOTO_TYPES as readonly string[]).includes(file.type)) {
      return reply({ status: "error", code: "bad_photo" }, 400);
    }
    // Without a grader the photos are not needed: don't even read them.
    if (grader)
      photos.push({ slot, type: file.type, bytes: new Uint8Array(await file.arrayBuffer()) });
  }

  const result = await runCheck(fields.data, photos, {
    grader,
    currentYear: new Date().getFullYear(),
    preparePhoto: prepareGradingPhoto,
  });
  const status = result.status === "error" ? (result.code === "unknown_model" ? 404 : 400) : 200;
  return reply(result, status);
}
