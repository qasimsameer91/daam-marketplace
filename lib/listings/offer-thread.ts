import { isValidOfferAmount } from "@/lib/domain/offer";
import { previewThreads } from "@/lib/mock/account";
import { listings, type MockListing } from "@/lib/mock/marketplace";
import { findProfile, findShop } from "@/lib/mock/people";

/**
 * The preview chat for one marketplace listing, opened from "Make an offer" on the listing page.
 * Real conversations (plan §8) are not built yet: this thread lives only in the browser preview,
 * nobody is notified, and it resets on reload like the sample threads.
 */

const PREFIX = "l-";
const SHORT_ID = /^[a-z0-9]{1,16}$/;

/** `/messages/l-<shortId>`: plain URL characters only, so it is also a safe login `next` target. */
export function listingThreadId(shortId: string): string {
  return `${PREFIX}${shortId}`;
}

/** A marketplace listing that can take offers in chat (never a Daam Store phone, never sold out). */
export function isOfferableListing(listing: MockListing): boolean {
  return (
    !listing.soldByDaam &&
    !listing.comingSoon &&
    !listing.unavailable &&
    listing.detail.contact.chat
  );
}

export type PreviewChatThread = {
  id: string;
  name: string;
  listingId: string;
  /** The sample seller's own offer (sample threads only); null in a listing thread. */
  offer: number | null;
  online: boolean;
  /** null: unknown (listing threads show no last-seen time). */
  lastSeenMinutes: number | null;
  /** true for a thread opened from a listing page. */
  fromListing: boolean;
};

function sellerName(listing: MockListing): string {
  if (listing.shopSlug) {
    const shop = findShop(listing.shopSlug);
    if (shop) return shop.name;
  }
  return findProfile(listing.sellerUsername)?.displayName ?? listing.sellerUsername;
}

/** Resolves `/messages/[thread]`: a sample thread, or `l-<shortId>` for an offerable listing. */
export function resolvePreviewThread(threadId: string | undefined): PreviewChatThread | null {
  if (!threadId) return null;
  const sample = previewThreads.find((t) => t.id === threadId);
  if (sample) {
    return {
      id: sample.id,
      name: sample.name,
      listingId: sample.listingId,
      offer: sample.offer,
      online: sample.online,
      lastSeenMinutes: sample.lastSeenMinutes,
      fromListing: false,
    };
  }
  if (!threadId.startsWith(PREFIX)) return null;
  const shortId = threadId.slice(PREFIX.length);
  if (!SHORT_ID.test(shortId)) return null;
  const listing = listings.find((l) => l.shortId === shortId);
  if (!listing || !isOfferableListing(listing)) return null;
  return {
    id: threadId,
    name: sellerName(listing),
    listingId: listing.id,
    offer: null,
    online: false,
    lastSeenMinutes: null,
    fromListing: true,
  };
}

/**
 * The offer waits in this tab's sessionStorage while the buyer moves from the listing page to the
 * chat (and, with real sign-in, through the login page). Only the thread id and the amount are
 * kept: no names, phone numbers or other personal data.
 */
export const PENDING_OFFER_KEY = "daam-pending-offer-v1";
/** An offer left waiting longer than this (e.g. an abandoned login) is dropped. */
export const PENDING_OFFER_TTL_MS = 30 * 60 * 1000;

export type PendingOffer = { thread: string; amount: number; at: number };

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

export function savePendingOffer(
  thread: string,
  amount: number,
  now: number = Date.now(),
): boolean {
  const store = storage();
  if (!store) return false;
  try {
    store.setItem(PENDING_OFFER_KEY, JSON.stringify({ thread, amount, at: now }));
    return true;
  } catch {
    return false;
  }
}

/**
 * Reads and removes the pending offer for `thread`. Returns null (and keeps nothing stale) when
 * there is none, it is for another thread, it is too old, or the stored value is not a valid offer
 * for that thread's listing.
 */
export function takePendingOffer(
  thread: PreviewChatThread,
  now: number = Date.now(),
): number | null {
  const store = storage();
  if (!store) return null;
  let raw: string | null = null;
  try {
    raw = store.getItem(PENDING_OFFER_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    store.removeItem(PENDING_OFFER_KEY);
    return null;
  }
  const offer = parsed as Partial<PendingOffer> | null;
  if (!offer || offer.thread !== thread.id) {
    // Another thread's offer, kept for that thread unless it has expired or is malformed.
    if (!offer || typeof offer.at !== "number" || now - offer.at > PENDING_OFFER_TTL_MS) {
      store.removeItem(PENDING_OFFER_KEY);
    }
    return null;
  }
  store.removeItem(PENDING_OFFER_KEY);
  if (typeof offer.at !== "number" || now - offer.at > PENDING_OFFER_TTL_MS) return null;
  const listing = listings.find((l) => l.id === thread.listingId);
  if (typeof offer.amount !== "number" || !listing) return null;
  return isValidOfferAmount(offer.amount, listing.pricePkr) ? offer.amount : null;
}
