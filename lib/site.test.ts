import { describe, expect, it } from "vitest";
import { PAKFON_DIRECTORY_PROFILES, PAKFON_PROFILES, PAKFON_SOCIAL } from "./site";

describe("Pakfon profiles", () => {
  it("lists the social accounts in the owner's order", () => {
    expect(PAKFON_SOCIAL.map((p) => p.id)).toEqual([
      "youtube",
      "facebook",
      "x",
      "pinterest",
      "medium",
      "reddit",
      "producthunt",
    ]);
  });

  it("uses https URLs only, each once, and never a Wikipedia user page", () => {
    for (const url of PAKFON_PROFILES) {
      expect(new URL(url).protocol).toBe("https:");
      expect(url).not.toMatch(/wikipedia\.org|User:/i);
    }
    expect(new Set(PAKFON_PROFILES).size).toBe(PAKFON_PROFILES.length);
    expect(PAKFON_PROFILES).toHaveLength(PAKFON_SOCIAL.length + PAKFON_DIRECTORY_PROFILES.length);
    expect(PAKFON_PROFILES).toContain("https://www.crunchbase.com/organization/pakfon");
  });
});
