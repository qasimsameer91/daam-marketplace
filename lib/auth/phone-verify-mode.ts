import { isRealAuth } from "./auth-mode";

/**
 * The phone check before posting a listing. Members sign in with Google or email; a verified
 * Pakistani mobile (and with it the `profiles` row) is only needed to publish. There is no SMS
 * provider yet, so this stays off until `NEXT_PUBLIC_PHONE_VERIFY=on` (exactly that value) on top of
 * real sign-in. Off: the sell wizard says "Phone verification opens soon" instead of publishing.
 *
 * `NEXT_PUBLIC_*` is inlined at build time, so the reference is written out in full.
 */
export function resolvePhoneVerify(value: string | null | undefined, realAuth: boolean): boolean {
  return realAuth && value === "on";
}

export function isPhoneVerifyOn(): boolean {
  return resolvePhoneVerify(process.env.NEXT_PUBLIC_PHONE_VERIFY, isRealAuth());
}
