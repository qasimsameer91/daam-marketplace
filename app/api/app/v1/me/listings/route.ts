import { NextResponse, type NextRequest } from "next/server";
import { isRealAuthMode } from "@/lib/auth/auth-mode";
import { bearerToken, createBearerSupabaseClient } from "@/lib/app-api/bearer";
import { createListingCore } from "@/lib/listings/create-listing";
import { loadImeiKeys } from "@/lib/security/imei";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * `POST /api/app/v1/me/listings` (JSON, the same body the website wizard sends to createListing)
 * Step 2 of posting from the app: validates, encrypts the IMEI on the server and sends the
 * listing for review. The IMEI keys and the service role never leave the server.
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
  const imeiKeys = loadImeiKeys();
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !imeiKeys) {
    return NextResponse.json(
      { ok: false, error: "not_configured" },
      { status: 503, headers: NO_STORE },
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400, headers: NO_STORE });
  }
  try {
    const result = await createListingCore(
      { user: createBearerSupabaseClient(token), admin: createAdminSupabaseClient(), imeiKeys },
      body,
    );
    const status = result.ok ? 200 : result.error === "not_signed_in" ? 401 : 400;
    return NextResponse.json(result, { status, headers: NO_STORE });
  } catch {
    return NextResponse.json(
      { ok: false, error: "save_failed" },
      { status: 500, headers: NO_STORE },
    );
  }
}
