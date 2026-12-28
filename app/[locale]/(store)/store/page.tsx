import { BadgeCheck, PackageCheck, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DaamStore, type StorePhone } from "@/components/daam/daam-store";
import { formatPKR } from "@/lib/domain/pricing";
import { brands, daamListings } from "@/lib/mock/marketplace";
import { storeStagger } from "@/lib/store/motion";
import { getTrendingSlugs } from "@/lib/store/trending";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("DaamStore");
  return { title: `${t("storeName")} · ${t("title")} | Daam` };
}

export default async function StoreHomePage({ searchParams }: PageProps<"/[locale]/store">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const brandParam = typeof sp.brand === "string" ? sp.brand : "all";
  const brand = brands.some((b) => b.slug === brandParam) ? brandParam : "all";
  const [t, trending] = await Promise.all([getTranslations("DaamStore"), getTrendingSlugs()]);

  const phones: StorePhone[] = daamListings.map((l) => ({
    id: l.id,
    slug: l.slug,
    href: l.href,
    name: l.modelName,
    price: l.pricePkr,
    priceLabel: l.comingSoon && l.pricePkr === 0 ? t("priceSoon") : formatPKR(l.pricePkr),
    brand: l.brand,
    available: !l.unavailable,
    comingSoon: l.comingSoon === true,
    image: l.imageUrl,
    image2: l.gallery?.[1] ?? null,
  }));
  const inStock = phones.filter((p) => p.available).length;

  const points = [
    { Icon: PackageCheck, label: t("hlSealed") },
    { Icon: BadgeCheck, label: t("hlPta") },
    { Icon: ShieldCheck, label: t("hlSoldByDaam") },
  ];

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-7 md:px-8 lg:px-10">
      {q === "" && brand === "all" ? (
        <section className="mb-7 grid gap-5 border border-border bg-white p-5 text-ink md:grid-cols-[1.3fr_1fr] md:items-center md:p-8">
          <div>
            <h1
              style={storeStagger(0)}
              className="store-in font-display text-[clamp(30px,4.4vw,56px)] leading-[0.95] font-extrabold tracking-[-1.6px] rtl:leading-[1.25]"
            >
              {t("heroTitle")}
            </h1>
            <p
              style={storeStagger(1)}
              className="store-in mt-3 max-w-[560px] text-[15px] font-medium text-body"
            >
              {t("intro")}
            </p>
            <p style={storeStagger(2)} className="store-in mt-3 font-mono text-[13px] font-bold">
              {t("inStockCount", { count: inStock })}
            </p>
          </div>
          <ul className="flex flex-col gap-3">
            {points.map(({ Icon, label }, i) => (
              <li
                key={label}
                style={storeStagger(i + 3)}
                className="store-in flex items-center gap-3 border border-border bg-sand px-4 py-3 text-[15px] font-bold"
              >
                <Icon aria-hidden className="size-5 shrink-0" />
                {label}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <h1 className="sr-only">{t("storeName")}</h1>
      )}
      <DaamStore
        key={`${q}|${brand}`}
        phones={phones}
        brands={brands}
        trending={trending}
        initialQuery={q}
        initialBrand={brand}
        focusSearch={sp.focus === "search"}
      />
    </main>
  );
}
