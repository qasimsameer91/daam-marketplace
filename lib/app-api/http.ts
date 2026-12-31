/**
 * Response helpers for the app API: public cache headers, GET-only CORS, typed errors.
 */
import { NextResponse, type NextRequest } from "next/server";
import type { z } from "zod";
import type { ApiError } from "@/lib/validation/app-api";

/** Read-only public catalogue data: short browser cache, longer CDN cache, background refresh. */
export const APP_CACHE_CONTROL = "public, max-age=60, s-maxage=300, stale-while-revalidate=86400";
/** Listings change faster than the catalogue. */
export const APP_LISTING_CACHE_CONTROL =
  "public, max-age=30, s-maxage=60, stale-while-revalidate=600";

export const CORS_HEADERS: Readonly<Record<string, string>> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Accept, Accept-Language, Content-Type",
  "Access-Control-Max-Age": "86400",
};

export function appJson<T extends z.ZodType>(
  schema: T,
  data: z.input<T>,
  cacheControl: string = APP_CACHE_CONTROL,
): NextResponse {
  // Parsing strips any key the public schema does not list.
  const body = schema.parse(data);
  return NextResponse.json(body, {
    headers: { ...CORS_HEADERS, "Cache-Control": cacheControl, Vary: "Accept-Encoding" },
  });
}

export function appError(status: 400 | 404, body: ApiError): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: { ...CORS_HEADERS, "Cache-Control": "public, max-age=60, s-maxage=60" },
  });
}

/** Preflight answer shared by every app route. */
export function appOptions(): NextResponse {
  return new NextResponse(null, { status: 204, headers: { ...CORS_HEADERS } });
}

/** Query string → plain object (last value wins). */
export function queryObject(request: NextRequest): Record<string, string> {
  return Object.fromEntries(request.nextUrl.searchParams.entries());
}

type Parsed<T> = { ok: true; data: T } | { ok: false; response: NextResponse };

export function parseQuery<T extends z.ZodType>(
  schema: T,
  request: NextRequest,
): Parsed<z.output<T>> {
  const result = schema.safeParse(queryObject(request));
  if (result.success) return { ok: true, data: result.data };
  return {
    ok: false,
    response: appError(400, {
      error: "invalid_query",
      issues: result.error.issues.map((i) => ({ path: i.path.join("."), code: i.code })),
    }),
  };
}
