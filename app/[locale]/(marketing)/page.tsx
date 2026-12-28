import { ArrowRight, Stethoscope } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { listings } from "@/lib/mock/marketplace";
import { formatPKR } from "@/lib/domain/pricing";
import { HeroCarousel } from "@/components/marketplace/hero-carousel";
import { MarketListingCard, type MarketCard } from "@/components/daam/market-listing-card";
import { browseScrollReveal, browseStagger } from "@/lib/browse/motion";

const CITY_LABEL: Record<string, string> = {
  lahore: "Lahore",
  karachi: "Karachi",
  islamabad: "Islamabad",
  faisalabad: "Faisalabad",
  rawalpindi: "Rawalpindi",
};

export default async function HomePage() {
  const t = await getTranslations("DaamHome");
  const pd = await getTranslations("PhoneDoctor");

  // Box-packed Daam stock lives on its own "New mobiles" page, not in the home/search flow.
  const tabs: { label: string; href: string }[] = [
    { label: t("tabAll"), href: "/phones" },
    { label: t("tabUsed"), href: "/phones" },
  ];

  const cards: MarketCard[] = listings.slice(0, 8).map((l) => {
    const approved = l.ptaStatus === "pta_approved";
    const isNew = l.box && l.condition === "like_new";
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
    };
  });

  return (
    <main className="mx-auto w-full max-w-[1440px]">
      {/* HERO CAROUSEL */}
      <section className="border-b border-border">
        <HeroCarousel />
        <div className="flex flex-wrap items-center gap-4 border-t border-border px-5 py-5 md:px-10">
          <h1
            style={browseStagger(1)}
            className="browse-in font-display text-[clamp(22px,2.4vw,30px)] font-extrabold tracking-[-0.8px] md:me-auto"
          >
            {t("heroHeading")}
          </h1>
          <form
            style={browseStagger(2)}
            className="browse-in flex min-w-full flex-1 gap-3 md:max-w-[620px] md:min-w-[320px]"
          >
            <div className="flex flex-1 items-center gap-[10px] border border-border bg-white px-4">
              <span className="text-[17px] opacity-60">⌕</span>
              <input
                placeholder={t("searchPlaceholder")}
                className="w-full border-none bg-transparent py-[13px] text-[15px] text-ink outline-none"
              />
            </div>
            <Link
              href="/phones"
              className="browse-press flex items-center border border-border bg-lime px-6 font-display text-base font-bold whitespace-nowrap text-ink"
            >
              {t("findPhones")}
            </Link>
          </form>
        </div>
      </section>

      {/* FILTER BAR — stacks on mobile, horizontal .dc.html bar on md+ */}
      <section className="flex flex-col border-b border-border md:flex-row md:flex-wrap md:items-stretch">
        <div className="flex items-stretch border-b border-border md:border-b-0">
          {tabs.map((tab, i) => (
            <Link
              key={tab.label}
              href={tab.href}
              className={`browse-press flex-1 py-[14px] text-center font-display text-[15px] font-bold md:flex-none md:px-[26px] ${i > 0 ? "border-s border-border" : ""} ${i === 0 ? "bg-lime" : "bg-transparent"} text-ink`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-col gap-3 px-5 py-4 md:min-w-[280px] md:flex-1 md:flex-row md:flex-wrap md:items-center md:justify-end md:gap-[22px] md:border-s md:border-border md:px-10 md:py-3">
          <label className="flex items-center justify-between gap-[10px] text-sm font-semibold md:justify-start">
            {t("budget")}:
            <select className="min-w-0 flex-1 border border-border bg-white px-3 py-[9px] text-sm font-semibold md:flex-none">
              <option>{t("budgetAny")}</option>
              <option>{t("budgetU50")}</option>
              <option>{t("budget50to100")}</option>
              <option>{t("budgetOver100")}</option>
            </select>
          </label>
          <label className="flex items-center justify-between gap-[10px] text-sm font-semibold md:justify-start">
            {t("cityLabel")}:
            <select className="min-w-0 flex-1 border border-border bg-white px-3 py-[9px] text-sm font-semibold md:flex-none">
              <option>Lahore</option>
              <option>Karachi</option>
              <option>Islamabad</option>
              <option>Faisalabad</option>
            </select>
          </label>
          <label className="flex items-center justify-between gap-[10px] text-sm font-semibold md:justify-start">
            {t("sort")}:
            <select className="min-w-0 flex-1 border border-border bg-white px-3 py-[9px] text-sm font-semibold md:flex-none">
              <option>{t("sortNewest")}</option>
              <option>{t("sortLow")}</option>
              <option>{t("sortHigh")}</option>
            </select>
          </label>
        </div>
      </section>

      {/* FRESH LISTINGS */}
      <section className="px-5 pt-[34px] pb-12 md:px-10">
        <div className="mb-[22px] flex items-end justify-between">
          <h2 className="font-display text-[clamp(30px,3.6vw,46px)] font-extrabold tracking-[-1.5px]">
            {t("fresh")}
          </h2>
          <Link
            href="/phones"
            className="flex items-center gap-[7px] border-b border-border pb-[3px] text-[15px] font-bold"
          >
            {t("viewAll")}
          </Link>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-6">
          {cards.map((card, index) => {
            const reveal = browseScrollReveal(index);
            return (
              <MarketListingCard
                key={card.id}
                card={card}
                className={reveal.className}
                style={reveal.style}
              />
            );
          })}
        </div>
      </section>

      {/* PHONE DOCTOR — value estimate entry point (estimate only, not an offer) */}
      <section className="mb-[54px] px-5 md:px-10" aria-labelledby="home-phone-doctor">
        <div className="grid overflow-hidden border border-border bg-surface md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className="flex flex-col justify-center gap-4 px-6 py-8 md:px-11 md:py-[46px]">
            <div className="text-[13px] font-bold tracking-[2px] text-clay-ink">
              {pd("home.eyebrow")}
            </div>
            <h2
              id="home-phone-doctor"
              className="font-display text-[clamp(28px,3.4vw,42px)] leading-none font-extrabold tracking-[-1px] rtl:leading-[1.6]"
            >
              {pd("home.title")}
            </h2>
            <p className="max-w-[440px] text-[15px] font-medium text-muted-foreground">
              {pd("home.body")}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/phone-doctor"
                prefetch={false}
                className="inline-flex items-center gap-2 border border-border bg-lime px-[22px] py-3 font-display text-[15px] font-bold text-ink transition-transform duration-(--duration-fast) active:scale-[0.98] reduced-motion:active:scale-100"
              >
                <Stethoscope aria-hidden className="size-4" />
                {pd("home.cta")}
                <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
              </Link>
              <span className="text-xs text-muted-foreground">{pd("home.note")}</span>
            </div>
          </div>
          <ul
            aria-hidden
            className="grid grid-cols-3 gap-3 border-t border-border bg-sand p-6 md:border-s-2 md:border-t-0 md:p-10"
          >
            {(["front", "back", "sides"] as const).map((slot) => (
              <li
                key={slot}
                className="flex aspect-[3/4] flex-col items-center justify-end gap-2 border border-border bg-paper p-2 text-ink"
              >
                <span className="flex size-full items-center justify-center">
                  <span
                    className={
                      slot === "sides"
                        ? "h-3/4 w-2 rounded-full border border-border"
                        : "h-3/4 w-1/2 rounded-[10px] border border-border"
                    }
                  />
                </span>
                <span className="text-xs font-bold">{pd(`photos.slots.${slot}`)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CAMPAIGN STRIP */}
      <section className="mb-[54px] px-5 md:px-10">
        <div className="browse-scroll-in grid min-h-[300px] grid-cols-1 overflow-hidden border border-border md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="flex flex-col justify-center gap-4 bg-ink px-11 py-[46px] text-paper">
            <div className="text-[13px] font-bold tracking-[2px] text-lime">{t("forSellers")}</div>
            <h3 className="font-display text-[clamp(28px,3.4vw,42px)] leading-none font-extrabold tracking-[-1px]">
              {t("sellerTitle")}
            </h3>
            <p className="max-w-[360px] text-[15px] font-medium text-paper/80">{t("sellerBody")}</p>
            <Link
              href="/sell"
              prefetch={false}
              className="browse-press self-start border border-lime bg-lime px-[22px] py-3 font-display text-[15px] font-bold text-ink"
            >
              {t("startSelling")}
            </Link>
          </div>
          <div className="relative min-h-[220px] overflow-hidden">
            <Image
              src="/campaigns/seller-titanium.png"
              alt=""
              fill
              sizes="(min-width:768px) 55vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
