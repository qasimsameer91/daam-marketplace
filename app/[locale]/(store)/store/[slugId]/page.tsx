import { BadgeCheck, ChevronRight, PackageCheck, ShieldCheck, Smartphone } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ListingGallery } from "@/components/listing/listing-gallery";
import { JsonLd } from "@/components/seo/json-ld";
import { BuyerFaq, storePhoneFaqItems } from "@/components/seo/buyer-faq";
import { CardPhoto } from "@/components/store/card-photo";
import { CardSpecLine } from "@/components/store/card-spec-line";
import { StoreOverview } from "@/components/store/store-overview";
import { StorePurchase } from "@/components/store/store-purchase";
import { StoreViewBeacon } from "@/components/store/store-view-beacon";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import { isAppLocale } from "@/lib/i18n/routing";
import { brands, daamListings, findStorePhone, moreFromStore } from "@/lib/mock/marketplace";
import { breadcrumbJsonLd, productOfferJsonLd } from "@/lib/seo/json-ld";
import { storeOfferState } from "@/lib/store/checkout";
import { pageMetadata } from "@/lib/seo/metadata";
import { storeColumn, storeStagger } from "@/lib/store/motion";
import { DAAM_STORE_SPECS, type StoreSpecs } from "@/lib/mock/daam-store-specs";
import { DAAM_STORE_VARIANTS } from "@/lib/mock/daam-store-variants";
import { cardImage } from "@/lib/store/card-image";
import { cardSpecsFor } from "@/lib/store/card-specs";
import { variantOptions } from "@/lib/store/variants";
import { absoluteUrl } from "@/lib/site";

const SHOTS = ["hero", "camera", "profile", "pedestal"] as const;

type SpecKey = Exclude<keyof StoreSpecs, "source">;

const SPEC_GROUPS: {
  group: "performance" | "display" | "camera" | "battery" | "connectivity" | "body" | "warranty";
  keys: SpecKey[];
}[] = [
  { group: "performance", keys: ["os", "chipset", "cpu", "gpu", "ram", "storage"] },
  { group: "display", keys: ["display"] },
  { group: "camera", keys: ["main_camera", "front_camera"] },
  { group: "battery", keys: ["battery", "charging"] },
  { group: "connectivity", keys: ["sim", "network", "wifi", "bluetooth", "nfc"] },
  { group: "body", keys: ["fingerprint", "dimensions", "weight", "colors", "launch_date"] },
  { group: "warranty", keys: ["warranty"] },
];

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/store/[slugId]">): Promise<Metadata> {
  const [{ slugId }, locale, t] = await Promise.all([
    params,
    getLocale(),
    getTranslations("DaamStore"),
  ]);
  const phone = findStorePhone(slugId);
  if (!phone) return {};
  const price = phone.comingSoon && phone.pricePkr === 0 ? "" : ` · ${formatPKR(phone.pricePkr)}`;
  return pageMetadata({
    locale,
    path: phone.href,
    title:
      locale === "ur"
        ? `${phone.modelName} پاکستان میں قیمت${price} | ${t("storeName")}`
        : `${phone.modelName} Price in Pakistan${price} | ${t("storeName")}`,
    description:
      locale === "ur"
        ? `${phone.modelName} پاکفون اسٹور پر — نئی سیل بند، پی ٹی اے منظور شدہ، روپے میں قیمت کے ساتھ۔`
        : `${phone.modelName} at Pakfon Store — sealed, PTA approved, price in Rs.`,
    image: phone.gallery?.[0] ?? phone.imageUrl ?? null,
  });
}

export default async function StoreProductPage({ params }: PageProps<"/[locale]/store/[slugId]">) {
  const { slugId } = await params;
  const phone = findStorePhone(slugId);
  if (!phone) notFound();

  const locale = await getLocale();
  const appLocale = isAppLocale(locale) ? locale : "en";
  const t = await getTranslations("DaamStore");
  const ap = await getTranslations("Ap");
  const brandName = brands.find((b) => b.slug === phone.brand)?.name ?? phone.brand;
  const priceUnknown = phone.comingSoon === true && phone.pricePkr === 0;
  const available = !phone.unavailable;
  const photos = phone.gallery ?? (phone.imageUrl ? [phone.imageUrl] : []);
  const images =
    photos.length > 0
      ? photos.map((src, i) => ({
          src,
          alt: `${phone.modelName} · ${t(`shot.${SHOTS[i] ?? "hero"}`)}`,
        }))
      : [{ src: "/phone-preview.svg", alt: phone.modelName }];
  const more = moreFromStore(phone, 8);
  const full = DAAM_STORE_SPECS[phone.modelName];
  const optionData = DAAM_STORE_VARIANTS[phone.modelName];
  const colors = optionData?.colors ?? [];
  // A variant that is its own listing links there only when that listing can be bought.
  const variants = variantOptions(optionData, (name) => {
    const sibling = daamListings.find((l) => l.modelName === name);
    return sibling && !sibling.unavailable && sibling.pricePkr > 0 ? sibling.href : null;
  });

  const faq = await storePhoneFaqItems({
    name: phone.modelName,
    pricePkr: phone.pricePkr,
    priceUnknown,
    orderable: storeOfferState(available) === "in_stock",
    specs: full,
  });

  const highlights = [
    { icon: PackageCheck, label: t("hlSealed") },
    { icon: BadgeCheck, label: t("hlPta") },
    { icon: ShieldCheck, label: t("hlSoldByDaam") },
  ];
  const specs: [string, string][] = [
    [t("specBrand"), brandName],
    [t("specModel"), phone.modelName],
    [t("specCondition"), t("conditionNew")],
    [t("specPta"), t("ptaApproved")],
    [t("specNetwork"), t("factoryUnlocked")],
  ];

  return (
    <div className="ap ap-pdp">
      {/* Brand-site product bar: name on the left, sections and Buy on the right. */}
      <div className="ap-subnav">
        <div className="ap-subnav-in mx-auto w-full max-w-[1440px] px-5 md:px-8 lg:px-10">
          <span className="ap-subnav-name">{phone.modelName}</span>
          <nav aria-label={phone.modelName} className="ap-subnav-links">
            <a href="#overview">{ap("pdpOverview")}</a>
            <a href="#store-specs">{ap("pdpSpecs")}</a>
            <a href="#buy" className="ap-btn ap-btn-sm">
              {ap("pdpBuy")}
            </a>
          </nav>
        </div>
      </div>
      <main className="mx-auto w-full max-w-[1440px] px-5 pt-6 pb-16 md:px-8 lg:px-10">
        <JsonLd
          data={breadcrumbJsonLd([
            { name: "Pakfon", url: absoluteUrl(appLocale, "/") },
            { name: t("storeName"), url: absoluteUrl(appLocale, "/store") },
            { name: phone.modelName, url: absoluteUrl(appLocale, phone.href) },
          ])}
        />
        <JsonLd
          data={productOfferJsonLd({
            name: phone.modelName,
            brand: brandName,
            url: absoluteUrl(appLocale, phone.href),
            image: photos[0] ?? null,
            pricePkr: phone.pricePkr,
            condition: "brand_new",
            offer: storeOfferState(available),
          })}
        />
        <StoreViewBeacon slug={phone.slug} />

        <nav aria-label={t("breadcrumb")} className="mb-5 text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1">
            <li>
              <Link
                href="/store"
                className="inline-flex min-h-11 items-center hover:text-foreground"
              >
                {t("storeName")}
              </Link>
            </li>
            <ChevronRight aria-hidden className="size-4 rtl:rotate-180" />
            <li>
              <Link
                href={`/phones/${phone.brand}`}
                className="inline-flex min-h-11 items-center hover:text-foreground"
              >
                {brandName}
              </Link>
            </li>
          </ol>
        </nav>

        <div
          id="overview"
          data-signature-card
          className="grid gap-8 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12"
        >
          <div data-signature-image className="min-w-0">
            <ListingGallery images={images} title={phone.modelName} />
          </div>

          <div
            id="buy"
            style={storeStagger(1)}
            className="ap-buybox store-in flex flex-col gap-5 self-start border border-border bg-white p-5 md:p-7"
          >
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 border-[1.5px] border-border bg-lime px-2 py-[3px] text-[12px] font-bold text-ink">
                <PackageCheck aria-hidden className="size-[14px]" />
                {t("boxPackedNew")}
              </span>
              <span className="inline-flex items-center gap-1 border-[1.5px] border-border px-2 py-[3px] text-[12px] font-bold">
                <Smartphone aria-hidden className="size-[14px]" />
                {brandName}
              </span>
            </div>
            <h1 className="font-display text-[clamp(28px,3.6vw,46px)] leading-[0.98] font-extrabold tracking-[-1.2px] rtl:leading-[1.3]">
              {phone.modelName}
            </h1>
            <StorePurchase
              item={{
                id: phone.id,
                name: phone.modelName,
                price: phone.pricePkr,
                image: cardImage(phone.imageUrl),
                href: phone.href,
              }}
              available={available}
              comingSoon={phone.comingSoon === true}
              priceUnknown={priceUnknown}
              colors={colors}
              variants={variants}
            />

            <div className="flex flex-wrap gap-x-5 gap-y-1">
              <Link
                href="/pta-guide"
                prefetch={false}
                className="inline-flex min-h-11 items-center text-[14px] font-semibold underline underline-offset-4 hover:text-foreground"
              >
                {t("ptaApproved")} — PTA guide
              </Link>
              <Link
                href={`/phones/${phone.brand}`}
                prefetch={false}
                className="inline-flex min-h-11 items-center text-[14px] font-semibold underline underline-offset-4 hover:text-foreground"
              >
                {brandName} phones
              </Link>
            </div>

            <ul className="flex flex-col gap-3 border-t border-border pt-5">
              {highlights.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-3 text-[15px] font-semibold">
                  <Icon aria-hidden className="size-5 shrink-0" />
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <StoreOverview name={phone.modelName} specs={full} locale={appLocale} />

        <section
          aria-labelledby="store-specs"
          className="mt-12 max-w-4xl border border-border bg-white p-6"
        >
          <h2 id="store-specs" className="mb-4 font-display text-xl font-extrabold">
            {t("specsTitle")}
          </h2>
          <dl className="divide-y divide-border">
            {specs.map(([k, v]) => (
              <div
                key={k}
                className="grid grid-cols-[minmax(110px,35%)_1fr] gap-4 py-3 text-[15px]"
              >
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="font-semibold break-words">{v}</dd>
              </div>
            ))}
          </dl>
          {full ? (
            <>
              {SPEC_GROUPS.map(({ group, keys }) => {
                const rows = keys.filter((k) => full[k]);
                if (rows.length === 0) return null;
                return (
                  <div key={group} className="mt-6">
                    <h3 className="border-b border-border pb-2 font-display text-[16px] font-extrabold">
                      {t(`specGroups.${group}`)}
                    </h3>
                    <dl className="divide-y divide-border">
                      {rows.map((k) => (
                        <div
                          key={k}
                          className="grid grid-cols-[minmax(110px,35%)_1fr] gap-4 py-3 text-[15px]"
                        >
                          <dt className="text-muted-foreground">{t(`specLabels.${k}`)}</dt>
                          <dd className="font-mono text-[14px] font-semibold break-words">
                            {full[k]}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                );
              })}
            </>
          ) : (
            <p className="mt-4 text-[13px] text-muted-foreground">{t("specsPending")}</p>
          )}
        </section>

        <BuyerFaq items={faq} />

        {more.length > 0 ? (
          <section aria-labelledby="store-more" className="ap-pdp-more mt-14">
            <h2
              id="store-more"
              className="mb-5 font-display text-2xl font-extrabold tracking-[-0.6px]"
            >
              {t("moreFromStore")}
            </h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {more.map((p, i) => {
                const photo = cardImage(p.imageUrl);
                return (
                  <Link
                    key={p.id}
                    href={p.href}
                    prefetch={false}
                    style={storeColumn(i)}
                    className="store-scroll-in store-lift flex flex-col border border-border bg-white outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden border-b border-border bg-sand">
                      {photo ? (
                        <CardPhoto
                          src={photo}
                          alt={p.modelName}
                          loading="lazy"
                          sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                          className="store-photo object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="p-3">
                      <div className="truncate font-display text-[15px] font-bold">
                        {p.modelName}
                      </div>
                      <CardSpecLine specs={cardSpecsFor(p.modelName)} className="mt-0.5" />
                      <span className="mt-1 inline-block bg-lime px-[6px] py-[2px] font-mono text-[14px] font-bold">
                        {p.comingSoon && p.pricePkr === 0 ? t("priceSoon") : formatPKR(p.pricePkr)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
}
