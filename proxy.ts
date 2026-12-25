import { createServerClient } from "@supabase/ssr";
import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_LOGIN_PATH,
  matchAdminPath,
  resolveStaffAccess,
  supabaseConfigured,
} from "@/lib/auth/admin-gate";
import { routing } from "@/lib/i18n/routing";
import type { Database } from "@/lib/supabase/database.types";

const intl = createMiddleware(routing);

type PendingCookie = {
  name: string;
  value: string;
  options?: Parameters<NextResponse["cookies"]["set"]>[2];
};

/**
 * Locale routing for every page, plus a server-side lock on the admin console (signed out →
 * `/[locale]/admin-login`, which itself is outside the lock). The lock runs here
 * (not only in the admin layout) so it also covers RSC requests that fetch a page segment without
 * re-rendering the layout.
 */
export default async function proxy(request: NextRequest) {
  const locale = matchAdminPath(request.nextUrl.pathname);
  if (!locale) return intl(request);

  const refreshed: PendingCookie[] = [];
  let access: Awaited<ReturnType<typeof resolveStaffAccess>> = "signed_out";
  if (supabaseConfigured()) {
    const client = createServerClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll: (items) => {
            for (const item of items) {
              request.cookies.set(item.name, item.value);
              refreshed.push(item);
            }
          },
        },
      },
    );
    access = await resolveStaffAccess(client);
  }

  let response: NextResponse;
  if (access === "signed_out") {
    response = NextResponse.redirect(new URL(`/${locale}${ADMIN_LOGIN_PATH}`, request.url));
  } else if (access === "forbidden") {
    // Unknown path under the locale → the localized 404 page; the admin console is never rendered.
    response = NextResponse.rewrite(new URL(`/${locale}/not-found`, request.url), { status: 404 });
  } else {
    response = intl(request);
  }
  for (const { name, value, options } of refreshed) response.cookies.set(name, value, options);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  // Run on everything except API routes, Next internals, Vercel internals and files with an extension.
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
