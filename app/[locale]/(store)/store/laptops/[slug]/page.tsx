import { ChevronRight, Laptop } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { StoreBuyBox } from "@/components/store/store-buy-box";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import { BRAND_NAMES, findLaptop, laptopHref } from "@/lib/store/laptops";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/store/laptops/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const l = findLaptop(slug);
  if (!l) return {};
  return { title: `${l.name} · ${formatPKR(l.price)} | Daam Store` };
}

const SPEC_KEYS = ["processor", "ram", "storage", "display", "gpu", "os", "weight"] as const;

export default async function LaptopPage({ params }: PageProps<"/[locale]/store/laptops/[slug]">) {
  const { slug } = await params;
  const l = findLaptop(slug);
  if (!l) notFound();
  const t = await getTranslations("StoreLaptops");
  const brand = BRAND_NAMES[l.brand] ?? l.brand;
  const rows = SPEC_KEYS.filter((k) => l[k]).map((k) => [t(`spec.${k}`), l[k] as string]);
  if (l.colours.length > 0) rows.push([t("spec.colours"), l.colours.join(", ")]);

  return (
    <main className="mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8">
      <nav aria-label={t("breadcrumb")} className="mb-5 text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link
              href="/store/laptops"
              className="inline-flex min-h-11 items-center hover:text-foreground"
            >
              {t("title")}
            </Link>
          </li>
          <ChevronRight aria-hidden className="size-4 rtl:rotate-180" />
          <li className="inline-flex min-h-11 items-center">{brand}</li>
        </ol>
      </nav>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="grid aspect-[4/3] place-items-center rounded-[14px] border border-border bg-sand text-muted-foreground">
          <div className="flex flex-col items-center gap-2 text-center">
            <Laptop aria-hidden className="size-20" strokeWidth={1.1} />
            <span className="text-[13px]">{t("photoSoon")}</span>
          </div>
        </div>
        <div className="flex flex-col gap-5 self-start rounded-[14px] border border-border bg-white p-5 md:p-7">
          <span className="text-[13px] font-bold tracking-[1px] uppercase">{brand}</span>
          <h1 className="font-display text-[clamp(24px,3vw,36px)] leading-tight font-extrabold">
            {l.name}
          </h1>
          <span className="self-start rounded-full bg-lime px-3 py-1 font-mono text-[24px] font-bold text-ink">
            {formatPKR(l.price)}
          </span>
          <StoreBuyBox
            item={{
              id: `laptop-${l.slug}`,
              name: l.name,
              price: l.price,
              image: null,
              href: laptopHref(l),
            }}
            available={l.available}
            comingSoon={false}
          />
        </div>
      </div>
      <section
        aria-labelledby="lp-specs"
        className="mt-10 max-w-3xl rounded-[14px] border border-border bg-white p-6"
      >
        <h2 id="lp-specs" className="mb-3 font-display text-xl font-extrabold">
          {t("specsTitle")}
        </h2>
        <dl className="divide-y divide-border">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[minmax(110px,35%)_1fr] gap-4 py-3 text-[15px]">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="font-mono text-[14px] font-semibold break-words">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-[12px] text-muted-foreground">{t("specNote")}</p>
      </section>
    </main>
  );
}
