"use client";

import { ArrowRight, ChevronRight, Grid2x2, Stethoscope } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, type ReactNode } from "react";
import { CatalogImage } from "@/components/daam/catalog-image";
import { Link } from "@/lib/i18n/navigation";
import { useApMotion } from "./use-ap-motion";

export interface LandingPhone {
  id: string;
  name: string;
  /** Model name without the brand in front, for small labels. */
  short: string;
  brand: string;
  price: string;
  href: string;
  /** Studio photos as they are: hero, camera, profile, pedestal. */
  photos: string[];
  /** Muse's photoreal cut-out renders (transparent PNG), when they exist. */
  renders?: { front?: string; back?: string; side?: string; lineup?: string; pair?: string };
}

interface Props {
  phones: LandingPhone[];
  stats: { inStock: number; brands: number };
  brands: { slug: string; name: string; image?: string }[];
  /** Muse's full-bleed scenes for the four "why Daam" tabs, in tab order. */
  highlightImages?: string[];
  /** "store": the same page inside the Daam Store, whose own header and footer frame it. */
  mode?: "landing" | "store";
  /** Extra sections placed after the brands (the store's catalog). */
  children?: ReactNode;
}

/** Best cut-out picture of a phone: Muse's render, or its studio photo. */
function pic(
  p: LandingPhone,
  view: "front" | "back" | "side" | "lineup" | "pair" = "front",
): string {
  return p.renders?.[view] ?? p.photos[view === "back" ? 1 : 0] ?? p.photos[0] ?? "";
}

/**
 * Daam landing page in Apple's flow: a quiet nav and ribbon, a big title with the row of models,
 * a hero card with floating 3D phones, the lineup cards, a dark flagship scene lit by a Three.js
 * beam, the "why Daam" highlights, brands and a closing call. Buttons stay in Daam's own colours.
 */
export function DaamLanding({
  phones,
  stats,
  brands,
  highlightImages,
  mode = "landing",
  children,
}: Props) {
  const store = mode === "store";
  const shopHref = store ? "/store#all-phones" : "/store";
  const t = useTranslations("Landing");
  const root = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLCanvasElement>(null);
  const [webgl, setWebgl] = useState(true);
  const [tab, setTab] = useState(0);

  const hero = phones.filter((p) => p.renders?.front && p.renders.back).slice(0, 3);
  const heroPhones = hero.length === 3 ? hero : phones.slice(0, 1);
  const flagship = phones[0];
  const highlights = [
    {
      k: t("ch1k"),
      h: t("ch1h"),
      p: t("ch1p"),
      img: highlightImages?.[0] ?? (phones[0] ? pic(phones[0], "front") : ""),
    },
    {
      k: t("ch2k"),
      h: t("ch2h"),
      p: t("ch2p"),
      img: highlightImages?.[1] ?? (phones[2] ? pic(phones[2], "front") : ""),
    },
    {
      k: t("ch3k"),
      h: t("ch3h"),
      p: t("ch3p"),
      img: highlightImages?.[2] ?? (phones[1] ? pic(phones[1], "back") : ""),
    },
    {
      k: t("ch4k"),
      h: t("ch4h"),
      p: t("ch4p"),
      img: highlightImages?.[3] ?? (phones[0] ? pic(phones[0], "side") : ""),
    },
  ];

  useApMotion(root, beam, setWebgl);

  return (
    <div ref={root} className="ap">
      {store ? null : (
        <>
          {/* NAV */}
          <nav className="ap-nav" aria-label={t("navLabel")}>
            <div className="ap-wrap ap-nav-in">
              <Link href="/" prefetch={false} className="ap-logo">
                [ DAAM ]
              </Link>
              <div className="ap-nav-links">
                <Link href="/store" prefetch={false}>
                  {t("navStore")}
                </Link>
                <Link href="/phone-doctor" prefetch={false}>
                  {t("navDoctor")}
                </Link>
                <Link href="/sell" prefetch={false}>
                  {t("navSell")}
                </Link>
                <Link href="/" prefetch={false}>
                  {t("navMarket")}
                </Link>
              </div>
            </div>
          </nav>

          {/* RIBBON */}
          <p className="ap-ribbon">
            {t("ribbon")}{" "}
            <Link href="/store" prefetch={false}>
              {t("ribbonLink")}
              <ChevronRight aria-hidden className="ap-chev rtl:rotate-180" />
            </Link>
          </p>
        </>
      )}

      <main>
        {/* TITLE + MODEL ROW */}
        <header className="ap-wrap ap-head">
          <h1 className="ap-title">{t("title")}</h1>
          <ul className="ap-models" aria-label={t("modelsLabel")}>
            {phones.map((p) => (
              <li key={p.id}>
                <Link href={p.href} prefetch={false} className="ap-model">
                  <span className="ap-model-img">
                    <CatalogImage
                      src={pic(p, "pair")}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-contain"
                    />
                  </span>
                  <span>{p.short}</span>
                </Link>
              </li>
            ))}
            <li>
              <Link href={shopHref} prefetch={false} className="ap-model">
                <span className="ap-model-img ap-model-icon">
                  <Grid2x2 aria-hidden />
                </span>
                <span>{t("allPhones")}</span>
              </Link>
            </li>
            <li>
              <Link href="/phone-doctor" prefetch={false} className="ap-model">
                <span className="ap-model-img ap-model-icon">
                  <Stethoscope aria-hidden />
                </span>
                <span>{t("finder")}</span>
              </Link>
            </li>
          </ul>
        </header>

        {/* HERO CARD */}
        <section className="ap-wrap" aria-labelledby="ap-hero-title">
          <div className="ap-hero">
            <div className="ap-hero-copy">
              <h2 id="ap-hero-title" className="ap-h2">
                {t("h1a")} <span className="ap-grey">{t("h1b")}</span>
              </h2>
              <p className="ap-lead">{t("sub")}</p>
              <div className="ap-ctas">
                <Link href={shopHref} prefetch={false} className="ap-btn">
                  {t("ctaShop")}
                </Link>
                <Link href="/phone-doctor" prefetch={false} className="ap-btn ap-btn-ghost">
                  {t("ctaDoctor")}
                </Link>
              </div>
            </div>
            <div className="ap-float" data-renders={hero.length === 3 || undefined} aria-hidden>
              {heroPhones.map((p, i) => (
                <div key={p.id} className={`ap-fl ap-fl-${i}`}>
                  <div className="ap-fl-px">
                    <div className="ap-fl-in">
                      <CatalogImage
                        src={i === 1 ? pic(p, "back") : pic(p)}
                        alt=""
                        fill
                        priority={i === 0}
                        sizes="(max-width: 760px) 70vw, 34vw"
                        className="object-contain"
                      />
                    </div>
                    <span className="ap-fl-shadow" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* LINEUP */}
        <section className="ap-band" aria-labelledby="ap-lineup-title">
          <div className="ap-wrap">
            <div className="ap-row-head">
              <h2 id="ap-lineup-title" className="ap-h2 ap-rise">
                {t("lineupTitle")}
              </h2>
              <Link href={shopHref} prefetch={false} className="ap-link">
                {t("lineupAll")}
                <ChevronRight aria-hidden className="ap-chev rtl:rotate-180" />
              </Link>
            </div>
          </div>
          <ul className="ap-lineup ap-stagger">
            {phones.map((p) => (
              <li key={p.id} className="ap-card">
                <Link href={p.href} prefetch={false} className="ap-card-img" tabIndex={-1}>
                  <CatalogImage
                    src={pic(p, "lineup")}
                    alt={p.name}
                    fill
                    sizes="(max-width: 760px) 78vw, 320px"
                    className="object-contain"
                  />
                </Link>
                <p className="ap-card-brand">{p.brand}</p>
                <h3 className="ap-card-name">{p.short}</h3>
                <p className="ap-card-price">{p.price}</p>
                <div className="ap-card-ctas">
                  <Link href={p.href} prefetch={false} className="ap-btn ap-btn-sm">
                    {t("learn")}
                  </Link>
                  <Link href={p.href} prefetch={false} className="ap-link">
                    {t("buy")}
                    <ChevronRight aria-hidden className="ap-chev rtl:rotate-180" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* DARK FLAGSHIP SCENE */}
        {flagship ? (
          <section className="ap-dark" aria-labelledby="ap-dark-title">
            {webgl ? <canvas ref={beam} className="ap-beam" aria-hidden /> : null}
            <div className="ap-beam-css" aria-hidden />
            <div className="ap-dark-phone" aria-hidden>
              <CatalogImage
                src={pic(flagship, "back")}
                alt=""
                fill
                sizes="(max-width: 760px) 80vw, 40vw"
                className="object-contain"
              />
            </div>
            <div className="ap-wrap ap-dark-copy">
              <p className="ap-dark-name">{flagship.name}</p>
              <h2 id="ap-dark-title" className="ap-dark-h ap-rise">
                {t("darkLine")}
              </h2>
              <dl className="ap-stats">
                <div>
                  <dt>{t("nStock")}</dt>
                  <dd>{stats.inStock.toLocaleString("en-US")}</dd>
                </div>
                <div>
                  <dt>{t("nBrands")}</dt>
                  <dd>{stats.brands}</dd>
                </div>
                <div>
                  <dt>{t("nPta")}</dt>
                  <dd>PTA</dd>
                </div>
              </dl>
            </div>
            <div className="ap-buybar">
              <p>
                <strong>{flagship.price}</strong>
                <span>{t("priceNote")}</span>
              </p>
              <Link href={flagship.href} prefetch={false} className="ap-btn ap-btn-lime">
                {t("buy")}
              </Link>
            </div>
          </section>
        ) : null}

        {/* HIGHLIGHTS */}
        <section className="ap-wrap ap-hl" aria-labelledby="ap-hl-title">
          <h2 id="ap-hl-title" className="ap-h2 ap-rise">
            {t("hlTitle")}
          </h2>
          <div className="ap-hl-card">
            <div className="ap-hl-stage" data-scenes={highlightImages?.length === 4 || undefined}>
              {highlights.map((h, i) =>
                h.img ? (
                  <div key={h.k} className="ap-hl-img" data-on={i === tab || undefined}>
                    <CatalogImage
                      src={h.img}
                      alt=""
                      fill
                      sizes="(max-width: 760px) 80vw, 46vw"
                      className="object-contain"
                    />
                  </div>
                ) : null,
              )}
            </div>
            <div className="ap-hl-text" aria-live="polite">
              <h3>{highlights[tab]?.h}</h3>
              <p>{highlights[tab]?.p}</p>
            </div>
            <div className="ap-tabs" role="tablist" aria-label={t("hlTitle")}>
              {highlights.map((h, i) => (
                <button
                  key={h.k}
                  type="button"
                  role="tab"
                  aria-selected={i === tab}
                  className="ap-tab"
                  onClick={() => setTab(i)}
                >
                  {h.k}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* BRANDS */}
        <section className="ap-band ap-brands" aria-labelledby="ap-brands-title">
          <div className="ap-wrap">
            <h2 id="ap-brands-title" className="ap-h2 ap-rise">
              {t("brandsTitle")}
            </h2>
            <ul className="ap-brand-list ap-stagger">
              {brands.map((b) => (
                <li key={b.slug}>
                  <Link
                    href={`/store?brand=${b.slug}`}
                    prefetch={false}
                    className={b.image ? "ap-brand ap-brand-tile" : "ap-brand"}
                  >
                    {b.image ? (
                      <span className="ap-brand-img">
                        <CatalogImage
                          src={b.image}
                          alt=""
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

        {children}

        {store ? null : (
          <>
            {/* CLOSING */}
            <section className="ap-wrap ap-final" aria-labelledby="ap-final-title">
              <h2 id="ap-final-title" className="ap-h2 ap-rise">
                {t("fA")} <span className="ap-grey">{t("fB")}</span>
              </h2>
              <Link href="/store" prefetch={false} className="ap-btn">
                {t("ctaShop")}
                <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
              </Link>
            </section>
          </>
        )}
      </main>

      {store ? null : (
        <footer className="ap-foot">
          <div className="ap-wrap ap-foot-in">
            <span>[ DAAM ] · {t("footer")}</span>
            <Link href="/" prefetch={false}>
              {t("footerLink")}
            </Link>
          </div>
        </footer>
      )}
    </div>
  );
}
