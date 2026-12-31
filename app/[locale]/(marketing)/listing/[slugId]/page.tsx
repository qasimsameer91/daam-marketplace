import { ChevronRight, Clock, Eye, Fingerprint, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { BatteryPill } from "@/components/daam/battery-pill";
import { ConditionChip } from "@/components/daam/condition-chip";
import { DaamMeter } from "@/components/daam/daam-meter";
import { ListingCard } from "@/components/daam/listing-card";
import { SafetyCard } from "@/components/daam/safety-card";
import { ContactActions } from "@/components/listing/contact-actions";
import { CpidBanner } from "@/components/listing/cpid-banner";
import { ListingGallery } from "@/components/listing/listing-gallery";
import { ListingViewBeacon } from "@/components/listing/listing-view-beacon";
import { MakeOffer } from "@/components/listing/make-offer";
import { PtaSection } from "@/components/listing/pta-section";
import { ReportListingDialog } from "@/components/listing/report-listing-dialog";
import { SellerCard } from "@/components/listing/seller-card";
import { SpecTable } from "@/components/listing/spec-table";
import { JsonLd } from "@/components/seo/json-ld";
import { getSeedContentBlocks } from "@/lib/content/seed-content-blocks";
import { canTakeOffers } from "@/lib/domain/offer";
import { formatPKR } from "@/lib/domain/pricing";
import { requiresCpidBanner } from "@/lib/domain/pta";
import { Link, redirect } from "@/lib/i18n/navigation";
import { isAppLocale } from "@/lib/i18n/routing";
import { listingThreadId } from "@/lib/listings/offer-thread";
import {
  brands,
  cities,
  findListingBySlugId,
  findStorePhone,
  mockNow,
  similarListings,
  type MockListing,
} from "@/lib/mock/marketplace";
import { findProfile, findShop } from "@/lib/mock/people";
import { breadcrumbJsonLd, productOfferJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { absoluteUrl } from "@/lib/site";
import { LISTING_VIEW_BEACON_ENABLED } from "@/lib/stats/listing-beacon";
import { Suspense } from "react";
import { CampaignBanner } from "@/components/marketplace/campaign-placement";
import { browseScrollReveal, browseStagger } from "@/lib/browse/motion";

const MEETUP_KEYS = [
  "public_place",
  "daylight",
  "bring_someone",
  "check_imei",
  "test_phone",
  "no_advance",
  "verified_shops",
] as const;
const CHECK_STEPS = [1, 2, 3, 4, 5] as const;

function cityLabel(t: Awaited<ReturnType<typeof getTranslations<"Market">>>, listing: MockListing) {
  const known = cities.find((c) => c === listing.citySlug);
  return known ? t(`cities.${known}`) : listing.city;
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/listing/[slugId]">): Promise<Metadata> {
  const [{ slugId }, locale] = await Promise.all([params, getLocale()]);
  const listing = findListingBySlugId(slugId);
  if (!listing) return {};
  const title =
    listing.comingSoon && listing.pricePkr === 0
      ? `${listing.modelName} ${listing.variantLabel} | Pakfon`
      : `${listing.modelName} ${listing.variantLabel} · ${formatPKR(listing.pricePkr)} | Pakfon`;
  return pageMetadata({
    locale,
    path: listing.href,
    title,
    description:
      locale === "ur"
        ? `${listing.modelName} ${listing.variantLabel} پاکستان میں برائے فروخت — پی ٹی اے اسٹیٹس اور اصل حالت پاکفون پر دیکھیں۔`
        : `${listing.modelName} ${listing.variantLabel} for sale in Pakistan — see PTA status and real condition on Pakfon.`,
    image: listing.gallery?.[0] ?? listing.imageUrl ?? null,
  });
}

export default async function ListingPage({ params }: PageProps<"/[locale]/listing/[slugId]">) {
  const { slugId } = await params;
  const listing = findListingBySlugId(slugId);
  const locale = await getLocale();
  if (!listing) {
    // Old links to Pakfon Store phones now live under /store.
    const storePhone = findStorePhone(slugId);
    if (storePhone) redirect({ href: storePhone.href, locale });
    notFound();
  }

  const appLocale = isAppLocale(locale) ? locale : "en";
  const [t, market, card, format, copy, store] = await Promise.all([
    getTranslations("Listing"),
    getTranslations("Market"),
    getTranslations("ListingCard"),
    getFormatter(),
    getSeedContentBlocks(appLocale),
    getTranslations("DaamStore"),
  ]);
  const priceUnknown = listing.comingSoon === true && listing.pricePkr === 0;

  const profile = findProfile(listing.sellerUsername);
  const shop = listing.shopSlug ? (findShop(listing.shopSlug) ?? null) : null;
  const brandName = brands.find((b) => b.slug === listing.brand)?.name ?? listing.brand;
  const cityName = cityLabel(market, listing);
  const title = `${listing.modelName} · ${listing.variantLabel}`;
  const d = listing.detail;
  // Marketplace listings only: Daam Store phones have one fixed price and never take offers.
  const offersOn =
    !listing.soldByDaam &&
    !listing.comingSoon &&
    !listing.unavailable &&
    canTakeOffers(listing.pricePkr);
  const offerProps = {
    threadId: listingThreadId(listing.shortId),
    model: `${listing.modelName} ${listing.variantLabel}`,
    askingPkr: listing.pricePkr,
    negotiable: d.isNegotiable,
    chatEnabled: d.contact.chat,
  };
  const images = Array.from({ length: Math.max(d.imageCount, 1) }, (_, i) => ({
    src: listing.gallery?.[i] ?? listing.imageUrl ?? "/phone-preview.svg",
    alt: listing.isDemo
      ? card("illustrativeImage")
      : `${title} (${t("gallery.photo", { n: i + 1, total: d.imageCount })})`,
  }));

  return (
    <main
      className={`ap ap-pdp ap-listing mx-auto w-full max-w-7xl px-4 pt-6 md:px-6 md:pb-16 lg:px-8 ${offersOn ? "pb-52" : "pb-36"}`}
    >
      {LISTING_VIEW_BEACON_ENABLED ? <ListingViewBeacon shortId={listing.shortId} /> : null}
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Pakfon", url: absoluteUrl(appLocale, "/") },
          { name: market("allPhones"), url: absoluteUrl(appLocale, "/phones") },
          { name: brandName, url: absoluteUrl(appLocale, `/phones/${listing.brand}`) },
          { name: title, url: absoluteUrl(appLocale, listing.href) },
        ])}
      />
      <JsonLd
        data={productOfferJsonLd({
          name: `${listing.modelName} ${listing.variantLabel}`,
          brand: brandName,
          url: absoluteUrl(appLocale, listing.href),
          image: null,
          pricePkr: listing.pricePkr,
          condition: listing.condition,
          // Sample listings can't be bought; a real seller's live listing is an in-stock offer.
          offer: listing.isDemo || listing.unavailable ? "not_orderable" : "in_stock",
        })}
      />

      <nav aria-label={t("breadcrumb")} className="mb-5 text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link
              href="/phones"
              className="inline-flex min-h-11 items-center hover:text-foreground"
            >
              {market("allPhones")}
            </Link>
          </li>
          <ChevronRight aria-hidden className="size-4 rtl:rotate-180" />
          <li>
            <Link
              href={`/phones/${listing.brand}`}
              className="inline-flex min-h-11 items-center hover:text-foreground"
            >
              {brandName}
            </Link>
          </li>
          <ChevronRight aria-hidden className="size-4 rtl:rotate-180" />
          <li>
            <Link
              href={`/phones/${listing.brand}/${listing.model}`}
              className="inline-flex min-h-11 items-center hover:text-foreground"
            >
              {listing.modelName}
            </Link>
          </li>
        </ol>
      </nav>

      <p className="mb-5 rounded-xl border border-border bg-sand/50 px-4 py-3 text-xs text-muted-foreground">
        {market("demo")}
      </p>
      <div className="grid gap-8 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12">
        <ListingGallery images={images} title={title} />

        <div
          style={browseStagger(1)}
          className="browse-in ap-buybox flex flex-col gap-5 self-start p-5 md:p-7"
        >
          {requiresCpidBanner(listing.ptaStatus) ? (
            <CpidBanner body={copy.get("cpid.banner") ?? ""} />
          ) : null}

          <div className="flex flex-col gap-3">
            <div>
              <h1 className="font-semibold tracking-[-0.03em] rtl:leading-[1.3]">
                {listing.modelName}
              </h1>
              <div className="mt-1 text-lg font-semibold text-body">{listing.variantLabel}</div>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span data-signature-price className="browse-price-swing text-ink">
                {priceUnknown ? store("priceSoon") : formatPKR(listing.pricePkr)}
              </span>
              {listing.comingSoon ? (
                <span className="inline-flex items-center gap-1 border border-dashed border-border bg-sand px-3 py-[5px] text-sm font-bold text-ink">
                  <Clock aria-hidden className="size-4" />
                  {store("availableSoon")}
                </span>
              ) : null}
              <DaamMeter band={listing.daamBand} size="md" range={d.daamRange} showUnknown />
            </div>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <MapPin aria-hidden className="size-4" />
                {listing.area ? card("location", { area: listing.area, city: cityName }) : cityName}
              </span>
              <span>
                {t("listed", { time: format.relativeTime(new Date(listing.publishedAt), mockNow) })}
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye aria-hidden className="size-4" />
                {t("views", { count: d.viewCount })}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <ConditionChip condition={listing.condition} size="md" />
            {listing.batteryHealth !== null ? (
              <BatteryPill health={listing.batteryHealth} size="md" />
            ) : null}
          </div>

          <PtaSection
            status={listing.ptaStatus}
            lock={listing.networkLock}
            regType={d.ptaRegType}
            checkSource={d.ptaCheckSource}
            checkedAt={d.ptaCheckedAt}
            now={mockNow}
            copy={copy}
          />

          <p className="flex items-start gap-2 text-sm">
            <Fingerprint aria-hidden className="mt-0.5 size-4 shrink-0" />
            <span>
              <span className="font-medium">{t("imeiOnFile")}</span>{" "}
              <bdi dir="ltr" className="font-mono">
                ••••{d.imeiLast4}
              </bdi>
              <span className="block text-muted-foreground">{t("imeiNote")}</span>
            </span>
          </p>

          <div className="hidden flex-col gap-2 md:flex">
            <h2 className="text-sm font-semibold">{t("contactTitle")}</h2>
            <ContactActions contact={d.contact} />
            {offersOn ? <MakeOffer {...offerProps} /> : null}
          </div>
          <ReportListingDialog />
        </div>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-8">
          <section
            aria-labelledby="desc-title"
            className="browse-scroll-in flex flex-col gap-3 rounded-card border border-border bg-surface p-6"
          >
            <h2 id="desc-title" className="text-xl font-semibold">
              {t("description")}
            </h2>
            <p className="text-xs text-muted-foreground">{t("descriptionNote")}</p>
            {/* Plain text only: user content is never rendered as HTML. */}
            <p className="text-base whitespace-pre-line">{d.description}</p>
          </section>
          <section
            aria-labelledby="spec-title"
            className="browse-scroll-in flex flex-col gap-3 rounded-card border border-border bg-surface p-6"
          >
            <h2 id="spec-title" className="text-xl font-semibold">
              {t("specs")}
            </h2>
            <SpecTable listing={listing} brandName={brandName} />
          </section>
        </div>

        <aside className="browse-scroll-in flex flex-col gap-6">
          {profile ? <SellerCard profile={profile} shop={shop} cityName={cityName} /> : null}
          <SafetyCard
            title={t("checkTitle")}
            intro={copy.get("check_before_pay.intro")}
            tips={CHECK_STEPS.map((n) => copy.get(`check_before_pay.step_${n}`) ?? "")}
          />
          <SafetyCard
            title={t("safetyTitle")}
            tips={MEETUP_KEYS.map((k) => copy.get(`safety.meetup.${k}`) ?? "")}
          />
        </aside>
      </div>

      <Suspense fallback={null}>
        <CampaignBanner placement="listing_page" locale={locale} />
      </Suspense>
      <section aria-labelledby="similar-title" className="mt-14">
        <h2 id="similar-title" className="mb-5 text-2xl font-semibold tracking-display">
          {t("similar")}
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {similarListings(listing).map((l, index) => {
            const known = cities.find((c) => c === l.citySlug);
            const reveal = browseScrollReveal(index);
            return (
              <ListingCard
                key={l.id}
                className={reveal.className}
                style={reveal.style}
                listing={{ ...l, city: known ? market(`cities.${known}`) : l.city }}
                now={mockNow}
              />
            );
          })}
        </div>
      </section>

      <ContactActions
        contact={d.contact}
        variant="bar"
        offer={offersOn ? <MakeOffer {...offerProps} variant="bar" /> : undefined}
      />
    </main>
  );
}
