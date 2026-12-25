"use client";

import { ArrowLeftRight, Home, LayoutGrid, Search, ShoppingCart, Store } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useCartBump } from "@/hooks/use-cart-bump";
import { useStoreCart } from "@/hooks/use-store-cart";
import { Link, usePathname, useRouter } from "@/lib/i18n/navigation";
import { cartCount } from "@/lib/store/cart";
import { storeStagger } from "@/lib/store/motion";
import { cn } from "@/lib/utils";
import { StoreLogo } from "./store-logo";

function CartLink({ className }: { className?: string }) {
  const t = useTranslations("DaamStore");
  const count = cartCount(useStoreCart());
  // Re-keyed on each add so the bell + badge animations restart (CSS, off under reduced motion).
  const bump = useCartBump();
  return (
    <Link
      href="/store/cart"
      aria-label={t("cartWithCount", { count })}
      className={cn(
        "relative inline-flex min-h-11 items-center gap-2 border border-paper/30 px-3 text-[13px] font-semibold hover:bg-paper/10",
        className,
      )}
    >
      <span key={`bell-${bump}`} className={cn("inline-flex", bump > 0 && "store-bell")}>
        <ShoppingCart aria-hidden className="size-[18px]" />
      </span>
      <span className="hidden sm:inline">{t("cart")}</span>
      {count > 0 ? (
        <span
          key={`badge-${bump}`}
          className={cn(
            "min-w-5 bg-lime px-1 text-center font-mono text-[12px] font-bold text-ink",
            bump > 0 && "store-badge-bump",
          )}
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}

/** Store top bar: logo, search, language, cart, then the brand menu. No marketplace links. */
export function StoreTopBar({ brands }: { brands: { slug: string; name: string }[] }) {
  const t = useTranslations("DaamStore");
  const home = useTranslations("Home");
  const locale = useLocale();
  const path = usePathname();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-ink text-paper">
      <a
        href="#store-content"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:bg-lime focus:px-4 focus:py-2 focus:text-ink"
      >
        {t("skipToContent")}
      </a>
      <div className="mx-auto flex min-h-16 max-w-[1440px] items-center gap-3 px-4 md:min-h-[72px] md:px-8 lg:px-10">
        <Link
          href="/store"
          aria-label={t("storeHome")}
          className="shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-lime"
        >
          <StoreLogo />
        </Link>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const value = q.trim();
            router.push(value ? `/store?q=${encodeURIComponent(value)}` : "/store");
          }}
          onFocus={() => setOpen(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
          }}
          className="relative mx-auto hidden w-full max-w-[520px] items-center gap-2 border border-paper/25 bg-paper/5 px-3 md:flex"
        >
          <Search aria-hidden className="size-4 opacity-70" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="w-full bg-transparent py-[11px] text-[14px] text-paper outline-none placeholder:text-paper/50"
          />
          {/* Brand picker: always mounted so it can fade/slide both in and out; inert while closed. */}
          <div
            data-open={open ? "true" : "false"}
            inert={!open}
            className={cn(
              "absolute inset-x-0 top-full z-50 mt-2 border-2 border-ink bg-paper p-3 text-ink shadow-[6px_6px_0_var(--color-ink)] transition-[opacity,translate,visibility] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:translate-y-0",
              open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1.5 opacity-0",
            )}
          >
            <p className="mb-2 text-[12px] font-bold tracking-[1px] uppercase">{t("brandsMenu")}</p>
            <div className="flex flex-wrap gap-2">
              {brands.map((b, i) => (
                <Link
                  key={b.slug}
                  href={`/store?brand=${b.slug}`}
                  prefetch={false}
                  onClick={() => setOpen(false)}
                  style={storeStagger(i)}
                  className="store-picker-item inline-flex min-h-11 items-center border-2 border-ink px-3 text-[13px] font-bold hover:bg-lime"
                >
                  {b.name}
                </Link>
              ))}
            </div>
          </div>
        </form>
        <div className="ms-auto flex items-center gap-2 md:ms-0">
          <Link
            href={path}
            locale={locale === "en" ? "ur" : "en"}
            className="inline-flex min-h-11 items-center px-2 text-[13px] font-semibold hover:text-lime"
          >
            {home("switchLanguage")}
          </Link>
          <CartLink />
        </div>
      </div>
    </header>
  );
}

/** Honest status line under the store header. */
export function StoreNotice() {
  const t = useTranslations("DaamStore");
  return (
    <div className="bg-lime px-4 py-2 text-center text-[12px] font-semibold text-ink sm:text-[13px]">
      {t("orderingNotice")}
    </div>
  );
}

/** Store's own bottom bar on phones: store home, search, cart, back to the marketplace. */
export function StoreMobileNav() {
  const t = useTranslations("DaamStore");
  const path = usePathname();
  const count = cartCount(useStoreCart());
  const bump = useCartBump();
  const items = [
    { href: "/store", label: t("navStore"), Icon: Home, active: path === "/store" },
    {
      href: "/store/brands",
      label: t("navBrands"),
      Icon: LayoutGrid,
      active: path === "/store/brands",
    },
    { href: "/store?focus=search", label: t("navSearch"), Icon: Search, active: false },
    { href: "/store/cart", label: t("cart"), Icon: ShoppingCart, active: path === "/store/cart" },
    { href: "/", label: t("navMarketplace"), Icon: ArrowLeftRight, active: false },
  ];
  return (
    <nav
      aria-label={t("storeNav")}
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t-2 border-ink bg-ink pb-[env(safe-area-inset-bottom)] text-paper md:hidden"
    >
      {items.map(({ href, label, Icon, active }) => (
        <Link
          key={href}
          href={href}
          prefetch={false}
          aria-current={active ? "page" : undefined}
          className={cn(
            "relative flex min-h-16 flex-col items-center justify-center gap-1 text-[11px]",
            active ? "font-bold text-lime" : "text-paper/75",
          )}
        >
          {href === "/store/cart" ? (
            <span key={`bell-${bump}`} className={cn("inline-flex", bump > 0 && "store-bell")}>
              <Icon aria-hidden className="size-[20px]" strokeWidth={1.7} />
            </span>
          ) : (
            <Icon aria-hidden className="size-[20px]" strokeWidth={1.7} />
          )}
          {label}
          {href === "/store/cart" && count > 0 ? (
            <span
              key={`badge-${bump}`}
              className={cn(
                "absolute end-[calc(50%-18px)] top-2 min-w-4 bg-lime px-1 text-center font-mono text-[10px] font-bold text-ink",
                bump > 0 && "store-badge-bump",
              )}
            >
              {count}
            </span>
          ) : null}
        </Link>
      ))}
    </nav>
  );
}

export function StoreFooter() {
  const t = useTranslations("DaamStore");
  return (
    <footer className="mt-16 border-t-2 border-ink bg-ink px-4 pt-8 pb-28 text-paper md:px-8 md:pb-10 lg:px-10">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <StoreLogo />
          <p className="mt-3 text-[13px] text-paper/70">{t("footerTagline")}</p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] font-semibold">
          <li>
            <Link href="/pta-guide" className="inline-flex min-h-11 items-center hover:text-lime">
              {t("footerPta")}
            </Link>
          </li>
          <li>
            <Link href="/help" className="inline-flex min-h-11 items-center hover:text-lime">
              {t("footerHelp")}
            </Link>
          </li>
          <li>
            <Link href="/contact" className="inline-flex min-h-11 items-center hover:text-lime">
              {t("footerContact")}
            </Link>
          </li>
          <li>
            <Link href="/" className="inline-flex min-h-11 items-center gap-1 hover:text-lime">
              <Store aria-hidden className="size-4" />
              {t("navMarketplace")}
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}

/** Brief Daam Store logo on entering the store (once per visit; none with reduced motion). */
export function StoreIntro() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (window.sessionStorage.getItem("daam-store-intro")) return;
      window.sessionStorage.setItem("daam-store-intro", "1");
    } catch {
      return;
    }
    const raf = window.requestAnimationFrame(() => setShow(true));
    const id = window.setTimeout(() => setShow(false), 900);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(id);
    };
  }, []);
  if (!show) return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[60] grid animate-[store-intro-out_900ms_cubic-bezier(0.2,0,0,1)_forwards] place-items-center bg-ink text-paper"
    >
      <div className="animate-[store-intro-in_500ms_cubic-bezier(0.2,0,0,1)_both]">
        <StoreLogo large />
      </div>
    </div>
  );
}
