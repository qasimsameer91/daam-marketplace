import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { getAuthMode } from "@/lib/auth/auth-mode";
import { Skeleton } from "@/components/ui/skeleton";

/** Two-column sign-in layout (form + dark perks panel) shared by /login, /signup and reset. */
export async function LoginLayout({ children }: { children: ReactNode }) {
  const r = await getTranslations("Redesign");
  const perks = [
    { title: r("perk1Title"), body: r("perk1Body") },
    { title: r("perk2Title"), body: r("perk2Body") },
    {
      title: r("perk3Title"),
      body: getAuthMode() === "real" ? r("perk3BodyLive") : r("perk3Body"),
    },
  ];
  return (
    <main className="ap ap-login mx-auto grid w-full max-w-6xl grid-cols-1 items-stretch gap-6 px-4 py-6 md:grid-cols-2 md:px-6 md:py-10">
      {/* FORM */}
      <div className="flex items-center justify-center px-2 py-8 md:px-10 md:py-14">
        <div className="w-full max-w-[420px]">{children}</div>
      </div>

      {/* DARK SIDE PANEL */}
      <div className="ap-login-dark relative flex min-h-[420px] flex-col justify-between overflow-hidden p-8 text-paper md:p-12">
        <span aria-hidden className="ap-beam-css" />
        <h2 className="relative max-w-[500px] text-[clamp(34px,4vw,56px)] leading-[1.05] font-semibold tracking-[-0.03em] rtl:leading-[1.3]">
          {r("loginPanelTitle")}
        </h2>
        <div className="relative mt-10 flex max-w-[420px] flex-col gap-4">
          {perks.map((p) => (
            <div key={p.title} className="flex items-start gap-3">
              <span className="flex size-[28px] shrink-0 items-center justify-center rounded-full bg-lime text-sm font-bold text-ink">
                ✓
              </span>
              <div>
                <b className="text-[17px] font-semibold">{p.title}</b>
                <p className="mt-0.5 text-[13.5px] font-medium text-paper/80">{p.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export function LoginSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <Skeleton className="h-9 w-3/4" />
      <Skeleton className="h-11 w-full rounded-xl" />
      <Skeleton className="h-11 w-full rounded-button" />
    </div>
  );
}
