import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { ListingCard } from "@/components/daam/listing-card";
import { DaamStore, type StorePhone } from "@/components/daam/daam-store";
import { listings, daamListings, brands, cities, mockNow } from "@/lib/mock/marketplace";
import { formatPKR } from "@/lib/domain/pricing";
import { Link, redirect } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";
import { getTrendingSlugs } from "@/lib/store/trending";
import { cardImage } from "@/lib/store/card-image";
import { ApShell } from "@/components/landing/ap-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("DaamStore");
  return { title: `${t("title")} | Pakfon` };
}

export default async function BoxPackedPage({
  searchParams,
}: PageProps<"/[locale]/phones/box-packed">) {
  const { source } = await searchParams;
  const active: "daam" | "sellers" = source === "sellers" ? "sellers" : "daam";
  // New mobiles live in the Pakfon Store; this page keeps only sellers' box-packed listings.
  if (active === "daam") redirect({ href: "/store", locale: await getLocale() });
  const [t, market, store, trending] = await Promise.all([
    getTranslations("BoxPacked"),
    getTranslations("Market"),
    getTranslations("DaamStore"),
    getTrendingSlugs(),
  ]);

  // From Pakfon = Pakfon's own sealed catalogue (secure store); From sellers = box-packed listings.
  const fromSellers = listings.filter((l) => l.box && l.condition === "like_new" && !l.soldByDaam);

  const storePhones: StorePhone[] = daamListings.map((l) => ({
    id: l.id,
    slug: l.slug,
    href: l.href,
    name: l.modelName,
    price: l.pricePkr,
    priceLabel: l.comingSoon && l.pricePkr === 0 ? store("priceSoon") : formatPKR(l.pricePkr),
    brand: l.brand,
    available: !l.unavailable,
    comingSoon: l.comingSoon === true,
    image: cardImage(l.imageUrl),
    image2: l.gallery?.[1] ?? null,
  }));

  const cityLabel = (slug: string) =>
    (cities as readonly string[]).includes(slug) ? market(`cities.${slug as "lahore"}`) : slug;

  const tabs = [
    { key: "daam" as const, label: t("storeTab"), href: "/store" },
    { key: "sellers" as const, label: t("sellersTab"), href: "/phones/box-packed?source=sellers" },
  ];

  return (
    <ApShell className="ap-boxpacked">
      <main className="ap-wrap ap-store-list">
        {/* TABS: Pakfon store vs seller listings */}
        <div className="ap-seg mb-10">
          {tabs.map((tab) => (
            <Link
              key={tab.key}
              href={tab.href}
              aria-current={active === tab.key ? "page" : undefined}
              className={cn(
                "flex-1 rounded-[980px] px-4 py-[11px] text-center text-[14px] font-medium md:text-[15px]",
                active === tab.key ? "bg-lime text-ink" : "text-ink",
              )}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        {active === "daam" ? (
          <DaamStore phones={storePhones} brands={brands} trending={trending} />
        ) : (
          <section>
            <h1 className="ap-store-title ap-rise rtl:leading-[1.3]">{t("fromSellers")}</h1>
            <p className="ap-acc-note ap-rise mt-5 mb-2 max-w-[640px] text-[15px]!">
              💬 {t("sellersNote")}
            </p>
            {fromSellers.length === 0 ? (
              <p className="mt-8 rounded-[22px] bg-[#f5f5f7] p-6 text-sm text-[#6e6e73]">
                {t("empty")}
              </p>
            ) : (
              <div className="ap-mcards ap-mcards-soft grid grid-cols-1 gap-4 min-[360px]:grid-cols-2 lg:grid-cols-4">
                {fromSellers.map((l) => (
                  <ListingCard
                    key={l.id}
                    listing={{ ...l, city: cityLabel(l.citySlug) }}
                    now={mockNow}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </ApShell>
  );
}
