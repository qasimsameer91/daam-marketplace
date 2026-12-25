import { z } from "zod";
import { locales } from "@/lib/i18n/routing";

/** Supabase caps passwords at 72 bytes (bcrypt); admin passwords need at least 8 characters. */
export const ADMIN_PASSWORD_MIN = 8;
const ADMIN_PASSWORD_MAX = 72;

const locale = z.enum(locales);
const email = z.string().trim().toLowerCase().max(254).pipe(z.email());
const password = z.string().min(ADMIN_PASSWORD_MIN).max(ADMIN_PASSWORD_MAX);

export const adminLocaleSchema = z.object({ locale });
/** Sign-in accepts any non-empty password (older accounts may have shorter ones). */
export const adminSignInSchema = z.object({
  locale,
  email,
  password: z.string().min(1).max(ADMIN_PASSWORD_MAX),
});
export const adminSignUpSchema = z.object({ locale, email, password });
export const adminResetSchema = z.object({ locale, email });
export const adminNewPasswordSchema = z
  .object({ locale, password, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"] });

/** FormData → plain object of string fields (files and missing fields are dropped). */
export function formFields(form: FormData, names: readonly string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const name of names) {
    const value = form.get(name);
    if (typeof value === "string") out[name] = value;
  }
  return out;
}
