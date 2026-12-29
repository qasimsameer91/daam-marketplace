import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";

/** Two-column admin auth layout, in the sign-in page's look: clean form beside a black panel. */
export async function AdminAuthFrame({ title, children }: { title: string; children: ReactNode }) {
  const t = await getTranslations("AdminAuth");
  const points = [t("panelPoint1"), t("panelPoint2"), t("panelPoint3")];
  return (
    <main className="ap ap-login ap-admin-auth mx-auto grid w-full max-w-6xl grid-cols-1 items-stretch gap-6 px-4 py-6 md:grid-cols-2 md:px-6 md:py-10">
      <div className="flex items-center justify-center px-2 py-8 md:px-10 md:py-14">
        <div className="w-full max-w-[420px] space-y-6">
          <div>
            <p className="text-[13px] font-medium text-[#6e6e73]">{t("eyebrow")}</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-[-0.02em]">{title}</h1>
          </div>
          {children}
        </div>
      </div>
      <div className="ap-login-dark relative flex min-h-[320px] flex-col justify-between overflow-hidden p-8 text-paper md:p-12">
        <span aria-hidden className="ap-beam-css" />
        <h2 className="relative max-w-[460px] text-[clamp(30px,3.6vw,52px)] leading-[1.05] font-semibold tracking-[-0.03em] rtl:leading-[1.35]">
          {t("panelTitle")}
        </h2>
        <ul className="relative mt-10 flex max-w-[420px] flex-col gap-4">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-3">
              <span
                aria-hidden
                className="flex size-[28px] shrink-0 items-center justify-center rounded-full bg-lime text-sm font-bold text-ink"
              >
                ✓
              </span>
              <span className="pt-0.5 text-[14.5px] font-medium text-paper/85">{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
