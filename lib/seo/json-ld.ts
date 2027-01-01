import { PAKFON_PROFILES, SUPPORT_EMAIL } from "@/lib/site";
/**
 * JSON-LD helpers (plan §16.4). Pure: builds schema.org objects and serializes them safely
 * for a `<script type="application/ld+json">` tag.
 */

/**
 * JSON.stringify, then escape characters that could close the script tag or break parsing
 * (`<`, `>`, `&`, U+2028, U+2029). Safe to inline even if a value contains user text.
 */
const LINE_SEPARATOR = String.fromCharCode(0x2028);
const PARAGRAPH_SEPARATOR = String.fromCharCode(0x2029);

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replaceAll(LINE_SEPARATOR, "\\u" + "2028")
    .replaceAll(PARAGRAPH_SEPARATOR, "\\u" + "2029");
}

const CONDITION_SCHEMA: Record<string, string> = {
  brand_new: "https://schema.org/NewCondition",
  open_box: "https://schema.org/NewCondition",
  refurbished: "https://schema.org/RefurbishedCondition",
  for_parts: "https://schema.org/DamagedCondition",
};

/**
 * What a product page can honestly claim as an Offer:
 * - `in_stock`: it can be bought now (InStock);
 * - `out_of_stock`: it could be bought, but there is none right now (OutOfStock);
 * - `sold_out`: a one-off item that has been sold (SoldOut);
 * - `not_orderable`: nothing can be bought here yet (sample listing, or Pakfon Store orders not
 *   open because card payment isn't connected). No Offer is emitted at all.
 */
export type OfferState = "in_stock" | "out_of_stock" | "sold_out" | "not_orderable";

const AVAILABILITY: Record<Exclude<OfferState, "not_orderable">, string> = {
  in_stock: "https://schema.org/InStock",
  out_of_stock: "https://schema.org/OutOfStock",
  sold_out: "https://schema.org/SoldOut",
};

/**
 * Product (+ Offer when something can really be ordered) for a listing or store page. Uses
 * catalog fields only, never the free-text description. A price of 0 (not announced) never
 * becomes an Offer.
 */
export function productOfferJsonLd(input: {
  name: string;
  brand: string;
  url: string;
  image: string | null;
  pricePkr: number;
  condition: string;
  offer: OfferState;
}) {
  const withOffer = input.offer !== "not_orderable" && input.pricePkr > 0;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    brand: { "@type": "Brand", name: input.brand },
    ...(input.image ? { image: [input.image] } : {}),
    ...(withOffer && input.offer !== "not_orderable"
      ? {
          offers: {
            "@type": "Offer",
            url: input.url,
            priceCurrency: "PKR",
            price: input.pricePkr,
            itemCondition: CONDITION_SCHEMA[input.condition] ?? "https://schema.org/UsedCondition",
            availability: AVAILABILITY[input.offer],
          },
        }
      : {}),
  };
}

/** FAQPage for the PTA guide and Help centre. */
export function faqPageJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/** Organization + WebSite for the root layout (once per page). `sameAs`: Pakfon's official profiles (lib/site.ts). */
export function organizationWebsiteJsonLd(locale: string, site: string) {
  const ur = locale === "ur";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${site}/#organization`,
        name: "Pakfon",
        url: `${site}/${ur ? "ur" : "en"}`,
        slogan: "Sahi phone. Sahi daam.",
        description:
          "Phone marketplace and store in Pakistan: buy and sell used, refurbished and new phones with PTA status, real condition and a fair price shown upfront, plus Pakfon Store for phones, laptops and PC parts.",
        disambiguatingDescription:
          "Online phone marketplace and store at pakfon.com. Not related to PakFun game, earning or betting apps, or eSIM data packages.",
        email: SUPPORT_EMAIL,
        founder: {
          "@type": "Person",
          "@id": `${site}/#founder`,
          name: "Muhammad Qasim",
          jobTitle: "Founder and CEO",
        },
        areaServed: { "@type": "Country", name: "Pakistan" },
        sameAs: [...PAKFON_PROFILES],
      },
      {
        "@type": "WebSite",
        "@id": `${site}/#website${ur ? "-ur" : ""}`,
        url: `${site}/${ur ? "ur" : "en"}`,
        name: "Pakfon",
        inLanguage: ur ? "ur-PK" : "en-PK",
        publisher: { "@id": `${site}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${site}/${ur ? "ur" : "en"}/phones?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

/**
 * Pakfon's founder, as stated by him (31 Dec 2026 / 1 Jan 2027): Muhammad Qasim, founder and CEO,
 * from Mandi Bahauddin, studying at the University of the Punjab. Referenced by the Organization
 * (`founder`) and shown on /about. Age is not put in structured data because it changes.
 */
export function founderJsonLd(site: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${site}/#founder`,
    name: "Muhammad Qasim",
    jobTitle: "Founder and CEO",
    worksFor: { "@type": "Organization", "@id": `${site}/#organization`, name: "Pakfon" },
    homeLocation: { "@type": "Place", name: "Mandi Bahauddin, Punjab, Pakistan" },
    affiliation: { "@type": "CollegeOrUniversity", name: "University of the Punjab" },
    nationality: { "@type": "Country", name: "Pakistan" },
  };
}

/** BreadcrumbList from visible crumbs (absolute URLs). */
export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * Article for a Guides & News page. Author and publisher are the Pakfon organization (no
 * invented people). `datePublished` is included only when the guide has a real date.
 */
export function articleJsonLd(input: {
  headline: string;
  description: string;
  url: string;
  site: string;
  locale: string;
  section: string;
  published?: string;
}) {
  const org = {
    "@type": "Organization",
    "@id": `${input.site}/#organization`,
    name: "Pakfon",
    url: input.site,
  };
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    url: input.url,
    mainEntityOfPage: { "@type": "WebPage", "@id": input.url },
    inLanguage: input.locale === "ur" ? "ur-PK" : "en-PK",
    articleSection: input.section,
    author: org,
    publisher: org,
    ...(input.published ? { datePublished: input.published } : {}),
  };
}
