import { cn } from "@/lib/utils";

export type SignaturePlay = "once" | "loop" | "static";

/**
 * The Pakfon signature mark: `[ PAKFON ]`. The brackets snap in from the sides, the word settles and
 * a lime shine sweeps behind it (≈850 ms). CSS only (globals.css "Pakfon signature"), so it works
 * in server components and costs no JS.
 *  - `once`: page open / logo intro
 *  - `loop`: loading indicator (1.6 s loop)
 *  - `static`: no motion
 * Reduced motion: static; the loop becomes a gentle opacity pulse.
 * The mark is always laid out LTR (it is the logo), in Urdu too.
 */
export function DaamSignatureMark({
  play = "once",
  className,
}: {
  play?: SignaturePlay;
  className?: string;
}) {
  return (
    <span
      dir="ltr"
      aria-hidden
      data-play={play}
      className={cn("daam-mark font-display leading-none font-extrabold", className)}
    >
      <span className="daam-mark-bracket daam-mark-l tracking-[-0.04em]">[</span>
      <span className="daam-mark-word px-[2px] text-[0.5em] tracking-[0.12em]">
        <span className="daam-mark-shine" />
        PAKFON
      </span>
      <span className="daam-mark-bracket daam-mark-r tracking-[-0.04em]">]</span>
    </span>
  );
}

/** Store loading indicator: the looping mark with a screen-reader label. */
export function DaamSignatureLoader({ label, className }: { label: string; className?: string }) {
  return (
    <div role="status" aria-label={label} className={cn("flex justify-center", className)}>
      <DaamSignatureMark play="loop" className="text-[2rem] text-foreground" />
    </div>
  );
}
