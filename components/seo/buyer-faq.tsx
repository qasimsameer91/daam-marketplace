import { getLocale, getTranslations } from "next-intl/server";
import { FaqList, type FaqItem } from "@/components/marketplace/faq-list";
import { JsonLd } from "@/components/seo/json-ld";
import type { StoreSpecs } from "@/lib/mock/daam-store-specs";
import { formatPKR } from "@/lib/domain/pricing";
import { mainSpecs, type PriceSummary } from "@/lib/seo/buyer-content";
import { faqPageJsonLd } from "@/lib/seo/json-ld";
import { CATALOGUE_UPDATED } from "@/lib/seo/sitemap";

/** "29 December 2026" / "29 دسمبر 2026": the store catalogue's update day, fixed per build. */
export function catalogueDate(locale: string, day: string = CATALOGUE_UPDATED.phones): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString(locale === "ur" ? "ur-PK" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Questions buyers ask, as a visible accordion plus FAQPage JSON-LD with the same text (search
 * engines and AI assistants read both; the answers only state facts from Pakfon's own catalogue).
 */
export async function BuyerFaq({ items, id = "buyer-faq" }: { items: FaqItem[]; id?: string }) {
  if (items.length === 0) return null;
  const t = await getTranslations("BuyerFaq");
  return (
    <section aria-labelledby={id} className="mt-12 max-w-4xl">
      <JsonLd data={faqPageJsonLd(items)} />
      <h2 id={id} className="mb-4 font-display text-xl font-extrabold">
        {t("title")}
      </h2>
      <FaqList items={items} />
    </section>
  );
}

/** FAQ for one Pakfon Store phone page. */
export async function storePhoneFaqItems(input: {
  name: string;
  pricePkr: number;
  priceUnknown: boolean;
  orderable: boolean;
  specs: StoreSpecs | undefined;
}): Promise<FaqItem[]> {
  const [t, locale] = await Promise.all([getTranslations("BuyerFaq"), getLocale()]);
  const { name } = input;
  const date = catalogueDate(locale);
  const items: FaqItem[] = [
    {
      question: t("storePrice.q", { name }),
      answer: input.priceUnknown
        ? t("storePrice.aSoon", { name })
        : t("storePrice.a", { name, price: formatPKR(input.pricePkr), date }),
    },
    { question: t("storePta.q", { name }), answer: t("storePta.a", { name }) },
    {
      question: t("storeBuy.q", { name }),
      answer: input.orderable ? t("storeBuy.aOpen", { name }) : t("storeBuy.aSoon", { name }),
    },
  ];
  const specs = mainSpecs(input.specs);
  if (specs.length >= 2) {
    items.push({
      question: t("specs.q", { name }),
      answer: `${specs.map((s) => `${t(`specLabels.${s.key}`)}: ${s.value}`).join(". ")}.`,
    });
  }
  items.push({ question: t("sell.q", { name }), answer: t("sell.a", { name }) });
  return items;
}

/** FAQ for a brand page (/phones/<brand>). */
export async function brandFaqItems(brand: string, summary: PriceSummary | null) {
  const [t, locale] = await Promise.all([getTranslations("BuyerFaq"), getLocale()]);
  const date = catalogueDate(locale);
  const items: FaqItem[] = [];
  if (summary) {
    items.push({
      question: t("brandRange.q", { brand }),
      answer: t("brandRange.a", {
        brand,
        count: summary.count,
        min: formatPKR(summary.min.price),
        minName: summary.min.name,
        max: formatPKR(summary.max.price),
        maxName: summary.max.name,
        date,
      }),
    });
    items.push({
      question: t("brandCheap.q", { brand }),
      answer: t("brandCheap.a", { name: summary.min.name, price: formatPKR(summary.min.price) }),
    });
    if (summary.count > 1) {
      items.push({
        question: t("brandTop.q", { brand }),
        answer: t("brandTop.a", { name: summary.max.name, price: formatPKR(summary.max.price) }),
      });
    }
  }
  items.push({ question: t("brandUsed.q", { brand }), answer: t("brandUsed.a", { brand }) });
  items.push({ question: t("brandPta.q", { brand }), answer: t("brandPta.a") });
  return items;
}

/** FAQ for a catalogue model page (/phones/<brand>/<model>). */
export async function modelFaqItems(name: string, fromPricePkr: number | null) {
  const [t, locale] = await Promise.all([getTranslations("BuyerFaq"), getLocale()]);
  const date = catalogueDate(locale);
  return [
    {
      question: t("modelPrice.q", { name }),
      answer:
        fromPricePkr != null
          ? t("modelPrice.aStore", { name, price: formatPKR(fromPricePkr), date })
          : t("modelPrice.aNone", { name }),
    },
    { question: t("modelBuy.q", { name }), answer: t("modelBuy.a", { name }) },
    { question: t("modelPta.q", { name }), answer: t("modelPta.a") },
    { question: t("sell.q", { name }), answer: t("sell.a", { name }) },
  ] satisfies FaqItem[];
}
