import { ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { LeatherIcon } from "@/components/store/leather-icon";
import { Link } from "@/lib/i18n/navigation";
import {
  LEATHER_BRAND_NAMES,
  type LeatherBrand,
  type LeatherStyle,
} from "@/lib/store/leather-cases";
import "./leather-home.css";

const ALL_HREF = "/store/cases/leather#all-leather";

interface Props {
  /** Phone brands with how many phone models have a case. */
  brands: { brand: LeatherBrand; models: number }[];
  /** Case styles with how many cases of that style. */
  styles: { style: LeatherStyle; count: number }[];
  caseCount: number;
  modelCount: number;
  /** Lowest price, already formatted. */
  fromPrice: string | null;
  /** The full grid (phone picker, filters, sort), under the anchor #all-leather. */
  children: ReactNode;
}

/**
 * Leather cases home, in the same frame as the other store sections: title, hero panel, "Shop by
 * phone" brand tiles, "Shop by style" doors, then every case. Icons stand in for photos.
 */
export async function LeatherHome({
  brands,
  styles,
  caseCount,
  modelCount,
  fromPrice,
  children,
}: Props) {
  const t = await getTranslations("LeatherCases");

  return (
    <div className="ap ap-leather-home">
      <main>
        <header className="ap-wrap ap-head">
          <h1 className="ap-title">{t("title")}</h1>
        </header>

        {/* HERO */}
        <section className="ap-wrap" aria-labelledby="lc-hero-title">
          <div className="ap-hero lc-hero">
            <div className="ap-hero-copy">
              <h2 id="lc-hero-title" className="ap-h2">
                {t("heroA")} <span className="ap-grey">{t("heroB")}</span>
              </h2>
              <p className="ap-lead">{t("heroSub")}</p>
              <div className="ap-ctas">
                <Link href={ALL_HREF} prefetch={false} className="ap-btn lc-btn">
                  {t("ctaShop")}
                </Link>
                <Link href="#lc-brands-title" className="ap-btn ap-btn-ghost lc-btn">
                  {t("ctaPhone")}
                </Link>
              </div>
              <ul className="lc-facts" aria-label={t("factsLabel")}>
                <li>{t("factCases", { count: caseCount })}</li>
                <li>{t("factModels", { count: modelCount })}</li>
                {fromPrice ? (
                  <li>
                    {t.rich("factFrom", {
                      price: fromPrice,
                      mono: (chunks) => (
                        <bdi dir="ltr" className="lc-mono">
                          {chunks}
                        </bdi>
                      ),
                    })}
                  </li>
                ) : null}
              </ul>
            </div>
          </div>
        </section>

        {/* SHOP BY PHONE */}
        {brands.length > 0 ? (
          <section className="ap-band ap-brands" aria-labelledby="lc-brands-title">
            <div className="ap-wrap">
              <h2 id="lc-brands-title" className="ap-h2">
                {t("brandsTitle")}
              </h2>
              <ul className="ap-brand-list">
                {brands.map((b) => (
                  <li key={b.brand}>
                    <Link
                      href={`/store/cases/leather?brand=${b.brand}#all-leather`}
                      prefetch={false}
                      className="ap-brand ap-brand-tile lc-brand"
                    >
                      <span className="lc-brand-name">{LEATHER_BRAND_NAMES[b.brand]}</span>
                      <span className="lc-brand-count">{t("brandCount", { count: b.models })}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {/* SHOP BY STYLE */}
        <section className="ap-wrap ap-tiles-sec" aria-labelledby="lc-style-title">
          <h2 id="lc-style-title" className="ap-h2">
            {t("stylesTitle")}
          </h2>
          <ul className="lc-doors">
            {styles.map((s) => (
              <li key={s.style}>
                <Link
                  href={`/store/cases/leather?style=${s.style}#all-leather`}
                  prefetch={false}
                  className="lc-door"
                >
                  <span className="ap-model-img ap-model-icon lc-door-icon">
                    <LeatherIcon style={s.style} />
                  </span>
                  <span className="lc-door-h">{t(`doors.${s.style}.title`)}</span>
                  <span className="lc-door-p">{t(`doors.${s.style}.sub`)}</span>
                  <span className="lc-door-foot">
                    <span className="lc-door-count">{t("doorCount", { count: s.count })}</span>
                    <span className="ap-link">
                      {t("shop")}
                      <ChevronRight aria-hidden className="ap-chev rtl:rotate-180" />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* EVERY CASE */}
        <section
          id="all-leather"
          className="ap-band ap-catalog-sec lc-all"
          aria-labelledby="lc-all-title"
        >
          <div className="ap-wrap">
            <div className="ap-row-head">
              <h2 id="lc-all-title" className="ap-h2">
                {t("allTitle")}
              </h2>
            </div>
            {caseCount === 0 ? <p className="ap-store-count">{t("emptyAll")}</p> : null}
            <div className="ap-catalog">{children}</div>
          </div>
        </section>
      </main>
    </div>
  );
}
