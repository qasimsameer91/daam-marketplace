/** Pure messaging helpers (no I/O). */

/** Same keyword list the database uses to flag messages (`messages_before_insert`). */
const PAYMENT_KEYWORDS = /advance|token|easypaisa|jazz ?cash|پیشگی|ٹوکن/i;

/** True when a draft or message asks for an advance/token payment. */
export function hasPaymentKeyword(text: string): boolean {
  return PAYMENT_KEYWORDS.test(text);
}

export type ParticipantRole = "buyer" | "seller";

interface ConversationSides {
  buyer_id: string;
  seller_id: string;
  buyer_unread: number | null;
  seller_unread: number | null;
}

/** Which side of the conversation the viewer is on, or null if they are not a participant. */
export function viewerRole(c: ConversationSides, viewerId: string): ParticipantRole | null {
  if (c.buyer_id === viewerId) return "buyer";
  if (c.seller_id === viewerId) return "seller";
  return null;
}

export function otherPartyId(c: ConversationSides, viewerId: string): string {
  return c.buyer_id === viewerId ? c.seller_id : c.buyer_id;
}

export function unreadFor(c: ConversationSides, viewerId: string): number {
  const role = viewerRole(c, viewerId);
  if (role === "buyer") return Math.max(0, c.buyer_unread ?? 0);
  if (role === "seller") return Math.max(0, c.seller_unread ?? 0);
  return 0;
}

/**
 * Notification links come from the database. Only same-site relative paths are followed;
 * anything else (absolute URLs, protocol-relative `//host`, `javascript:`) falls back.
 */
export function safeInternalHref(link: string | null | undefined, fallback = "/notifications") {
  if (!link || !link.startsWith("/") || link.startsWith("//") || link.includes("\\")) {
    return fallback;
  }
  return link;
}

export type MessagingError =
  | "invalid"
  | "signed_out"
  | "unconfigured"
  | "not_allowed"
  | "own_listing"
  | "rate_limited"
  | "failed";

/** Maps a Postgres/PostgREST error message raised by our functions to a stable error code. */
export function messagingErrorFromDb(message: string | null | undefined): MessagingError {
  const m = message ?? "";
  if (m.includes("rate_limited")) return "rate_limited";
  if (m.includes("own_listing")) return "own_listing";
  if (m.includes("not_signed_in")) return "signed_out";
  if (m.includes("not_allowed") || m.includes("row-level security")) return "not_allowed";
  return "failed";
}
