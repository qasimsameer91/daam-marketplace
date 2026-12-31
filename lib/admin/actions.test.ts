// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const cache = vi.hoisted(() => ({ revalidatePath: vi.fn(), updateTag: vi.fn() }));
vi.mock("next/cache", () => cache);

const rpc = vi.fn();
const upsert = vi.fn();
const viewer = vi.hoisted(() => ({ current: null as unknown }));
vi.mock("@/lib/data/admin", () => ({ getAdminViewer: vi.fn(async () => viewer.current) }));
vi.mock("@/lib/data/public-listings", () => ({ PUBLIC_LISTINGS_TAG: "public-listings" }));

const { reviewListingAction, setMemberSuspendedAction, decideReportAction, saveSettingsAction } =
  await import("./actions");

const LISTING = "11111111-1111-4111-8111-111111111111";
const MEMBER = "22222222-2222-4222-8222-222222222222";
const ME = "33333333-3333-4333-8333-333333333333";
let settingsRows: { key: string; value: unknown }[] = [];

function signedIn(isAdmin = true) {
  const select = {
    in: vi.fn(async () => ({ data: settingsRows, error: null })),
  };
  viewer.current = {
    state: "ok",
    userId: ME,
    isAdmin,
    client: {
      rpc,
      from: vi.fn(() => ({ select: vi.fn(() => select), upsert })),
    },
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  settingsRows = [];
  rpc.mockResolvedValue({ data: null, error: null });
  upsert.mockResolvedValue({ error: null });
  signedIn();
});

describe("reviewListingAction", () => {
  it("approves through the audited review_listing function and refreshes public listings", async () => {
    expect(await reviewListingAction({ listingId: LISTING, decision: "approve" })).toEqual({
      ok: true,
      data: null,
    });
    expect(rpc).toHaveBeenCalledWith("review_listing", {
      p_listing_id: LISTING,
      p_decision: "approve",
      p_note: "",
    });
    expect(cache.updateTag).toHaveBeenCalledWith("public-listings");
  });

  it("needs a reason to reject, and a valid id", async () => {
    expect(
      await reviewListingAction({ listingId: LISTING, decision: "reject", note: " " }),
    ).toEqual({ ok: false, error: "invalid" });
    expect(await reviewListingAction({ listingId: "x", decision: "approve" })).toEqual({
      ok: false,
      error: "invalid",
    });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("refuses without a database staff role", async () => {
    viewer.current = { state: "no_db_role" };
    expect(await reviewListingAction({ listingId: LISTING, decision: "approve" })).toEqual({
      ok: false,
      error: "forbidden",
    });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("reports a listing that is no longer waiting", async () => {
    rpc.mockResolvedValue({ data: null, error: { code: "55000", message: "x" } });
    expect(await reviewListingAction({ listingId: LISTING, decision: "approve" })).toEqual({
      ok: false,
      error: "not_waiting",
    });
  });
});

describe("setMemberSuspendedAction", () => {
  it("is admins only, needs a reason, and never targets yourself", async () => {
    signedIn(false);
    expect(
      await setMemberSuspendedAction({ userId: MEMBER, suspended: true, reason: "Scam reports" }),
    ).toEqual({ ok: false, error: "forbidden" });
    signedIn(true);
    expect(await setMemberSuspendedAction({ userId: MEMBER, suspended: true })).toEqual({
      ok: false,
      error: "invalid",
    });
    expect(
      await setMemberSuspendedAction({ userId: ME, suspended: true, reason: "Scam reports" }),
    ).toEqual({ ok: false, error: "forbidden" });
    expect(rpc).not.toHaveBeenCalled();
    expect(
      await setMemberSuspendedAction({ userId: MEMBER, suspended: true, reason: "Scam reports" }),
    ).toEqual({ ok: true, data: null });
    expect(rpc).toHaveBeenCalledWith("set_member_suspended", {
      p_user_id: MEMBER,
      p_suspended: true,
      p_reason: "Scam reports",
    });
  });
});

describe("decideReportAction", () => {
  it("uses the audited moderate_report function with allowed statuses only", async () => {
    expect(await decideReportAction({ reportId: LISTING, status: "open" })).toEqual({
      ok: false,
      error: "invalid",
    });
    expect(
      await decideReportAction({ reportId: LISTING, status: "dismissed", note: "Dup" }),
    ).toEqual({ ok: true, data: null });
    expect(rpc).toHaveBeenCalledWith("moderate_report", {
      p_report_id: LISTING,
      p_status: "dismissed",
      p_note: "Dup",
    });
  });
});

describe("saveSettingsAction", () => {
  const values = {
    phone_required_to_post: false,
    premoderation_enabled: true,
    allow_cpid_listings: true,
    max_free_listings_individual: 3,
    listing_expiry_days: 30,
  };

  it("writes only the settings that changed", async () => {
    settingsRows = [
      { key: "premoderation_enabled", value: true },
      { key: "allow_cpid_listings", value: true },
      { key: "max_free_listings_individual", value: 3 },
      { key: "listing_expiry_days", value: 30 },
    ];
    expect(await saveSettingsAction(values)).toEqual({ ok: true, data: null });
    expect(upsert).toHaveBeenCalledWith([
      { key: "phone_required_to_post", value: false, updated_by: ME },
    ]);
  });

  it("rejects unknown keys and out-of-range numbers, and non-admins", async () => {
    expect(await saveSettingsAction({ ...values, maintenance: true })).toEqual({
      ok: false,
      error: "invalid",
    });
    expect(await saveSettingsAction({ ...values, max_free_listings_individual: 0 })).toEqual({
      ok: false,
      error: "invalid",
    });
    signedIn(false);
    expect(await saveSettingsAction(values)).toEqual({ ok: false, error: "forbidden" });
    expect(upsert).not.toHaveBeenCalled();
  });
});
