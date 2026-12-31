import { z } from "zod";
import { DISPLAY_NAME_MAX, DISPLAY_NAME_MIN } from "./user-auth";

export const USERNAME_PATTERN = /^[a-z0-9_.]{3,30}$/;
export const BIO_MAX = 300;

/**
 * The member's own profile, as saved from Settings (real mode). Only columns members may update
 * themselves (column grant `profiles_update_own`): display_name, username, city_id, bio, locale.
 * Issue messages are the error codes the form shows.
 */
export const memberProfileSchema = z.object({
  displayName: z
    .string()
    .transform((v) => v.normalize("NFC").replace(/\s+/g, " ").trim())
    .pipe(
      z
        .string()
        .min(DISPLAY_NAME_MIN, "invalid_name")
        .max(DISPLAY_NAME_MAX, "invalid_name")
        .refine((v) => !/[<>\p{Cc}]/u.test(v), "invalid_name"),
    ),
  /** Optional; empty clears it. Stored lower-case (the column is citext + unique). */
  username: z
    .string()
    .max(64, "invalid_username")
    .transform((v) => v.trim().toLowerCase())
    .refine((v) => v === "" || USERNAME_PATTERN.test(v), "invalid_username")
    .transform((v) => (v === "" ? null : v)),
  cityId: z
    .number({ error: "invalid_city" })
    .int("invalid_city")
    .positive("invalid_city")
    .max(32767, "invalid_city"),
  bio: z
    .string()
    .transform((v) => v.normalize("NFC").replace(/\r\n?/g, "\n").trim())
    .pipe(
      z
        .string()
        .max(BIO_MAX, "invalid")
        .refine((v) => !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(v), "invalid"),
    )
    .transform((v) => (v === "" ? null : v)),
  locale: z.enum(["en", "ur"], { error: "invalid" }),
});

export type MemberProfileInput = z.input<typeof memberProfileSchema>;
export type MemberProfileValues = z.output<typeof memberProfileSchema>;

export type MemberProfileErrorCode =
  | "invalid"
  | "invalid_name"
  | "invalid_username"
  | "username_taken"
  | "invalid_city"
  | "no_session"
  | "failed";

const FIELD_CODES = new Set<MemberProfileErrorCode>([
  "invalid_name",
  "invalid_username",
  "invalid_city",
]);

/** The first field-specific code in a failed parse, else "invalid". */
export function profileErrorCode(error: z.ZodError): MemberProfileErrorCode {
  for (const issue of error.issues) {
    if (FIELD_CODES.has(issue.message as MemberProfileErrorCode)) {
      return issue.message as MemberProfileErrorCode;
    }
  }
  return "invalid";
}
