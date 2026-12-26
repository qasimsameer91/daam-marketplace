/**
 * Supabase Auth errors from the phone check before posting (and onboarding), mapped to a small set of codes the form translates
 * (`UserAuth.errors.*`). Raw messages are never shown: they can be English-only or technical.
 */
export type UserAuthErrorCode =
  | "disabled"
  | "invalid_phone"
  | "invalid_code"
  | "rate_limited"
  | "provider_off"
  | "send_failed"
  | "code_wrong"
  | "unreachable"
  | "no_session"
  | "invalid_profile"
  | "profile_missing"
  | "phone_off"
  | "phone_taken"
  | "failed";

function field(error: unknown, key: "code" | "status" | "message"): string {
  return typeof error === "object" && error && key in error
    ? String((error as Record<string, unknown>)[key] ?? "")
    : "";
}

export function mapUserAuthError(error: unknown, stage: "send" | "verify"): UserAuthErrorCode {
  const code = field(error, "code");
  const status = Number(field(error, "status")) || 0;
  const message = field(error, "message").toLowerCase();

  if (
    code === "over_sms_send_rate_limit" ||
    code === "over_request_rate_limit" ||
    status === 429 ||
    message.includes("security purposes")
  )
    return "rate_limited";
  if (code === "phone_exists" || message.includes("already been registered")) return "phone_taken";
  if (code === "session_not_found" || code === "no_session" || code === "session_expired")
    return "no_session";
  if (
    code === "phone_provider_disabled" ||
    code === "sms_provider_disabled" ||
    code === "otp_disabled" ||
    code === "signup_disabled" ||
    message.includes("unsupported phone provider") ||
    message.includes("phone signups are disabled")
  )
    return "provider_off";
  if (stage === "verify" && (code === "otp_expired" || code === "invalid_credentials"))
    return "code_wrong";
  if (stage === "verify" && (message.includes("expired") || message.includes("invalid")))
    return "code_wrong";
  if (code === "sms_send_failed" || (stage === "send" && message.includes("sms")))
    return "send_failed";
  if (code === "validation_failed") return stage === "send" ? "invalid_phone" : "invalid_code";
  if (status === 0 && !code) return "unreachable";
  return "failed";
}
