import {
  BadgeCheck,
  ChevronRight,
  Cpu,
  Grid2x2,
  Laptop,
  PackageCheck,
  Search,
  ShieldCheck,
  Stethoscope,
  Tag,
  Tags,
} from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/seo/metadata";

import { CatalogImage } from "@/components/daam/catalog-image";
import { MarketListingCard, type MarketCard } from "@/components/daam/market-listing-card";
import { ApShell } from "@/components/landing/ap-shell";
import { HeroCarousel } from "@/components/marketplace/hero-carousel";
import { stripArrow } from "@/components/marketplace/strip-arrow";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import { getLandingProps, RENDER_BASE } from "@/lib/landing/data";
import { getRealListings } from "@/lib/data/public-listings";
import { mergeRealFirst } from "@/lib/listings/public-listing-map";
import { listings } from "@/lib/mock/marketplace";

const CITY_LABEL: Record<string, string> = {
  lahore: "Lahore",
  karachi: "Karachi",
  islamabad: "Islamabad",
  faisalabad: "Faisalabad",
  rawalpindi: "Rawalpindi",
};

export async function generateMetadata(): Promise<Metadata> {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Metadata")]);
  return pageMetadata({ locale, path: "/", title: t("title"), description: t("description") });
}

/**
 * Marketplace home in the landing page's flow: title and a row of doors, a full-bleed scene with
 * search, fresh listings in a band, the dark Three.js Phone Doctor scene, two scene cards, Pakfon's
 * own campaigns, brand tiles and a closing call. Every link and listing works as before.
 */
export default async function HomePage() {
  const t = await getTranslations("DaamHome");
  const cond = await getTranslations("Condition");
  const sec = await getTranslations("Sections");

  const locale = await getLocale();
  const [pta, real] = await Promise.all([getTranslations("Pta"), getRealListings(locale, 8)]);
  // Fresh listings: real sellers' approved listings first, then samples (labelled "Sample").
  const cards: MarketCard[] = mergeRealFirst(real.listings, listings)
    .slice(0, 8)
    .map((l) => {
      const approved = l.ptaStatus === "pta_approved";
      const isNew = l.box && l.condition === "like_new";
      if (!l.isDemo) {
        return {
          id: l.id,
          href: l.href,
          name: l.modelName,
          storage: l.variantLabel,
          price: formatPKR(l.pricePkr),
          city: l.city,
          condition: cond(l.condition),
          badge: l.condition === "brand_new" ? t("badgeNew") : t("badgeUsed"),
          pta: pta(`status.${l.ptaStatus}`),
          ptaApproved: approved,
          battery: l.batteryHealth !== null ? `${l.batteryHealth}%` : null,
          imageUrl: l.imageUrl,
          sample: false,
        };
      }
      return {
        id: l.id,
        href: l.href,
        name: `${l.modelName}`,
        storage: `${l.storage} GB`,
        price: formatPKR(l.pricePkr),
        city: CITY_LABEL[l.citySlug] ?? l.city,
        condition: isNew
          ? t("condNew")
          : l.condition === "like_new"
            ? t("condVeryGood")
            : t("condGood"),
        badge: isNew ? t("badgeNew") : t("badgeUsed"),
        pta: approved ? t("ptaApproved") : t("nonPta"),
        ptaApproved: approved,
        battery: l.batteryHealth ? `${l.batteryHealth}%` : "100%",
        sample: true,
      };
    });
  const cities = new Set(listings.map((l) => l.citySlug)).size;
  const { brands } = getLandingProps();

  const doors = [
    { href: "/phones", label: t("mRowAll"), Icon: Grid2x2 },
    { href: "/store/laptops", label: sec("laptops"), Icon: Laptop },
    { href: "/store/pc", label: sec("pc"), Icon: Cpu },
    { href: "/store", label: t("mRowNew"), Icon: PackageCheck },
    { href: "/sell", label: t("mRowSell"), Icon: Tag },
    { href: "/phone-doctor", label: t("mRowDoctor"), Icon: Stethoscope },
    { href: "/brands", label: t("mRowBrands"), Icon: Tags },
    { href: "/pta-guide", label: t("mRowPta"), Icon: BadgeCheck },
    { href: "/safety", label: t("mRowSafety"), Icon: ShieldCheck },
  ] as const;

  const scenes = [
    {
      href: "/safety",
      image: `${RENDER_BASE}market/market-check.png`,
      title: t("mCheckTitle"),
      sub: t("mCheckSub"),
      cta: t("mCheckCta"),
    },
    {
      href: "/sell",
      image: `${RENDER_BASE}market/sell.png`,
      title: t("mSellTitle"),
      sub: t("sellerBody"),
      cta: stripArrow(t("startSelling")),
    },
  ];

  return (
    <ApShell className="ap-market">
      <main>
        {/* TITLE + DOORS */}
        <header className="ap-wrap ap-head">
          <h1 className="ap-title">{t("mTitle")}</h1>
          <ul className="ap-models" aria-label={t("mTitle")}>
            {doors.map(({ href, label, Icon }) => (
              <li key={href}>
                <Link href={href} prefetch={false} className="ap-model">
                  <span className="ap-model-img ap-model-icon">
                    <Icon aria-hidden strokeWidth={1.6} />
                  </span>
                  <span>{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </header>

        {/* HERO SCENE WITH SEARCH */}
        <section className="ap-wrap" aria-labelledby="ap-m-hero">
          <div className="ap-scene">
            <CatalogImage
              src={`${RENDER_BASE}market/market-hero.png`}
              alt=""
              fill
              priority
              sizes="(max-width: 760px) 100vw, 1260px"
              className="ap-scene-img object-cover"
            />
            <div className="ap-scene-copy">
              <h2 id="ap-m-hero" className="ap-h2">
                {t("mHeroA")} <span className="ap-grey">{t("mHeroB")}</span>
              </h2>
              <p className="ap-lead">{t("mHeroSub")}</p>
              <form action="/phones" method="get" role="search" className="ap-search">
                <Search aria-hidden className="ap-search-icon" />
                <input
                  name="q"
                  placeholder={t("searchPlaceholder")}
                  aria-label={t("searchPlaceholder")}
                  autoComplete="off"
                />
                <button type="submit" className="ap-btn ap-btn-sm">
                  {t("findPhones")}
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* FRESH LISTINGS */}
        <section className="ap-band" aria-labelledby="ap-m-fresh">
          <div className="ap-wrap">
            <div className="ap-row-head">
              <h2 id="ap-m-fresh" className="ap-h2 ap-rise">
                {t("fresh")}
              </h2>
              <Link href="/phones" prefetch={false} className="ap-link">
                {stripArrow(t("viewAll"))}
                <ChevronRight aria-hidden className="ap-chev rtl:rotate-180" />
              </Link>
            </div>
            <div className="ap-mcards ap-stagger">
              {cards.map((card) => (
                <MarketListingCard key={card.id} card={card} />
              ))}
            </div>
          </div>
        </section>

        {/* DARK PHONE DOCTOR SCENE */}
        {/* data-doctor-scene: the floating Phone Doctor button steps aside while this is on screen. */}
        <section className="ap-dark" aria-labelledby="ap-m-dark" data-doctor-scene>
          <canvas className="ap-beam" aria-hidden />
          <div className="ap-beam-css" aria-hidden />
          <div className="ap-dark-phone" aria-hidden>
            <CatalogImage
              src={`${RENDER_BASE}galaxy-s24-ultra/back-3q-v2.png`}
              alt=""
              fill
              sizes="(max-width: 760px) 80vw, 40vw"
              className="object-contain"
            />
          </div>
          <div className="ap-wrap ap-dark-copy">
            <p className="ap-dark-name">{t("mDarkName")}</p>
            <h2 id="ap-m-dark" className="ap-dark-h ap-rise">
              {t("mDarkLine")}
            </h2>
            <dl className="ap-stats">
              <div>
                <dt>{t("mStatListings")}</dt>
                <dd>{listings.length.toLocaleString("en-US")}</dd>
              </div>
              <div>
                <dt>{t("mStatCities")}</dt>
                <dd>{cities}</dd>
              </div>
              <div>
                <dt>{t("mStatFree")}</dt>
                <dd>{t("mFree")}</dd>
              </div>
            </dl>
          </div>
          <div className="ap-buybar">
            <p>
              <strong>{t("mDarkName")}</strong>
              <span>{t("mDarkNote")}</span>
            </p>
            <Link href="/phone-doctor" prefetch={false} className="ap-btn ap-btn-lime">
              {t("mDarkCta")}
            </Link>
          </div>
        </section>

        {/* TWO SCENES: BUY SMART, SELL FAST */}
        <section className="ap-wrap ap-tiles-sec" aria-labelledby="ap-m-scenes">
          <h2 id="ap-m-scenes" className="ap-h2 ap-rise">
            {t("mScenesTitle")}
          </h2>
          <ul className="ap-tiles ap-tiles-2 ap-stagger">
            {scenes.map((s) => (
              <li key={s.href}>
                <Link href={s.href} prefetch={false} className="ap-tile">
                  <CatalogImage
                    src={s.image}
                    alt=""
                    fill
                    sizes="(min-width: 760px) 50vw, 100vw"
                    className="ap-tile-img object-cover"
                  />
                  <span className="ap-tile-copy">
                    <span className="ap-tile-h">{s.title}</span>
                    <span className="ap-tile-p">{s.sub}</span>
                    <span className="ap-link">
                      {s.cta}
                      <ChevronRight aria-hidden className="ap-chev rtl:rotate-180" />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* PAKFON'S OWN CAMPAIGNS (set in admin) */}
        <section className="ap-wrap ap-campaign" aria-labelledby="ap-m-camp">
          <h2 id="ap-m-camp" className="ap-h2 ap-rise">
            {t("mCampaign")}
          </h2>
          <div className="ap-campaign-frame">
            <HeroCarousel />
          </div>
        </section>

        {/* BRANDS */}
        <section className="ap-band ap-brands" aria-labelledby="ap-m-brands">
          <div className="ap-wrap">
            <h2 id="ap-m-brands" className="ap-h2 ap-rise">
              {t("mBrandsTitle")}
            </h2>
            <ul className="ap-brand-list ap-stagger">
              {brands.map((b) => (
                <li key={b.slug}>
                  <Link
                    href={`/phones/${b.slug}`}
                    prefetch={false}
                    className={b.image ? "ap-brand ap-brand-tile" : "ap-brand"}
                  >
                    {b.image ? (
                      <span className="ap-brand-img">
                        <CatalogImage
                          src={b.image}
                          alt={`${b.name} mobile price in Pakistan`}
                          fill
                          sizes="120px"
                          className="object-contain"
                        />
                      </span>
                    ) : null}
                    <span>{b.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CLOSING */}
        <section className="ap-wrap ap-final" aria-labelledby="ap-m-final">
          <h2 id="ap-m-final" className="ap-h2 ap-rise">
            {t("mFinalTitle")}
          </h2>
          <div className="ap-ctas ap-ctas-center">
            <Link href="/phones" prefetch={false} className="ap-btn">
              {t("findPhones")}
            </Link>
            <Link href="/sell" prefetch={false} className="ap-btn ap-btn-ghost">
              {stripArrow(t("startSelling"))}
              <ChevronRight aria-hidden className="ap-chev rtl:rotate-180" />
            </Link>
          </div>
        </section>
      </main>
    </ApShell>
  );
}
