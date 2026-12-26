import "server-only";
import { headers } from "next/headers";
import { pickOrigin } from "./auth-redirect";

/**
 * Site origin for links in auth emails and the Google redirect: the request's Origin header, then
 * NEXT_PUBLIC_SITE_URL, then the forwarded host. Supabase only follows redirect URLs on its own
 * allow list, so a wrong value fails closed (the email link is refused).
 */
export async function requestOrigin(): Promise<string | null> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return pickOrigin([
    h.get("origin"),
    process.env.NEXT_PUBLIC_SITE_URL,
    host ? `${proto}://${host}` : null,
  ]);
}
