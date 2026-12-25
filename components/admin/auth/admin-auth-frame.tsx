import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";

/** Two-column admin auth layout: form on ivory, ink panel with the claim rules. */
export async function AdminAuthFrame({ title, children }: { title: string; children: ReactNode }) {
  const t = await getTranslations("AdminAuth");
  const points = [t("panelPoint1"), t("panelPoint2"), t("panelPoint3")];
  return (
    <main className="mx-auto grid w-full max-w-6xl grid-cols-1 items-stretch md:grid-cols-2">
      <div className="flex items-center justify-center border-ink px-5 py-10 md:border-e-2 md:px-12 md:py-16">
        <div className="w-full max-w-[420px] space-y-6">
          <div>
            <p className="text-[0.7rem] font-bold tracking-[0.18em] text-slate uppercase dark:text-night-text/70">
              {t("eyebrow")}
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold tracking-display">{title}</h1>
          </div>
          {children}
        </div>
      </div>
      <div className="relative flex min-h-[320px] flex-col justify-between overflow-hidden bg-ink p-8 text-paper md:p-12">
        <h2 className="max-w-[460px] font-display text-[clamp(30px,3.6vw,52px)] leading-[0.95] font-extrabold tracking-[-1.5px] rtl:leading-[1.35]">
          {t("panelTitle")}
        </h2>
        <ul className="mt-10 flex max-w-[420px] flex-col gap-4">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-3">
              <span
                aria-hidden
                className="flex size-[30px] shrink-0 items-center justify-center border-2 border-lime bg-lime font-extrabold text-ink"
              >
                ✓
              </span>
              <span className="pt-1 text-[14.5px] font-medium text-paper/85">{point}</span>
            </li>
          ))}
        </ul>
        <span
          aria-hidden
          className="pointer-events-none absolute -end-[60px] -bottom-[60px] size-[240px] rounded-full border-2 border-lime/40"
        />
      </div>
    </main>
  );
}
