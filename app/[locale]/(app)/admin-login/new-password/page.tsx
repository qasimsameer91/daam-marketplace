import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AdminAuthFrame } from "@/components/admin/auth/admin-auth-frame";
import { AdminAuthSkeleton } from "@/components/admin/auth/admin-auth-skeleton";
import { AdminNewPasswordForm } from "@/components/admin/auth/admin-new-password-form";
import { AdminNotice } from "@/components/admin/auth/admin-notice";
import { Button } from "@/components/ui/button";
import { supabaseConfigured } from "@/lib/auth/admin-gate";
import { Link } from "@/lib/i18n/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("AdminAuth");
  return { title: t("newPasswordTitle"), robots: { index: false, follow: false } };
}

/** Landing page of the password-reset email (after /api/auth/callback set the session). */
export default async function AdminNewPasswordPage() {
  const t = await getTranslations("AdminAuth");
  return (
    <AdminAuthFrame title={t("newPasswordTitle")}>
      <Suspense fallback={<AdminAuthSkeleton />}>
        <NewPasswordContent />
      </Suspense>
    </AdminAuthFrame>
  );
}

async function sessionEmail(): Promise<string | null> {
  try {
    const client = await createServerSupabaseClient();
    const {
      data: { user },
    } = await client.auth.getUser();
    return user ? (user.email ?? "") : null;
  } catch {
    return null;
  }
}

async function NewPasswordContent() {
  const t = await getTranslations("AdminAuth");
  if (!supabaseConfigured()) {
    return (
      <AdminNotice tone="warning" title={t("notConfiguredTitle")}>
        {t("notConfiguredBody")}
      </AdminNotice>
    );
  }
  const email = await sessionEmail();
  if (email === null) {
    return (
      <div className="space-y-5">
        <AdminNotice tone="warning">{t("newPasswordNoSession")}</AdminNotice>
        <Button
          asChild
          variant="outline"
          size="lg"
          className="w-full rounded-none border-2 border-ink"
        >
          <Link href="/admin-login">{t("requestNewLink")}</Link>
        </Button>
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">{t("newPasswordBody", { email })}</p>
      <AdminNewPasswordForm />
    </div>
  );
}
