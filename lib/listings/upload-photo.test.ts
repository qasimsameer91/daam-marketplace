// @vitest-environment node
import sharp from "sharp";
import { beforeEach, describe, expect, it } from "vitest";
import { deriveShortId, listingPhotoPath } from "./listing-identity";
import { createFakeClient, createFakeState, type FakeState } from "./testing/fake-supabase";
import { uploadListingPhotoCore } from "./upload-photo";

const SELLER = "11111111-1111-4111-8111-111111111111";
const KEY = "22222222-2222-4222-8222-222222222222";
const PHOTO = "aaaaaaaa-0000-4000-8000-000000000001";
let state: FakeState;

async function form(overrides: Record<string, string | Blob> = {}) {
  const png = await sharp({
    create: { width: 800, height: 1000, channels: 3, background: "#336699" },
  })
    .png()
    .toBuffer();
  const data = new FormData();
  data.set("submissionKey", KEY);
  data.set("photoId", PHOTO);
  data.set("file", new Blob([new Uint8Array(png)], { type: "image/png" }), "p.png");
  for (const [k, v] of Object.entries(overrides)) data.set(k, v);
  return data;
}

const upload = async (data: FormData, user: string | null = SELLER) =>
  uploadListingPhotoCore({ user: createFakeClient(state, "user", user) }, data);

beforeEach(() => {
  state = createFakeState({
    profiles: [{ id: SELLER, is_suspended: false }],
    listings: [],
  });
});

describe("uploadListingPhotoCore", () => {
  it("re-encodes and stores the photo under <uid>/<submissionKey>/<photoId>.webp", async () => {
    const result = await upload(await form());
    expect(result).toEqual({ ok: true, data: { width: 800, height: 1000 } });
    expect([...state.files.keys()]).toEqual([
      `listing-images/${listingPhotoPath(SELLER, KEY, PHOTO)}`,
    ]);
  });

  it("treats a second upload of the same photo as done", async () => {
    await upload(await form());
    expect(await upload(await form())).toMatchObject({ ok: true });
    expect(state.files.size).toBe(1);
  });

  it("validates the form and the session", async () => {
    expect(await upload(await form({ photoId: "../../etc" }))).toEqual({
      ok: false,
      error: "invalid",
    });
    expect(await upload(await form({ submissionKey: "x" }))).toEqual({
      ok: false,
      error: "invalid",
    });
    expect(await upload(await form(), null)).toEqual({ ok: false, error: "not_signed_in" });
    state.tables.profiles = [];
    expect(await upload(await form())).toEqual({ ok: false, error: "no_profile" });
    expect(state.files.size).toBe(0);
  });

  it("refuses files that aren't photos", async () => {
    const result = await upload(await form({ file: new Blob(["hello"], { type: "image/png" }) }));
    expect(result).toEqual({ ok: false, error: "photo_invalid" });
    expect(state.files.size).toBe(0);
  });

  it("skips the upload when this submission already became a listing (retry)", async () => {
    state.tables.listings!.push({
      id: "l1",
      seller_id: SELLER,
      short_id: deriveShortId(SELLER, KEY),
      status: "pending_review",
    });
    expect(await upload(await form())).toMatchObject({ ok: true });
    expect(state.files.size).toBe(0);
  });

  it("reports a storage failure", async () => {
    state.failures.push({ op: "upload" });
    expect(await upload(await form())).toEqual({ ok: false, error: "save_failed" });
  });
});
