import { describe, expect, it } from "vitest";
import { DAAM_LEATHER_IMAGES } from "@/lib/mock/daam-leather-images";
import en from "@/messages/en.json";
import ur from "@/messages/ur.json";
import {
  CASE_ANGLE_BASE,
  CASE_ANGLE_VIEWS,
  caseAngleSet,
  caseAngleUrl,
  caseAngleView,
  caseAngleViews,
} from "./case-angles";
import { CASE_MATERIAL_ANGLES, CASE_MATERIAL_IDS, materialAngles } from "./case-materials";
import { leatherImages, listLeatherCases } from "./leather-cases";
import { SECTION_PHOTO_BASE } from "./section-images";

const EIGHT = ["back", "front", "left", "right", "top", "bottom", "quality", "name"];
const NINE = ["back", "front", "left", "right", "top", "bottom", "open", "quality", "name"];

describe("case angle helpers", () => {
  it("uses the same photo bucket as the other store sections", () => {
    expect(CASE_ANGLE_BASE).toBe(SECTION_PHOTO_BASE);
  });

  it("lists 8 views, or 9 with the open cover right after bottom", () => {
    expect(caseAngleViews(false)).toEqual(EIGHT);
    expect(caseAngleViews(true)).toEqual(NINE);
    expect([...CASE_ANGLE_VIEWS]).toEqual(NINE);
  });

  it("builds R2 URLs with the numbered file names", () => {
    expect(caseAngleUrl("cases/leather/pu-flip-case", "back")).toBe(
      "https://daam-photos.qzm-daam.workers.dev/cases/leather/pu-flip-case/angles/01-back.png",
    );
    expect(caseAngleUrl("/cases/materials/wood/", "name")).toBe(
      "https://daam-photos.qzm-daam.workers.dev/cases/materials/wood/angles/08-name.png",
    );
    expect(caseAngleUrl("x", "open")).toMatch(/\/x\/angles\/09-open\.png$/);
  });

  it("makes a set whose hero is the back shot", () => {
    const set = caseAngleSet("cases/leather/a", true);
    expect(set.hero).toBe(set.gallery[0]);
    expect(set.hero).toMatch(/01-back\.png$/);
    expect(set.gallery).toHaveLength(9);
  });

  it("reads the view back from a URL", () => {
    for (const v of CASE_ANGLE_VIEWS) expect(caseAngleView(caseAngleUrl("cases/x", v))).toBe(v);
    expect(caseAngleView(`${caseAngleUrl("cases/x", "top")}?w=96`)).toBe("top");
    expect(caseAngleView("https://x.dev/cases/x/01-macro.png")).toBeNull();
    expect(caseAngleView("https://x.dev/cases/x/angles/04-lifestyle.png")).toBeNull();
    expect(caseAngleView(null)).toBeNull();
  });
});

describe("leather case photos", () => {
  const cases = listLeatherCases();

  it("covers all 13 styles and nothing else", () => {
    expect(cases).toHaveLength(13);
    expect(Object.keys(DAAM_LEATHER_IMAGES).sort()).toEqual(cases.map((c) => c.slug).sort());
  });

  it.each(cases.map((c) => [c.slug, c] as const))("%s has a full angle set", (slug, c) => {
    const set = leatherImages(slug);
    expect(set).not.toBeNull();
    const views = set!.gallery.map(caseAngleView);
    expect(views).toEqual(views.includes("open") ? NINE : EIGHT);
    expect(set!.hero).toBe(set!.gallery[0]);
    expect(caseAngleView(set!.hero)).toBe("back");
    for (const src of set!.gallery) {
      expect(src.startsWith(`${CASE_ANGLE_BASE}cases/leather/${slug}/angles/`)).toBe(true);
    }
    // Flip cases always show the open cover.
    if (c.style === "flip") expect(views).toContain("open");
  });

  it("keeps none of the old hero/detail/side shots", () => {
    const all = Object.values(DAAM_LEATHER_IMAGES).flatMap((s) => s.gallery);
    expect(all.some((src) => /0\d-(hero|detail|side|lifestyle)\.png$/.test(src))).toBe(false);
  });
});

describe("custom case material angles", () => {
  it.each([...CASE_MATERIAL_IDS])("%s has all 8 angles, back first", (id) => {
    const list = materialAngles(id);
    expect(list.map((a) => a.view)).toEqual(EIGHT);
    expect(CASE_MATERIAL_ANGLES[id]).toHaveLength(8);
    for (const a of list) {
      expect(a.src.startsWith(`${CASE_ANGLE_BASE}cases/materials/${id}/angles/`)).toBe(true);
    }
  });

  it("skips photos that aren't angle shots and missing materials", () => {
    expect(materialAngles("wood", { wood: ["https://x.dev/cases/wood/01-macro.png"] })).toEqual([]);
    expect(materialAngles("wood", {})).toEqual([]);
  });
});

describe("CaseAngles strings", () => {
  it("has a label for every view in en and ur", () => {
    for (const v of CASE_ANGLE_VIEWS) {
      expect(en.CaseAngles.views[v]).toBeTruthy();
      expect(ur.CaseAngles.views[v]).toBeTruthy();
    }
    expect(Object.keys(ur.CaseAngles).sort()).toEqual(Object.keys(en.CaseAngles).sort());
  });
});
