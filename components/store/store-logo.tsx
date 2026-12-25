import { cn } from "@/lib/utils";

/** Daam Store wordmark: the Daam bracket mark with a lime STORE tag. */
export function StoreLogo({ className, large = false }: { className?: string; large?: boolean }) {
  return (
    <span
      dir="ltr"
      className={cn(
        "inline-flex items-center gap-2 font-display leading-none font-extrabold",
        large ? "text-[2.6rem]" : "text-[1.5rem]",
        className,
      )}
    >
      <span className="inline-flex items-center gap-[2px] tracking-[-0.04em]">
        <span>[</span>
        <span className="px-[2px] text-[0.5em] tracking-[0.12em]">DAAM</span>
        <span>]</span>
      </span>
      <span
        className={cn(
          "bg-lime tracking-[0.14em] text-ink",
          large ? "px-3 py-[6px] text-[0.42em]" : "px-[7px] py-[4px] text-[0.46em]",
        )}
      >
        STORE
      </span>
    </span>
  );
}
