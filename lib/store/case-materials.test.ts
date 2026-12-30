import { describe, expect, it } from "vitest";
import en from "@/messages/en.json";
import ur from "@/messages/ur.json";
import {
  CASE_MATERIAL_COLOURS,
  CASE_MATERIAL_IDS,
  CASE_MATERIALS,
  allowedDesign,
  coloursFor,
  designKind,
  fitToMaterial,
  luminance,
  materialById,
  materialSwatch,
  parseMaterial,
  renderLayers,
  seededRandom,
  CASE_RENDER_LAYERS,
} from "./case-materials";

describe("case materials", () => {
  it("lists every material once, in the id order", () => {
    expect(CASE_MATERIALS.map((m) => m.id)).toEqual([...CASE_MATERIAL_IDS]);
  });

  it("finds materials by id and falls back to the glossy hard case", () => {
    expect(materialById("leather").id).toBe("leather");
    expect(materialById("nope").id).toBe("glossy-hard");
    expect(materialById(undefined).id).toBe("glossy-hard");
  });

  it("reads ?material= safely", () => {
    expect(parseMaterial("wood")).toBe("wood");
    expect(parseMaterial(["clear", "wood"])).toBe("clear");
    expect(parseMaterial("<script>")).toBe("glossy-hard");
    expect(parseMaterial(undefined)).toBe("glossy-hard");
  });

  it("allows photo print only where the supplier can print one", () => {
    expect(allowedDesign("glossy-hard")).toEqual({ photo: true, text: true });
    expect(allowedDesign("clear").photo).toBe(true);
    expect(allowedDesign("shockproof").photo).toBe(true);
    expect(allowedDesign("leather")).toEqual({ photo: false, text: true });
    expect(allowedDesign("carbon").photo).toBe(false);
    expect(allowedDesign(materialById("wood")).photo).toBe(false);
  });

  it("names the kind of design", () => {
    expect(designKind("matte-hard")).toBe("photo");
    expect(designKind("leather")).toBe("emboss");
    expect(designKind("wood")).toBe("engrave");
    expect(designKind("carbon")).toBe("engrave");
  });

  it("gives leather only leather colours and pressed-in text", () => {
    const leather = materialById("leather");
    expect(coloursFor(leather).map((c) => c.id)).toEqual([
      "tan",
      "brown",
      "black",
      "navy",
      "burgundy",
    ]);
    expect(leather.textStyles).toEqual(["deboss", "emboss"]);
    expect(leather.textStyles).not.toContain("print");
  });

  it("uses only known colours, and at least one per material", () => {
    for (const m of CASE_MATERIALS) {
      expect(m.colours.length).toBeGreaterThan(0);
      for (const c of m.colours) expect(CASE_MATERIAL_COLOURS[c]).toMatch(/^#[0-9a-f]{6}$/);
      expect(m.textStyles.length).toBeGreaterThan(0);
      expect(m.colours).toContain(m.swatch);
    }
    expect(materialById("clear").colourIsPhone).toBe(true);
    expect(materialById("shockproof").finish.bumpers).toBe(true);
    expect(materialById("shockproof").finish.rim).toBeGreaterThan(
      materialById("glossy-hard").finish.rim,
    );
  });

  it("keeps a valid choice when switching material", () => {
    const choice = {
      colour: "navy" as const,
      textStyle: "print" as const,
      text: "Qasim Muhammad Ali",
    };
    const toLeather = fitToMaterial(materialById("leather"), choice);
    expect(toLeather.colour).toBe("navy");
    expect(toLeather.textStyle).toBe("deboss");
    expect(toLeather.text).toBe("Qasim Muhammad");
    const toWood = fitToMaterial(materialById("wood"), choice);
    expect(toWood.colour).toBe("walnut");
    expect(toWood.textStyle).toBe("engrave");
    const back = fitToMaterial(materialById("glossy-hard"), { ...toWood, text: "Ali" });
    expect(back).toEqual({ colour: "black", textStyle: "print", text: "Ali" });
  });

  it("cuts text by letters, not UTF-16 halves", () => {
    const out = fitToMaterial(materialById("leather"), {
      colour: "tan",
      textStyle: "deboss",
      text: "😀".repeat(20),
    });
    expect([...out.text]).toHaveLength(14);
  });

  it("returns swatch photos only for safe image links", () => {
    expect(materialSwatch("wood", {})).toBeNull();
    for (const id of CASE_MATERIAL_IDS) {
      expect(materialSwatch(id)).toMatch(/^https:\/\/daam-photos\..+\/cases\/materials\/.+\.png$/);
    }
    const map = {
      wood: "https://example.com/wood.webp",
      leather: "http://example.com/leather.png",
      carbon: "https://example.com/carbon.gif",
      clear: "   ",
    };
    expect(materialSwatch("wood", map)).toBe("https://example.com/wood.webp");
    expect(materialSwatch("leather", map)).toBeNull();
    expect(materialSwatch("carbon", map)).toBeNull();
    expect(materialSwatch("clear", map)).toBeNull();
    expect(materialSwatch("silicone", map)).toBeNull();
  });

  it("makes repeatable random numbers", () => {
    const a = seededRandom(7);
    const b = seededRandom(7);
    const xs = Array.from({ length: 5 }, () => a());
    expect(Array.from({ length: 5 }, () => b())).toEqual(xs);
    for (const x of xs) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });

  it("measures colour lightness", () => {
    expect(luminance("#ffffff")).toBeCloseTo(1);
    expect(luminance("#000000")).toBe(0);
    expect(luminance("rgba(0,0,0,0)")).toBe(0.5);
    expect(luminance(CASE_MATERIAL_COLOURS.maple)).toBeGreaterThan(
      luminance(CASE_MATERIAL_COLOURS.walnut),
    );
  });

  it("has en and ur strings for every material and colour", () => {
    type Studio = {
      materials: Record<string, { label: string; desc: string }>;
      colours: Record<string, string>;
    };
    for (const msgs of [en.CaseStudio as unknown as Studio, ur.CaseStudio as unknown as Studio]) {
      for (const m of CASE_MATERIALS) {
        expect(msgs.materials[m.id]?.label).toBeTruthy();
        expect(msgs.materials[m.id]?.desc).toBeTruthy();
        for (const c of m.colours) expect(msgs.colours[c]).toBeTruthy();
      }
    }
  });

  it("gives render layers only for safe image links, and none for a missing material", () => {
    const layers = {
      leather: {
        texture: "https://daam-photos.qzm-daam.workers.dev/cases/render/T-leather.png",
        lighting: " https://daam-photos.qzm-daam.workers.dev/cases/render/L-leather.png ",
      },
      carbon: { texture: "http://x.test/T.png", lighting: "https://x.test/L.gif" },
      wood: { texture: "not a url" },
    };
    expect(renderLayers("leather", layers)).toEqual({
      texture: "https://daam-photos.qzm-daam.workers.dev/cases/render/T-leather.png",
      lighting: "https://daam-photos.qzm-daam.workers.dev/cases/render/L-leather.png",
    });
    expect(renderLayers("carbon", layers)).toEqual({ texture: null, lighting: null });
    expect(renderLayers("wood", layers)).toEqual({ texture: null, lighting: null });
    expect(renderLayers("clear", layers)).toEqual({ texture: null, lighting: null });
  });

  it("lists Muse's layers for every material, all valid", () => {
    expect(Object.keys(CASE_RENDER_LAYERS).sort()).toEqual([...CASE_MATERIAL_IDS].sort());
    for (const [id, entry] of Object.entries(CASE_RENDER_LAYERS)) {
      expect(CASE_MATERIAL_IDS).toContain(id);
      const got = renderLayers(id as (typeof CASE_MATERIAL_IDS)[number]);
      if (entry?.texture) expect(got.texture).not.toBeNull();
      if (entry?.lighting) expect(got.lighting).not.toBeNull();
    }
  });
});
