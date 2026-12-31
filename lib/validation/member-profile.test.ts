import { describe, expect, it } from "vitest";
import { memberProfileSchema, profileErrorCode } from "./member-profile";

const base = { displayName: "  Qasim   M ", username: "", cityId: 20, bio: "", locale: "en" };

describe("memberProfileSchema", () => {
  it("cleans the name and turns empty optional fields into null", () => {
    const out = memberProfileSchema.parse(base);
    expect(out).toEqual({
      displayName: "Qasim M",
      username: null,
      cityId: 20,
      bio: null,
      locale: "en",
    });
  });
  it("lower-cases a valid username", () => {
    expect(memberProfileSchema.parse({ ...base, username: " Qasim.K_1 " }).username).toBe(
      "qasim.k_1",
    );
  });
  it.each([
    [{ displayName: "Q" }, "invalid_name"],
    [{ displayName: "<b>x</b>" }, "invalid_name"],
    [{ username: "ab" }, "invalid_username"],
    [{ username: "has space" }, "invalid_username"],
    [{ cityId: Number.NaN }, "invalid_city"],
    [{ cityId: 0 }, "invalid_city"],
    [{ bio: "x".repeat(301) }, "invalid"],
    [{ locale: "fr" }, "invalid"],
  ])("refuses %j with %s", (patch, code) => {
    const parsed = memberProfileSchema.safeParse({ ...base, ...patch });
    expect(parsed.success).toBe(false);
    if (!parsed.success) expect(profileErrorCode(parsed.error)).toBe(code);
  });
});
