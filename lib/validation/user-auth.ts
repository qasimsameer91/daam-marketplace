import { z } from "zod";
import { isCompleteOtp, parseLoginPhone, toAsciiDigits } from "@/lib/auth/phone-login";

/** Phone as typed; normalised to E.164 `+923XXXXXXXXX` (refuses anything else). */
export const loginPhoneSchema = z
  .string()
  .max(32)
  .transform((value, ctx) => {
    const e164 = parseLoginPhone(value);
    if (!e164) {
      ctx.addIssue({ code: "custom", message: "invalid_phone" });
      return z.NEVER;
    }
    return e164;
  });

export const sendCodeSchema = z.object({ phone: loginPhoneSchema });

export const verifyCodeSchema = z.object({
  phone: loginPhoneSchema,
  code: z
    .string()
    .max(12)
    .transform((v) => toAsciiDigits(v).trim())
    .refine(isCompleteOtp, "invalid_code"),
});

export const DISPLAY_NAME_MIN = 2;
export const DISPLAY_NAME_MAX = 40;

/** Name shown on listings and chats. Plain text; control characters and `<>` are refused. */
export const onboardingSchema = z.object({
  displayName: z
    .string()
    .transform((v) => v.normalize("NFC").replace(/\s+/g, " ").trim())
    .pipe(
      z
        .string()
        .min(DISPLAY_NAME_MIN)
        .max(DISPLAY_NAME_MAX)
        .refine((v) => !/[<>\p{Cc}]/u.test(v), "invalid_name"),
    ),
  cityId: z.number().int().positive().max(32767).nullable(),
});
export type OnboardingInput = z.input<typeof onboardingSchema>;
