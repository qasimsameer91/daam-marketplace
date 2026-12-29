import { ChevronRight, Grid2x2, Wrench } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { CatalogImage } from "@/components/daam/catalog-image";
import { PartIcon } from "@/components/store/part-icon";
import { Link } from "@/lib/i18n/navigation";
import type { PartCategory } from "@/lib/mock/daam-pc-parts";
import { categoryHref, type FeaturedPart, type FindTile } from "@/lib/store/pc-home";
import { PART_CATEGORIES } from "@/lib/store/pc-parts";
import { partImage } from "@/lib/store/section-images";
import "./pc-home.css";

interface Props {
  featured: FeaturedPart[];
  /** In-stock items per category. */
  counts: Record<PartCategory, number>;
  /** "Find yours" shortcuts with their link and in-stock count. */
  finds: (FindTile & { href: string; count: number })[];
  /** The full grid section (switcher + SectionGrid), placed last under id="all-parts". */
  children: ReactNode;
}

const BUILD_HREF = "/store/pc/build";
const SHOP_HREF = "/store/pc#all-parts";

/**
 * PC parts home: the phone store home's structure (title and model row, still hero, "shop by"
 * tiles, "find yours", then everything), in the same .ap classes so it reads as one shop.
 * Icon tiles stand in until product photos exist.
 */
export async function PcHome({ featured, counts, finds, children }: Props) {
  const [t, tPc] = await Promise.all([getTranslations("PcHome"), getTranslations("StorePc")]);

  return (
    <div className="ap ap-store-home pc-home">
      <main>
        {/* TITLE + MODEL ROW */}
        <header className="ap-wrap ap-head">
          <h1 className="ap-title">{tPc("title")}</h1>
          <ul className="ap-models" aria-label={t("featuredLabel")}>
            {featured.map((f) => {
              const img = partImage(f.slug);
              return (
                <li key={f.slug}>
                  <Link href={f.href} prefetch={false} className="ap-model">
                    {img ? (
                      <span className="ap-model-img">
                        <CatalogImage
                          src={img}
                          alt=""
                          fill
                          sizes="64px"
                          className="object-contain"
                        />
                      </span>
                    ) : (
                      <span className="ap-model-img ap-model-icon">
                        <PartIcon category={f.category} />
                      </span>
                    )}
                    <bdi dir="ltr">{f.label}</bdi>
                  </Link>
                </li>
              );
            })}
            <li>
              <Link href={SHOP_HREF} prefetch={false} className="ap-model">
                <span className="ap-model-img ap-model-icon">
                  <Grid2x2 aria-hidden />
                </span>
                <span>{t("allParts")}</span>
              </Link>
            </li>
            <li>
              <Link href={BUILD_HREF} prefetch={false} className="ap-model">
                <span className="ap-model-img ap-model-icon">
                  <Wrench aria-hidden />
                </span>
                <span>{t("buildPc")}</span>
              </Link>
            </li>
          </ul>
        </header>

        {/* HERO: one sentence, two buttons */}
        <section className="ap-wrap" aria-labelledby="pc-hero-title">
          <div className="ap-hero pc-hero">
            <div className="ap-hero-copy">
              <h2 id="pc-hero-title" className="ap-h2">
                {t("heroA")} <span className="ap-grey">{t("heroB")}</span>
              </h2>
              <div className="ap-ctas">
                <Link href={SHOP_HREF} prefetch={false} className="ap-btn">
                  {t("ctaShop")}
                </Link>
                <Link href={BUILD_HREF} prefetch={false} className="ap-btn ap-btn-ghost">
                  {t("ctaBuild")}
                </Link>
              </div>
            </div>
            <div className="pc-hero-art" aria-hidden>
              {(["gpu", "cpu", "ram"] as const).map((c) => (
                <span key={c} className="pc-hero-chip">
                  <PartIcon category={c} />
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* SHOP BY PART */}
        <section className="ap-band ap-brands" aria-labelledby="pc-shopby-title">
          <div className="ap-wrap">
            <h2 id="pc-shopby-title" className="ap-h2">
              {t("shopByTitle")}
            </h2>
            <ul className="ap-brand-list pc-cats">
              {PART_CATEGORIES.map((c) => (
                <li key={c}>
                  <Link href={categoryHref(c)} prefetch={false} className="ap-brand ap-brand-tile">
                    <span className="ap-brand-img pc-cat-icon">
                      <PartIcon category={c} />
                    </span>
                    <span>{tPc(`cats.${c}`)}</span>
                    <span className="pc-cat-count">{t("inStock", { count: counts[c] })}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FIND YOURS */}
        {finds.length > 0 ? (
          <section className="ap-wrap pc-find-sec" aria-labelledby="pc-find-title">
            <h2 id="pc-find-title" className="ap-h2">
              {t("findTitle")}
            </h2>
            <ul className="pc-find">
              {finds.map((f) => (
                <li key={f.id}>
                  <Link href={f.href} prefetch={false} className="pc-find-card">
                    <span className="pc-find-icon">
                      <PartIcon category={f.cat} />
                    </span>
                    <span className="pc-find-copy">
                      <span className="pc-find-h">{t(`find.${f.id}.title`)}</span>
                      <span className="pc-find-p">{t(`find.${f.id}.sub`)}</span>
                      <span className="pc-find-meta">
                        <span className="pc-cat-count">{t("inStock", { count: f.count })}</span>
                        <span className="ap-link">
                          {t("shop")}
                          <ChevronRight aria-hidden className="ap-chev rtl:rotate-180" />
                        </span>
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {children}
      </main>
    </div>
  );
}
