"use client";
import { LayoutDashboard, ListChecks, Users, Flag, Megaphone, Settings } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { getAuthMode } from "@/lib/auth/auth-mode";
import { cn } from "@/lib/utils";
import { AdminSignOutButton } from "./auth/admin-sign-out-button";

const links = [
  { key: "overview", href: "/admin", Icon: LayoutDashboard },
  { key: "listings", href: "/admin/listings", Icon: ListChecks },
  { key: "users", href: "/admin/users", Icon: Users },
  { key: "reports", href: "/admin/reports", Icon: Flag },
  { key: "promotions", href: "/admin/promotions", Icon: Megaphone },
  { key: "settings", href: "/admin/settings", Icon: Settings },
] as const;

export function AdminShell({ children }: { children: ReactNode }) {
  const t = useTranslations("Admin");
  const path = usePathname();
  const isActive = (href: string) => (href === "/admin" ? path === href : path.startsWith(href));
  // Real sign-in: the console reads and changes real data. The preview wording stays only for
  // a demo build (no real auth), where nothing here is live.
  const live = getAuthMode() === "real";
  return (
    <div className="ap ap-account mx-auto w-full max-w-[1380px] px-4 py-8 md:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[0.65rem] font-bold tracking-[0.18em] text-clay-ink uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="ap-acc-title mt-1">{t("title")}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium",
              live ? "bg-success/20 text-success-ink" : "bg-warning/20 text-warning-ink",
            )}
          >
            <span aria-hidden className="size-1.5 rounded-full bg-current" />
            {live ? t("liveBadge") : t("previewBadge")}
          </span>
          <AdminSignOutButton />
        </div>
      </div>
      <p className="ap-acc-note mt-4">{live ? t("realNotice") : t("previewNotice")}</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-[210px_minmax(0,1fr)]">
        <aside className="ap-acc-side min-w-0 self-start p-1">
          <nav
            aria-label={t("title")}
            className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible"
          >
            {links.map(({ key, href, Icon }) => (
              <Link
                key={key}
                href={href}
                prefetch={false}
                aria-current={isActive(href) ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-button px-4 text-sm [&>svg]:size-4 [&>svg]:shrink-0",
                  isActive(href)
                    ? "bg-secondary font-semibold text-secondary-foreground"
                    : "text-muted-foreground hover:bg-muted",
                )}
              >
                <Icon aria-hidden strokeWidth={1.6} />
                {t(`nav.${key}`)}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
