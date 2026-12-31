import { describe, expect, it } from "vitest";
import { brandColors } from "@/lib/design/tokens";
import {
  buildGiftCardSvg,
  escapeXml,
  giftCardFileName,
  safeBackgroundUrl,
  wrapCardText,
} from "./gift-card-svg";

describe("escapeXml", () => {
  it("escapes markup characters and drops XML-invalid ones", () => {
    expect(escapeXml(`<a href="x">'&'</a>\u0001`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;&apos;&amp;&apos;&lt;/a&gt;",
    );
  });
});

describe("buildGiftCardSvg", () => {
  it("is an A6 (105 × 148 mm) card in brand colours with no price", () => {
    const svg = buildGiftCardSvg({
      title: "Eid Mubarak",
      recipientLine: "For Ayesha",
      message: "Hope you love it.\nAli",
      footer: "Daam · Sahi phone. Sahi daam.",
    });
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).toContain('width="105mm" height="148mm" viewBox="0 0 105 148"');
    expect(svg).toContain(brandColors.plum);
    expect(svg).toContain(brandColors.lime);
    expect(svg).toContain(">Eid Mubarak<");
    expect(svg).toContain(">For Ayesha<");
    expect(svg).toContain(">Hope you love it.<");
    expect(svg).toContain(">Ali<");
    expect(svg).not.toMatch(/Rs\s?\d/);
    expect(svg).not.toContain("<image");
    expect(svg).not.toContain("Nastaliq");
  });

  it("escapes a script in the message, name and title (XSS)", () => {
    const evil = `<script>alert("x")</script>`;
    const svg = buildGiftCardSvg({
      title: `Eid <img src=x onerror=alert(1)>`,
      recipientLine: `For "><svg onload=alert(1)>`,
      message: evil,
    });
    expect(svg).not.toContain("<script");
    expect(svg).not.toContain("<img");
    expect(svg).not.toContain("<svg onload");
    expect(svg).toContain("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
    // Exactly one root <svg> element and every text node is closed.
    expect(svg.match(/<svg/g)).toHaveLength(1);
    const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
    expect(doc.getElementsByTagName("parsererror")).toHaveLength(0);
    expect(doc.getElementsByTagName("script")).toHaveLength(0);
    expect(doc.documentElement.textContent).toContain(evil);
  });

  it("sets Urdu lines in Noto Nastaliq Urdu, right to left", () => {
    const svg = buildGiftCardSvg({
      title: "عید مبارک",
      recipientLine: "عائشہ کے لیے",
      message: "آپ کو بہت بہت مبارک ہو",
    });
    const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
    const texts = [...doc.getElementsByTagName("text")].filter((t) =>
      /[\u0600-\u06FF]/.test(t.textContent ?? ""),
    );
    expect(texts.length).toBeGreaterThanOrEqual(3);
    for (const t of texts) {
      expect(t.getAttribute("font-family")).toContain("Noto Nastaliq Urdu");
      expect(t.getAttribute("direction")).toBe("rtl");
      expect(t.getAttribute("xml:lang")).toBe("ur");
    }
    expect(svg).toContain("@import");
  });

  it("uses a Daam R2 background only, never another host or scheme", () => {
    const ok = "https://daam-photos.qzm-daam.workers.dev/cases/gift/card-eid.png";
    expect(buildGiftCardSvg({ title: "Eid", background: ok })).toContain(`<image href="${ok}"`);
    expect(safeBackgroundUrl("javascript:alert(1)")).toBeNull();
    expect(safeBackgroundUrl("http://daam-photos.qzm-daam.workers.dev/x.png")).toBeNull();
    expect(safeBackgroundUrl("https://evil.example/x.png")).toBeNull();
    expect(
      buildGiftCardSvg({ title: "Eid", background: "https://evil.example/x.png" }),
    ).not.toContain("<image");
  });
});

describe("wrapCardText", () => {
  it("wraps on words, keeps line breaks and cuts very long words", () => {
    expect(wrapCardText("one two three four", 9, 10)).toEqual(["one two", "three", "four"]);
    expect(wrapCardText("a\n\nb", 10, 10)).toEqual(["a", "", "b"]);
    expect(wrapCardText("abcdefghij", 4, 10)).toEqual(["abcd", "efgh", "ij"]);
  });
  it("ends with an ellipsis when there are too many lines", () => {
    expect(wrapCardText("aa bb cc dd", 2, 2)).toEqual(["aa", "b…"]);
  });
});

describe("giftCardFileName", () => {
  it("is a safe file name", () => {
    expect(giftCardFileName("just-for-you")).toBe("daam-gift-card-just-for-you.svg");
    expect(giftCardFileName("../x")).toBe("daam-gift-card-x.svg");
  });
});
