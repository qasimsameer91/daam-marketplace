import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PartIcon } from "@/components/store/part-icon";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import type { PartCategory } from "@/lib/mock/daam-pc-parts";
import {
  isPartCategory,
  listParts,
  PART_CATEGORIES,
  partBrands,
  partCounts,
  partHref,
  partSpecLine,
  type PartSort,
} from "@/lib/store/pc-parts";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("StorePc");
  return { title: `${t("title")} | Daam Store`, description: t("intro") };
}

export default async function PcPartsPage({ searchParams }: PageProps<"/[locale]/store/pc">) {
  const sp = await searchParams;
  const t = await getTranslations("StorePc");
  const cat: PartCategory = isPartCategory(sp.cat) ? sp.cat : "gpu";
  const brands = partBrands(cat);
  const brand =
    typeof sp.brand === "string" && brands.some((b) => b.key === sp.brand) ? sp.brand : "all";
  const sort: PartSort = sp.sort === "low" || sp.sort === "high" ? sp.sort : "default";
  const list = listParts(cat, brand, sort);
  const counts = partCounts();
  const q = (c: PartCategory, b: string, s: PartSort) =>
    `/store/pc?${new URLSearchParams({
      ...(c !== "gpu" ? { cat: c } : {}),
      ...(b !== "all" ? { brand: b } : {}),
      ...(s !== "default" ? { sort: s } : {}),
    })}`;
  const chip = (active: boolean) =>
    cn(
      "inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-[13px] font-semibold",
      active ? "bg-ink text-paper" : "bg-white hover:bg-lime hover:text-ink",
    );

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 md:px-8 lg:px-10">
      <h1 className="font-display text-[clamp(28px,3.6vw,46px)] font-extrabold tracking-[-1px]">
        {t("title")}
      </h1>
      <p className="mt-2 max-w-[640px] text-[15px] text-muted-foreground">{t("intro")}</p>

      <nav aria-label={t("categories")} className="mt-6 flex flex-wrap gap-2">
        {PART_CATEGORIES.map((c) => (
          <Link
            key={c}
            href={q(c, "all", sort)}
            prefetch={false}
            aria-current={c === cat ? "page" : undefined}
            className={chip(c === cat)}
          >
            <PartIcon category={c} className="size-4" />
            {t(`cats.${c}`)}
            <span className="font-mono text-[11px] opacity-70">{counts[c]}</span>
          </Link>
        ))}
      </nav>
      <div className="mt-3 flex flex-wrap gap-2" aria-label={t("brands")}>
        <Link href={q(cat, "all", sort)} prefetch={false} className={chip(brand === "all")}>
          {t("allBrands")}
        </Link>
        {brands.map((b) => (
          <Link
            key={b.key}
            href={q(cat, b.key, sort)}
            prefetch={false}
            className={chip(brand === b.key)}
          >
            {b.name}
          </Link>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2" aria-label={t("sort")}>
        {(["default", "low", "high"] as PartSort[]).map((s) => (
          <Link key={s} href={q(cat, brand, s)} prefetch={false} className={chip(sort === s)}>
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
          {list.map((p) => (
            <li key={p.slug}>
              <Link
                href={partHref(p)}
                prefetch={false}
                className="flex h-full flex-col rounded-[14px] border border-border bg-white outline-none hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-transform"
              >
                <div className="grid aspect-[4/3] place-items-center rounded-t-[14px] bg-sand text-muted-foreground">
                  <PartIcon category={p.category} className="size-14" />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-3">
                  <span className="text-[11px] font-bold tracking-[1px] uppercase">{p.brand}</span>
                  <span className="line-clamp-2 font-display text-[15px] leading-snug font-bold">
                    {p.name}
                  </span>
                  <span className="line-clamp-2 font-mono text-[12px] text-muted-foreground">
                    {partSpecLine(p)}
                  </span>
                  <span className="mt-auto flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-lime px-2 py-[2px] font-mono text-[14px] font-bold text-ink">
                      {formatPKR(p.price)}
                    </span>
                    {!p.available ? (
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
