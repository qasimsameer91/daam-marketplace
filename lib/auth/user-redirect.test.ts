import { describe, expect, it } from "vitest";
import {
  AFTER_LOGIN_PATH,
  loginRedirectPath,
  matchProtectedPath,
  safeUserNext,
} from "./user-redirect";

describe("matchProtectedPath", () => {
  it("matches member pages in both locales", () => {
    expect(matchProtectedPath("/en/dashboard")).toBe("en");
    expect(matchProtectedPath("/ur/dashboard/listings")).toBe("ur");
    expect(matchProtectedPath("/en/sell")).toBe("en");
    expect(matchProtectedPath("/en/messages/hafeez")).toBe("en");
    expect(matchProtectedPath("/ur/notifications")).toBe("ur");
  });

  it("leaves public, login and admin pages alone", () => {
    for (const path of [
      "/en",
      "/en/login",
      "/en/admin-login",
      "/en/admin",
      "/en/phones",
      "/en/store",
      "/en/selling-guide",
      "/en/dashboards",
      "/fr/dashboard",
      "/dashboard",
    ]) {
      expect(matchProtectedPath(path)).toBeNull();
    }
  });
});

describe("safeUserNext", () => {
  it("keeps member paths", () => {
    expect(safeUserNext("/dashboard/listings")).toBe("/dashboard/listings");
    expect(safeUserNext("/sell")).toBe("/sell");
    expect(safeUserNext("/messages/hafeez")).toBe("/messages/hafeez");
  });

  it("falls back to the dashboard for anything else", () => {
    for (const next of [
      null,
      undefined,
      "",
      "https://evil.example",
      "//evil.example",
      "/\\evil.example",
      "/en/dashboard",
      "/phones",
      "/dashboard/../admin",
      "/dashboard?x=1",
      "/dashboard#x",
      "/dashboard/%2e%2e",
      "javascript:alert(1)",
      `/dashboard/${"a".repeat(300)}`,
    ]) {
      expect(safeUserNext(next)).toBe(AFTER_LOGIN_PATH);
    }
  });
});

describe("loginRedirectPath", () => {
  it("sends signed-out visitors to the localized login with a safe next", () => {
    expect(loginRedirectPath("en", "/en/dashboard/listings")).toBe(
      "/en/login?next=%2Fdashboard%2Flistings",
    );
    expect(loginRedirectPath("ur", "/ur/sell")).toBe("/ur/login?next=%2Fsell");
  });

  it("omits next when it would be the dashboard anyway", () => {
    expect(loginRedirectPath("en", "/en/dashboard")).toBe("/en/login");
  });
});

describe("store checkout gate", () => {
  it("gates the checkout but not the rest of the store", () => {
    expect(matchProtectedPath("/en/store/checkout")).toBe("en");
    expect(matchProtectedPath("/ur/store/checkout")).toBe("ur");
    expect(matchProtectedPath("/en/store/cart")).toBeNull();
    expect(matchProtectedPath("/en/store/checkouts")).toBeNull();
  });

  it("sends signed-out buyers to sign-up with an email code, then back to checkout", () => {
    expect(safeUserNext("/store/checkout")).toBe("/store/checkout");
    expect(safeUserNext("/store/cart")).toBe(AFTER_LOGIN_PATH);
    expect(loginRedirectPath("en", "/en/store/checkout")).toBe(
      "/en/signup?next=%2Fstore%2Fcheckout&for=checkout",
    );
    expect(loginRedirectPath("ur", "/ur/store/checkout")).toBe(
      "/ur/signup?next=%2Fstore%2Fcheckout&for=checkout",
    );
  });
});
