import { Laptop } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { SectionProductPage } from "@/components/store/section-product-page";
import { formatPKR } from "@/lib/domain/pricing";
import { isAppLocale } from "@/lib/i18n/routing";
import { DAAM_LAPTOPS } from "@/lib/mock/daam-laptops";
import { productOfferJsonLd } from "@/lib/seo/json-ld";
import { storeOfferState } from "@/lib/store/checkout";
import { BRAND_NAMES, findLaptop, laptopHref } from "@/lib/store/laptops";
import { laptopCardSpecs } from "@/lib/store/section-facets";
import { laptopOverviewTiles } from "@/lib/store/section-overview";
import { laptopGallery, laptopImage } from "@/lib/store/section-images";
import { similarItems } from "@/lib/store/similar-items";
import { absoluteUrl } from "@/lib/site";

const SPEC_KEYS = ["processor", "ram", "storage", "display", "gpu", "os", "weight"] as const;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/store/laptops/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const l = findLaptop(slug);
  if (!l) return {};
  const appLocale = isAppLocale(locale) ? locale : "en";
  const t = await getTranslations({ locale: appLocale, namespace: "SectionProduct" });
  const store = await getTranslations({ locale: appLocale, namespace: "DaamStore" });
  const price = formatPKR(l.price);
  return {
    title: `${l.name} · ${price} | ${store("storeName")}`,
    description: l.available
      ? t("metaDesc", { name: l.name, price })
      : t("metaDescOut", { name: l.name }),
    alternates: {
      canonical: absoluteUrl(appLocale, laptopHref(l)),
      languages: { en: absoluteUrl("en", laptopHref(l)), ur: absoluteUrl("ur", laptopHref(l)) },
    },
  };
}

export default async function LaptopPage({ params }: PageProps<"/[locale]/store/laptops/[slug]">) {
  const { locale, slug } = await params;
  const l = findLaptop(slug);
  if (!l) notFound();
  const appLocale = isAppLocale(locale) ? locale : "en";
  const t = await getTranslations("StoreLaptops");
  const tp = await getTranslations("SectionProduct");
  const store = await getTranslations("DaamStore");
  const brand = BRAND_NAMES[l.brand] ?? l.brand;
  const href = laptopHref(l);
  const photos = laptopGallery(l.slug);

  const specRows: [string, string][] = [
    [store("specBrand"), brand],
    [store("specModel"), l.name],
    [store("specCondition"), store("conditionNew")],
    ...SPEC_KEYS.filter((k) => l[k]).map((k): [string, string] => [t(`spec.${k}`), l[k]!]),
  ];
  if (l.colours.length > 0) specRows.push([t("spec.colours"), l.colours.join(", ")]);

  const similar = similarItems(l, DAAM_LAPTOPS).map((s) => ({
    id: `laptop-${s.slug}`,
    href: laptopHref(s),
    name: s.name,
    price: s.price,
    specs: laptopCardSpecs(s),
    image: laptopImage(s.slug),
  }));

  return (
    <SectionProductPage
      name={l.name}
      brand={brand}
      price={l.price}
      available={l.available}
      cartId={`laptop-${l.slug}`}
      href={href}
      images={photos}
      renderIcon={(className) => <Laptop aria-hidden className={className} strokeWidth={1.1} />}
      crumbs={[
        { label: t("title"), href: "/store/laptops" },
        { label: brand, href: `/store/laptops?brand=${l.brand}` },
      ]}
      tiles={laptopOverviewTiles(l)}
      specRows={specRows}
      specNote={t("specNote")}
      similarTitle={tp("similar.laptops")}
      similar={similar}
      jsonLd={productOfferJsonLd({
        name: l.name,
        brand,
        url: absoluteUrl(appLocale, href),
        image: photos[0] ?? null,
        pricePkr: l.price,
        condition: "brand_new",
        offer: storeOfferState(l.available),
      })}
    />
  );
}
