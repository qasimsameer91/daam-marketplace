// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  authCallbackUrl,
  memberLoginPath,
  pickOrigin,
  resolveAuthNext,
  safeAuthNext,
} from "./auth-redirect";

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

describe("resolveAuthNext", () => {
  it("keeps the admin targets exactly as safeAuthNext", () => {
    expect(resolveAuthNext("/ur/admin-login/new-password")).toEqual({
      kind: "admin",
      path: "/ur/admin-login/new-password",
      locale: "ur",
    });
    expect(resolveAuthNext("https://evil.example/")).toEqual({
      kind: "admin",
      path: "/en/admin-login",
      locale: "en",
    });
  });

  it("allows the member login, with an allow-listed next", () => {
    expect(resolveAuthNext("/en/login")).toEqual({
      kind: "member",
      path: "/en/login",
      locale: "en",
      reset: false,
      memberNext: "/dashboard",
    });
    expect(resolveAuthNext("/ur/login?next=%2Fsell")).toEqual({
      kind: "member",
      path: "/ur/login?next=%2Fsell",
      locale: "ur",
      reset: false,
      memberNext: "/sell",
    });
    expect(resolveAuthNext("/en/login/new-password")).toMatchObject({
      kind: "member",
      path: "/en/login/new-password",
      reset: true,
    });
  });

  it("replaces an unsafe member next with the dashboard", () => {
    for (const bad of ["//evil.example", "https://evil.example", "/admin", "/sell/../admin"]) {
      expect(resolveAuthNext(`/en/login?next=${encodeURIComponent(bad)}`)).toMatchObject({
        kind: "member",
        path: "/en/login",
        memberNext: "/dashboard",
      });
    }
  });

  it.each([
    "/fr/login",
    "/en/login/other",
    "/en/login?next=/sell&x=1",
    "/en/login?x=1",
    "/en/login?next=/sell?a",
    "/en/login#x",
    "/en/login/new-password?next=/sell",
    "//evil.example/en/login",
    "/en/dashboard",
  ])("falls back to the admin sign-in for %s", (next) => {
    expect(resolveAuthNext(next)).toEqual({
      kind: "admin",
      path: "/en/admin-login",
      locale: "en",
    });
  });
});

describe("memberLoginPath", () => {
  it("adds next only when it isn't the dashboard", () => {
    expect(memberLoginPath("en")).toBe("/en/login");
    expect(memberLoginPath("ur", "/dashboard")).toBe("/ur/login");
    expect(memberLoginPath("en", "/messages")).toBe("/en/login?next=%2Fmessages");
    expect(memberLoginPath("en", "https://evil.example")).toBe("/en/login");
  });
});
