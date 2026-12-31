import { Cpu, Grid2x2, Laptop, Palette, Stethoscope } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { CatalogImage } from "@/components/daam/catalog-image";
import { Link } from "@/lib/i18n/navigation";
import type { LandingPhone } from "./daam-landing";
import { pic } from "./landing-pic";
import { StoreExtrasLazy } from "./store-extras-lazy";
import "./store-home.css";

interface Props {
  phones: LandingPhone[];
  brands: { slug: string; name: string; image?: string }[];
  /** Muse's full-bleed scenes for the four "why Pakfon" tabs, in tab order. */
  highlightImages?: string[];
  /** The store's own sections (tiles and the full catalogue), placed right after the brands. */
  children?: ReactNode;
}

/**
 * Pakfon Store home, built for buying: the title with the row of models, one still hero picture
 * and headline, the brands, then the store's tiles and catalogue. Nothing here needs an
 * animation library or WebGL. The lineup and "why Pakfon" picture sections sit under the
 * catalogue and load only when the shopper scrolls near them.
 */
export async function StoreHome({ phones, brands, highlightImages, children }: Props) {
  const t = await getTranslations("Landing");
  const tLaptops = await getTranslations("StoreLaptops");
  const tCase = await getTranslations("CaseStudio");
  const tPc = await getTranslations("StorePc");
  const shopHref = "/store#all-phones";
  const heroPhone = phones.find((p) => p.renders?.front) ?? phones[0];
  const heroImage = heroPhone ? pic(heroPhone) : "";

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

  return (
    <div className="ap ap-store-home">
      <main>
        {/* TITLE + MODEL ROW */}
        <header className="ap-wrap ap-head">
          <h1 className="ap-title">{t("title")}</h1>
          <ul className="ap-models" aria-label={t("modelsLabel")}>
            <li>
              <Link href="/store/laptops" prefetch={false} className="ap-model">
                <span className="ap-model-img ap-model-icon">
                  <Laptop aria-hidden />
                </span>
                <span>{tLaptops("entry")}</span>
              </Link>
            </li>
            <li>
              <Link href="/store/pc" prefetch={false} className="ap-model">
                <span className="ap-model-img ap-model-icon">
                  <Cpu aria-hidden />
                </span>
                <span>{tPc("entry")}</span>
              </Link>
            </li>
            <li>
              <Link href="/store/cases" prefetch={false} className="ap-model">
                <span className="ap-model-img ap-model-icon">
                  <Palette aria-hidden />
                </span>
                <span>{tCase("entry")}</span>
              </Link>
            </li>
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

        {/* HERO: one still picture and the headline */}
        <section className="ap-wrap" aria-labelledby="ap-hero-title">
          <div className="ap-hero ap-hero-still">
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
            {heroImage ? (
              <div
                className="ap-hero-pic"
                data-photo={heroPhone?.renders?.front ? undefined : true}
                aria-hidden
              >
                <CatalogImage
                  src={heroImage}
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 760px) 78vw, 520px"
                  className="object-contain"
                />
              </div>
            ) : null}
          </div>
        </section>

        {/* BRANDS */}
        <section className="ap-band ap-brands" aria-labelledby="ap-brands-title">
          <div className="ap-wrap">
            <h2 id="ap-brands-title" className="ap-h2">
              {t("brandsTitle")}
            </h2>
            <ul className="ap-brand-list">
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

        {/* Picture sections, below the catalogue, loaded on scroll */}
        <StoreExtrasLazy
          lineup={phones.map((p) => ({
            id: p.id,
            name: p.name,
            short: p.short,
            brand: p.brand,
            price: p.price,
            href: p.href,
            image: pic(p, "lineup"),
          }))}
          highlights={highlights}
          scenes={highlightImages?.length === 4}
          text={{
            lineupTitle: t("lineupTitle"),
            lineupAll: t("lineupAll"),
            learn: t("learn"),
            buy: t("buy"),
            hlTitle: t("hlTitle"),
          }}
        />
      </main>
    </div>
  );
}
