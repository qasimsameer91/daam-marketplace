import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { NEWS_CATEGORIES } from "./categories";
import { parseArticle, parseFileName } from "./article";

const file = (fm: string, body = "# T\n\nBody.") => `---\n${fm}\n---\n\n${body}\n`;
const FM = 'title: "T"\ndescription: "D"\ncategory: pta\nslug: my-guide';

describe("parseArticle", () => {
  it("parses a valid file", () => {
    const a = parseArticle("my-guide.ur.md", file(FM, "# T\n\nBody.\n\nSources: PTA"));
    expect(a).toMatchObject({ slug: "my-guide", locale: "ur", category: "pta", sources: "PTA" });
    expect(a.published).toBeUndefined();
  });

  it("prefers front-matter sources and accepts a published date", () => {
    const a = parseArticle(
      "my-guide.en.md",
      file(`${FM}\npublished: 2027-01-05\nsources: "PTA site"`, "Body.\n\nSources: other"),
    );
    expect(a.sources).toBe("PTA site");
    expect(a.published).toBe("2027-01-05");
  });

  it("rejects bad categories, dates, slugs and file names", () => {
    expect(() => parseArticle("my-guide.en.md", file(FM.replace("pta", "forum")))).toThrow();
    expect(() => parseArticle("my-guide.en.md", file(`${FM}\npublished: soon`))).toThrow();
    expect(() => parseArticle("other.en.md", file(FM))).toThrow(/slug/);
    expect(() => parseArticle("my-guide.md", file(FM))).toThrow();
    expect(parseFileName("README.md")).toBeNull();
  });
});

describe("content/news files", () => {
  const dir = path.join(process.cwd(), "content", "news");
  const files = readdirSync(dir).filter((f) => parseFileName(f));
  const articles = files.map((f) => parseArticle(f, readFileSync(path.join(dir, f), "utf8")));

  it("all parse, each slug has en + ur, categories are known", () => {
    expect(articles.length).toBeGreaterThanOrEqual(6);
    const slugs = new Set(articles.map((a) => a.slug));
    for (const slug of slugs) {
      const langs = articles.filter((a) => a.slug === slug);
      expect(langs.map((a) => a.locale).sort()).toEqual(["en", "ur"]);
      expect(new Set(langs.map((a) => a.category)).size).toBe(1);
    }
    for (const a of articles) expect(NEWS_CATEGORIES).toContain(a.category);
  });

  it("keeps the brand and PTA wording rules", () => {
    for (const f of files) {
      const raw = readFileSync(path.join(dir, f), "utf8");
      expect(raw).not.toMatch(/\bDaam\b/);
      expect(raw).not.toMatch(/(PTA|IMEI)[ -]verified/i);
    }
  });
});
