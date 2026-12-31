import { describe, expect, it } from "vitest";
import { CASE_MATERIAL_IDS } from "./case-materials";
import {
  HIGHLIGHT_GAIN,
  TEXTURE_STRENGTH,
  TEXTURE_TILE_SHARE,
  cropRgba,
  luma,
  plateMode,
  plateNeutral,
  nameOverTexture,
  shadowPad,
  splitLighting,
  textureBlend,
  tileScale,
} from "./case-render";

describe("case render layering", () => {
  it("blends each texture the way the material takes light", () => {
    for (const id of ["leather", "carbon", "matte-hard", "shockproof", "silicone"] as const) {
      expect(textureBlend(id)).toBe("multiply");
    }
    expect(textureBlend("glossy-hard")).toBe("soft-light");
    expect(textureBlend("clear")).toBe("soft-light");
    expect(textureBlend("wood")).toBe("source-over");
  });

  it("has a tile size and strength for every material", () => {
    for (const id of CASE_MATERIAL_IDS) {
      expect(TEXTURE_TILE_SHARE[id]).toBeGreaterThan(0);
      expect(TEXTURE_STRENGTH[id]).toBeGreaterThan(0);
      expect(TEXTURE_STRENGTH[id]).toBeLessThanOrEqual(1);
    }
  });

  it("scales a tile to its share of the case", () => {
    expect(tileScale(280, 1024, 0.5)).toBeCloseTo(140 / 1024);
    expect(tileScale(280, 0, 0.5)).toBe(1);
    expect(tileScale(Number.NaN, 1024, 0.5)).toBe(1);
  });

  it("splits a lighting plate into shadows (multiply) and highlights (screen)", () => {
    const px = (r: number, g: number, b: number, a: number) => [r, g, b, a];
    const plate = [
      ...px(0, 0, 0, 255), // black: full shadow, no highlight
      ...px(255, 255, 255, 255), // white: no shadow, full highlight
      ...px(128, 128, 128, 255), // mid grey: neutral
      ...px(0, 0, 0, 0), // transparent: no change at all
      ...px(0, 0, 0, 128), // half-transparent black: half the shadow
    ];
    const { shadow, highlight } = splitLighting(plate);
    const at = (a: Uint8ClampedArray, i: number) => Array.from(a.slice(i * 4, i * 4 + 4));
    expect(at(shadow, 0)).toEqual([0, 0, 0, 255]);
    expect(at(highlight, 0)).toEqual([0, 0, 0, 255]);
    expect(at(shadow, 1)).toEqual([255, 255, 255, 255]);
    expect(at(highlight, 1)).toEqual([255, 255, 255, 255]);
    expect(at(shadow, 2)[0]).toBe(255);
    expect(at(highlight, 2)[0]).toBeLessThanOrEqual(1);
    expect(at(shadow, 3)).toEqual([255, 255, 255, 255]);
    expect(at(highlight, 3)).toEqual([0, 0, 0, 255]);
    expect(at(shadow, 4)[0]).toBe(Math.round((1 - 128 / 255) * 255));
  });

  it("measures luma", () => {
    expect(luma(255, 255, 255)).toBeCloseTo(1);
    expect(luma(0, 255, 0)).toBeCloseTo(0.7152);
  });

  it("prints ink under the texture, presses and engraves over it", () => {
    expect(nameOverTexture("print")).toBe(false);
    for (const s of ["emboss", "deboss", "engrave"]) expect(nameOverTexture(s)).toBe(true);
  });

  it("leaves room for the drop shadow", () => {
    expect(shadowPad(280)).toBe(17);
  });

  it("splits around a pivot, so a bright plate's own average leaves the colour alone", () => {
    const grey = (v: number) => [v, v, v, 255];
    // Pivot 220/255: 220 is neutral, 110 halves, 255 is full highlight (times the gain).
    const { shadow, highlight } = splitLighting(
      [...grey(220), ...grey(110), ...grey(255)],
      220 / 255,
      0.5,
    );
    expect(shadow[0]).toBe(255);
    expect(highlight[0]).toBe(0);
    expect(Math.abs(shadow[4]! - 127.5)).toBeLessThanOrEqual(1);
    expect(highlight[4]).toBe(0);
    expect(shadow[8]).toBe(255);
    expect(Math.abs(highlight[8]! - 127.5)).toBeLessThanOrEqual(1);
    // Pivot 1: nothing can be lighter, so no highlight (and no division by zero).
    expect(splitLighting(grey(255), 1).highlight[0]).toBe(0);
    expect(HIGHLIGHT_GAIN).toBeGreaterThan(0);
  });

  it("finds a plate's neutral grey from its solid pixels", () => {
    const px = (v: number, a: number) => [v, v, v, a];
    expect(plateNeutral([...px(200, 255), ...px(220, 255), ...px(0, 0)])).toBeCloseTo(210 / 255);
    // Mostly see-through (the clear plate): fall back to mid-grey.
    expect(
      plateNeutral([
        ...px(255, 255),
        ...px(255, 10),
        ...px(255, 10),
        ...px(255, 10),
        ...px(255, 10),
        ...px(255, 0),
      ]),
    ).toBe(0.5);
    expect(plateNeutral([])).toBe(0.5);
  });

  it("uses wood and carbon plates as the surface, the rest for light only", () => {
    expect(plateMode("wood")).toBe("base");
    expect(plateMode("carbon")).toBe("base");
    for (const id of [
      "glossy-hard",
      "matte-hard",
      "silicone",
      "clear",
      "shockproof",
      "leather",
    ] as const) {
      expect(plateMode(id)).toBe("shade");
    }
  });

  it("crops a picture to a box", () => {
    // 3x2 picture, pixel value = its index.
    const rgba = Array.from({ length: 6 }, (_, i) => [i, i, i, 255]).flat();
    expect(Array.from(cropRgba(rgba, 3, { x: 1, y: 0, w: 2, h: 2 }))).toEqual([
      1, 1, 1, 255, 2, 2, 2, 255, 4, 4, 4, 255, 5, 5, 5, 255,
    ]);
  });
});
