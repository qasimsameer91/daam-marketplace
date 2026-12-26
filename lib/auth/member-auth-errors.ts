/**
 * Supabase Auth errors from member sign-in (Google, email + password, email code, reset), mapped
 * to the codes the forms translate (`MemberAuth.errors.*`). Raw messages are never shown.
 */
export type MemberAuthErrorCode =
  | "disabled"
  | "invalid_email"
  | "invalid_password"
  | "password_mismatch"
  | "weak_password"
  | "credentials"
  | "not_confirmed"
  | "invalid_code"
  | "code_wrong"
  | "rate_limited"
  | "email_send_failed"
  | "provider_off"
  | "signup_disabled"
  | "account_exists"
  | "no_session"
  | "unreachable"
  | "failed";

export type MemberAuthStage = "sign_in" | "sign_up" | "send" | "verify" | "update";

function field(error: unknown, key: "code" | "status" | "message"): string {
  return typeof error === "object" && error && key in error
    ? String((error as Record<string, unknown>)[key] ?? "")
    : "";
}

export function mapMemberAuthError(error: unknown, stage: MemberAuthStage): MemberAuthErrorCode {
  const code = field(error, "code");
  const status = Number(field(error, "status")) || 0;
  const message = field(error, "message").toLowerCase();

  if (
    code === "over_email_send_rate_limit" ||
    code === "over_request_rate_limit" ||
    status === 429 ||
    message.includes("security purposes")
  )
    return "rate_limited";
  if (code === "email_not_confirmed") return "not_confirmed";
  if (code === "weak_password" || code === "same_password") return "weak_password";
  if (
    code === "signup_disabled" ||
    code === "email_provider_disabled" ||
    message.includes("signups not allowed")
  )
    return code === "email_provider_disabled" ? "provider_off" : "signup_disabled";
  if (code === "otp_disabled" || code === "provider_disabled") return "provider_off";
  // Only when the project skips email confirmation; with it on, Supabase reveals nothing.
  if (code === "user_already_exists" || code === "email_exists") return "account_exists";
  if (stage === "verify" && (code === "otp_expired" || code === "invalid_credentials"))
    return "code_wrong";
  if (stage === "verify" && (message.includes("expired") || message.includes("invalid")))
    return "code_wrong";
  if (stage === "sign_in" && (code === "invalid_credentials" || status === 400))
    return "credentials";
  if (code === "email_address_invalid") return "invalid_email";
  if (
    code === "email_send_failed" ||
    ((stage === "send" || stage === "sign_up") && message.includes("sending"))
  )
    return "email_send_failed";
  if (code === "session_not_found" || code === "session_expired" || code === "no_session")
    return "no_session";
  if (status === 0 && !code) return "unreachable";
  return "failed";
}
