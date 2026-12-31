import { Suspense, type ReactNode } from "react";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { AdminShell } from "@/components/admin/admin-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { ADMIN_LOGIN_PATH } from "@/lib/auth/admin-gate";
import { getStaffAccess } from "@/lib/auth/staff-access";
import { redirect } from "@/lib/i18n/navigation";

/**
 * Staff-only. `proxy.ts` already blocks non-staff requests; this repeats the check where the
 * console renders, so nothing from the admin tree is sent unless the signed-in user is the claimed
 * Pakfon admin or the database says they are a moderator, admin or super admin.
 */
async function AdminGate({ children }: { children: ReactNode }) {
  const access = await getStaffAccess();
  if (access === "signed_out") redirect({ href: ADMIN_LOGIN_PATH, locale: await getLocale() });
  if (access !== "staff") notFound();
  return <AdminShell>{children}</AdminShell>;
}

function AdminGateSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1380px] px-4 py-8 md:px-6 lg:px-8" aria-busy="true">
      <Skeleton className="h-9 w-48" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[210px_minmax(0,1fr)]">
        <Skeleton className="h-64" />
        <Skeleton className="h-96" />
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AdminGateSkeleton />}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
