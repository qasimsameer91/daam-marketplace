import { Clock, ExternalLink, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ListingGrid } from "@/components/listing/listing-grid";
import { ReviewList } from "@/components/listing/review-list";
import { StarRating } from "@/components/listing/star-rating";
import { Link } from "@/lib/i18n/navigation";
import { cities, listingsByShop } from "@/lib/mock/marketplace";
import { findShop, reviewsFor, type ShopDay } from "@/lib/mock/people";
import { SellerDashboardLink } from "@/components/shop-stats/seller-dashboard-link";
import { ApShell } from "@/components/landing/ap-shell";

const DAYS: ShopDay[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const TILE_BG = ["#5a1f36", "#223042", "#2f5130", "#1f3a5a", "#2b2b33", "#3a2740"];

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const shop = findShop(slug);
  return shop ? { title: `${shop.name} · ${shop.marketName} | Pakfon` } : {};
}

export default async function ShopPage({ params }: PageProps<"/[locale]/shop/[slug]">) {
  const { slug } = await params;
  const shop = findShop(slug);
  if (!shop) notFound();

  const [t, profile, market] = await Promise.all([
    getTranslations("Shop"),
    getTranslations("Profile"),
    getTranslations("Market"),
  ]);
  const city = cities.find((c) => c === shop.citySlug);
  const cityName = city ? market(`cities.${city}`) : shop.citySlug;
  const stock = listingsByShop(shop.slug);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shop.address}, ${cityName}`)}`;
  const tileBg = TILE_BG[slug.length % TILE_BG.length];
  const verified = shop.tier !== "none";

  const stats = [
    { value: String(stock.length), label: t("statListings") },
    {
      value: shop.ratingCount > 0 ? `${shop.ratingAvg.toFixed(1)} ★` : "—",
      label: t("statRating"),
    },
    { value: String(shop.ratingCount), label: t("statReviews") },
    { value: verified ? t("statusVerified") : t("statusNew"), label: t("statStatus") },
  ];

  return (
    <ApShell className="ap-shop">
      <main className="ap-wrap ap-store-list">
        {/* HEADER */}
        <div className="grid items-start gap-[30px] lg:grid-cols-[minmax(0,1fr)_330px]">
          <div>
            <h1 className="ap-store-title ap-rise rtl:leading-[1.3]">{shop.name}</h1>
            <div className="ap-store-count ap-rise">
              {t("phoneShop")} · {cityName}
            </div>

            <div className="mt-8 grid gap-[14px] sm:grid-cols-[230px_minmax(0,1fr)]">
              <div
                className="ap-shop-tile flex aspect-[3/2] items-center justify-center p-2"
                style={{ background: tileBg }}
              >
                <span className="text-lg font-semibold text-white">{shop.name}</span>
              </div>
              <div className="ap-shop-tile flex aspect-[16/8] flex-col items-center justify-center gap-1.5 bg-[#f5f5f7]">
                <span className="text-2xl text-ink/40">⌁</span>
                <span className="text-[12.5px] text-[#6e6e73]">{t("stock")}</span>
              </div>
            </div>

            <div className="ap-shop-stats mt-4 flex flex-wrap items-stretch">
              {stats.map((s, i) => (
                <div
                  key={s.label}
                  className={`min-w-[120px] flex-1 px-[18px] py-[16px] ${i < stats.length - 1 ? "border-e" : ""}`}
                >
                  <div className="text-2xl font-semibold tracking-[-0.02em]">{s.value}</div>
                  <div className="text-[12.5px] text-[#6e6e73]">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          <aside className="ap-shop-side p-6 md:p-7">
            <div className="flex items-center gap-2 text-xl font-semibold">
              <MapPin aria-hidden className="size-5" /> {t("location")}
            </div>
            <p className="mt-2 text-sm text-[#6e6e73]">
              {shop.address}, {cityName}
            </p>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ap-link mt-2 inline-flex w-fit items-center gap-1.5 text-sm! font-medium"
            >
              {t("openMaps")}
              <ExternalLink aria-hidden className="size-3.5" />
            </a>

            <div className="mt-5 border-t pt-[18px]">
              <div className="flex items-center gap-2 text-xl font-semibold">
                <Phone aria-hidden className="size-5" /> {t("contactShop")}
              </div>
              <p className="mt-1.5 text-[13.5px] text-[#6e6e73]">{t("contactIntro")}</p>
              <Link
                href="/messages"
                prefetch={false}
                className="ap-btn ap-btn-lime mt-3 w-full justify-center gap-2.5"
              >
                <MessageCircle aria-hidden className="size-4" /> {t("chatShop")}
              </Link>
            </div>

            <div className="mt-5 border-t pt-[18px]">
              <div className="flex items-center gap-2 text-lg font-semibold">
                <Clock aria-hidden className="size-4" /> {t("hours")}
              </div>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
                {DAYS.map((day) => {
                  const slot = shop.hours.find((h) => h.days.includes(day));
                  return (
                    <div key={day} className="contents">
                      <dt className="text-[#6e6e73]">{t(`days.${day}`)}</dt>
                      <dd>
                        {slot ? (
                          <bdi dir="ltr" className="font-mono">
                            {slot.open}–{slot.close}
                          </bdi>
                        ) : (
                          t("closed")
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </aside>
        </div>

        {/* INVENTORY */}
        <section aria-labelledby="stock-title" className="ap-shop-band mt-12">
          <h2 id="stock-title" className="ap-sub-h">
            {t("inventory")} <span className="text-[#6e6e73]">({stock.length})</span>
          </h2>
          <ListingGrid listings={stock} className="ap-mcards mt-6" />
        </section>

        {shop.tier !== "none" ? (
          <p className="mt-6 text-sm text-[#6e6e73]">{t("verifiedNote")}</p>
        ) : null}

        <SellerDashboardLink kind="shop" />

        <section aria-labelledby="reviews-title" className="mt-12 max-w-3xl">
          <h2 id="reviews-title" className="ap-sub-h mb-5 flex items-center gap-3">
            {profile("reviews")}
            {shop.ratingCount > 0 ? <StarRating rating={shop.ratingAvg} /> : null}
          </h2>
          <ReviewList reviews={reviewsFor(shop.ownerUsername)} />
        </section>
      </main>
    </ApShell>
  );
}
