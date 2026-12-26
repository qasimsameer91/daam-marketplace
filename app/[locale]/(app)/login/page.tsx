import { Suspense } from "react";
import { LoginForm } from "@/components/account/login-form";
import { LoginLayout, LoginSkeleton } from "@/components/auth/login-layout";
import { MemberAuth } from "@/components/auth/member-auth";
import { getAuthMode } from "@/lib/auth/auth-mode";

export default async function Page() {
  return (
    <LoginLayout>
      {/* Demo OTP unless NEXT_PUBLIC_AUTH_MODE=real (see lib/auth/auth-mode.ts). */}
      {getAuthMode() === "real" ? (
        <Suspense fallback={<LoginSkeleton />}>
          <MemberAuth initialView="signin" />
        </Suspense>
      ) : (
        <LoginForm />
      )}
    </LoginLayout>
  );
}
