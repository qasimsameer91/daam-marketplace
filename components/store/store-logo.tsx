import { DaamSignatureMark } from "@/components/motion/daam-signature/daam-signature-mark";
import { cn } from "@/lib/utils";

/**
 * Daam Store wordmark: the Daam bracket mark with a lime STORE tag.
 * `signature`: the brackets snap in with the lime shine (page open / intro) and the STORE tag
 * slides in after them. CSS only; static under reduced motion.
 */
export function StoreLogo({
  className,
  large = false,
  signature = false,
  label,
}: {
  className?: string;
  large?: boolean;
  signature?: boolean;
  /** Accessible name when the logo is not inside a labelled link (e.g. the footer). */
  label?: string;
}) {
  return (
    <span
      dir="ltr"
      className={cn(
        "inline-flex items-center gap-2 font-display leading-none font-extrabold",
        large ? "text-[2.6rem]" : "text-[1.5rem]",
        className,
      )}
    >
      {label ? <span className="sr-only">{label}</span> : null}
      <DaamSignatureMark play={signature ? "once" : "static"} />
      <span
        aria-hidden
        className={cn(
          "bg-lime tracking-[0.14em] text-ink",
          large ? "px-3 py-[6px] text-[0.42em]" : "px-[7px] py-[4px] text-[0.46em]",
          signature && "daam-mark-tag",
        )}
      >
        STORE
      </span>
    </span>
  );
}
