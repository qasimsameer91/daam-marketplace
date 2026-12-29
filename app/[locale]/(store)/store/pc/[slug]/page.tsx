import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PartIcon } from "@/components/store/part-icon";
import { StoreBuyBox } from "@/components/store/store-buy-box";
import { formatPKR } from "@/lib/domain/pricing";
import { Link } from "@/lib/i18n/navigation";
import { findPart, partHref } from "@/lib/store/pc-parts";

const KNOWN_SPECS = [
  "gpu",
  "vram",
  "boost_clock",
  "power",
  "psu",
  "length",
  "outputs",
  "form_factor",
  "socket",
  "capacity",
  "panel",
  "chipset",
  "resolution",
  "memory",
  "refresh",
  "efficiency",
  "wattage",
  "response",
  "size",
  "interface",
  "modularity",
  "type",
  "speed",
  "wifi",
  "packaging",
  "standard",
  "latency",
  "cores",
  "read",
  "gpu_connector",
  "feature",
  "threads",
  "lighting",
  "curved",
  "profile",
  "cache",
  "heatsink",
] as const;
type SpecKey = (typeof KNOWN_SPECS)[number];
const isSpecKey = (k: string): k is SpecKey => (KNOWN_SPECS as readonly string[]).includes(k);

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/store/pc/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = findPart(slug);
  if (!p) return {};
  return { title: `${p.name} · ${formatPKR(p.price)} | Daam Store` };
}

export default async function PartPage({ params }: PageProps<"/[locale]/store/pc/[slug]">) {
  const { slug } = await params;
  const p = findPart(slug);
  if (!p) notFound();
  const t = await getTranslations("StorePc");
  const rows = p.specs.map(([k, v]) => [isSpecKey(k) ? t(`spec.${k}`) : k, v] as const);

  return (
    <main className="mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8">
      <nav aria-label={t("breadcrumb")} className="mb-5 text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link
              href="/store/pc"
              className="inline-flex min-h-11 items-center hover:text-foreground"
            >
              {t("title")}
            </Link>
          </li>
          <ChevronRight aria-hidden className="size-4 rtl:rotate-180" />
          <li>
            <Link
              href={p.category === "gpu" ? "/store/pc" : `/store/pc?cat=${p.category}`}
              className="inline-flex min-h-11 items-center hover:text-foreground"
            >
              {t(`cats.${p.category}`)}
            </Link>
          </li>
        </ol>
      </nav>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="grid aspect-[4/3] place-items-center rounded-[14px] border border-border bg-sand text-muted-foreground">
          <div className="flex flex-col items-center gap-2 text-center">
            <PartIcon category={p.category} className="size-20" />
            <span className="text-[13px]">{t("photoSoon")}</span>
          </div>
        </div>
        <div className="flex flex-col gap-5 self-start rounded-[14px] border border-border bg-white p-5 md:p-7">
          <span className="text-[13px] font-bold tracking-[1px] uppercase">{p.brand}</span>
          <h1 className="font-display text-[clamp(24px,3vw,36px)] leading-tight font-extrabold">
            {p.name}
          </h1>
          <span className="self-start rounded-full bg-lime px-3 py-1 font-mono text-[24px] font-bold text-ink">
            {formatPKR(p.price)}
          </span>
          <p className="text-[13px] text-muted-foreground">
            {p.available ? t("newSealed") : t("outOfStockNote")}
          </p>
          <StoreBuyBox
            item={{
              id: `pc-${p.slug}`,
              name: p.name,
              price: p.price,
              image: null,
              href: partHref(p),
            }}
            available={p.available}
            comingSoon={false}
          />
        </div>
      </div>
      <section
        aria-labelledby="pc-specs"
        className="mt-10 max-w-3xl rounded-[14px] border border-border bg-white p-6"
      >
        <h2 id="pc-specs" className="mb-3 font-display text-xl font-extrabold">
          {t("specsTitle")}
        </h2>
        <dl className="divide-y divide-border">
          {rows.map(([k, v], i) => (
            <div
              key={`${k}-${i}`}
              className="grid grid-cols-[minmax(110px,35%)_1fr] gap-4 py-3 text-[15px]"
            >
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
