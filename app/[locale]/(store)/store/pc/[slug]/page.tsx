import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PartIcon } from "@/components/store/part-icon";
import { SectionProductPage } from "@/components/store/section-product-page";
import { formatPKR } from "@/lib/domain/pricing";
import { isAppLocale } from "@/lib/i18n/routing";
import { DAAM_PC_PARTS } from "@/lib/mock/daam-pc-parts";
import { productOfferJsonLd } from "@/lib/seo/json-ld";
import { storeOfferState } from "@/lib/store/checkout";
import { findPart, partHref } from "@/lib/store/pc-parts";
import { partCardSpecs } from "@/lib/store/section-facets";
import { partOverviewTiles } from "@/lib/store/section-overview";
import { partGallery, partImage } from "@/lib/store/section-images";
import { similarItems } from "@/lib/store/similar-items";
import { absoluteUrl } from "@/lib/site";

const KNOWN_SPECS = [
  "gpu",
  "vram",
  "boost_clock",
  "power",
  "psu",
  "length",
  "outputs",
  "form_factor",
  "socket",
  "capacity",
  "panel",
  "chipset",
  "resolution",
  "memory",
  "refresh",
  "efficiency",
  "wattage",
  "response",
  "size",
  "interface",
  "modularity",
  "type",
  "speed",
  "wifi",
  "packaging",
  "standard",
  "latency",
  "cores",
  "read",
  "gpu_connector",
  "feature",
  "threads",
  "lighting",
  "curved",
  "profile",
  "cache",
  "heatsink",
] as const;
type SpecKey = (typeof KNOWN_SPECS)[number];
const isSpecKey = (k: string): k is SpecKey => (KNOWN_SPECS as readonly string[]).includes(k);

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/store/pc/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = findPart(slug);
  if (!p) return {};
  const appLocale = isAppLocale(locale) ? locale : "en";
  const t = await getTranslations({ locale: appLocale, namespace: "SectionProduct" });
  const store = await getTranslations({ locale: appLocale, namespace: "DaamStore" });
  const price = formatPKR(p.price);
  return {
    title: `${p.name} · ${price} | ${store("storeName")}`,
    description: p.available
      ? t("metaDesc", { name: p.name, price })
      : t("metaDescOut", { name: p.name }),
    alternates: {
      canonical: absoluteUrl(appLocale, partHref(p)),
      languages: { en: absoluteUrl("en", partHref(p)), ur: absoluteUrl("ur", partHref(p)) },
    },
  };
}

export default async function PartPage({ params }: PageProps<"/[locale]/store/pc/[slug]">) {
  const { locale, slug } = await params;
  const p = findPart(slug);
  if (!p) notFound();
  const appLocale = isAppLocale(locale) ? locale : "en";
  const t = await getTranslations("StorePc");
  const tp = await getTranslations("SectionProduct");
  const store = await getTranslations("DaamStore");
  const href = partHref(p);
  const photos = partGallery(p.slug);

  const specRows: [string, string][] = [
    [store("specBrand"), p.brand],
    [store("specModel"), p.name],
    [store("specCondition"), store("conditionNew")],
    ...p.specs.map(([k, v]): [string, string] => [isSpecKey(k) ? t(`spec.${k}`) : k, v]),
  ];

  const similar = similarItems(
    p,
    DAAM_PC_PARTS.filter((x) => x.category === p.category),
  ).map((s) => ({
    id: `pc-${s.slug}`,
    href: partHref(s),
    name: s.name,
    price: s.price,
    specs: partCardSpecs(s),
    image: partImage(s.slug),
  }));

  return (
    <SectionProductPage
      name={p.name}
      brand={p.brand}
      price={p.price}
      available={p.available}
      cartId={`pc-${p.slug}`}
      href={href}
      images={photos}
      renderIcon={(className) => <PartIcon category={p.category} className={className} />}
      crumbs={[
        { label: t("title"), href: "/store/pc" },
        {
          label: t(`cats.${p.category}`),
          href: p.category === "gpu" ? "/store/pc" : `/store/pc?cat=${p.category}`,
        },
      ]}
      tiles={partOverviewTiles(p)}
      specRows={specRows}
      specNote={t("specNote")}
      similarTitle={tp(`similar.${p.category}`)}
      similar={similar}
      jsonLd={productOfferJsonLd({
        name: p.name,
        brand: p.brand,
        url: absoluteUrl(appLocale, href),
        image: photos[0] ?? null,
        pricePkr: p.price,
        condition: "brand_new",
        offer: storeOfferState(p.available),
      })}
    />
  );
}
