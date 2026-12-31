import { DaamSignatureMark } from "@/components/motion/daam-signature/daam-signature-mark";
import { cn } from "@/lib/utils";

/**
 * Pakfon Store wordmark: the Pakfon bracket mark with a lime STORE tag.
 * `signature`: the brackets snap in with the lime shine (page open) and the STORE tag
 * slides in after them. CSS only; static under reduced motion.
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
      className={cn(
        "inline-flex items-center gap-2 font-display text-[1.5rem] leading-none font-extrabold",
        className,
      )}
    >
      {label ? <span className="sr-only">{label}</span> : null}
      <DaamSignatureMark play={signature ? "once" : "static"} />
      <span
        aria-hidden
        className={cn(
          "bg-lime px-[7px] py-[4px] text-[0.46em] tracking-[0.14em] text-ink",
          signature && "daam-mark-tag",
        )}
      >
        STORE
      </span>
    </span>
  );
}
