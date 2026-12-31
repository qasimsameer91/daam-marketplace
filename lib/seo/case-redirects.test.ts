import { getPathMatch } from "next/dist/shared/lib/router/utils/path-match";
import { describe, expect, it } from "vitest";
import nextConfig from "@/next.config";

/**
 * Where next.config's redirects send `path` on the canonical host (first match wins), or null when
 * none match. Host-only rules (`has: host`, the old Vercel alias and www → pakfon.com) are skipped.
 */
async function redirectFor(path: string): Promise<{ to: string; permanent: boolean } | null> {
  const rules = (await nextConfig.redirects?.()) ?? [];
  for (const rule of rules) {
    if (rule.has?.some((h) => h.type === "host")) continue;
    const params = getPathMatch(rule.source, { strict: true, removeUnnamedParams: true })(path);
    if (!params) continue;
    const to = rule.destination.replace(/:([a-zA-Z]+)/g, (_, k: string) => String(params[k]));
    return { to, permanent: "permanent" in rule ? rule.permanent === true : false };
  }
  return null;
}

// Pakfon no longer sells phone cases (owner, 31 Dec 2026); the old case pages go to the store.
describe("old case page redirects", () => {
  it.each([
    ["/en/store/cases", "/en/store"],
    ["/ur/store/cases", "/ur/store"],
    ["/en/store/cases/leather", "/en/store"],
    ["/ur/store/cases/leather", "/ur/store"],
    ["/en/store/cases/leather/booklet-flip-wallet", "/en/store"],
    ["/ur/store/cases/leather/booklet-flip-wallet", "/ur/store"],
    ["/store/cases", "/store"],
    ["/store/cases/leather", "/store"],
    ["/store/cases/leather/booklet-flip-wallet", "/store"],
  ])("%s → %s (permanent)", async (from, to) => {
    expect(await redirectFor(from)).toEqual({ to, permanent: true });
  });

  it("leaves the store's other pages alone", async () => {
    for (const path of [
      "/en/store",
      "/ur/store/laptops",
      "/en/store/pc",
      "/en/store/cart",
      "/en/store/apple-iphone-15-box-abc123",
      "/en/store/casesx",
    ]) {
      expect(await redirectFor(path), path).toBeNull();
    }
  });
});
