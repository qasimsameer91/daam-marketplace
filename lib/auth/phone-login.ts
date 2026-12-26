import { normalizePakistaniMobile } from "@/lib/domain/phone";

/** Seconds before "Resend code" unlocks (Supabase's hosted default SMS gap is 60s). */
export const RESEND_SECONDS = 60;
export const OTP_LENGTH = 6;

/** Urdu (Extended Arabic-Indic) and Arabic-Indic digits → ASCII, so `۰۳۰۰…` works on Urdu keyboards. */
export function toAsciiDigits(input: string): string {
  return input.replace(/[\u06F0-\u06F9\u0660-\u0669]/g, (d) => {
    const code = d.charCodeAt(0);
    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
  });
}

/** Login phone → E.164 `+923XXXXXXXXX` (accepts `03…`, `+92 3…`, separators, Urdu digits), or null. */
export function parseLoginPhone(raw: string): string | null {
  return normalizePakistaniMobile(toAsciiDigits(raw));
}

/** What the code box keeps: ASCII digits only, at most 6. */
export function cleanOtp(raw: string): string {
  return toAsciiDigits(raw).replace(/\D/g, "").slice(0, OTP_LENGTH);
}

export function isCompleteOtp(code: string): boolean {
  return new RegExp(`^\\d{${OTP_LENGTH}}$`).test(code);
}

/**
 * Seconds to wait, read from a Supabase rate-limit message such as
 * "For security purposes, you can only request this after 42 seconds." Null when it says none.
 */
export function retryAfterSeconds(message: string | null | undefined): number | null {
  const match = message ? /(\d{1,4})\s*seconds?/i.exec(message) : null;
  if (!match) return null;
  const seconds = Number(match[1]);
  return seconds > 0 && seconds <= 3600 ? seconds : null;
}
