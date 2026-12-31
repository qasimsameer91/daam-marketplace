"use client";
import { getAuthMode } from "@/lib/auth/auth-mode";
import { PakfonSocialLinks } from "@/components/daam/pakfon-social-links";
import {
  Home,
  Search,
  Plus,
  MessageCircle,
  UserRound,
  ArrowUpRight,
  Heart,
  Menu,
  LogOut,
} from "lucide-react";
import { useState, type CSSProperties } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/lib/i18n/navigation";
import { signOutAccount, useAccountSession } from "@/lib/auth/account-session";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { tabTravel } from "@/lib/browse/motion";

export function SiteHeader() {
  const t = useTranslations("Market");
  const r = useTranslations("Redesign");
  const home = useTranslations("Home");
  const locale = useLocale();
  const path = usePathname();
  const router = useRouter();
  // Demo mode: always "demo" (header exactly as before). Real mode: the member's session.
  const session = useAccountSession();
  const signedIn = session.status === "signed_in";
  const signOut = () => {
    void signOutAccount().then(() => {
      router.push("/");
      router.refresh();
    });
  };
  const sec = useTranslations("Sections");
  const links = [
    ["/phones", t("allPhones")],
    ["/store", t("newMobiles")],
    ["/sell", t("sell")],
    ["/brands", t("allBrands")],
    ["/pta-guide", t("pages.pta-guide")],
    ["/news", t("pages.news")],
  ] as const;
  // Store sections; the desktop strip under the header shows them, the mobile menu lists them.
  const sectionLinks = [
    ["/store/laptops", sec("laptops")],
    ["/store/pc", sec("pc")],
  ] as const;
  return (
    <>
      <div className="ap-gribbon">{r("announcement")}</div>
      <header className="ap-gnav sticky top-0 z-40">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-button focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          {t("skipToContent")}
        </a>
        <div className="mx-auto flex min-h-14 max-w-[1380px] items-center gap-4 px-5 md:px-8 lg:px-10">
          <Link
            href="/"
            aria-label={`PAKFON ${t("home")}`}
            dir="ltr"
            className="inline-flex shrink-0 items-center gap-2 font-display text-lg leading-none font-extrabold tracking-[0.12em]"
          >
            {/* Approved Pakfon P symbol — do not redesign. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/pakfon-icon-192.png"
              alt=""
              width={36}
              height={36}
              className="size-9 rounded-[8px]"
            />
            <span>PAKFON</span>
          </Link>
          <nav
            aria-label={t("explore")}
            className="mx-auto hidden items-center gap-7 text-sm lg:flex"
          >
            {links.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                prefetch={false}
                aria-current={path === href ? "page" : undefined}
                className="nav-editorial-link min-h-11 content-center"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-1 sm:gap-2">
            <Button asChild variant="ghost" className="px-2 text-xs">
              <Link href={path} locale={locale === "en" ? "ur" : "en"}>
                {home("switchLanguage")}
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="icon"
              className="hidden rounded-full border-border bg-surface md:inline-flex"
            >
              <Link href="/phones" aria-label={t("search")}>
                <Search aria-hidden />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="icon"
              className="hidden rounded-full border-border bg-surface md:inline-flex"
            >
              <Link href="/dashboard/favorites" prefetch={false} aria-label={r("favorites")}>
                <Heart aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon" className="hidden xl:inline-flex">
              <Link href="/messages" prefetch={false} aria-label={t("messages")}>
                <MessageCircle aria-hidden />
              </Link>
            </Button>
            <Button asChild className="hidden sm:inline-flex">
              <Link href="/sell" prefetch={false}>
                <Plus aria-hidden />
                {r("postListing")}
              </Link>
            </Button>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label={r("menu")} className="lg:hidden">
                  <Menu aria-hidden />
                </Button>
              </SheetTrigger>
              <SheetContent side={locale === "ur" ? "left" : "right"} className="bg-background">
                <SheetHeader>
                  <SheetTitle>{r("menu")}</SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col gap-2 p-5">
                  {[
                    ...links,
                    ...sectionLinks,
                    ["/messages", t("messages")],
                    ["/notifications", r("notifications")],
                    ["/dashboard", t("account")],
                    ...(signedIn ? [] : [["/login", t("login")] as const]),
                  ].map(([href, label]) => (
                    <SheetClose asChild key={href}>
                      <Link
                        className="flex min-h-12 items-center justify-between rounded-xl border-b border-border px-3 text-lg"
                        href={href!}
                        prefetch={false}
                      >
                        {label}
                        <ArrowUpRight aria-hidden className="size-4" />
                      </Link>
                    </SheetClose>
                  ))}
                  {signedIn && (
                    <SheetClose asChild>
                      <button
                        type="button"
                        onClick={signOut}
                        className="flex min-h-12 items-center justify-between rounded-xl border-b border-border px-3 text-start text-lg"
                      >
                        {t("signOut")}
                        <LogOut aria-hidden className="size-4 rtl:-scale-x-100" />
                      </button>
                    </SheetClose>
                  )}
                </nav>
              </SheetContent>
            </Sheet>
            <Button asChild variant="ghost" size="icon" className="hidden lg:inline-flex">
              <Link
                href={signedIn ? "/dashboard" : "/login"}
                prefetch={false}
                aria-label={signedIn ? t("account") : t("login")}
              >
                <UserRound aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </header>
    </>
  );
}

export function MobileNav() {
  const t = useTranslations("Market");
  const path = usePathname();
  const links = [
    { href: "/", key: "home", Icon: Home },
    { href: "/phones", key: "search", Icon: Search },
    { href: "/sell", key: "sell", Icon: Plus },
    { href: "/messages", key: "messages", Icon: MessageCircle },
    { href: "/dashboard", key: "account", Icon: UserRound },
  ] as const;
  const isActive = (href: string) => path === href || (href !== "/" && path.startsWith(`${href}/`));
  // The sand pill marks the active tab (Sell keeps its own primary fill, so it has none).
  const pillIndex = links.findIndex(({ href, key }) => key !== "sell" && isActive(href));
  // Remember the previous pill tab so the new pill can slide over from it (CSS-only,
  // "browse-tab-pill" in globals.css). Adjusting state during render is React's pattern for
  // "value from the previous render"; it re-renders once before paint.
  const [pill, setPill] = useState({ index: pillIndex, from: 0 });
  if (pill.index !== pillIndex)
    setPill({ index: pillIndex, from: tabTravel(pill.index, pillIndex) });
  return (
    <nav
      aria-label={t("mobileNav")}
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      {links.map(({ href, key, Icon }) => {
        const active = isActive(href);
        const sliding = active && key !== "sell" && pill.index === pillIndex && pill.from !== 0;
        return (
          <Link
            key={key}
            href={href}
            prefetch={false}
            aria-current={active ? "page" : undefined}
            className={cn(
              "browse-press flex min-h-16 flex-col items-center justify-center gap-1 text-[0.65rem] text-muted-foreground",
              active && "font-semibold text-foreground",
            )}
          >
            <span
              className={cn(
                "relative grid h-7 w-11 place-items-center rounded-full",
                key === "sell" && "bg-primary text-primary-foreground",
              )}
            >
              {active && key !== "sell" ? (
                <span
                  aria-hidden
                  // Re-keyed per travel so the slide replays on every tab change; only the
                  // sand fill slides, the icon stays put.
                  key={sliding ? `pill-${pill.from}-${pillIndex}` : "pill"}
                  style={sliding ? ({ "--from": pill.from } as CSSProperties) : undefined}
                  className={cn(
                    "absolute inset-0 rounded-full bg-sand",
                    sliding && "browse-tab-pill",
                  )}
                />
              ) : null}
              <Icon aria-hidden className="relative size-[19px]" strokeWidth={1.6} />
            </span>
            {t(key)}
          </Link>
        );
      })}
    </nav>
  );
}

export function SiteFooter() {
  const t = useTranslations("Market");
  const r = useTranslations("Redesign");
  const shops = useTranslations("Shops");
  return (
    <footer className="ap-gfoot mk-foot pt-12 pb-24 md:pt-16 md:pb-8">
      <div className="mx-auto max-w-[1380px] px-5 md:px-8 lg:px-10">
        <div className="grid gap-10 pb-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Link
              href="/"
              dir="ltr"
              className="mk-foot-logo inline-flex items-center gap-2 font-display text-lg font-extrabold tracking-[0.12em]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/pakfon-icon-192.png"
                alt=""
                width={36}
                height={36}
                className="size-9 rounded-[8px]"
              />
              <span>PAKFON</span>
            </Link>
            <p className="mt-5 max-w-sm text-xl leading-relaxed tracking-tight">
              {r("footerTitle")}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {t("footerCopy")}
            </p>
          </div>
          <div className="flex flex-col items-start gap-1">
            <h2 className="mb-3 text-xs font-semibold tracking-widest text-clay-ink uppercase">
              {t("explore")}
            </h2>
            {[
              ["/phones", t("allPhones")],
              ["/brands", t("allBrands")],
              ["/shops", shops("title")],
              ["/sell", t("sell")],
              ["/dashboard/favorites", r("favorites")],
            ].map(([href, label]) => (
              <Link
                key={href}
                className="min-h-11 content-center text-sm hover:underline"
                href={href!}
              >
                {label}
              </Link>
            ))}
          </div>
          <div>
            <h2 className="mb-3 text-xs font-semibold tracking-widest text-clay-ink uppercase">
              {t("help")}
            </h2>
            <div className="grid grid-cols-2 gap-x-3">
              {(
                [
                  "pta-guide",
                  "news",
                  "safety",
                  "about",
                  "contact",
                  "help",
                  "terms",
                  "privacy",
                  "policies",
                  "for-shops",
                  "report-stolen",
                ] as const
              ).map((key) => (
                <Link
                  key={key}
                  href={key === "policies" ? "/policies/listings" : `/${key}`}
                  className="inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                  {/* Internal pages: no "opens elsewhere" arrow. */}
                  {t(`pages.${key}`)}
                </Link>
              ))}
            </div>
          </div>
        </div>
        <PakfonSocialLinks className="border-t border-border py-6" />
        <div className="flex flex-wrap justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground">
          <span dir="ltr">PAKFON · {r("madeForPakistan")}</span>
          <span className="max-w-lg">
            {getAuthMode() === "real" ? t("footerStatusLive") : t("footerStatus")}
          </span>
        </div>
      </div>
    </footer>
  );
}
