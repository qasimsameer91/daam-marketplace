import "server-only";
import { PREVIEW_SELLER_ID } from "@/lib/mock/account";

/**
 * The signed-in seller's id, read on the server only (never from the URL or the client).
 * Preview: login is a fake OTP, so this is always the preview account. Production: read the
 * Supabase auth user from the request cookies and return null when signed out.
 */
export async function getCurrentSellerId(): Promise<string | null> {
  return PREVIEW_SELLER_ID;
}
