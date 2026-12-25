import { sparklinePoints } from "@/lib/domain/listing-views";
import { cn } from "@/lib/utils";

interface SparklineProps {
  values: readonly number[];
  /** Spoken summary, e.g. "142 views in 30 days, up 12%". */
  label: string;
  className?: string;
}

const W = 100;
const H = 32;

/** Tiny trend line (SVG, no chart library). Time runs left to right in both directions of text. */
export function Sparkline({ values, label, className }: SparklineProps) {
  const points = sparklinePoints(values, W, H);
  const area = points ? `0,${H} ${points} ${W},${H}` : "";
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={cn("h-8 w-24 overflow-visible text-foreground", className)}
    >
      {area ? <polygon points={area} className="fill-lime opacity-60" /> : null}
      {points ? (
        <polyline
          points={points}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
    </svg>
  );
}
