import {
  Banknote,
  ChevronRight,
  Globe,
  Info,
  LifeBuoy,
  Mail,
  MessageCircle,
  ShieldAlert,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { PageSection, StaticPage } from "@/components/marketplace/static-page";
import { Link } from "@/lib/i18n/navigation";
import { pageMetadata } from "@/lib/seo/metadata";
import { SUPPORT_EMAIL } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Pages.contact")]);
  return pageMetadata({
    locale,
    path: "/contact",
    title: `${t("title")} | Pakfon`,
    description: t("intro"),
  });
}

/**
 * Contact page. Pakfon is online-only (owner decision, 31 Dec 2026): no shop address, online
 * payment only, no cash on delivery. Direct channels (WhatsApp, email) are not set up yet, so the
 * page points to the site's own help flows and says plainly that the support email is the one direct contact.
 * Never put a phone number, address or email here until the owner provides one.
 */
export default async function ContactPage() {
  const [t, tPages] = await Promise.all([
    getTranslations("Pages.contact"),
    getTranslations("Pages"),
  ]);

  const facts: { icon: LucideIcon; text: string }[] = [
    { icon: Globe, text: t("onlineOnly") },
    { icon: Banknote, text: t("payOnline") },
    { icon: MessageCircle, text: t("marketplace") },
  ];

  const routes: { href: string; icon: LucideIcon; title: string; body: string }[] = [
    { href: "/help", icon: LifeBuoy, title: tPages("help.title"), body: t("helpBody") },
    { href: "/dashboard", icon: UserRound, title: t("accountTitle"), body: t("accountBody") },
    { href: "/safety", icon: ShieldCheck, title: tPages("safety.title"), body: t("safetyBody") },
    {
      href: "/report-stolen",
      icon: ShieldAlert,
      title: tPages("reportStolen.title"),
      body: t("stolenBody"),
    },
  ];

  return (
    <StaticPage title={t("title")} intro={t("intro")}>
      <PageSection id="how" title={t("howTitle")}>
        <ul className="flex flex-col gap-3">
          {facts.map(({ icon: Icon, text }) => (
            <li key={text} className="flex gap-3">
              <Icon aria-hidden className="mt-0.5 size-5 shrink-0" />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </PageSection>

      <PageSection id="help" title={t("reachTitle")}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {routes.map(({ href, icon: Icon, title, body }) => (
            <li key={href}>
              <Link
                href={href}
                prefetch={false}
                className="flex min-h-11 items-center gap-3 rounded-card border border-border p-4 transition-colors hover:bg-muted/60"
              >
                <Icon aria-hidden className="size-5 shrink-0" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-semibold">{title}</span>
                  <span className="text-sm text-muted-foreground">{body}</span>
                </span>
                <ChevronRight aria-hidden className="size-4 shrink-0 rtl:rotate-180" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="flex gap-2 rounded-card bg-muted/60 p-4 text-sm">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t("reportNote")}
        </p>
      </PageSection>

      <PageSection id="direct" title={t("directTitle")}>
        <a
          href={`mailto:${SUPPORT_EMAIL}`}
          dir="ltr"
          className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-muted px-4 py-2 font-mono text-sm font-semibold underline-offset-4 hover:underline"
        >
          <Mail aria-hidden className="size-4 shrink-0" />
          {SUPPORT_EMAIL}
        </a>
        <p>{t("directBody")}</p>
      </PageSection>
    </StaticPage>
  );
}
