// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabaseClient: vi.fn() }));
const { parseSettings, SETTING_DEFAULTS } = await import("./admin");

describe("parseSettings", () => {
  it("falls back to the safe defaults for missing or malformed rows", () => {
    expect(parseSettings([])).toEqual(SETTING_DEFAULTS);
    expect(SETTING_DEFAULTS.phone_required_to_post).toBe(true);
    expect(SETTING_DEFAULTS.premoderation_enabled).toBe(true);
    expect(
      parseSettings([
        { key: "phone_required_to_post", value: "false" },
        { key: "max_free_listings_individual", value: 2.5 },
      ]),
    ).toEqual(SETTING_DEFAULTS);
  });

  it("reads real values", () => {
    expect(
      parseSettings([
        { key: "phone_required_to_post", value: false },
        { key: "allow_cpid_listings", value: true },
        { key: "listing_expiry_days", value: 45 },
      ]),
    ).toMatchObject({
      phone_required_to_post: false,
      allow_cpid_listings: true,
      listing_expiry_days: 45,
    });
  });
});
