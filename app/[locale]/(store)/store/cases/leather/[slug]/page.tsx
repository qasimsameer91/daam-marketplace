import { Ruler, ShieldCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { LeatherIcon } from "@/components/store/leather-icon";
import { LeatherPurchase } from "@/components/store/leather-purchase";
import { SectionProductPage } from "@/components/store/section-product-page";
import { formatPKR } from "@/lib/domain/pricing";
import { cardImage } from "@/lib/store/card-image";
import { isAppLocale } from "@/lib/i18n/routing";
import { daamListings } from "@/lib/mock/marketplace";
import { productOfferJsonLd } from "@/lib/seo/json-ld";
import {
  LEATHER_BRAND_NAMES,
  colourKey,
  daamPhoneHref,
  findLeatherCase,
  leatherAvailable,
  leatherBrands,
  leatherColours,
  leatherHref,
  leatherImages,
  leatherModelGroups,
  leatherPriceRange,
  listLeatherCases,
  type StoreLeatherCase,
} from "@/lib/store/leather-cases";
import { caseAngleView } from "@/lib/store/case-angles";
import { absoluteUrl } from "@/lib/site";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/store/cases/leather/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const c = findLeatherCase(slug);
  if (!c) return {};
  const appLocale = isAppLocale(locale) ? locale : "en";
  const t = await getTranslations({ locale: appLocale, namespace: "LeatherCases" });
  const store = await getTranslations({ locale: appLocale, namespace: "DaamStore" });
  const price = formatPKR(leatherPriceRange(c).min);
  return {
    title: `${c.name} · ${t("fromPrice", { price })} | ${store("storeName")}`,
    description: t("product.metaDesc", { name: c.name, price, count: c.fits.length }),
    alternates: {
      canonical: absoluteUrl(appLocale, leatherHref(c.slug)),
      languages: {
        en: absoluteUrl("en", leatherHref(c.slug)),
        ur: absoluteUrl("ur", leatherHref(c.slug)),
      },
    },
  };
}

/** Other cases of the same style first, then the rest. */
function similarCases(c: StoreLeatherCase): StoreLeatherCase[] {
  const rest = listLeatherCases().filter((x) => x.slug !== c.slug);
  return [...rest.filter((x) => x.style === c.style), ...rest.filter((x) => x.style !== c.style)]
    .filter((x) => leatherAvailable(x))
    .slice(0, 4);
}

export default async function LeatherCasePage({
  params,
}: PageProps<"/[locale]/store/cases/leather/[slug]">) {
  const { locale, slug } = await params;
  const c = findLeatherCase(slug);
  if (!c) notFound();
  const appLocale = isAppLocale(locale) ? locale : "en";
  const t = await getTranslations("LeatherCases");
  const store = await getTranslations("DaamStore");
  const href = leatherHref(c.slug);
  const photos = leatherImages(c.slug)?.gallery ?? [];
  const angles = await getTranslations("CaseAngles");
  // Leather styles aren't personalised, so their 08 shot is captioned as a detail close-up.
  const photoAlts = photos.map((src) => {
    const view = caseAngleView(src);
    if (!view) return null;
    const label = view === "name" ? angles("detail") : angles(`views.${view}`);
    return angles("photoAlt", { name: c.name, view: label });
  });
  const { min } = leatherPriceRange(c);
  const maker = c.maker ?? t("product.unbranded");
  const material = t(`opt.leather.${c.leather}`);
  const colours = leatherColours(c);
  const colourName = (col: string) => {
    const k = `opt.colour.${colourKey(col)}` as Parameters<typeof t.has>[0];
    return t.has(k) ? t(k) : col;
  };

  const phones = daamListings.map((l) => ({
    modelName: l.modelName,
    href: l.href,
    unavailable: Boolean(l.unavailable),
  }));
  const fits = c.fits.map((f) => ({
    key: f.key,
    model: f.model,
    colours: f.colours,
    price: f.price,
    available: f.available,
    phoneHref: daamPhoneHref(f.model, phones),
  }));

  const specRows: [string, string][] = [
    [t("spec.maker"), maker],
    [t("spec.material"), material],
    [t("spec.style"), t(`opt.style.${c.style}`)],
    [t("spec.colours"), colours.map(colourName).join(", ")],
    [
      t("spec.brands"),
      leatherBrands(c)
        .map((b) => LEATHER_BRAND_NAMES[b])
        .join(", "),
    ],
    [t("spec.fits"), t("fitsCount", { count: c.fits.length })],
    [store("specCondition"), t("product.badge")],
  ];

  const similar = similarCases(c).map((s) => ({
    id: `leather-${s.slug}`,
    href: leatherHref(s.slug),
    name: s.name,
    price: leatherPriceRange(s).min,
    specs: [t(`opt.style.${s.style}`), t(`opt.leather.${s.leather}`)],
    image: leatherImages(s.slug)?.hero ?? null,
  }));

  const modelGroups = leatherModelGroups(c.fits);
  const purchase = (
    <LeatherPurchase
      slug={c.slug}
      name={c.name}
      href={href}
      image={cardImage(photos[0])}
      fits={fits}
      modelGroups={modelGroups}
      priceFrom={min}
    />
  );

  return (
    <SectionProductPage
      name={c.name}
      brand={maker}
      price={min}
      available={leatherAvailable(c)}
      cartId={`leather-${c.slug}`}
      href={href}
      images={photos}
      imageAlts={photoAlts}
      renderIcon={(className) => <LeatherIcon style={c.style} className={className} />}
      crumbs={[
        { label: t("crumbCases"), href: "/store/cases" },
        { label: t("title"), href: "/store/cases/leather" },
      ]}
      tiles={[]}
      specRows={specRows}
      specNote={t("specNote")}
      similarTitle={t("product.similar")}
      similar={similar}
      badgeLabel={t("product.badge")}
      trust={[
        { icon: ShieldCheck, label: t(`trust.material.${c.leather}`) },
        { icon: Ruler, label: t("trust.fit") },
        { icon: Truck, label: t("trust.delivery") },
      ]}
      buy={
        <Suspense fallback={<div aria-hidden className="min-h-48 rounded-[10px] bg-sand" />}>
          {purchase}
        </Suspense>
      }
      jsonLd={productOfferJsonLd({
        name: c.name,
        brand: maker,
        url: absoluteUrl(appLocale, href),
        image: photos[0] ?? null,
        pricePkr: min,
        condition: "brand_new",
        sold: !leatherAvailable(c),
      })}
    />
  );
}
