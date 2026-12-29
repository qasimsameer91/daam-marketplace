import {
  Briefcase,
  ChevronRight,
  Gamepad2,
  Grid2x2,
  Laptop,
  ScanSearch,
  Sparkles,
  Tag,
  type LucideIcon,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { CatalogImage } from "@/components/daam/catalog-image";
import { Link } from "@/lib/i18n/navigation";
import type { LaptopDoorId } from "@/lib/store/laptops-home";
import "./laptops-home.css";

export interface LaptopsHomeModel {
  slug: string;
  href: string;
  short: string;
  gaming: boolean;
  /** Studio photo, when there is one; otherwise an icon tile. */
  image: string | null;
}

export interface LaptopsHomeDoor {
  id: LaptopDoorId;
  href: string;
  count: number;
}

interface Props {
  featured: LaptopsHomeModel[];
  brands: { slug: string; name: string; inStock: number }[];
  doors: LaptopsHomeDoor[];
  inStock: number;
  /** Lowest in-stock price, already formatted; null when nothing is in stock. */
  fromPrice: string | null;
  /** "Rs 4 lac": the top of the Top picks price range. */
  topPicksMax: string;
  /** The full grid (filters, sort, cart), shown under the anchor #all-laptops. */
  children: ReactNode;
}

const ALL_HREF = "/store/laptops#all-laptops";
const FINDER_HREF = "/store/laptops/finder";

const DOOR_ICON: Record<LaptopDoorId, LucideIcon> = {
  top: Sparkles,
  low: Tag,
  gaming: Gamepad2,
  office: Briefcase,
};

/**
 * Laptops store home, in the same frame as the phone store home (components/landing/
 * store-home.tsx): big title with a row of models, a hero panel, brands, "Find yours" doors, then
 * every laptop. Icons stand in for photos until the laptop photos arrive.
 */
export async function LaptopsHome({
  featured,
  brands,
  doors,
  inStock,
  fromPrice,
  topPicksMax,
  children,
}: Props) {
  const t = await getTranslations("LaptopsHome");
  const tl = await getTranslations("StoreLaptops");

  return (
    <div className="ap ap-laptops-home">
      <main>
        {/* TITLE + MODEL ROW */}
        <header className="ap-wrap ap-head">
          <h1 className="ap-title">{tl("title")}</h1>
          <ul className="ap-models" aria-label={t("modelsLabel")}>
            {featured.map((m) => {
              const Icon = m.gaming ? Gamepad2 : Laptop;
              return (
                <li key={m.slug}>
                  <Link href={m.href} prefetch={false} className="ap-model lh-model">
                    {m.image ? (
                      <span className="ap-model-img">
                        <CatalogImage
                          src={m.image}
                          alt=""
                          fill
                          sizes="64px"
                          className="object-contain"
                        />
                      </span>
                    ) : (
                      <span className="ap-model-img ap-model-icon">
                        <Icon aria-hidden />
                      </span>
                    )}
                    <span>{m.short}</span>
                  </Link>
                </li>
              );
            })}
            <li>
              <Link href={ALL_HREF} prefetch={false} className="ap-model lh-model">
                <span className="ap-model-img ap-model-icon">
                  <Grid2x2 aria-hidden />
                </span>
                <span>{t("allLaptops")}</span>
              </Link>
            </li>
            <li>
              <Link href={FINDER_HREF} prefetch={false} className="ap-model lh-model">
                <span className="ap-model-img ap-model-icon">
                  <ScanSearch aria-hidden />
                </span>
                <span>{t("finder")}</span>
              </Link>
            </li>
          </ul>
        </header>

        {/* HERO */}
        <section className="ap-wrap" aria-labelledby="lh-hero-title">
          <div className="ap-hero lh-hero">
            <div className="ap-hero-copy">
              <h2 id="lh-hero-title" className="ap-h2">
                {t("heroA")} <span className="ap-grey">{t("heroB")}</span>
              </h2>
              <p className="ap-lead">{t("heroSub")}</p>
              <div className="ap-ctas">
                <Link href={ALL_HREF} prefetch={false} className="ap-btn lh-btn">
                  {t("ctaShop")}
                </Link>
                <Link href={FINDER_HREF} prefetch={false} className="ap-btn ap-btn-ghost lh-btn">
                  {t("ctaFind")}
                </Link>
              </div>
              <ul className="lh-facts" aria-label={t("factsLabel")}>
                <li>{t("factInStock", { count: inStock })}</li>
                {brands.length > 0 ? <li>{t("factBrands", { count: brands.length })}</li> : null}
                {fromPrice ? (
                  <li>
                    {t.rich("factFrom", {
                      price: fromPrice,
                      mono: (chunks) => (
                        <bdi dir="ltr" className="lh-mono">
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

        {/* BRANDS */}
        {brands.length > 0 ? (
          <section className="ap-band ap-brands" aria-labelledby="lh-brands-title">
            <div className="ap-wrap">
              <h2 id="lh-brands-title" className="ap-h2">
                {t("brandsTitle")}
              </h2>
              <ul className="ap-brand-list">
                {brands.map((b) => (
                  <li key={b.slug}>
                    <Link
                      href={`/store/laptops?brand=${b.slug}#all-laptops`}
                      prefetch={false}
                      className="ap-brand ap-brand-tile lh-brand"
                    >
                      <span className="lh-brand-name">{b.name}</span>
                      <span className="lh-brand-count">
                        {t("brandCount", { count: b.inStock })}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {/* FIND YOURS: doors into the filtered grid */}
        <section className="ap-wrap ap-tiles-sec" aria-labelledby="lh-find-title">
          <h2 id="lh-find-title" className="ap-h2">
            {t("findTitle")}
          </h2>
          <ul className="lh-doors">
            {doors.map((d) => {
              const Icon = DOOR_ICON[d.id];
              return (
                <li key={d.id}>
                  <Link href={d.href} prefetch={false} className="lh-door">
                    <span className="ap-model-img ap-model-icon lh-door-icon">
                      <Icon aria-hidden />
                    </span>
                    <span className="lh-door-h">{t(`doors.${d.id}.title`)}</span>
                    <span className="lh-door-p">
                      {d.id === "top"
                        ? t.rich("doors.top.sub", {
                            price: topPicksMax,
                            mono: (chunks) => <bdi dir="ltr">{chunks}</bdi>,
                          })
                        : t(`doors.${d.id}.sub`)}
                    </span>
                    <span className="lh-door-foot">
                      <span className="lh-door-count">{t("doorCount", { count: d.count })}</span>
                      <span className="ap-link">
                        {t("shop")}
                        <ChevronRight aria-hidden className="ap-chev rtl:rotate-180" />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* EVERY LAPTOP */}
        <section
          id="all-laptops"
          className="ap-band ap-catalog-sec lh-all"
          aria-labelledby="lh-all-title"
        >
          <div className="ap-wrap">
            <div className="ap-row-head">
              <h2 id="lh-all-title" className="ap-h2">
                {t("allTitle")}
              </h2>
              <p className="ap-store-count">{tl("inStockCount", { count: inStock })}</p>
            </div>
            {inStock === 0 ? <p className="ap-store-count">{t("empty")}</p> : null}
            <div className="ap-catalog">{children}</div>
          </div>
        </section>
      </main>
    </div>
  );
}
