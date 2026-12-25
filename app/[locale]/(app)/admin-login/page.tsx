import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AdminAuthFrame } from "@/components/admin/auth/admin-auth-frame";
import { AdminAuthPanel } from "@/components/admin/auth/admin-auth-panel";
import { AdminAuthSkeleton } from "@/components/admin/auth/admin-auth-skeleton";
import { AdminClaimForm } from "@/components/admin/auth/admin-claim-form";
import { AdminNotice } from "@/components/admin/auth/admin-notice";
import { AdminSignOutButton } from "@/components/admin/auth/admin-sign-out-button";
import { Button } from "@/components/ui/button";
import { getAdminLoginView } from "@/lib/auth/admin-session";
import { Link } from "@/lib/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("AdminAuth");
  return { title: t("title"), robots: { index: false, follow: false } };
}

/**
 * Admin sign-in, outside the `/admin` lock. Shows, depending on the session: sign-in (+ one-time
 * admin sign-up while unclaimed), the claim button, a link into the console, or "not the admin".
 */
export default async function AdminLoginPage({ searchParams }: PageProps<"/[locale]/admin-login">) {
  const t = await getTranslations("AdminAuth");
  return (
    <AdminAuthFrame title={t("title")}>
      <Suspense fallback={<AdminAuthSkeleton />}>
        <AdminLoginContent searchParams={searchParams} />
      </Suspense>
    </AdminAuthFrame>
  );
}

async function AdminLoginContent({
  searchParams,
}: {
  searchParams: PageProps<"/[locale]/admin-login">["searchParams"];
}) {
  const [t, view, query] = await Promise.all([
    getTranslations("AdminAuth"),
    getAdminLoginView(),
    searchParams,
  ]);
  const linkInvalid = query.notice === "link_invalid";

  if (view.kind === "not_configured") {
    return (
      <AdminNotice tone="warning" title={t("notConfiguredTitle")}>
        {t("notConfiguredBody")}
      </AdminNotice>
    );
  }

  if (view.kind === "signed_out") {
    return (
      <div className="space-y-5">
        <p className="text-sm text-muted-foreground">{t("intro")}</p>
        {linkInvalid && <AdminNotice tone="warning">{t("linkInvalid")}</AdminNotice>}
        {!view.serviceReady && <AdminNotice>{t("noServiceNote")}</AdminNotice>}
        <AdminAuthPanel canSignUp={view.serviceReady && view.claim === "unclaimed"} />
      </div>
    );
  }

  if (view.kind === "staff") {
    return (
      <div className="space-y-5">
        <AdminNotice title={t("staffTitle")}>{t("staffBody", { email: view.email })}</AdminNotice>
        <Button asChild size="lg" className="w-full rounded-none border-2 border-ink font-display">
          <Link href="/admin">{t("openConsole")}</Link>
        </Button>
        <AdminSignOutButton className="w-full" />
      </div>
    );
  }

  if (view.kind === "can_claim") {
    return (
      <div className="space-y-5">
        <AdminNotice title={t("claimTitle")}>{t("claimBody", { email: view.email })}</AdminNotice>
        <AdminClaimForm />
        <AdminSignOutButton className="w-full" />
      </div>
    );
  }

  const reasonText = {
    claimed: t("notAdminClaimed", { email: view.email }),
    unknown: t("notAdminUnknown", { email: view.email }),
    not_allowed: t("notAdminNotAllowed", { email: view.email }),
    no_service: t("notAdminNoService", { email: view.email }),
  }[view.reason];
  return (
    <div className="space-y-5">
      <AdminNotice tone="warning" title={t("notAdminTitle")}>
        {reasonText}
      </AdminNotice>
      <AdminSignOutButton className="w-full" />
    </div>
  );
}
