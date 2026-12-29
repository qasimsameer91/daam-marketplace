import { Laptop } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import {
  BRAND_NAMES,
  laptopBrands,
  laptopHref,
  laptopSpecLine,
  listLaptops,
  type LaptopSort,
} from "@/lib/store/laptops";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("StoreLaptops");
  return { title: `${t("title")} | Daam Store`, description: t("intro") };
}

export default async function LaptopsPage({ searchParams }: PageProps<"/[locale]/store/laptops">) {
  const sp = await searchParams;
  const t = await getTranslations("StoreLaptops");
  const brands = laptopBrands();
  const brand =
    typeof sp.brand === "string" && brands.some((b) => b.slug === sp.brand) ? sp.brand : "all";
  const sort: LaptopSort = sp.sort === "low" || sp.sort === "high" ? sp.sort : "default";
  const list = listLaptops(brand, sort);
  const inStock = list.filter((l) => l.available).length;
  const q = (b: string, s: LaptopSort) =>
    `/store/laptops?${new URLSearchParams({
      ...(b !== "all" ? { brand: b } : {}),
      ...(s !== "default" ? { sort: s } : {}),
    })}`;
  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-11 items-center rounded-full border border-border px-4 text-[13px] font-semibold",
      active ? "bg-ink text-paper" : "bg-white hover:bg-lime hover:text-ink",
    );

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 md:px-8 lg:px-10">
      <h1 className="font-display text-[clamp(28px,3.6vw,46px)] font-extrabold tracking-[-1px]">
        {t("title")}
      </h1>
      <p className="mt-2 max-w-[640px] text-[15px] text-muted-foreground">{t("intro")}</p>
      <p className="mt-2 font-mono text-[13px] font-bold">
        {t("inStockCount", { count: inStock })}
      </p>

      <nav aria-label={t("brands")} className="mt-6 flex flex-wrap gap-2">
        <Link href={q("all", sort)} prefetch={false} className={chip(brand === "all")}>
          {t("all")}
        </Link>
        {brands.map((b) => (
          <Link
            key={b.slug}
            href={q(b.slug, sort)}
            prefetch={false}
            className={chip(brand === b.slug)}
          >
            {BRAND_NAMES[b.slug] ?? b.slug}
          </Link>
        ))}
      </nav>
      <div className="mt-3 flex flex-wrap gap-2" aria-label={t("sort")}>
        {(["default", "low", "high"] as LaptopSort[]).map((s) => (
          <Link key={s} href={q(brand, s)} prefetch={false} className={chip(sort === s)}>
            {t(`sorts.${s}`)}
          </Link>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="mt-10 rounded-[14px] border border-border bg-white p-6 text-[15px]">
          {t("empty")}
        </p>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((l) => (
            <li key={l.slug}>
              <Link
                href={laptopHref(l)}
                prefetch={false}
                className="flex h-full flex-col rounded-[14px] border border-border bg-white outline-none hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-transform"
              >
                <div className="grid aspect-[4/3] place-items-center rounded-t-[14px] bg-sand text-muted-foreground">
                  <Laptop aria-hidden className="size-14" strokeWidth={1.2} />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-3">
                  <span className="line-clamp-2 font-display text-[15px] leading-snug font-bold">
                    {l.name}
                  </span>
                  <span className="line-clamp-2 font-mono text-[12px] text-muted-foreground">
                    {laptopSpecLine(l)}
                  </span>
                  <span className="mt-auto flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-lime px-2 py-[2px] font-mono text-[14px] font-bold text-ink">
                      {formatPKR(l.price)}
                    </span>
                    {!l.available ? (
                      <span className="text-[12px] font-semibold text-muted-foreground">
                        {t("outOfStock")}
                      </span>
                    ) : null}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 text-[12px] text-muted-foreground">{t("photoSoon")}</p>
    </main>
  );
}
