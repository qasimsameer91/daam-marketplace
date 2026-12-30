import { afterEach, describe, expect, it } from "vitest";
import { previewThreads } from "@/lib/mock/account";
import { daamListings, listings } from "@/lib/mock/marketplace";
import {
  isOfferableListing,
  listingThreadId,
  PENDING_OFFER_KEY,
  PENDING_OFFER_TTL_MS,
  resolvePreviewThread,
  savePendingOffer,
  takePendingOffer,
} from "./offer-thread";
import { safeUserNext } from "@/lib/auth/user-redirect";

const offerable = listings.find(isOfferableListing)!;
const threadId = listingThreadId(offerable.shortId);

afterEach(() => window.sessionStorage.clear());

describe("resolvePreviewThread", () => {
  it("keeps the sample threads as they were", () => {
    const sample = previewThreads[0];
    expect(resolvePreviewThread(sample.id)).toEqual({
      id: sample.id,
      name: sample.name,
      listingId: sample.listingId,
      offer: sample.offer,
      online: sample.online,
      lastSeenMinutes: sample.lastSeenMinutes,
      fromListing: false,
    });
  });

  it("opens a listing thread for an offerable marketplace listing", () => {
    const thread = resolvePreviewThread(threadId);
    expect(thread).toMatchObject({
      id: threadId,
      listingId: offerable.id,
      offer: null,
      online: false,
      lastSeenMinutes: null,
      fromListing: true,
    });
    expect(thread?.name).toBeTruthy();
  });

  it("refuses unknown ids, Daam Store phones and odd characters", () => {
    expect(resolvePreviewThread(undefined)).toBeNull();
    expect(resolvePreviewThread("")).toBeNull();
    expect(resolvePreviewThread("nobody")).toBeNull();
    expect(resolvePreviewThread("l-")).toBeNull();
    expect(resolvePreviewThread("l-zzzzzzz9")).toBeNull();
    expect(resolvePreviewThread(`l-${offerable.shortId}/../x`)).toBeNull();
    expect(resolvePreviewThread(listingThreadId(daamListings[0]!.shortId))).toBeNull();
  });

  it("is a safe login `next` target", () => {
    expect(safeUserNext(`/messages/${threadId}`)).toBe(`/messages/${threadId}`);
  });
});

describe("isOfferableListing", () => {
  it("never lets a Daam Store phone take offers", () => {
    expect(daamListings.some(isOfferableListing)).toBe(false);
  });

  it("needs chat to be on", () => {
    expect(
      isOfferableListing({
        ...offerable,
        detail: { ...offerable.detail, contact: { ...offerable.detail.contact, chat: false } },
      }),
    ).toBe(false);
    expect(isOfferableListing({ ...offerable, unavailable: true })).toBe(false);
  });
});

describe("pending offer", () => {
  const thread = resolvePreviewThread(threadId)!;
  const amount = Math.max(1_000, offerable.pricePkr - 5_000);

  it("is taken once for its own thread", () => {
    expect(savePendingOffer(threadId, amount, 1_000)).toBe(true);
    expect(JSON.parse(window.sessionStorage.getItem(PENDING_OFFER_KEY)!)).toEqual({
      thread: threadId,
      amount,
      at: 1_000,
    });
    expect(takePendingOffer(thread, 2_000)).toBe(amount);
    expect(takePendingOffer(thread, 2_000)).toBeNull();
    expect(window.sessionStorage.getItem(PENDING_OFFER_KEY)).toBeNull();
  });

  it("leaves another thread's fresh offer alone", () => {
    const other = resolvePreviewThread(previewThreads[0].id)!;
    savePendingOffer(threadId, amount, 1_000);
    expect(takePendingOffer(other, 2_000)).toBeNull();
    expect(window.sessionStorage.getItem(PENDING_OFFER_KEY)).not.toBeNull();
    expect(takePendingOffer(other, 1_000 + PENDING_OFFER_TTL_MS + 1)).toBeNull();
    expect(window.sessionStorage.getItem(PENDING_OFFER_KEY)).toBeNull();
  });

  it("drops expired, malformed and out-of-range offers", () => {
    savePendingOffer(threadId, amount, 0);
    expect(takePendingOffer(thread, PENDING_OFFER_TTL_MS + 1)).toBeNull();

    savePendingOffer(threadId, offerable.pricePkr + 1, 0);
    expect(takePendingOffer(thread, 1)).toBeNull();

    savePendingOffer(threadId, 999, 0);
    expect(takePendingOffer(thread, 1)).toBeNull();

    window.sessionStorage.setItem(PENDING_OFFER_KEY, "{not json");
    expect(takePendingOffer(thread, 1)).toBeNull();
    expect(window.sessionStorage.getItem(PENDING_OFFER_KEY)).toBeNull();

    window.sessionStorage.setItem(
      PENDING_OFFER_KEY,
      JSON.stringify({ thread: threadId, amount: "5000", at: 0 }),
    );
    expect(takePendingOffer(thread, 1)).toBeNull();
  });
});
