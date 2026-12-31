import { describe, expect, it } from "vitest";
import { parseFrontMatter } from "./front-matter";
import { inlineText, isSafeHref, parseInline, parseMarkdown } from "./markdown";

describe("parseFrontMatter", () => {
  it("reads quoted and bare values and returns the body", () => {
    const { data, body } = parseFrontMatter(
      '---\ntitle: "Say \\"hi\\": now"\ncategory: pta\n---\n\n# Hello\n',
    );
    expect(data).toEqual({ title: 'Say "hi": now', category: "pta" });
    expect(body).toBe("\n# Hello\n");
  });

  it("handles CRLF and a BOM", () => {
    const { data } = parseFrontMatter("\uFEFF---\r\nslug: a-b\r\n---\r\nx");
    expect(data.slug).toBe("a-b");
  });

  it("treats a file without front matter as body only", () => {
    expect(parseFrontMatter("just text")).toEqual({ data: {}, body: "just text" });
  });

  it("rejects unclosed blocks and odd lines", () => {
    expect(() => parseFrontMatter("---\ntitle: x\n")).toThrow();
    expect(() => parseFrontMatter("---\n- list\n---\n")).toThrow();
  });
});

describe("isSafeHref", () => {
  it("allows https and internal paths only", () => {
    expect(isSafeHref("https://pta.gov.pk")).toBe(true);
    expect(isSafeHref("/pta-guide")).toBe(true);
    expect(isSafeHref("http://pta.gov.pk")).toBe(false);
    expect(isSafeHref("javascript:alert(1)")).toBe(false);
    expect(isSafeHref("JAVASCRIPT:alert(1)")).toBe(false);
    expect(isSafeHref("data:text/html,x")).toBe(false);
    expect(isSafeHref("//evil.example")).toBe(false);
    expect(isSafeHref("/\\evil.example")).toBe(false);
    expect(isSafeHref("mailto:a@b.c")).toBe(false);
  });
});

describe("parseInline", () => {
  it("parses bold, code and links", () => {
    expect(parseInline("Dial `*#06#` and **stop**, see [guide](/pta-guide).")).toEqual([
      { type: "text", text: "Dial " },
      { type: "code", text: "*#06#" },
      { type: "text", text: " and " },
      { type: "strong", text: "stop" },
      { type: "text", text: ", see " },
      { type: "link", href: "/pta-guide", text: "guide" },
      { type: "text", text: "." },
    ]);
  });

  it("keeps unsafe links as plain text", () => {
    expect(parseInline("[click](javascript:alert(1))")).toEqual([
      { type: "text", text: "[click](javascript:alert(1))" },
    ]);
    expect(parseInline("[click](http://x.example)")).toEqual([{ type: "text", text: "click" }]);
  });

  it("leaves single asterisks and unmatched markers alone", () => {
    expect(inlineText(parseInline("*#06# and ** alone and `open"))).toBe(
      "*#06# and ** alone and `open",
    );
  });
});

describe("parseMarkdown", () => {
  const doc = [
    "# Title dropped",
    "",
    "Intro line one",
    "line two.",
    "",
    "## 1. Check the IMEI",
    "",
    "- [ ] Box",
    "- [x] Screen",
    "",
    "1. First",
    "2. Second",
    "",
    "### Detail",
    "",
    "- plain",
    "  continued",
    "",
    "<script>alert(1)</script>",
    "",
    "Sources: PTA, DIRBS.",
  ].join("\n");

  it("builds headings, paragraphs and lists, and drops the leading h1", () => {
    const { blocks, sources } = parseMarkdown(doc);
    expect(blocks.map((b) => b.type)).toEqual([
      "paragraph",
      "heading",
      "list",
      "list",
      "heading",
      "list",
      "paragraph",
    ]);
    expect(blocks[0]).toEqual({
      type: "paragraph",
      content: [{ type: "text", text: "Intro line one line two." }],
    });
    expect(blocks[1]).toMatchObject({ type: "heading", level: 2, id: "1-check-the-imei" });
    expect(blocks[2]).toMatchObject({
      type: "list",
      ordered: false,
      items: [
        { checkbox: true, content: [{ type: "text", text: "Box" }] },
        { checkbox: true, content: [{ type: "text", text: "Screen" }] },
      ],
    });
    expect(blocks[3]).toMatchObject({ type: "list", ordered: true });
    expect(blocks[4]).toMatchObject({ type: "heading", level: 3 });
    expect(blocks[5]).toMatchObject({
      items: [{ checkbox: false, content: [{ type: "text", text: "plain continued" }] }],
    });
    expect(sources).toBe("PTA, DIRBS.");
  });

  it("keeps raw HTML as text", () => {
    const { blocks } = parseMarkdown("<script>alert(1)</script>");
    expect(blocks).toEqual([
      { type: "paragraph", content: [{ type: "text", text: "<script>alert(1)</script>" }] },
    ]);
  });

  it("gives Urdu headings unique fallback ids and reads the Urdu sources label", () => {
    const { blocks, sources } = parseMarkdown("## پہلا\n\n## دوسرا\n\nماخذ: پی ٹی اے");
    expect(blocks).toMatchObject([{ id: "section-1" }, { id: "section-2" }]);
    expect(sources).toBe("پی ٹی اے");
  });

  it("keeps a later h1 as an h2", () => {
    const { blocks } = parseMarkdown("Text\n\n# Late");
    expect(blocks[1]).toMatchObject({ type: "heading", level: 2 });
  });
});
