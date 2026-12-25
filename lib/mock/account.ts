import { listings } from "./marketplace";
export const previewThreads = [
  // online: seller is active now; lastSeenMinutes: minutes since last active otherwise.
  {
    id: "hafeez",
    name: "Hafeez Mobile Hub",
    listingId: listings[0]!.id,
    offer: 175000,
    online: true,
    lastSeenMinutes: 0,
  },
  {
    id: "usman",
    name: "Usman Tech",
    listingId: listings[1]!.id,
    offer: 195000,
    online: false,
    lastSeenMinutes: 42,
  },
] as const;

/** The preview account's seller id (the fake login always signs in as this account). */
export const PREVIEW_SELLER_ID = "ayesha.k";

export type PreviewOwnedStatus = "active" | "pending" | "drafts" | "sold" | "expired";

/** Listings owned by the preview account, with their status. Shared by "My listings" and the shop dashboard. */
export const previewOwnedListings: readonly { id: string; status: PreviewOwnedStatus }[] = listings
  .slice(0, 5)
  .map((l, i) => ({
    id: l.id,
    status: (["active", "pending", "drafts", "sold", "expired"] as const)[i]!,
  }));
