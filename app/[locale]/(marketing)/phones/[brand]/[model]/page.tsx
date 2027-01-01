import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/seo/metadata";
import { models, listings } from "@/lib/mock/marketplace";
import { BrowsePage } from "@/components/marketplace/browse-page";
import { PriceTag } from "@/components/daam/price-tag";
import { PtaBadge } from "@/components/daam/pta-badge";
import { ConditionChip } from "@/components/daam/condition-chip";
import { getCatalog } from "@/lib/data/catalog";
import { isRealAuthMode } from "@/lib/auth/auth-mode";
import { BuyerFaq, catalogueDate, modelFaqItems } from "@/components/seo/buyer-faq";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import { pricedStorePhones, storePhonesForModel } from "@/lib/seo/buyer-content";

/** Each model page gets its own title and description ("<model> price in Pakistan"). */
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/phones/[brand]/[model]">): Promise<Metadata> {
  const [{ brand, model }, locale] = await Promise.all([params, getLocale()]);
  const catalog = await getCatalog();
  const entry = (catalog?.models ?? models).find((m) => m.slug === model && m.brand === brand);
  const name = entry?.name ?? model;
  return pageMetadata({
    locale,
    path: `/phones/${brand}/${model}`,
    // A model missing from the catalog renders the 404 page: keep it out of the index.
    noindex: !entry,
    title:
      locale === "ur"
        ? `${name} کی قیمت پاکستان میں — استعمال شدہ اور نیا، پی ٹی اے | پاکفون`
        : `${name} Price in Pakistan — Used & New, PTA | Pakfon`,
    description:
      locale === "ur"
        ? `پاکفون پر ${name} کی پاکستان میں قیمت: استعمال شدہ اور نئے فون، پی ٹی اے اور نان پی ٹی اے، اصل حالت اور روپوں میں قیمت کے ساتھ۔`
        : `${name} price in Pakistan on Pakfon: used and new phones, PTA approved and non PTA, with real condition and the price in rupees shown upfront.`,
  });
}

export default async function Page({ params }: PageProps<"/[locale]/phones/[brand]/[model]">) {
  const { brand, model } = await params;
  const catalog = await getCatalog();
  const entry = (catalog?.models ?? models).find((m) => m.slug === model && m.brand === brand);
  if (!entry) notFound();
  const t = await getTranslations("Market");
  const imageUrl = "imageUrl" in entry ? (entry.imageUrl as string | null) : null;
  const rows = listings.filter((l) => l.model === model);
  const groups = [...new Set(rows.map((l) => `${l.ptaStatus}:${l.condition}`))].map((key) =>
    rows.filter((l) => `${l.ptaStatus}:${l.condition}` === key),
  );
  // Buyer searches ("<model> price in Pakistan", "where to buy <model>"): the store's own
  // variants of this model, and answers built from Pakfon's catalogue only.
  const [bf, locale] = await Promise.all([getTranslations("BuyerFaq"), getLocale()]);
  const storeMatches = storePhonesForModel(brand, entry.name);
  const priced = pricedStorePhones(storeMatches);
  const faq = await modelFaqItems(entry.name, priced[0]?.pricePkr ?? null);
  const h1 = bf("modelH1", { name: entry.name });
  const storeBlock =
    storeMatches.length > 0 ? (
      <section
        aria-labelledby="model-store"
        className="mx-auto mt-8 w-full max-w-7xl px-4 md:px-6 lg:px-8"
      >
        <div className="rounded-card border border-border p-5">
          <h2 id="model-store" className="text-xl font-semibold">
            {bf("model.storeTitle", { name: entry.name })}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {bf("model.storeIntro", { date: catalogueDate(locale) })}
          </p>
          <ul className="mt-3 divide-y divide-border">
            {storeMatches.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3">
                <Link
                  href={p.href}
                  prefetch={false}
                  className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                >
                  {p.modelName}
                </Link>
                <span className="font-mono text-sm font-semibold whitespace-nowrap">
                  {p.unavailable
                    ? bf("model.notInStock")
                    : p.pricePkr > 0
                      ? formatPKR(p.pricePkr)
                      : bf("model.priceSoon")}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    ) : null;
  const faqBlock = (
    <div className="mx-auto mb-12 w-full max-w-7xl px-4 md:px-6 lg:px-8">
      <BuyerFaq items={faq} />
    </div>
  );
  // The price guide is worked out from the sample listings, so real mode leaves it out.
  if (isRealAuthMode())
    return (
      <>
        <BrowsePage title={h1} scope={{ brand, model }} />
        {storeBlock}
        {faqBlock}
      </>
    );
  return (
    <>
      <section className="mx-auto mt-8 w-full max-w-7xl px-4 md:px-6 lg:px-8">
        <div className="flex items-start gap-5 rounded-card border border-border bg-muted/40 p-5">
          {imageUrl ? (
            <div className="hidden shrink-0 sm:block">
              <Image
                src={imageUrl}
                alt={entry.name}
                width={160}
                height={160}
                className="rounded-lg object-contain"
              />
            </div>
          ) : null}
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-semibold">{t("guide")}</h2>
            <p className="my-3 text-sm text-muted-foreground">{t("guideBody")}</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {groups.map((group, i) => {
                const prices = group.map((l) => l.pricePkr).sort((a, b) => a - b);
                const middle = Math.floor(prices.length / 2);
                const median =
                  prices.length % 2 ? prices[middle]! : (prices[middle - 1]! + prices[middle]!) / 2;
                return (
                  <div
                    key={i}
                    className="space-y-3 rounded-card border border-border bg-background p-4"
                  >
                    <div className="flex flex-wrap gap-2">
                      <PtaBadge status={group[0]!.ptaStatus} />
                      <ConditionChip condition={group[0]!.condition} />
                    </div>
                    <p className="text-xs text-muted-foreground">{t("median")}</p>
                    <PriceTag amount={Math.round(median)} />
                    <p className="text-xs text-muted-foreground">{t("range")}</p>
                    <div className="flex flex-wrap gap-2">
                      <PriceTag amount={prices[0]!} size="sm" />
                      <span>–</span>
                      <PriceTag amount={prices.at(-1)!} size="sm" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
      <BrowsePage title={h1} scope={{ brand, model }} />
      {storeBlock}
      {faqBlock}
    </>
  );
}
