import { describe, expect, it } from "vitest";
import { mapMemberAuthError } from "./member-auth-errors";

describe("mapMemberAuthError", () => {
  it("maps rate limits first", () => {
    expect(mapMemberAuthError({ code: "over_email_send_rate_limit", status: 429 }, "send")).toBe(
      "rate_limited",
    );
    expect(
      mapMemberAuthError(
        {
          status: 400,
          message: "For security purposes, you can only request this after 9 seconds.",
        },
        "send",
      ),
    ).toBe("rate_limited");
  });

  it("maps sign-in problems", () => {
    expect(mapMemberAuthError({ code: "invalid_credentials", status: 400 }, "sign_in")).toBe(
      "credentials",
    );
    expect(mapMemberAuthError({ code: "email_not_confirmed", status: 400 }, "sign_in")).toBe(
      "not_confirmed",
    );
  });

  it("maps sign-up and provider settings", () => {
    expect(mapMemberAuthError({ code: "weak_password", status: 422 }, "sign_up")).toBe(
      "weak_password",
    );
    expect(mapMemberAuthError({ code: "signup_disabled", status: 422 }, "sign_up")).toBe(
      "signup_disabled",
    );
    expect(mapMemberAuthError({ code: "email_provider_disabled" }, "sign_up")).toBe("provider_off");
    expect(mapMemberAuthError({ code: "otp_disabled" }, "send")).toBe("provider_off");
    expect(mapMemberAuthError({ code: "user_already_exists", status: 422 }, "sign_up")).toBe(
      "account_exists",
    );
  });

  it("maps wrong or expired email codes", () => {
    expect(mapMemberAuthError({ code: "otp_expired", status: 403 }, "verify")).toBe("code_wrong");
    expect(
      mapMemberAuthError({ status: 403, message: "Token has expired or is invalid" }, "verify"),
    ).toBe("code_wrong");
  });

  it("separates network failures from other errors", () => {
    expect(mapMemberAuthError({ message: "fetch failed" }, "sign_in")).toBe("unreachable");
    expect(mapMemberAuthError({ status: 500, code: "unexpected_failure" }, "send")).toBe("failed");
    expect(mapMemberAuthError({ status: 500, code: "email_send_failed" }, "send")).toBe(
      "email_send_failed",
    );
  });
});
