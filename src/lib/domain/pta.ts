/**
 * PTA & network status (web plan §6). Two separate facts:
 *   - ptaStatus:   is the IMEI registered with PTA?
 *   - networkLock: is the phone locked to a (foreign) carrier?
 * Never treat CPID, JV or "server approved" as PTA approval. Never say "PTA verified" /
 * "IMEI verified": the only check wording is "Checked by Daam" (moderator checked on PTA DVS,
 * label = daam_checked from the API); otherwise "Seller says".
 */
import type { Tone } from "@/lib/theme";

export const PTA_STATUSES = ["pta_approved", "non_pta", "cpid_patched", "unknown"] as const;
export type PtaStatus = (typeof PTA_STATUSES)[number];
export const NETWORK_LOCKS = ["factory_unlocked", "carrier_locked", "jv", "unknown"] as const;
export type NetworkLock = (typeof NETWORK_LOCKS)[number];
export type PtaCheckLabel = "daam_checked" | "seller_says";

/** Icon names from MaterialCommunityIcons (@expo/vector-icons). */
export type StatusIconName =
  | "shield-check"
  | "shield-alert"
  | "shield-remove"
  | "shield-off-outline"
  | "lock-open-variant"
  | "lock"
  | "sim-alert"
  | "help-circle-outline";

export interface StatusMeta {
  tone: Tone;
  icon: StatusIconName;
  /** i18n key of the label. */
  labelKey: string;
}

export const PTA_STATUS_META: Record<PtaStatus, StatusMeta> = {
  pta_approved: { tone: "success", icon: "shield-check", labelKey: "pta.status.pta_approved" },
  non_pta: { tone: "warning", icon: "shield-alert", labelKey: "pta.status.non_pta" },
  cpid_patched: { tone: "danger", icon: "shield-remove", labelKey: "pta.status.cpid_patched" },
  unknown: { tone: "neutral", icon: "shield-off-outline", labelKey: "pta.status.unknown" },
};

export const NETWORK_LOCK_META: Record<NetworkLock, StatusMeta> = {
  factory_unlocked: {
    tone: "success",
    icon: "lock-open-variant",
    labelKey: "pta.lock.factory_unlocked",
  },
  carrier_locked: { tone: "warning", icon: "lock", labelKey: "pta.lock.carrier_locked" },
  jv: { tone: "danger", icon: "sim-alert", labelKey: "pta.lock.jv" },
  unknown: { tone: "neutral", icon: "help-circle-outline", labelKey: "pta.lock.unknown" },
};

/** i18n key for who stands behind the PTA status. */
export function ptaCheckLabelKey(label: PtaCheckLabel): string {
  return label === "daam_checked" ? "pta.check.daamChecked" : "pta.check.sellerSays";
}

/** CPID listings always show the red warning banner. */
export function requiresCpidBanner(status: PtaStatus): boolean {
  return status === "cpid_patched";
}

/** JV is only valid for iPhones that are not PTA approved (hard rule §6.3.1). */
export function isValidJv(brand: string, status: PtaStatus, lock: NetworkLock): boolean {
  return lock !== "jv" || (brand === "apple" && status !== "pta_approved");
}

/** Battery health is shown for every phone that has it; iPhones need it unless new/open box. */
export function batteryRequired(brand: string, condition: string): boolean {
  return brand === "apple" && condition !== "brand_new" && condition !== "open_box";
}

/** Same as the web: >=85 good, 80-84 okay, <80 worn. */
export function batteryTone(health: number): Tone {
  if (health >= 85) return "success";
  if (health >= 80) return "neutral";
  return "warning";
}
