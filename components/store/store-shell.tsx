"use client";

import { ArrowLeftRight, Home, LayoutGrid, Search, ShoppingCart, Store } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useCartBump } from "@/hooks/use-cart-bump";
import { useStoreCart } from "@/hooks/use-store-cart";
import { Link, usePathname, useRouter } from "@/lib/i18n/navigation";
import { SignatureSoundToggle } from "@/components/motion/daam-signature/sound-toggle";
import { cartCount } from "@/lib/store/cart";
import { cn } from "@/lib/utils";
import { StoreLogo } from "./store-logo";
import { StoreSearch } from "./store-search";
import { StoreSearchOverlay, onSearchLinkClick } from "./store-search-overlay";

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
        "store-press relative inline-flex min-h-11 items-center gap-2 border border-border bg-surface px-3 text-[13px] font-semibold text-foreground hover:bg-lime hover:text-ink",
        className,
      )}
    >
      <span
        key={`bell-${bump}`}
        data-cart-target="1"
        className={cn("inline-flex", bump > 0 && "store-bell")}
      >
        <ShoppingCart aria-hidden className="size-[18px]" />
      </span>
      <span className="hidden sm:inline">{t("cart")}</span>
      {count > 0 ? (
        <span
          key={`badge-${bump}`}
          className={cn(
            "min-w-5 border border-border bg-lime px-1 text-center font-mono text-[12px] font-bold text-ink",
            bump > 0 && "store-badge-bump",
          )}
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}

/** Store top bar: logo, search, language, cart. Same light ground and ink rule as the marketplace. */
export function StoreTopBar({ brands }: { brands: { slug: string; name: string }[] }) {
  const t = useTranslations("DaamStore");
  const home = useTranslations("Home");
  const locale = useLocale();
  const path = usePathname();
  const router = useRouter();
  // The store home has its own big search; every other store page gets it in the header.
  const headerSearch = path !== "/store";

  return (
    <header className="ap-gnav ap-store-gnav sticky top-0 z-40 text-foreground">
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
          className="shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <StoreLogo signature />
        </Link>
        {headerSearch ? (
          <StoreSearch
            variant="header"
            brands={brands}
            className="mx-auto hidden max-w-[520px] md:block"
            onSubmit={(q) => router.push(q ? `/store?q=${encodeURIComponent(q)}` : "/store")}
            onPick={(p) => router.push(p.href)}
            onBrand={(slug) => router.push(`/store?brand=${slug}`)}
          />
        ) : null}
        <div className="ms-auto flex items-center gap-2">
          {headerSearch ? (
            <Link
              href="/store?focus=search"
              prefetch={false}
              onClick={onSearchLinkClick}
              aria-haspopup="dialog"
              aria-label={t("navSearch")}
              className="store-press grid size-11 place-items-center border border-border bg-surface text-foreground hover:bg-lime hover:text-ink md:hidden"
            >
              <Search aria-hidden className="size-[18px]" />
            </Link>
          ) : null}
          <SignatureSoundToggle className="hidden sm:grid" />
          <Link
            href={path}
            locale={locale === "en" ? "ur" : "en"}
            className="inline-flex min-h-11 items-center px-2 text-[13px] font-semibold underline-offset-4 hover:underline"
          >
            {home("switchLanguage")}
          </Link>
          <CartLink />
        </div>
      </div>
      {/* Phone search sheet (portalled to <body>); the header icon and bottom bar open it. */}
      <StoreSearchOverlay brands={brands} />
    </header>
  );
}

/** Honest status line under the store header. */
export function StoreNotice() {
  const t = useTranslations("DaamStore");
  return <div className="ap-gribbon">{t("orderingNotice")}</div>;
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
      className="ap-gtab ap-store-tab fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 pb-[env(safe-area-inset-bottom)] text-muted-foreground md:hidden"
    >
      {items.map(({ href, label, Icon, active }) => (
        <Link
          key={href}
          href={href}
          prefetch={false}
          aria-current={active ? "page" : undefined}
          {...(href === "/store?focus=search"
            ? { onClick: onSearchLinkClick, "aria-haspopup": "dialog" as const }
            : {})}
          className={cn(
            "relative flex min-h-16 flex-col items-center justify-center gap-1 text-[11px]",
            active && "font-semibold text-foreground",
          )}
        >
          <span
            className={cn(
              "grid h-7 w-11 place-items-center rounded-full",
              active && "bg-lime text-ink",
            )}
          >
            {href === "/store/cart" ? (
              <span
                key={`bell-${bump}`}
                data-cart-target="2"
                className={cn("inline-flex", bump > 0 && "store-bell")}
              >
                <Icon aria-hidden className="size-[19px]" strokeWidth={1.7} />
              </span>
            ) : (
              <Icon aria-hidden className="size-[19px]" strokeWidth={1.7} />
            )}
          </span>
          <span className="ap-store-tab-label">{label}</span>
          {href === "/store/cart" && count > 0 ? (
            <span
              key={`badge-${bump}`}
              className={cn(
                "absolute end-[calc(50%-22px)] top-1.5 min-w-4 border border-border bg-lime px-1 text-center font-mono text-[10px] font-bold text-ink",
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
    <footer className="ap-gfoot px-4 pt-8 pb-28 text-foreground md:px-8 md:pb-10 lg:px-10">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <StoreLogo label={t("storeName")} />
          <p className="mt-3 text-[13px] text-muted-foreground">{t("footerTagline")}</p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] font-semibold">
          <li>
            <Link
              href="/pta-guide"
              className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
            >
              {t("footerPta")}
            </Link>
          </li>
          <li>
            <Link
              href="/help"
              className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
            >
              {t("footerHelp")}
            </Link>
          </li>
          <li>
            <Link
              href="/contact"
              className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
            >
              {t("footerContact")}
            </Link>
          </li>
          <li>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-1 underline-offset-4 hover:underline"
            >
              <Store aria-hidden className="size-4" />
              {t("navMarketplace")}
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}

/**
 * Brief Daam Store logo on entering the store (once per visit; none with reduced motion): the
 * Daam signature — brackets snap in, lime shine, STORE tag — then the cover fades away.
 */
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
    const id = window.setTimeout(() => setShow(false), 1100);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(id);
    };
  }, []);
  if (!show) return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[60] grid animate-[store-intro-out_1100ms_cubic-bezier(0.2,0,0,1)_forwards] place-items-center bg-background text-foreground"
    >
      <StoreLogo large signature />
    </div>
  );
}
