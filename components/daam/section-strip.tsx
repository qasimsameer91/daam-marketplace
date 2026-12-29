"use client";

import { Cpu, Laptop, Palette, Smartphone } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { key: "phones", href: "/store", Icon: Smartphone },
  { key: "laptops", href: "/store/laptops", Icon: Laptop },
  { key: "pc", href: "/store/pc", Icon: Cpu },
  { key: "cases", href: "/store/cases", Icon: Palette },
] as const;

/** Hidden where a strip would get in the way of finishing a purchase. */
const HIDDEN = [/^\/store\/checkout/, /^\/store\/cart/];

/**
 * The four Daam Store sections, always fully visible (no sideways scroll), on every store and
 * marketplace page, so laptops, PC parts and custom cases are never hidden behind phones.
 */
export function SectionStrip({ className }: { className?: string }) {
  const t = useTranslations("Sections");
  const path = usePathname();
  if (HIDDEN.some((re) => re.test(path))) return null;
  const active = (href: string) =>
    href === "/store"
      ? path === "/store" || /^\/store\/(?!laptops|pc|cases)/.test(path)
      : path.startsWith(href);

  return (
    <nav aria-label={t("label")} className={cn("border-b border-border bg-paper", className)}>
      <ul className="mx-auto grid max-w-[1440px] grid-cols-4 gap-1 px-2 py-2 md:flex md:gap-2 md:px-8 lg:px-10">
        {SECTIONS.map(({ key, href, Icon }) => {
          const on = active(href);
          return (
            <li key={key}>
              <Link
                href={href}
                prefetch={false}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-1 rounded-[10px] px-1 text-center text-[12px] leading-tight font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring md:min-h-11 md:flex-row md:gap-2 md:rounded-full md:border md:border-border md:px-4 md:text-[13px]",
                  on ? "bg-ink text-paper" : "hover:bg-lime hover:text-ink",
                )}
              >
                <Icon aria-hidden className="size-5 md:size-4" strokeWidth={1.7} />
                <span>{t(key)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
