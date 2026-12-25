// @vitest-environment node
import { describe, expect, it } from "vitest";
import { authCallbackUrl, pickOrigin, safeAuthNext } from "./auth-redirect";

describe("safeAuthNext", () => {
  it.each([
    ["/en/admin-login", "en"],
    ["/ur/admin-login", "ur"],
    ["/en/admin-login/new-password", "en"],
    ["/ur/admin-login/new-password", "ur"],
  ])("allows %s", (next, locale) => {
    expect(safeAuthNext(next)).toEqual({ path: next, locale });
  });

  it.each([
    null,
    "",
    "/en/admin",
    "/fr/admin-login",
    "//evil.example/en/admin-login",
    "https://evil.example/en/admin-login",
    "/en/admin-login?x=1",
    "/en/admin-login/../admin",
    "/en/admin-login/new-password/extra",
  ])("falls back for %s", (next) => {
    expect(safeAuthNext(next)).toEqual({ path: "/en/admin-login", locale: "en" });
  });
});

describe("authCallbackUrl", () => {
  it("builds the callback on the given origin with an encoded next", () => {
    expect(authCallbackUrl("https://daam.pk", "/ur/admin-login/new-password")).toBe(
      "https://daam.pk/api/auth/callback?next=%2Fur%2Fadmin-login%2Fnew-password",
    );
  });
});

describe("pickOrigin", () => {
  it("returns the first valid http(s) origin", () => {
    expect(pickOrigin([null, "not a url", "https://daam.pk/some/path", "http://x"])).toBe(
      "https://daam.pk",
    );
    expect(pickOrigin(["javascript:alert(1)", undefined])).toBeNull();
  });
});
