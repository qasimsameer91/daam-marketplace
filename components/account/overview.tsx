"use client";
import { useTranslations } from "next-intl";
import {
  ShieldCheck,
  Clock,
  Heart,
  Smartphone,
  ArrowUpRight,
  Pencil,
  BarChart3,
  FlaskConical,
} from "lucide-react";
import { usePreviewAccount } from "./preview-provider";
import { useAccountSession } from "@/lib/auth/account-session";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@/lib/i18n/navigation";
import { Button } from "@/components/ui/button";
export function Overview() {
  const t = useTranslations("Dashboard");
  const shell = useTranslations("Shell");
  const market = useTranslations("Market");
  const u = useTranslations("UserAuth");
  const { profile, owned, favorites } = usePreviewAccount();
  // Real sign-in: name, @username and city come from the member's own profile. Demo: sample account.
  const session = useAccountSession();
  const real = session.status === "signed_in" ? session : null;
  const name = real ? real.displayName || u("newMember") : profile.name;
  const username = real ? real.username : profile.username;
  const citySlug = real ? real.citySlug : profile.city;
  const count = owned.filter((l) => l.status === "active").length;
  const pending = owned.filter((l) => l.status === "pending").length;
  const initial = name.trim().charAt(0).toUpperCase() || "D";
  const cityLabel = (() => {
    if (!citySlug) return "";
    try {
      return market(`cities.${citySlug as "lahore"}`);
    } catch {
      return citySlug;
    }
  })();
  const handle = [username ? `@${username}` : "", cityLabel].filter(Boolean).join(" · ");
  if (session.status === "loading") {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-24 w-full rounded-card" />
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          <Skeleton className="h-28 rounded-card" />
          <Skeleton className="h-28 rounded-card" />
          <Skeleton className="h-28 rounded-card" />
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      {real?.needsOnboarding && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-card p-4">
          <div className="min-w-0">
            <h2 className="font-semibold">{u("finishProfileTitle")}</h2>
            <p className="text-sm text-muted-foreground">{u("finishProfileBody")}</p>
          </div>
          <Button asChild size="sm">
            <Link href="/login?next=/dashboard">{u("finishProfileCta")}</Link>
          </Button>
        </section>
      )}
      {/* PROFILE HEADER — edit profile sits at the very top */}
      <section className="flex items-center gap-4 rounded-card border border-border bg-card p-4 sm:p-5">
        <span
          aria-hidden
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-foreground font-mono text-xl font-semibold text-background"
        >
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-semibold tracking-display sm:text-2xl">{name}</h1>
          {handle && <p className="truncate text-sm text-muted-foreground">{handle}</p>}
        </div>
        <Button asChild variant="outline" size="sm" className="gap-2">
          <Link href="/dashboard/settings">
            <Pencil aria-hidden className="size-4" />
            <span className="hidden sm:inline">{t("overview.editProfile")}</span>
          </Link>
        </Button>
      </section>

      <p className="text-base text-muted-foreground">{t("greeting", { name })}</p>

      {/* SAMPLE-DATA LABEL — the account and numbers below are preview samples, not real activity */}
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-chip border border-border bg-warning/20 px-2.5 py-0.5 text-xs font-medium text-warning-ink">
          <FlaskConical aria-hidden className="size-3.5" />
          {t("overview.sampleData")}
        </span>
        <span>{t("overview.sampleNote")}</span>
      </p>

      {/* STATS — one horizontal line (3 across on every width), all counted from the sample state */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {[
          { key: "active", value: count, Icon: Smartphone },
          { key: "pending", value: pending, Icon: Clock },
          { key: "favorites", value: favorites.length, Icon: Heart },
        ].map(({ key, value, Icon }) => (
          <div key={key} className="rounded-card border border-border bg-card p-3 sm:p-5">
            <Icon aria-hidden className="mb-2 size-5 text-muted-foreground sm:mb-4" />
            <p className="font-mono text-2xl font-semibold sm:text-3xl">{value}</p>
            <p className="mt-1 text-xs text-muted-foreground sm:mt-2 sm:text-sm">
              {t(`overview.${key as "active" | "pending" | "favorites"}`)}
            </p>
          </div>
        ))}
      </div>

      <Link
        href="/dashboard/shop"
        className="group flex items-center gap-4 rounded-card border border-border bg-card p-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:p-5"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-lime text-ink">
          <BarChart3 aria-hidden className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold group-hover:underline">
            {t("overview.shopStats")}
          </span>
          <span className="block text-sm text-muted-foreground">{t("overview.shopStatsBody")}</span>
        </span>
        <ArrowUpRight aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
      </Link>

      <p className="text-sm text-muted-foreground">{t("overview.limitNote", { max: 3 })}</p>
      <div className="grid gap-5 md:grid-cols-2">
        <section className="space-y-4 rounded-card border border-border p-5">
          <ShieldCheck aria-hidden className="size-6" />
          <h2 className="text-xl font-semibold">{t("overview.verificationTitle")}</h2>
          <p className="text-sm text-muted-foreground">{shell("verificationNotLive")}</p>
          <Button asChild variant="outline">
            <Link href="/dashboard/verify">{t("overview.idCta")}</Link>
          </Button>
        </section>
        <section className="space-y-4 rounded-card border border-border p-5">
          <h2 className="text-xl font-semibold">{t("overview.nextTitle")}</h2>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li>{t("overview.nextBattery")}</li>
            {pending > 0 && <li>{t("overview.nextPending")}</li>}
          </ul>
          <Button asChild>
            <Link href="/sell">
              {t("overview.sell")}
              <ArrowUpRight aria-hidden />
            </Link>
          </Button>
        </section>
      </div>
    </div>
  );
}
