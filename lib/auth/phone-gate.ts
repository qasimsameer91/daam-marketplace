/**
 * What the sell wizard does when a signed-in member presses "Publish" (real mode):
 * - `publish`: they have a profile (verified phone) → upload and save.
 * - `details`: no profile yet and no name/city → finish the profile first.
 * - `verify`: no profile, phone check on (`NEXT_PUBLIC_PHONE_VERIFY=on`) → SMS step.
 * - `soon`: no profile, phone check off → "Phone verification opens soon — you can't post yet".
 */
export type PhoneGateDecision = "publish" | "details" | "verify" | "soon";

export function decidePhoneGate(
  status: { verified: boolean; needsDetails: boolean },
  phoneVerifyOn: boolean,
): PhoneGateDecision {
  if (status.verified) return "publish";
  if (status.needsDetails) return "details";
  return phoneVerifyOn ? "verify" : "soon";
}
