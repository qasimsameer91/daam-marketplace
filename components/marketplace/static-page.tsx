import { FileWarning } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { ApShell } from "@/components/landing/ap-shell";
import { cn } from "@/lib/utils";

interface StaticPageProps {
  title: string;
  intro?: string;
  /** Marks legal copy as a draft pending lawyer review (plan §24). */
  legalDraft?: boolean;
  wide?: boolean;
  children: ReactNode;
}

/** Shared frame for info pages: title, intro and a readable column. */
export function StaticPage({
  title,
  intro,
  legalDraft = false,
  wide = false,
  children,
}: StaticPageProps) {
  const t = useTranslations("Pages");
  return (
    <ApShell className="ap-static">
      <header className="ap-static-head">
        <div className={cn("ap-wrap ap-static-inner", wide && "ap-static-wide")}>
          <h1 className="ap-store-title ap-rise">{title}</h1>
          {intro ? <p className="ap-static-intro ap-rise">{intro}</p> : null}
          {legalDraft ? (
            <p className="ap-static-draft">
              <FileWarning aria-hidden className="size-4 shrink-0" />
              {t("legalDraft")}
            </p>
          ) : null}
        </div>
      </header>
      <main className={cn("ap-wrap ap-static-inner ap-static-body", wide && "ap-static-wide")}>
        {children}
      </main>
    </ApShell>
  );
}

/** A titled section inside a static page. */
export function PageSection({
  title,
  id,
  children,
}: {
  title: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="ap-static-sec flex flex-col gap-4 leading-relaxed">
      <h2 id={id} className="ap-static-h2">
        {title}
      </h2>
      {children}
    </section>
  );
}
