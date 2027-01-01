import { NextResponse, type NextRequest } from "next/server";
import { isRealAuthMode } from "@/lib/auth/auth-mode";
import { bearerToken, createBearerSupabaseClient } from "@/lib/app-api/bearer";
import { uploadListingPhotoCore } from "@/lib/listings/upload-photo";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * `POST /api/app/v1/me/listings/photos` (multipart: submissionKey, photoId, file)
 * Step 1 of posting from the app, one photo per request, same rules as the website wizard:
 * re-encoded on the server (EXIF/GPS dropped) and stored under the seller's own folder.
 * Auth: `Authorization: Bearer <Supabase access token>`.
 */
export async function POST(request: NextRequest) {
  if (!isRealAuthMode())
    return NextResponse.json({ ok: false, error: "disabled" }, { headers: NO_STORE });
  const token = bearerToken(request);
  if (!token) {
    return NextResponse.json(
      { ok: false, error: "not_signed_in" },
      { status: 401, headers: NO_STORE },
    );
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400, headers: NO_STORE });
  }
  try {
    const result = await uploadListingPhotoCore({ user: createBearerSupabaseClient(token) }, form);
    const status = result.ok ? 200 : result.error === "not_signed_in" ? 401 : 400;
    return NextResponse.json(result, { status, headers: NO_STORE });
  } catch {
    return NextResponse.json(
      { ok: false, error: "save_failed" },
      { status: 500, headers: NO_STORE },
    );
  }
}
