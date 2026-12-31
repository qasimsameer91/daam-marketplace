import { describe, expect, it } from "vitest";
import { translate } from "@/lib/i18n/translate";
import {
  NETWORK_LOCKS,
  NETWORK_LOCK_META,
  PTA_STATUSES,
  PTA_STATUS_META,
  batteryRequired,
  batteryTone,
  isValidJv,
  ptaCheckLabelKey,
  requiresCpidBanner,
} from "./pta";

const VERIFIED_CLAIM = /\b(pta|imei)\s+verified\b/i;

describe("PTA labels", () => {
  it("every status and lock has an icon, a tone and a translated label (en + ur)", () => {
    for (const s of PTA_STATUSES) {
      const m = PTA_STATUS_META[s];
      expect(m.icon).toBeTruthy();
      for (const l of ["en", "ur"] as const) expect(translate(l, m.labelKey)).not.toBe(m.labelKey);
    }
    for (const n of NETWORK_LOCKS) {
      const m = NETWORK_LOCK_META[n];
      for (const l of ["en", "ur"] as const) expect(translate(l, m.labelKey)).not.toBe(m.labelKey);
    }
  });

  it("uses the web wording", () => {
    expect(translate("en", PTA_STATUS_META.pta_approved.labelKey)).toBe("PTA Approved");
    expect(translate("en", PTA_STATUS_META.non_pta.labelKey)).toBe("Non-PTA");
    expect(translate("en", PTA_STATUS_META.cpid_patched.labelKey)).toBe("CPID / Patched");
    expect(translate("en", NETWORK_LOCK_META.jv.labelKey)).toBe("JV (iPhone)");
  });

  it("never claims 'PTA verified' or 'IMEI verified'", () => {
    const keys = [
      ...PTA_STATUSES.map((s) => PTA_STATUS_META[s].labelKey),
      ...NETWORK_LOCKS.map((n) => NETWORK_LOCK_META[n].labelKey),
      ptaCheckLabelKey("seller_says"),
      ptaCheckLabelKey("daam_checked"),
    ];
    for (const k of keys) expect(translate("en", k)).not.toMatch(VERIFIED_CLAIM);
  });

  it("labels the source: 'Seller says' unless Daam checked it", () => {
    expect(translate("en", ptaCheckLabelKey("seller_says"))).toBe("Seller says");
    expect(translate("en", ptaCheckLabelKey("daam_checked"))).toBe("Checked by Pakfon");
  });

  it("CPID, JV and approval are never conflated", () => {
    expect(PTA_STATUS_META.cpid_patched.tone).toBe("danger");
    expect(PTA_STATUS_META.pta_approved.tone).toBe("success");
    expect(NETWORK_LOCK_META.jv.tone).toBe("danger");
    expect(requiresCpidBanner("cpid_patched")).toBe(true);
    expect(requiresCpidBanner("non_pta")).toBe(false);
    expect(isValidJv("apple", "non_pta", "jv")).toBe(true);
    expect(isValidJv("apple", "pta_approved", "jv")).toBe(false);
    expect(isValidJv("samsung", "non_pta", "jv")).toBe(false);
  });

  it("battery rules match the web", () => {
    expect(batteryRequired("apple", "like_new")).toBe(true);
    expect(batteryRequired("apple", "brand_new")).toBe(false);
    expect(batteryRequired("samsung", "used")).toBe(false);
    expect(batteryTone(90)).toBe("success");
    expect(batteryTone(82)).toBe("neutral");
    expect(batteryTone(70)).toBe("warning");
  });
});
