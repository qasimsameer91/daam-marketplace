import { describe, expect, it } from "vitest";
import { buildRss, escapeXml } from "./rss";

const base = {
  title: "Guides & News",
  description: "D",
  link: "https://pakfon.com/en/news",
  selfUrl: "https://pakfon.com/news/rss.xml",
  language: "en-PK",
};

describe("buildRss", () => {
  it("escapes values and omits pubDate for undated items", () => {
    const xml = buildRss({
      ...base,
      items: [
        {
          title: 'A <script> & "b"',
          description: "x",
          url: "https://pakfon.com/en/news/a",
          category: "PTA",
        },
      ],
    });
    expect(xml).toContain("<title>Guides &amp; News</title>");
    expect(xml).toContain("<title>A &lt;script&gt; &amp; &quot;b&quot;</title>");
    expect(xml).not.toContain("<script>");
    expect(xml).not.toContain("<pubDate>");
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    expect(doc.getElementsByTagName("parsererror")).toHaveLength(0);
    expect(doc.getElementsByTagName("item")).toHaveLength(1);
  });

  it("adds an RFC 822 pubDate when the item has a date, and stays valid with no items", () => {
    const xml = buildRss({
      ...base,
      items: [
        {
          title: "t",
          description: "d",
          url: "https://x.test/a",
          category: "c",
          published: "2027-01-05",
        },
      ],
    });
    expect(xml).toContain("<pubDate>Tue, 05 Jan 2027 00:00:00 GMT</pubDate>");
    const empty = new DOMParser().parseFromString(
      buildRss({ ...base, items: [] }),
      "application/xml",
    );
    expect(empty.getElementsByTagName("parsererror")).toHaveLength(0);
  });

  it("drops XML-invalid control characters", () => {
    expect(escapeXml("a\u0001b")).toBe("ab");
  });
});
