import { z } from "zod";
import { toAsciiDigits } from "@/lib/auth/phone-login";
import { locales } from "@/lib/i18n/routing";

/** Supabase caps passwords at 72 bytes (bcrypt). New member passwords need at least 8 characters. */
export const MEMBER_PASSWORD_MIN = 8;
export const MEMBER_PASSWORD_MAX = 72;
/** Supabase email codes are 6 digits by default (the project setting allows up to 10). */
export const EMAIL_CODE_MIN = 6;
export const EMAIL_CODE_MAX = 10;

export const memberLocale = z.enum(locales);
export const memberEmail = z.string().trim().toLowerCase().max(254).pipe(z.email());
const newPassword = z.string().min(MEMBER_PASSWORD_MIN).max(MEMBER_PASSWORD_MAX);
/** `next` is re-checked with `safeUserNext`; this only bounds its size. */
const next = z.string().max(200).optional();

/** Sign-in accepts any non-empty password (the rule for new ones may change). */
export const memberSignInSchema = z.object({
  email: memberEmail,
  password: z.string().min(1).max(MEMBER_PASSWORD_MAX),
});
export const memberSignUpSchema = z.object({
  email: memberEmail,
  password: newPassword,
  locale: memberLocale,
  next,
});
/** Email + where the link in the email should lead (resend confirmation, email code, reset). */
export const memberEmailLinkSchema = z.object({ email: memberEmail, locale: memberLocale, next });

export function cleanEmailCode(raw: string): string {
  return toAsciiDigits(raw).replace(/\D/g, "").slice(0, EMAIL_CODE_MAX);
}

export const memberEmailCodeSchema = z.object({
  email: memberEmail,
  code: z
    .string()
    .max(24)
    .transform(cleanEmailCode)
    .pipe(z.string().regex(new RegExp(`^\\d{${EMAIL_CODE_MIN},${EMAIL_CODE_MAX}}$`))),
});
export const memberNewPasswordSchema = z
  .object({ password: newPassword, confirm: z.string().max(MEMBER_PASSWORD_MAX) })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "password_mismatch" });
export const memberOAuthSchema = z.object({ locale: memberLocale, next });
