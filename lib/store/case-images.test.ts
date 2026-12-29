import { describe, expect, it } from "vitest";
import {
  CASE_HERO_IMAGES,
  CASE_TEMPLATES,
  alphaBounds,
  caseTemplateFor,
  isTemplateUrl,
} from "./case-images";

describe("case templates", () => {
  const map = {
    "iphone-17-pro-max": "https://cdn.example.com/cases/iphone-17-pro-max.png",
    "galaxy-a17": "  https://cdn.example.com/cases/galaxy-a17.PNG  ",
    "broken-http": "http://cdn.example.com/cases/x.png",
    "broken-jpg": "https://cdn.example.com/cases/x.jpg",
    empty: "",
  };

  it("returns the template for a model that has one", () => {
    expect(caseTemplateFor("iphone-17-pro-max", map)).toBe(
      "https://cdn.example.com/cases/iphone-17-pro-max.png",
    );
    expect(caseTemplateFor("galaxy-a17", map)).toBe("https://cdn.example.com/cases/galaxy-a17.PNG");
  });

  it("returns null for unknown models, so the drawn case is used", () => {
    expect(caseTemplateFor("nokia-105", map)).toBeNull();
    expect(caseTemplateFor("constructor", map)).toBeNull();
    expect(caseTemplateFor("__proto__", map)).toBeNull();
  });

  it("ignores entries that are not https PNGs", () => {
    expect(caseTemplateFor("broken-http", map)).toBeNull();
    expect(caseTemplateFor("broken-jpg", map)).toBeNull();
    expect(caseTemplateFor("empty", map)).toBeNull();
    expect(isTemplateUrl("not a url")).toBe(false);
  });

  it("ships with only valid template and hero links", () => {
    expect(Object.keys(CASE_TEMPLATES).length).toBeGreaterThan(0);
    for (const url of CASE_HERO_IMAGES) expect(isTemplateUrl(url), url).toBe(true);
    for (const [slug, url] of Object.entries(CASE_TEMPLATES)) {
      expect(caseTemplateFor(slug), slug).toBe(url.trim());
    }
    expect(caseTemplateFor("iphone-17-pro-max")).toBe(CASE_TEMPLATES["iphone-17-pro-max"] ?? null);
  });
});

describe("alphaBounds", () => {
  function img(w: number, h: number, opaque: [number, number][]) {
    const data = new Uint8ClampedArray(w * h * 4);
    for (const [x, y] of opaque) data[(y * w + x) * 4 + 3] = 255;
    return data;
  }

  it("finds the box around the visible pixels", () => {
    const data = img(6, 5, [
      [1, 1],
      [4, 1],
      [2, 3],
    ]);
    expect(alphaBounds(data, 6, 5)).toEqual({ x: 1, y: 1, w: 4, h: 3 });
  });

  it("ignores almost-transparent pixels and returns null for an empty image", () => {
    const data = img(4, 4, []);
    data[3] = 5;
    expect(alphaBounds(data, 4, 4)).toBeNull();
    expect(alphaBounds(img(4, 4, [[3, 3]]), 4, 4)).toEqual({ x: 3, y: 3, w: 1, h: 1 });
  });
});
