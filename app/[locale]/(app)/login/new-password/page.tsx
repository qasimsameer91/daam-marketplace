import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LoginForm } from "@/components/account/login-form";
import { LoginLayout, LoginSkeleton } from "@/components/auth/login-layout";
import { MemberNewPasswordForm } from "@/components/auth/member-new-password-form";
import { Button } from "@/components/ui/button";
import { getAuthMode } from "@/lib/auth/auth-mode";
import { Link } from "@/lib/i18n/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const m = await getTranslations("MemberAuth");
  return { title: m("newPasswordTitle"), robots: { index: false, follow: false } };
}

/** Landing page of the member password-reset email (after /api/auth/callback set the session). */
export default async function MemberNewPasswordPage() {
  // Demo mode has no member passwords: show the same preview login as /login.
  if (getAuthMode() !== "real") {
    return (
      <LoginLayout>
        <LoginForm />
      </LoginLayout>
    );
  }
  const m = await getTranslations("MemberAuth");
  return (
    <LoginLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold">{m("newPasswordTitle")}</h1>
        <Suspense fallback={<LoginSkeleton />}>
          <NewPasswordContent />
        </Suspense>
      </div>
    </LoginLayout>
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
  const m = await getTranslations("MemberAuth");
  const email = await sessionEmail();
  if (email === null) {
    return (
      <div className="space-y-5">
        <p role="status" className="rounded-card border border-border bg-warning p-3 text-sm">
          {m("newPasswordNoSession")}
        </p>
        <Button asChild variant="outline" className="w-full">
          <Link href="/login">{m("requestNewLink")}</Link>
        </Button>
      </div>
    );
  }
  return (
    <div className="space-y-5">
      {email && (
        <p className="text-sm text-muted-foreground">
          {m("newPasswordBody", { email: `\u2068${email}\u2069` })}
        </p>
      )}
      <MemberNewPasswordForm />
    </div>
  );
}
