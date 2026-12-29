import { describe, expect, it } from "vitest";
import { CASE_TEMPLATES, caseTemplateFor, isTemplateUrl } from "./case-images";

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

  it("ships with only valid template links", () => {
    for (const [slug, url] of Object.entries(CASE_TEMPLATES)) {
      expect(caseTemplateFor(slug), slug).toBe(url.trim());
    }
    expect(caseTemplateFor("iphone-17-pro-max")).toBe(CASE_TEMPLATES["iphone-17-pro-max"] ?? null);
  });
});
