"use client";

import { ArrowUpRight } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Link } from "@/lib/i18n/navigation";

export interface StoreOption {
  key: string;
  label: string;
  selected: boolean;
  /** Colour swatch (#RRGGBB); null shows a neutral dot. Colour pickers only. */
  hex?: string | null;
  /** Small second line, e.g. "Price soon". */
  note?: string | null;
  /** This option is its own store listing: the pill is a link to it. */
  href?: string | null;
}

/**
 * One row of soft pills on the product page: colours (swatch dot + name) or memory variants
 * ("8GB / 256GB"). Toggle buttons with aria-pressed; a variant that is another listing is a link.
 */
export function StoreOptionPicker({
  kind,
  label,
  picked,
  options,
  onSelect,
  ownPageLabel,
}: {
  kind: "color" | "variant";
  label: string;
  picked: ReactNode;
  options: StoreOption[];
  onSelect: (key: string) => void;
  ownPageLabel?: (label: string) => string;
}) {
  const id = `store-opt-${kind}`;
  return (
    <div className="ap-opt-group flex flex-col gap-2.5">
      <p id={id} className="ap-opt-title flex flex-wrap items-baseline gap-x-2 text-[14px]">
        <span className="font-semibold text-ink">{label}</span>
        {picked ? <span className="text-muted-foreground">{picked}</span> : null}
      </p>
      <div role="group" aria-labelledby={id} className="ap-opts">
        {options.map((o) => {
          const body = (
            <>
              {kind === "color" ? (
                <span
                  aria-hidden
                  className="ap-opt-dot"
                  style={o.hex ? ({ "--dot": o.hex } as CSSProperties) : undefined}
                />
              ) : null}
              <span className="flex flex-col items-start leading-tight">
                {kind === "variant" ? (
                  <bdi dir="ltr" className="font-mono">
                    {o.label}
                  </bdi>
                ) : (
                  <bdi>{o.label}</bdi>
                )}
                {o.note ? <span className="ap-opt-note">{o.note}</span> : null}
              </span>
              {o.href ? <ArrowUpRight aria-hidden className="size-3.5 rtl:-scale-x-100" /> : null}
            </>
          );
          return o.href ? (
            <Link
              key={o.key}
              href={o.href}
              aria-label={ownPageLabel ? ownPageLabel(o.label) : o.label}
              className="ap-opt"
            >
              {body}
            </Link>
          ) : (
            <button
              key={o.key}
              type="button"
              aria-pressed={o.selected}
              onClick={() => onSelect(o.key)}
              className="ap-opt"
            >
              {body}
            </button>
          );
        })}
      </div>
    </div>
  );
}
