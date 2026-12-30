import type { ReactNode } from "react";
import {
  Activity,
  BadgeCheck,
  Cable,
  ChevronRight,
  CircuitBoard,
  Cpu,
  Gauge,
  Gpu,
  HardDrive,
  Layers,
  Leaf,
  Maximize2,
  MemoryStick,
  Monitor,
  PackageCheck,
  PackageX,
  PlugZap,
  Ruler,
  ShieldCheck,
  Timer,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { CardPhoto } from "@/components/store/card-photo";
import { ListingGallery } from "@/components/listing/listing-gallery";
import { JsonLd } from "@/components/seo/json-ld";
import { CardSpecLine } from "@/components/store/card-spec-line";
import { OverviewBand } from "@/components/store/store-overview";
import { StoreBuyBox } from "@/components/store/store-buy-box";
import { formatPKR } from "@/lib/domain/pricing";
import { cardImage } from "@/lib/store/card-image";
import { Link } from "@/lib/i18n/navigation";
import { storeColumn, storeStagger } from "@/lib/store/motion";
import {
  MIN_OVERVIEW_TILES,
  type SectionTile,
  type SectionTileKey,
  type SectionTileSub,
} from "@/lib/store/section-overview";

const TILE_ICONS: Record<SectionTileKey, LucideIcon> = {
  processor: Cpu,
  memory: MemoryStick,
  storage: HardDrive,
  display: Monitor,
  graphics: Gpu,
  vram: MemoryStick,
  boostClock: Gauge,
  power: Zap,
  psuRecommended: PlugZap,
  outputs: Cable,
  coresThreads: Cpu,
  cores: Cpu,
  socket: CircuitBoard,
  cache: Layers,
  capacity: MemoryStick,
  speed: Gauge,
  latency: Timer,
  memoryType: MemoryStick,
  interface: Cable,
  readSpeed: Gauge,
  formFactor: Ruler,
  chipset: CircuitBoard,
  wifi: Wifi,
  wattage: Zap,
  efficiency: Leaf,
  cables: Cable,
  standard: BadgeCheck,
  screenSize: Monitor,
  resolution: Maximize2,
  refresh: Activity,
  panel: Layers,
};

/** Text values (model names, port lists) are drawn smaller than one big number. */
function valueSize(value: string): "medium" | "long" | undefined {
  if (value.length > 14) return "long";
  if (value.length > 7) return "medium";
  return undefined;
}

export interface SectionSimilarItem {
  id: string;
  href: string;
  name: string;
  price: number;
  specs: string[];
  /** Original hero photo, or null for the icon tile (the row shows its card cut-out). */
  image: string | null;
}

/**
 * Product page for a laptop or a PC part, in the phone page's layout (app/[locale]/(store)/
 * store/[slugId]): product bar, breadcrumb, photo + buy box, trust lines, "at a glance" band,
 * full specifications and similar items. Data comes in ready; this only draws it.
 */
export async function SectionProductPage({
  name,
  brand,
  price,
  available,
  cartId,
  href,
  images = [],
  imageAlts,
  renderIcon,
  crumbs,
  tiles,
  specRows,
  specNote,
  similarTitle,
  similar,
  jsonLd,
  buy,
  trust: trustOverride,
  badgeLabel,
}: {
  name: string;
  brand: string;
  price: number;
  available: boolean;
  /** Cart line id: `laptop-<slug>` or `pc-<slug>`. */
  cartId: string;
  href: string;
  /** Studio photos, hero first. Without any the page shows a sand tile with the section icon. */
  images?: readonly string[];
  /** Alt text per photo (same order as `images`); missing ones get "<name>, photo n of total". */
  imageAlts?: readonly (string | null)[];
  /** Draws the section icon (Laptop icon or PartIcon) at the given size class. */
  renderIcon: (className: string) => ReactNode;
  /** Breadcrumb after "Daam Store": section, then brand or category. */
  crumbs: { label: string; href: string }[];
  tiles: SectionTile[];
  specRows: [string, string][];
  specNote: string;
  similarTitle: string;
  similar: SectionSimilarItem[];
  jsonLd: object;
  /** Replaces the price + buy buttons (leather cases pick a phone model and colour first). */
  buy?: ReactNode;
  /** Replaces the three default trust lines. */
  trust?: { icon: LucideIcon; label: string }[];
  /** Replaces "Brand new · Sealed box" on the in-stock badge. */
  badgeLabel?: string;
}) {
  const t = await getTranslations("SectionProduct");
  const store = await getTranslations("DaamStore");
  const ap = await getTranslations("Ap");

  const sub = (s: SectionTileSub | undefined): string | undefined => {
    if (!s) return undefined;
    if (s.key === "plain") return s.v;
    if ("v" in s) return t(`subs.${s.key}`, { v: s.v });
    return t(`subs.${s.key}`);
  };

  const trust = trustOverride ?? [
    { icon: PackageCheck, label: t("trust.sealed") },
    { icon: BadgeCheck, label: t("trust.warranty") },
    { icon: ShieldCheck, label: t("trust.daam") },
  ];

  return (
    <div className="ap ap-pdp">
      {/* Product bar: name on the start side, sections and Buy on the end side. */}
      <div className="ap-subnav">
        <div className="ap-subnav-in mx-auto w-full max-w-[1440px] px-5 md:px-8 lg:px-10">
          <span className="ap-subnav-name">{name}</span>
          <nav aria-label={name} className="ap-subnav-links">
            <a href="#overview">{ap("pdpOverview")}</a>
            <a href="#store-specs">{ap("pdpSpecs")}</a>
            <a href="#buy" className="ap-btn ap-btn-sm">
              {ap("pdpBuy")}
            </a>
          </nav>
        </div>
      </div>
      <main className="mx-auto w-full max-w-[1440px] px-5 pt-6 pb-16 md:px-8 lg:px-10">
        <JsonLd data={jsonLd} />

        <nav aria-label={store("breadcrumb")} className="mb-5 text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1">
            {[{ label: store("storeName"), href: "/store" }, ...crumbs].map((c, i) => (
              <li key={i} className="inline-flex items-center gap-1">
                {i > 0 ? <ChevronRight aria-hidden className="size-4 rtl:rotate-180" /> : null}
                <Link
                  href={c.href}
                  prefetch={false}
                  className="inline-flex min-h-11 items-center hover:text-foreground"
                >
                  {c.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>

        <div
          id="overview"
          data-signature-card
          className="grid gap-8 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12"
        >
          <div data-signature-image className="min-w-0">
            {images.length > 0 ? (
              <ListingGallery
                images={images.map((src, i) => ({
                  src,
                  alt:
                    imageAlts?.[i] ??
                    (images.length > 1
                      ? t("photoAlt", { name, n: i + 1, total: images.length })
                      : name),
                }))}
                title={name}
              />
            ) : (
              <div className="grid aspect-[4/3] place-items-center bg-sand text-ink/40">
                <div className="flex flex-col items-center gap-3 px-6 text-center">
                  {renderIcon("size-20")}
                  <span className="text-[13px] text-muted-foreground">{t("photoSoon")}</span>
                </div>
              </div>
            )}
          </div>

          <div
            id="buy"
            style={storeStagger(1)}
            className="ap-buybox store-in flex flex-col gap-5 self-start border border-border bg-white p-5 md:p-7"
          >
            <div className="flex flex-wrap gap-2">
              {available ? (
                <span className="inline-flex items-center gap-1 border-[1.5px] border-border bg-lime px-2 py-[3px] text-[12px] font-bold text-ink">
                  <PackageCheck aria-hidden className="size-[14px]" />
                  {badgeLabel ?? t("badgeNew")}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 border-[1.5px] border-border bg-white px-2 py-[3px] text-[12px] font-bold text-ink">
                  <PackageX aria-hidden className="size-[14px]" />
                  {t("outOfStock")}
                </span>
              )}
              <span className="inline-flex items-center gap-1 border-[1.5px] border-border px-2 py-[3px] text-[12px] font-bold">
                {renderIcon("size-[14px]")}
                {brand}
              </span>
            </div>
            <h1 className="font-display text-[clamp(28px,3.6vw,46px)] leading-[0.98] font-extrabold tracking-[-1.2px] rtl:leading-[1.3]">
              {name}
            </h1>
            {buy ?? (
              <>
                <div className="flex flex-col gap-1">
                  <span
                    data-signature-price
                    className="store-price-swing daam-shine-host inline-block self-start bg-lime px-3 py-[5px] font-mono text-[28px] font-bold text-ink"
                  >
                    {formatPKR(price)}
                  </span>
                  {!available ? (
                    <p role="status" className="text-[13px] text-muted-foreground">
                      {t("outOfStockNote")}
                    </p>
                  ) : null}
                </div>
                <StoreBuyBox
                  item={{ id: cartId, name, price, image: cardImage(images[0]), href }}
                  available={available}
                  comingSoon={false}
                />
                {available ? (
                  <p className="text-[13px] text-muted-foreground">{t("confirmNote")}</p>
                ) : null}
              </>
            )}

            <ul className="flex flex-col gap-3 border-t border-border pt-5">
              {trust.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-3 text-[15px] font-semibold">
                  <Icon aria-hidden className="size-5 shrink-0" />
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {tiles.length >= MIN_OVERVIEW_TILES ? (
          <OverviewBand
            eyebrow={t("overview.eyebrow")}
            title={t("overview.title", { name })}
            intro={t("overview.intro")}
            tiles={tiles.map((tile) => ({
              key: tile.key,
              icon: TILE_ICONS[tile.key],
              label: t(`tiles.${tile.key}`),
              value: tile.value,
              sub: sub(tile.sub),
              size: valueSize(tile.value),
            }))}
          />
        ) : null}

        <section
          aria-labelledby="store-specs"
          className="mt-12 max-w-4xl border border-border bg-white p-6"
        >
          <h2 id="store-specs" className="mb-4 font-display text-xl font-extrabold">
            {store("specsTitle")}
          </h2>
          <dl className="divide-y divide-border">
            {specRows.map(([k, v], i) => (
              <div
                key={`${k}-${i}`}
                className="grid grid-cols-[minmax(110px,35%)_1fr] gap-4 py-3 text-[15px]"
              >
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="font-mono text-[14px] font-semibold break-words">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[12px] text-muted-foreground">{specNote}</p>
        </section>

        {similar.length > 0 ? (
          <section aria-labelledby="store-more" className="ap-pdp-more mt-14">
            <h2
              id="store-more"
              className="mb-5 font-display text-2xl font-extrabold tracking-[-0.6px]"
            >
              {similarTitle}
            </h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {similar.map((p, i) => {
                const photo = cardImage(p.image);
                return (
                  <Link
                    key={p.id}
                    href={p.href}
                    prefetch={false}
                    style={storeColumn(i)}
                    className="store-scroll-in store-lift flex flex-col border border-border bg-white outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="relative grid aspect-[4/3] place-items-center overflow-hidden border-b border-border bg-sand text-ink/40">
                      {photo ? (
                        <CardPhoto
                          src={photo}
                          alt={p.name}
                          loading="lazy"
                          sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                          className="store-photo object-cover"
                        />
                      ) : (
                        renderIcon("size-12")
                      )}
                    </div>
                    <div className="p-3">
                      <div className="truncate font-display text-[15px] font-bold">{p.name}</div>
                      <CardSpecLine values={p.specs} className="mt-0.5" />
                      <span className="mt-1 inline-block bg-lime px-[6px] py-[2px] font-mono text-[14px] font-bold text-ink">
                        {formatPKR(p.price)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
}
