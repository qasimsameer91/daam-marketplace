import {
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  CircleAlert,
  Clock,
  Heart,
  LogIn,
  Pencil,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { EmptyState } from "@/components/daam/empty-state";
import { Button } from "@/components/ui/button";
import type { AccountResult, MyAccountOverview } from "@/lib/data/my-account";
import { cityDisplayName } from "@/lib/domain/account-summary";
import { Link } from "@/lib/i18n/navigation";

/**
 * Dashboard overview for a real signed-in member: their own profile, listing counts and
 * favourites, read from Supabase. No sample numbers.
 */
export function RealOverview({
  result,
  maxListings = 3,
}: {
  result: AccountResult<MyAccountOverview>;
  maxListings?: number;
}) {
  const t = useTranslations("Dashboard");
  const u = useTranslations("UserAuth");
  const locale = useLocale();

  if (result.kind === "signed_out") {
    return (
      <EmptyState
        icon={LogIn}
        title={t("overview.signedOutTitle")}
        description={t("overview.signedOutBody")}
        action={
          <Button asChild>
            <Link href="/login?next=/dashboard">{t("overview.signIn")}</Link>
          </Button>
        }
      />
    );
  }
  if (result.kind === "error") {
    return (
      <EmptyState
        variant="error"
        icon={CircleAlert}
        title={t("overview.errorTitle")}
        description={t("overview.errorBody")}
      />
    );
  }

  const account = result.data;
  const name = account.displayName || u("newMember");
  const initial = name.trim().charAt(0).toUpperCase() || "P";
  const cityLabel = cityDisplayName(account.city, locale);
  const handle = [account.username ? `@${account.username}` : "", cityLabel]
    .filter(Boolean)
    .join(" · ");
  const pending = account.listings.pending;
  const stats = [
    { key: "active", value: account.listings.active, Icon: Smartphone },
    { key: "pending", value: pending, Icon: Clock },
    { key: "favorites", value: account.favorites, Icon: Heart },
  ] as const;

  return (
    <div className="space-y-6">
      {account.needsOnboarding && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-card p-4">
          <div className="min-w-0">
            <h2 className="font-semibold">{u("finishProfileTitle")}</h2>
            <p className="text-sm text-muted-foreground">{u("finishProfileBody")}</p>
          </div>
          <Button asChild size="sm">
            <Link href="/dashboard/settings">{u("finishProfileCta")}</Link>
          </Button>
        </section>
      )}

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

      {account.listings.active + pending === 0 ? (
        <section className="flex flex-col gap-3 rounded-card border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="font-semibold">{t("overview.firstTitle")}</h2>
            <p className="text-sm text-muted-foreground">{t("overview.firstBody")}</p>
          </div>
          <Button asChild className="min-h-11 shrink-0">
            <Link href="/sell">{t("overview.firstCta")}</Link>
          </Button>
        </section>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {stats.map(({ key, value, Icon }) => (
            <div key={key} className="rounded-card border border-border bg-card p-3 sm:p-5">
              <Icon aria-hidden className="mb-2 size-5 text-muted-foreground sm:mb-4" />
              <p className="font-mono text-2xl font-semibold sm:text-3xl">{value}</p>
              <p className="mt-1 text-xs text-muted-foreground sm:mt-2 sm:text-sm">
                {t(`overview.${key}`)}
              </p>
            </div>
          ))}
        </div>
      )}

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

      <p className="text-sm text-muted-foreground">
        {t("overview.limitNote", { max: maxListings })}
      </p>
      <div className="grid gap-5 md:grid-cols-2">
        <section className="space-y-4 rounded-card border border-border p-5">
          <ShieldCheck aria-hidden className="size-6" />
          <h2 className="text-xl font-semibold">{t("overview.verificationTitle")}</h2>
          <p className="flex items-center gap-2 text-sm">
            {account.phoneConfirmed ? (
              <BadgeCheck
                aria-hidden
                className="size-4 shrink-0 text-success-ink dark:text-success"
              />
            ) : (
              <CircleAlert aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            )}
            {account.phoneConfirmed
              ? t("overview.phoneConfirmed")
              : t("overview.phoneNotConfirmed")}
          </p>
          <p className="text-sm text-muted-foreground">{t("overview.verificationReal")}</p>
          <Button asChild variant="outline">
            <Link href="/dashboard/verify">{t("overview.idCta")}</Link>
          </Button>
        </section>
        <section className="space-y-4 rounded-card border border-border p-5">
          <h2 className="text-xl font-semibold">{t("overview.nextTitle")}</h2>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li>{t("overview.nextBattery")}</li>
            {pending > 0 && <li>{t("overview.nextPendingCount", { count: pending })}</li>}
          </ul>
          <Button asChild>
            <Link href="/sell">
              {t("overview.sell")}
              <ArrowUpRight aria-hidden className="rtl:-scale-x-100" />
            </Link>
          </Button>
        </section>
      </div>
    </div>
  );
}
