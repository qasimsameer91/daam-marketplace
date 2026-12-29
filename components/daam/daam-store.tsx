"use client";
import { CatalogImage } from "@/components/daam/catalog-image";
import { useCardMotion } from "@/hooks/use-card-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ShoppingCart, Check, Clock, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link, useRouter } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";
import { addToCart as addItem } from "@/lib/store/cart";
import { storeReveal, storeStagger } from "@/lib/store/motion";
import { useStoreCart } from "@/hooks/use-store-cart";
import { useAddToCartSignature } from "@/hooks/use-add-to-cart-signature";
import { StoreSearch } from "@/components/store/store-search";
import { CardSpecLine } from "@/components/store/card-spec-line";
import type { CardSpecs } from "@/lib/store/card-specs";
import { pickHotPhones } from "@/lib/store/hot";
import { matchesSearch, rankPhones } from "@/lib/store/search";
import { StoreFilterBar } from "@/components/store/store-filters";
import {
  activeFilterCount,
  matchesFilters,
  NO_FILTERS,
  parseFilters,
  parseSort,
  sortPhones,
  writeFilters,
  type PhoneFacets,
  type StoreFilters,
  type StoreSort,
} from "@/lib/store/filters";

/** Serializable shape the server page passes down. No seller/contact data on Daam stock. */
export interface StorePhone {
  id: string;
  /** Stable store slug (used by the view counter). */
  slug: string;
  href: string;
  name: string;
  price: number;
  priceLabel: string;
  brand: string;
  available: boolean;
  /** Not stocked yet: "Will be available soon" instead of "Not available"; price 0 = not announced. */
  comingSoon: boolean;
  /** Studio hero photo (lossless WebP, served as-is), or null for the placeholder. */
  image: string | null;
  /** Second studio angle (camera close-up), shown on hover or a long press. */
  image2?: string | null;
  /** Storage, battery and screen size for the card (unknown ones left out). */
  specs?: CardSpecs;
  /** RAM/storage/5G/launch for the store filters (from the spec file, on the server). */
  facets?: PhoneFacets;
}

interface DaamStoreProps {
  phones: StorePhone[];
  brands: { slug: string; name: string }[];
  /** Store slugs, most viewed this week first (from the view counter). */
  trending?: string[];
  initialQuery?: string;
  /** Put the cursor in the search box (store bottom bar "Search"). */
  focusSearch?: boolean;
}

const PAGE = 24;
/**
 * Daam's own "New mobiles" store — a secure, buy-direct experience (no chat, no bidding).
 * Search, brand categories, a hot strip, then a Buy / Add-to-cart grid.
 */
export function DaamStore({
  phones,
  brands,
  trending = [],
  initialQuery = "",
  focusSearch = false,
}: DaamStoreProps) {
  const cardMotion = useCardMotion();
  const t = useTranslations("DaamStore");
  const router = useRouter();
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [shown, setShown] = useState(PAGE);
  // Brand, filters and sort live in the URL query: a filtered view can be shared, and the back
  // button steps back through it. Read here; written with history.pushState (no server round
  // trip; Next keeps useSearchParams in step).
  const searchParams = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);
  const sort = parseSort(searchParams);
  const brandParam = searchParams.get("brand") ?? "all";
  const brand = brands.some((b) => b.slug === brandParam) ? brandParam : "all";
  const cart = useStoreCart();
  const signature = useAddToCartSignature();

  useEffect(() => {
    if (focusSearch) searchRef.current?.focus();
  }, [focusSearch]);

  function pushQuery(next: { brand?: string; filters?: StoreFilters; sort?: StoreSort }) {
    const q = writeFilters(
      new URLSearchParams(window.location.search),
      next.filters ?? filters,
      next.sort ?? sort,
    );
    const b = next.brand ?? brand;
    if (b === "all") q.delete("brand");
    else q.set("brand", b);
    // Keep the typed search in the link; the one-shot "focus the search box" flag goes.
    if (query.trim()) q.set("q", query.trim());
    else q.delete("q");
    q.delete("focus");
    const qs = q.toString();
    window.history.pushState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
    setShown(PAGE);
  }
  const setBrand = (slug: string) => pushQuery({ brand: slug });
  const setSort = (value: StoreSort) => pushQuery({ sort: value });
  const setFilters = (value: StoreFilters) => pushQuery({ filters: value });

  const brandsPresent = useMemo(() => {
    const set = new Set(phones.map((p) => p.brand));
    return brands.filter((b) => set.has(b.slug));
  }, [phones, brands]);

  // Brand chips in the search panel: the brands with the most phones in stock first.
  const popularBrands = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of phones) if (p.available) counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
    return [...brandsPresent]
      .filter((b) => (counts.get(b.slug) ?? 0) > 0)
      .sort((a, b) => (counts.get(b.slug) ?? 0) - (counts.get(a.slug) ?? 0))
      .slice(0, 10);
  }, [phones, brandsPresent]);

  const filtered = useMemo(() => {
    const list = phones.filter(
      (p) =>
        (brand === "all" || p.brand === brand) &&
        matchesFilters(p, filters) &&
        matchesSearch(p.name, query),
    );
    // Same ranking as the search suggestions, so the grid's first cards match the dropdown;
    // a sort reorders that (ties keep the ranking).
    return sortPhones(sort === "default" ? rankPhones(list, query) : list, sort);
  }, [phones, query, brand, sort, filters]);

  // "Hot right now": the most viewed in-stock phones this week, topped up with premium sets
  // while there is little view data.
  const hot = useMemo(() => pickHotPhones(phones, trending, 8), [phones, trending]);
  const showHot =
    query.trim() === "" &&
    brand === "all" &&
    sort === "default" &&
    activeFilterCount(filters) === 0;

  const inCart = (id: string) => cart.some((i) => i.id === id);

  function addToCart(p: StorePhone, silent = false) {
    addItem({ id: p.id, name: p.name, price: p.price, image: p.image, href: p.href });
    if (!silent) toast.success(t("addedToCart"));
  }

  // Add-to-cart tap: the Daam signature (photo flies into the cart, price shines, soft tick).
  function addWithSignature(p: StorePhone, button: HTMLElement) {
    signature(button, () => addToCart(p));
  }

  function buyNow(p: StorePhone) {
    addToCart(p, true);
    router.push("/store/cart");
  }

  return (
    <div>
      {/* SEARCH: instant suggestions, recent searches and brand chips on focus */}
      <StoreSearch
        variant="hero"
        inputRef={searchRef}
        className="mt-5"
        phones={phones}
        brands={popularBrands}
        value={query}
        onValueChange={(v) => {
          setQuery(v);
          setShown(PAGE);
        }}
        onSubmit={() => searchRef.current?.blur()}
        onPick={(p) => router.push(p.href)}
        onBrand={(slug) => {
          setBrand(slug);
          setShown(PAGE);
        }}
      />

      {/* BRAND CHIPS (once a brand is picked, to switch or clear) + SORT */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {brand !== "all" ? (
          <div className="ap-brand-chips flex animate-[store-pop_200ms_cubic-bezier(0.2,0,0,1)] flex-wrap gap-2 reduced-motion:animate-none">
            <button
              type="button"
              onClick={() => {
                setBrand("all");
                setShown(PAGE);
              }}
              aria-label={t("clearBrand")}
              className="store-press inline-flex min-h-11 items-center gap-1 border border-border bg-white px-3 text-[13px] font-bold text-ink"
            >
              <X aria-hidden className="size-4" />
              {t("allBrands")}
            </button>
            {brandsPresent.map((b) => (
              <button
                key={b.slug}
                type="button"
                aria-pressed={brand === b.slug}
                onClick={() => {
                  setBrand(b.slug);
                  setShown(PAGE);
                }}
                className={cn(
                  "store-press min-h-11 border border-border px-4 text-[13px] font-bold text-ink",
                  brand === b.slug ? "bg-lime" : "bg-white",
                )}
              >
                {b.name}
              </button>
            ))}
          </div>
        ) : null}
        <label className="ms-auto flex items-center gap-2 text-[13px] font-semibold">
          {t("sortLabel")}:
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as StoreSort)}
            className="min-h-11 border border-border bg-white px-3 text-[13px] font-semibold text-ink"
          >
            <option value="default">{query.trim() ? t("bestMatch") : t("hotDeals")}</option>
            <option value="low">{t("priceLow")}</option>
            <option value="high">{t("priceHigh")}</option>
            <option value="new">{t("sortNewest")}</option>
          </select>
        </label>
      </div>

      {/* FILTERS: price, RAM, storage, 5G (pill row on laptop, sideways row + sheet on phones) */}
      <StoreFilterBar filters={filters} count={filtered.length} onChange={setFilters} />

      {/* HOT STRIP */}
      {showHot && hot.length > 0 ? (
        <section className="mt-7">
          <h2 className="mb-3 font-display text-[clamp(18px,2.2vw,26px)] font-extrabold tracking-[-0.6px]">
            🔥 {t("hotDeals")}
          </h2>
          <div className="ap-hot-row -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pt-1 pb-2 md:mx-0 md:px-0">
            {hot.map((p, i) => (
              <Link
                key={p.id}
                href={p.href}
                prefetch={false}
                style={storeStagger(i)}
                className="store-in store-lift w-[180px] shrink-0 snap-start border border-border bg-white text-ink"
              >
                <div className="relative flex aspect-square items-center justify-center overflow-hidden border-b border-border bg-sand text-[26px] text-ink/40">
                  {p.image ? (
                    <CatalogImage
                      src={p.image}
                      alt={p.name}
                      fill
                      sizes="180px"
                      className="store-photo object-cover"
                    />
                  ) : (
                    "⌁"
                  )}
                </div>
                <div className="p-3">
                  <div className="truncate font-display text-[15px] font-bold">{p.name}</div>
                  <CardSpecLine specs={p.specs} className="mt-0.5" />
                  <span className="mt-1 inline-block bg-lime px-[6px] py-[2px] font-display text-[14px] font-bold">
                    {p.priceLabel}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* RESULTS GRID */}
      <h2 className="mt-8 mb-4 font-display text-[clamp(18px,2.2vw,26px)] font-extrabold tracking-[-0.6px]">
        {brand === "all"
          ? t("topModels")
          : (brandsPresent.find((b) => b.slug === brand)?.name ?? t("topModels"))}{" "}
        <span className="text-slate">({t("results", { count: filtered.length })})</span>
      </h2>

      {filtered.length === 0 ? (
        <>
          <p className="border border-border bg-white p-6 text-sm text-slate">{t("noResults")}</p>
          {activeFilterCount(filters) > 0 ? (
            <button
              type="button"
              className="sf-pill sf-reset mt-4"
              onClick={() => setFilters(NO_FILTERS)}
            >
              {t("filterReset")}
            </button>
          ) : null}
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4" {...cardMotion}>
            {filtered.slice(0, shown).map((p, i) => {
              const reveal = storeReveal(i);
              return (
                <article
                  key={p.id}
                  data-signature-card
                  style={reveal.style}
                  className={cn(
                    "store-lift store-card flex flex-col border border-border bg-white text-ink",
                    reveal.className,
                    !p.available && !p.comingSoon && "opacity-70",
                  )}
                >
                  <Link
                    href={p.href}
                    prefetch={false}
                    data-signature-image
                    className="store-wipe relative flex aspect-[4/3] items-center justify-center overflow-hidden border-b border-border bg-sand text-[26px] text-ink/40 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {p.image ? (
                      <CatalogImage
                        src={p.image}
                        alt={p.name}
                        fill
                        loading="lazy"
                        sizes="(min-width: 1024px) 25vw, 50vw"
                        className="store-photo object-cover"
                      />
                    ) : (
                      "⌁"
                    )}
                    {p.image && p.image2 ? (
                      <CatalogImage
                        src={p.image2}
                        alt=""
                        aria-hidden
                        fill
                        loading="lazy"
                        sizes="(min-width: 1024px) 25vw, 50vw"
                        className="store-photo-alt object-cover"
                      />
                    ) : null}
                    {p.comingSoon ? (
                      <span className="absolute start-[10px] top-[10px] inline-flex items-center gap-1 border-[1.5px] border-border bg-lime px-2 py-[3px] text-[11px] font-bold text-ink">
                        <Clock aria-hidden className="size-3" />
                        {t("comingSoon")}
                      </span>
                    ) : !p.available ? (
                      <span className="absolute start-[10px] top-[10px] border-[1.5px] border-border bg-danger px-2 py-[3px] text-[11px] font-bold text-danger-ink">
                        {t("notAvailable")}
                      </span>
                    ) : null}
                  </Link>
                  <div className="flex flex-1 flex-col px-[13px] pt-[12px] pb-[13px]">
                    <Link
                      href={p.href}
                      prefetch={false}
                      className="font-display text-[16px] leading-tight font-bold tracking-[-0.3px] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {p.name}
                    </Link>
                    <CardSpecLine specs={p.specs} className="mt-1" />
                    <div className="mt-[9px]">
                      <span
                        data-signature-price
                        className="daam-shine-host inline-block bg-lime px-[7px] py-[3px] font-display text-[16px] font-bold"
                      >
                        {p.priceLabel}
                      </span>
                    </div>
                    <div className="store-card-actions mt-auto flex gap-2 pt-[13px]">
                      {p.available ? (
                        <>
                          <button
                            type="button"
                            onClick={(e) => addWithSignature(p, e.currentTarget)}
                            disabled={inCart(p.id)}
                            className={cn(
                              "store-press inline-flex min-h-11 flex-1 items-center justify-center gap-1 border border-border text-[12px] font-bold disabled:opacity-60",
                              inCart(p.id) ? "bg-success" : "bg-white",
                            )}
                          >
                            {inCart(p.id) ? (
                              <>
                                <Check aria-hidden className="size-[14px]" />
                                {t("inCart")}
                              </>
                            ) : (
                              <>
                                <ShoppingCart aria-hidden className="size-[14px]" />
                                {t("addToCart")}
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => buyNow(p)}
                            className="store-press inline-flex min-h-11 flex-1 items-center justify-center border border-border bg-lime text-[12px] font-bold text-ink"
                          >
                            {t("buyNow")}
                          </button>
                        </>
                      ) : p.comingSoon ? (
                        <span className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 border border-dashed border-border bg-sand px-2 text-center text-[12px] font-bold text-ink">
                          <Clock aria-hidden className="size-[14px] shrink-0" />
                          {t("availableSoon")}
                        </span>
                      ) : (
                        <span className="inline-flex min-h-11 flex-1 items-center justify-center border border-border text-[12px] font-bold text-ink/40">
                          {t("notAvailable")}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {shown < filtered.length ? (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShown((n) => n + PAGE)}
                className="store-press border border-border bg-white px-6 py-3 font-display font-bold text-ink hover:bg-lime"
              >
                {t("loadMore")}
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
