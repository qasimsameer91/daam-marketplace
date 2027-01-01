import { getLocale, getTranslations } from "next-intl/server";
import { catalogueDate } from "@/components/seo/buyer-faq";
import { JsonLd } from "@/components/seo/json-ld";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import { isAppLocale } from "@/lib/i18n/routing";
import type { MockListing } from "@/lib/mock/marketplace";
import { absoluteUrl } from "@/lib/site";

const LIMIT = 40;

/**
 * "<Brand> mobile prices in Pakistan": a plain price table of Pakfon Store phones (cheapest
 * first), the content people searching "<brand> mobile price in Pakistan" expect, with an
 * ItemList for search engines. Store prices only; nothing from other sites.
 */
export async function StorePriceList({
  brand,
  brandSlug,
  phones,
}: {
  brand: string;
  brandSlug: string;
  phones: readonly MockListing[];
}) {
  if (phones.length === 0) return null;
  const [t, locale] = await Promise.all([getTranslations("BuyerFaq.brandList"), getLocale()]);
  const appLocale = isAppLocale(locale) ? locale : "en";
  const shown = phones.slice(0, LIMIT);
  return (
    <section
      aria-labelledby="brand-prices"
      className="mx-auto mt-8 w-full max-w-7xl px-4 md:px-6 lg:px-8"
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: t("title", { brand }),
          itemListElement: shown.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: absoluteUrl(appLocale, p.href),
            name: p.modelName,
          })),
        }}
      />
      <div className="rounded-card border border-border p-5">
        <h2 id="brand-prices" className="text-xl font-semibold">
          {t("title", { brand })}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("intro", { brand, date: catalogueDate(locale) })}
        </p>
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th scope="col" className="py-2 text-start font-medium">
                {t("model")}
              </th>
              <th scope="col" className="py-2 text-end font-medium">
                {t("price")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {shown.map((p) => (
              <tr key={p.id}>
                <td className="py-2 pe-3">
                  <Link
                    href={p.href}
                    prefetch={false}
                    className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                  >
                    {p.modelName}
                  </Link>
                </td>
                <td className="py-2 text-end font-mono font-semibold whitespace-nowrap">
                  {formatPKR(p.pricePkr)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          {phones.length > LIMIT ? (
            <span className="text-muted-foreground">
              {t("shown", { shown: LIMIT, count: phones.length })}
            </span>
          ) : (
            <span />
          )}
          <Link
            href={`/store?brand=${brandSlug}`}
            prefetch={false}
            className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
          >
            {t("seeAll", { brand })}
          </Link>
        </div>
      </div>
    </section>
  );
}
