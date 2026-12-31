import { describe, expect, it } from "vitest";
import { PAKFON_PROFILES } from "@/lib/site";
import {
  articleJsonLd,
  faqPageJsonLd,
  organizationWebsiteJsonLd,
  productOfferJsonLd,
  serializeJsonLd,
} from "./json-ld";

describe("serializeJsonLd", () => {
  it("cannot close the script tag or inject HTML", () => {
    const out = serializeJsonLd({ name: "</script><script>alert(1)</script> & co" });
    expect(out).not.toContain("<");
    expect(out).not.toContain(">");
    expect(out).not.toContain("&");
    expect(JSON.parse(out)).toEqual({ name: "</script><script>alert(1)</script> & co" });
  });

  it("escapes line and paragraph separators", () => {
    const tricky = `x${String.fromCharCode(0x2028)}y${String.fromCharCode(0x2029)}z`;
    const out = serializeJsonLd({ a: tricky });
    expect(out).not.toContain(String.fromCharCode(0x2028));
    expect(JSON.parse(out)).toEqual({ a: tricky });
  });
});

describe("schema builders", () => {
  it("builds a PKR offer with the right condition and availability", () => {
    const ld = productOfferJsonLd({
      name: "iPhone 14 Pro 256GB",
      brand: "Apple",
      url: "https://pakfon.com/en/listing/iphone-14-pro-256gb-abc12345",
      image: null,
      pricePkr: 189000,
      condition: "grade_9",
      offer: "in_stock",
    });
    expect(ld.offers).toMatchObject({
      priceCurrency: "PKR",
      price: 189000,
      itemCondition: "https://schema.org/UsedCondition",
      availability: "https://schema.org/InStock",
    });
    expect(ld).not.toHaveProperty("image");
  });

  it("maps new and refurbished conditions and every availability", () => {
    const base = { name: "x", brand: "y", url: "u", image: "i", pricePkr: 1000 };
    expect(
      productOfferJsonLd({ ...base, condition: "brand_new", offer: "in_stock" }).offers
        ?.itemCondition,
    ).toBe("https://schema.org/NewCondition");
    expect(
      productOfferJsonLd({ ...base, condition: "refurbished", offer: "sold_out" }).offers
        ?.availability,
    ).toBe("https://schema.org/SoldOut");
    expect(
      productOfferJsonLd({ ...base, condition: "brand_new", offer: "out_of_stock" }).offers
        ?.availability,
    ).toBe("https://schema.org/OutOfStock");
  });

  it("claims no Offer when nothing can be ordered, or the price isn't announced", () => {
    const base = { name: "x", brand: "y", url: "u", image: null, condition: "brand_new" };
    const closed = productOfferJsonLd({ ...base, pricePkr: 50000, offer: "not_orderable" });
    expect(closed).not.toHaveProperty("offers");
    expect(closed).toMatchObject({ "@type": "Product", name: "x" });
    expect(productOfferJsonLd({ ...base, pricePkr: 0, offer: "in_stock" })).not.toHaveProperty(
      "offers",
    );
  });

  it("builds an FAQPage", () => {
    const ld = faqPageJsonLd([{ question: "Q?", answer: "A." }]);
    expect(ld.mainEntity[0]).toEqual({
      "@type": "Question",
      name: "Q?",
      acceptedAnswer: { "@type": "Answer", text: "A." },
    });
  });
});

describe("articleJsonLd", () => {
  const base = {
    headline: "PTA </script> guide",
    description: "D",
    url: "https://pakfon.com/ur/news/x",
    site: "https://pakfon.com",
    locale: "ur",
    section: "PTA",
  };

  it("uses the Pakfon organization and omits datePublished without a date", () => {
    const ld = articleJsonLd(base);
    expect(ld.author).toMatchObject({ "@type": "Organization", name: "Pakfon" });
    expect(ld.publisher).toEqual(ld.author);
    expect(ld.inLanguage).toBe("ur-PK");
    expect("datePublished" in ld).toBe(false);
    expect(serializeJsonLd(ld)).not.toContain("</script>");
  });

  it("includes datePublished when the guide has one", () => {
    expect(articleJsonLd({ ...base, published: "2027-01-05" })).toMatchObject({
      datePublished: "2027-01-05",
    });
  });
});

describe("organizationWebsiteJsonLd", () => {
  it("links every official Pakfon profile in sameAs", () => {
    const ld = organizationWebsiteJsonLd("en", "https://pakfon.com");
    const org = ld["@graph"][0] as { "@type": string; sameAs: string[] };
    expect(org["@type"]).toBe("Organization");
    expect(org.sameAs).toEqual([...PAKFON_PROFILES]);
    expect(org.sameAs).toContain("https://www.youtube.com/@Pakfonoffical");
    expect(org.sameAs.some((url) => /wikipedia/i.test(url))).toBe(false);
  });
});
