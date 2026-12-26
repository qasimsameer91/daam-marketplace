import { describe, expect, it } from "vitest";
import { mapUserAuthError } from "./user-auth-errors";

describe("mapUserAuthError", () => {
  it("maps rate limits", () => {
    expect(mapUserAuthError({ code: "over_sms_send_rate_limit", status: 429 }, "send")).toBe(
      "rate_limited",
    );
    expect(mapUserAuthError({ status: 429, message: "x" }, "verify")).toBe("rate_limited");
    expect(
      mapUserAuthError(
        {
          status: 400,
          message: "For security purposes, you can only request this after 30 seconds.",
        },
        "send",
      ),
    ).toBe("rate_limited");
  });

  it("maps a missing SMS provider", () => {
    expect(mapUserAuthError({ code: "phone_provider_disabled", status: 400 }, "send")).toBe(
      "provider_off",
    );
    expect(mapUserAuthError({ status: 400, message: "Unsupported phone provider" }, "send")).toBe(
      "provider_off",
    );
  });

  it("maps wrong or expired codes on verify", () => {
    expect(mapUserAuthError({ code: "otp_expired", status: 403 }, "verify")).toBe("code_wrong");
    expect(
      mapUserAuthError({ status: 403, message: "Token has expired or is invalid" }, "verify"),
    ).toBe("code_wrong");
  });

  it("maps SMS send failures, validation and network errors", () => {
    expect(mapUserAuthError({ code: "sms_send_failed", status: 500 }, "send")).toBe("send_failed");
    expect(mapUserAuthError({ code: "validation_failed", status: 400 }, "send")).toBe(
      "invalid_phone",
    );
    expect(mapUserAuthError({ code: "validation_failed", status: 400 }, "verify")).toBe(
      "invalid_code",
    );
    expect(mapUserAuthError({ status: 0, message: "Failed to fetch" }, "send")).toBe("unreachable");
    expect(mapUserAuthError({ code: "unexpected_failure", status: 500 }, "send")).toBe("failed");
    expect(mapUserAuthError(null, "send")).toBe("unreachable");
  });
});

describe("phone check before posting", () => {
  it("maps a number that's on another account", () => {
    expect(mapUserAuthError({ code: "phone_exists", status: 422 }, "send")).toBe("phone_taken");
  });

  it("maps a missing session", () => {
    expect(mapUserAuthError({ code: "session_not_found", status: 403 }, "send")).toBe("no_session");
  });
});
