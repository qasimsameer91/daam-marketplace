"use client";
import { CatalogImage } from "@/components/daam/catalog-image";
import { useEffect, useMemo, useRef, useState } from "react";
import { ShoppingCart, Check, Search, Clock } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link, useRouter } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";
import { addToCart as addItem } from "@/lib/store/cart";
import { storeReveal, storeStagger } from "@/lib/store/motion";
import { useStoreCart } from "@/hooks/use-store-cart";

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
}

interface DaamStoreProps {
  phones: StorePhone[];
  brands: { slug: string; name: string }[];
  /** Store slugs, most viewed this week first (from the view counter). */
  trending?: string[];
  initialQuery?: string;
  initialBrand?: string;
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
  initialBrand = "all",
  focusSearch = false,
}: DaamStoreProps) {
  const t = useTranslations("DaamStore");
  const router = useRouter();
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [brand, setBrand] = useState<string>(initialBrand);
  const [sort, setSort] = useState<"default" | "low" | "high">("default");
  const [shown, setShown] = useState(PAGE);
  // Brand chips stay tucked away until the shopper uses search (or picked a brand).
  const [searching, setSearching] = useState(focusSearch || initialBrand !== "all");
  const cart = useStoreCart();

  useEffect(() => {
    if (focusSearch) searchRef.current?.focus();
  }, [focusSearch]);

  const brandsPresent = useMemo(() => {
    const set = new Set(phones.map((p) => p.brand));
    return brands.filter((b) => set.has(b.slug));
  }, [phones, brands]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = phones.filter((p) => {
      if (brand !== "all" && p.brand !== brand) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
    if (sort === "low")
      list = [...list].sort((a, b) => (a.price || Infinity) - (b.price || Infinity));
    if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [phones, query, brand, sort]);

  // "Hot right now": the most viewed in-stock phones this week, topped up with premium sets
  // while there is little view data.
  const hot = useMemo(() => {
    const bySlug = new Map(phones.map((p) => [p.slug, p]));
    const picked = trending
      .map((s) => bySlug.get(s))
      .filter((p): p is StorePhone => p !== undefined && p.available && p.image !== null);
    const seen = new Set(picked.map((p) => p.id));
    const fill = [...phones]
      .filter((p) => p.available && p.image !== null && !seen.has(p.id))
      .sort((a, b) => b.price - a.price);
    return [...picked, ...fill].slice(0, 8);
  }, [phones, trending]);
  const showHot = query.trim() === "" && brand === "all" && sort === "default";

  const inCart = (id: string) => cart.some((i) => i.id === id);

  function addToCart(p: StorePhone, silent = false) {
    addItem({ id: p.id, name: p.name, price: p.price, image: p.image, href: p.href });
    if (!silent) toast.success(t("addedToCart"));
  }

  function buyNow(p: StorePhone) {
    addToCart(p, true);
    router.push("/store/cart");
  }

  return (
    <div>
      {/* SEARCH */}
      <div className="mt-5 flex items-center gap-[10px] border-2 border-ink bg-white px-4">
        <Search aria-hidden className="size-[18px] opacity-60" />
        <input
          ref={searchRef}
          onFocus={() => setSearching(true)}
          id="store-search"
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShown(PAGE);
          }}
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchPlaceholder")}
          className="w-full border-none bg-transparent py-[13px] text-[15px] text-ink outline-none"
        />
      </div>

      {/* BRAND CHIPS (only once the shopper uses search) + SORT */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {searching ? (
          <div className="flex animate-[store-pop_200ms_cubic-bezier(0.2,0,0,1)] flex-wrap gap-2 motion-reduce:animate-none">
            <button
              type="button"
              onClick={() => {
                setBrand("all");
                setShown(PAGE);
              }}
              className={cn(
                "min-h-11 border-2 border-ink px-4 text-[13px] font-bold",
                brand === "all" ? "bg-lime" : "bg-white",
              )}
            >
              {t("allBrands")}
            </button>
            {brandsPresent.map((b) => (
              <button
                key={b.slug}
                type="button"
                onClick={() => {
                  setBrand(b.slug);
                  setShown(PAGE);
                }}
                className={cn(
                  "min-h-11 border-2 border-ink px-4 text-[13px] font-bold",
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
            onChange={(e) => setSort(e.target.value as "default" | "low" | "high")}
            className="min-h-11 border-2 border-ink bg-white px-3 text-[13px] font-semibold"
          >
            <option value="default">{t("hotDeals")}</option>
            <option value="low">{t("priceLow")}</option>
            <option value="high">{t("priceHigh")}</option>
          </select>
        </label>
      </div>

      {/* HOT STRIP */}
      {showHot && hot.length > 0 ? (
        <section className="mt-7">
          <h2 className="mb-3 font-display text-[clamp(18px,2.2vw,26px)] font-extrabold tracking-[-0.6px]">
            🔥 {t("hotDeals")}
          </h2>
          <div className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pt-1 pb-2 md:mx-0 md:px-0">
            {hot.map((p, i) => (
              <Link
                key={p.id}
                href={p.href}
                prefetch={false}
                style={storeStagger(i)}
                className="store-in store-lift w-[180px] shrink-0 snap-start border-2 border-ink bg-white"
              >
                <div className="relative flex aspect-square items-center justify-center overflow-hidden border-b-2 border-ink bg-sand text-[26px] text-ink/40">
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
        <p className="border-2 border-ink bg-white p-6 text-sm text-muted-foreground">
          {t("noResults")}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {filtered.slice(0, shown).map((p, i) => {
              const reveal = storeReveal(i);
              return (
                <article
                  key={p.id}
                  style={reveal.style}
                  className={cn(
                    "store-lift flex flex-col border-2 border-ink bg-white",
                    reveal.className,
                    !p.available && !p.comingSoon && "opacity-70",
                  )}
                >
                  <Link
                    href={p.href}
                    prefetch={false}
                    className="relative flex aspect-[4/3] items-center justify-center overflow-hidden border-b-2 border-ink bg-sand text-[26px] text-ink/40 outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                    {p.comingSoon ? (
                      <span className="absolute start-[10px] top-[10px] inline-flex items-center gap-1 border-[1.5px] border-ink bg-lime px-2 py-[3px] text-[11px] font-bold text-ink">
                        <Clock aria-hidden className="size-3" />
                        {t("comingSoon")}
                      </span>
                    ) : !p.available ? (
                      <span className="absolute start-[10px] top-[10px] border-[1.5px] border-ink bg-danger px-2 py-[3px] text-[11px] font-bold text-danger-ink">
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
                    <div className="mt-[9px]">
                      <span className="bg-lime [box-decoration-break:clone] px-[7px] py-[3px] font-display text-[16px] font-bold">
                        {p.priceLabel}
                      </span>
                    </div>
                    <div className="mt-auto flex gap-2 pt-[13px]">
                      {p.available ? (
                        <>
                          <button
                            type="button"
                            onClick={() => addToCart(p)}
                            disabled={inCart(p.id)}
                            className={cn(
                              "store-press inline-flex min-h-11 flex-1 items-center justify-center gap-1 border-2 border-ink text-[12px] font-bold disabled:opacity-60",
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
                            className="store-press inline-flex min-h-11 flex-1 items-center justify-center border-2 border-ink bg-lime text-[12px] font-bold text-ink"
                          >
                            {t("buyNow")}
                          </button>
                        </>
                      ) : p.comingSoon ? (
                        <span className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 border-2 border-dashed border-ink bg-sand px-2 text-center text-[12px] font-bold text-ink">
                          <Clock aria-hidden className="size-[14px] shrink-0" />
                          {t("availableSoon")}
                        </span>
                      ) : (
                        <span className="inline-flex min-h-11 flex-1 items-center justify-center border-2 border-ink/30 text-[12px] font-bold text-ink/40">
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
                className="store-press border-2 border-ink bg-white px-6 py-3 font-display font-bold hover:bg-lime"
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
