import { cn } from "@/lib/utils";

/**
 * Pakfon Store logo: the approved Pakfon "P" symbol (same as the marketplace header — do not
 * redesign) followed by the word STORE in place of PAKFON (owner, 31 Dec 2026).
 * `signature`: the symbol and word fade/slide in once on page open; static under reduced motion.
 */
export function StoreLogo({
  className,
  signature = false,
  label,
}: {
  className?: string;
  signature?: boolean;
  /** Accessible name when the logo is not inside a labelled link (e.g. the footer). */
  label?: string;
}) {
  return (
    <span
      dir="ltr"
      data-store-logo
      className={cn(
        "inline-flex items-center gap-2 font-display text-lg leading-none font-extrabold tracking-[0.12em]",
        signature && "motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in",
        className,
      )}
    >
      {label ? <span className="sr-only">{label}</span> : null}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/pakfon-icon-192.png"
        alt=""
        width={36}
        height={36}
        className="size-9 rounded-[8px]"
      />
      <span aria-hidden>STORE</span>
    </span>
  );
}
