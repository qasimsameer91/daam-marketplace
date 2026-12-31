import { describe, expect, it } from "vitest";
import {
  CALLIGRAPHY_MAX_LETTERS,
  CALLIGRAPHY_MIN_SIZE,
  CALLIGRAPHY_R2_BASE,
  CALLIGRAPHY_STYLES,
  CALLIGRAPHY_SWATCHES,
  calligraphyAllowed,
  calligraphyMaxLetters,
  calligraphyStyle,
  calligraphySwatch,
  calligraphySwatchKey,
  cleanCalligraphyName,
  detectScript,
  fitCalligraphy,
  fitStyle,
  foilCss,
  letterCount,
  parseCalligraphyChoice,
  scriptFor,
  stylesFor,
} from "./case-calligraphy";
import { CASE_MATERIALS, materialById } from "./case-materials";

describe("detectScript", () => {
  it("finds Urdu, Arabic and English names", () => {
    expect(detectScript("عائشہ")).toBe("arabic");
    expect(detectScript("محمد")).toBe("arabic");
    expect(detectScript("Ayesha")).toBe("latin");
    expect(detectScript("Ayesha عائشہ")).toBe("mixed");
  });
  it("ignores digits, spaces and marks", () => {
    expect(detectScript("")).toBe("none");
    expect(detectScript("  12 ")).toBe("none");
    expect(detectScript("۱۲۳")).toBe("none");
    expect(detectScript("Ali 7")).toBe("latin");
  });
});

describe("stylesFor", () => {
  const ids = (text: string, fb: "arabic" | "latin" = "latin") =>
    stylesFor(text, fb).map((s) => s.id);

  it("offers only Arabic-script styles for Urdu", () => {
    const got = ids("عائشہ");
    expect(got.length).toBeGreaterThan(0);
    for (const id of got) expect(calligraphyStyle(id).script).toBe("arabic");
    expect(got).toContain("nastaliq");
  });
  it("offers only Latin styles for English", () => {
    const got = ids("Ayesha");
    expect(got).toEqual(["script", "pinyon", "monogram", "minimal"]);
  });
  it("mixed names use the Arabic-script styles (they carry Latin too)", () => {
    expect(ids("Ali علی")).toContain("naskh");
    expect(ids("Ali علی")).not.toContain("script");
  });
  it("an empty name follows the page language", () => {
    expect(ids("", "arabic")).toContain("nastaliq");
    expect(ids("", "latin")).toContain("script");
    expect(scriptFor("none", "arabic")).toBe("arabic");
  });
  it("skips a style without a glyph for a letter in the name", () => {
    expect(ids("فاطمۃ")).not.toContain("ruqah");
    expect(ids("فاطمہ")).toContain("ruqah");
  });
});

describe("fitStyle", () => {
  it("keeps a style that still fits, else the first that does", () => {
    expect(fitStyle("naskh", "عائشہ", "latin")).toBe("naskh");
    expect(fitStyle("naskh", "Ayesha", "latin")).toBe("script");
    expect(fitStyle("script", "عائشہ", "latin")).toBe("nastaliq");
  });
});

describe("letter limit", () => {
  it("doesn't count vowel marks or joiners", () => {
    expect(letterCount("مُحَمَّد")).toBe(4);
    expect(letterCount("Ali")).toBe(3);
    expect(letterCount("  Ali  ")).toBe(3);
    expect(letterCount("ab\u200Ccd")).toBe(4);
  });
  it("cleans and cuts names", () => {
    expect(cleanCalligraphyName("Ayesha 💖!")).toBe("Ayesha ");
    expect(cleanCalligraphyName("  O'Neil-Khan  &  Co")).toBe("O'Neil-Khan & Co");
    expect(cleanCalligraphyName("a\nb")).toBe("a b");
    const long = "x".repeat(40);
    expect(letterCount(cleanCalligraphyName(long))).toBe(CALLIGRAPHY_MAX_LETTERS);
    // A vowel mark after the last allowed letter stays with it.
    expect(cleanCalligraphyName("مُحَمَّد", 3)).toBe("مُحَمَّ");
  });
  it("uses the smaller of the calligraphy and material limits", () => {
    expect(calligraphyMaxLetters(materialById("leather"))).toBe(14);
    expect(calligraphyMaxLetters(materialById("glossy-hard"))).toBe(CALLIGRAPHY_MAX_LETTERS);
  });
});

describe("fitCalligraphy", () => {
  const W = 280;
  it("keeps the wanted size when the name fits", () => {
    expect(fitCalligraphy({ measured: 100, refSize: 40, W, wanted: 30 })).toEqual({
      size: 30,
      tooLong: false,
    });
  });
  it("draws a wider name smaller, never squeezed", () => {
    const r = fitCalligraphy({ measured: 300, refSize: 40, W, wanted: 40 });
    expect(r.tooLong).toBe(false);
    expect(r.size).toBeCloseTo((40 * W * 0.82) / 300);
    expect(r.size).toBeLessThan(40);
  });
  it("flags a name that has to shrink well below the asked size", () => {
    const r = fitCalligraphy({ measured: 600, refSize: 40, W, wanted: 40 });
    expect(r.tooLong).toBe(true);
    // Still kept inside the case width.
    expect(r.size).toBeCloseTo((40 * W * 0.82) / 600);
  });
  it("flags a name smaller than legible even if a small size was asked", () => {
    const r = fitCalligraphy({ measured: 2000, refSize: 40, W, wanted: 22 });
    expect(r.size).toBeLessThan(W * CALLIGRAPHY_MIN_SIZE);
    expect(r.tooLong).toBe(true);
  });
  it("is safe with nothing measured", () => {
    expect(fitCalligraphy({ measured: 0, refSize: 40, W, wanted: 20 })).toEqual({
      size: 20,
      tooLong: false,
    });
  });
});

describe("materials", () => {
  it("allows calligraphy on printed and stamped cases, not engraved wood", () => {
    const allowed = CASE_MATERIALS.filter(calligraphyAllowed).map((m) => m.id);
    expect(allowed).toContain("glossy-hard");
    expect(allowed).toContain("leather");
    expect(allowed).toContain("carbon");
    expect(allowed).not.toContain("wood");
  });
});

describe("choice and swatches", () => {
  it("parses only known styles and finishes", () => {
    expect(parseCalligraphyChoice({ style: "nastaliq", finish: "gold" })).toEqual({
      style: "nastaliq",
      finish: "gold",
    });
    expect(parseCalligraphyChoice({ style: "comic", finish: "gold" })).toBeNull();
    expect(parseCalligraphyChoice({ style: "naskh", finish: "bronze" })).toBeNull();
    expect(parseCalligraphyChoice("naskh")).toBeNull();
    expect(parseCalligraphyChoice(null)).toBeNull();
  });
  it("numbers styles uniquely and builds R2 keys", () => {
    const nns = CALLIGRAPHY_STYLES.map((s) => s.nn);
    expect(new Set(nns).size).toBe(nns.length);
    expect(calligraphySwatchKey(calligraphyStyle("nastaliq"), "gold")).toBe(
      "cases/calligraphy/01-nastaliq/swatch-gold.png",
    );
    expect(CALLIGRAPHY_R2_BASE).toMatch(/^https:\/\/.+\/$/);
  });
  it("has no swatches yet, and only accepts https pictures", () => {
    expect(Object.keys(CALLIGRAPHY_SWATCHES)).toHaveLength(0);
    expect(calligraphySwatch("naskh", "gold")).toBeUndefined();
    const ok = `${CALLIGRAPHY_R2_BASE}cases/calligraphy/03-naskh/swatch-gold.png`;
    expect(calligraphySwatch("naskh", "gold", { naskh: { gold: ok } })).toBe(ok);
    expect(calligraphySwatch("naskh", "silver", { naskh: { gold: ok } })).toBeUndefined();
    expect(calligraphySwatch("naskh", "gold", { naskh: { gold: "http://x/a.png" } })).toBe(
      undefined,
    );
    expect(calligraphySwatch("naskh", "gold", { naskh: { gold: "nope" } })).toBeUndefined();
  });
  it("builds a CSS foil gradient", () => {
    expect(foilCss("gold")).toMatch(/^linear-gradient\(115deg, #[0-9a-f]{6} 0%/);
  });
});
