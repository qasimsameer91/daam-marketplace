import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CreateListingRequest } from "@/lib/listings/create-listing-result";
import type { ListingInput } from "@/lib/validation/listing";
import { usePublishListing, type PublishActions } from "./use-publish-listing";

const values = {
  brandSlug: "apple",
  imei1: "490154203237518",
  photos: [
    { id: "p1", url: "blob:one" },
    { id: "p2", url: "blob:two" },
  ],
} as unknown as ListingInput;

const created = {
  ok: true as const,
  data: { shortId: "abcd1234", slug: "s", title: "T", status: "pending_review" as const },
};

function setup(overrides: Partial<PublishActions> = {}) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ blob: async () => new Blob(["x"], { type: "image/webp" }) })),
  );
  const actions: PublishActions = {
    uploadListingPhoto: vi.fn(async () => ({ ok: true as const, data: { width: 10, height: 20 } })),
    createListing: vi.fn(async () => created),
    ...overrides,
  };
  const hook = renderHook(() => usePublishListing(actions));
  return { actions, hook };
}

afterEach(() => vi.unstubAllGlobals());

describe("usePublishListing", () => {
  it("uploads every photo in order, then creates the listing without blob URLs", async () => {
    const { actions, hook } = setup();
    let outcome;
    await act(async () => {
      outcome = await hook.result.current.publish(values);
    });
    expect(outcome).toEqual(created);
    const uploads = vi.mocked(actions.uploadListingPhoto).mock.calls.map(([f]) => f.get("photoId"));
    expect(uploads).toEqual(["p1", "p2"]);
    const request = vi.mocked(actions.createListing).mock.calls[0]![0] as CreateListingRequest;
    expect(request.photos).toEqual([
      { id: "p1", width: 10, height: 20 },
      { id: "p2", width: 10, height: 20 },
    ]);
    expect(request.values).not.toHaveProperty("photos");
    expect(JSON.stringify(request)).not.toContain("blob:");
    expect(hook.result.current.progress).toEqual({ phase: "idle" });
  });

  it("keeps the submission key across retries and stops at a failed upload", async () => {
    const upload = vi
      .fn<PublishActions["uploadListingPhoto"]>()
      .mockResolvedValueOnce({ ok: false, error: "save_failed" })
      .mockResolvedValue({ ok: true, data: { width: 1, height: 1 } });
    const { actions, hook } = setup({ uploadListingPhoto: upload });
    let first;
    await act(async () => {
      first = await hook.result.current.publish(values);
    });
    expect(first).toEqual({ ok: false, error: "save_failed" });
    expect(actions.createListing).not.toHaveBeenCalled();
    await act(async () => {
      await hook.result.current.publish(values);
    });
    const keys = upload.mock.calls.map(([f]) => f.get("submissionKey"));
    expect(new Set(keys).size).toBe(1);
    const sent = vi.mocked(actions.createListing).mock.calls[0]![0] as CreateListingRequest;
    expect(sent.submissionKey).toBe(keys[0]);
  });

  it("starts a new submission after success or reset", async () => {
    const { actions, hook } = setup();
    await act(async () => {
      await hook.result.current.publish(values);
    });
    await act(async () => {
      await hook.result.current.publish(values);
    });
    const calls = vi
      .mocked(actions.createListing)
      .mock.calls.map(([r]) => (r as CreateListingRequest).submissionKey);
    expect(calls[0]).not.toBe(calls[1]);
  });
});
