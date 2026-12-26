import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LoginForm } from "@/components/account/login-form";
import { LoginLayout, LoginSkeleton } from "@/components/auth/login-layout";
import { MemberAuth } from "@/components/auth/member-auth";
import { getAuthMode } from "@/lib/auth/auth-mode";

export async function generateMetadata(): Promise<Metadata> {
  const m = await getTranslations("MemberAuth");
  return { title: m("signUpTitle") };
}

/** Create an account (real sign-in). In demo mode it shows the same preview login as /login. */
export default async function SignUpPage() {
  return (
    <LoginLayout>
      {getAuthMode() === "real" ? (
        <Suspense fallback={<LoginSkeleton />}>
          <MemberAuth initialView="signup" />
        </Suspense>
      ) : (
        <LoginForm />
      )}
    </LoginLayout>
  );
}
