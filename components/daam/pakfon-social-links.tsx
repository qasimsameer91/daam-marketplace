import { useTranslations } from "next-intl";
import { PAKFON_SOCIAL } from "@/lib/site";
import { cn } from "@/lib/utils";
import { SocialIcon } from "./social-icon";

/** "Follow Pakfon": the official social accounts, for the site and store footers. */
export function PakfonSocialLinks({ className }: { className?: string }) {
  const t = useTranslations("Market");
  return (
    <nav aria-label={t("followTitle")} className={cn("space-y-2", className)}>
      <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
        {t("followTitle")}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {PAKFON_SOCIAL.map(({ id, name, url }) => (
          <li key={id}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer me"
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-button border border-border px-3 text-sm hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <SocialIcon id={id} className="size-5 shrink-0" />
              <span dir="ltr">{name}</span>
              <span className="sr-only">{t("opensNewTab")}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
