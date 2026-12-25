import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";

/** Labelled input for the admin auth forms (LTR value even in Urdu: emails and passwords). */
export function AdminField({
  label,
  hint,
  ...props
}: ComponentProps<"input"> & { label: string; hint?: string }) {
  const hintId = hint && props.id ? `${props.id}-hint` : undefined;
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold text-ink dark:text-night-text">{label}</span>
      <Input
        dir="ltr"
        className="rounded-none border-2 border-ink bg-surface focus-visible:border-ink focus-visible:ring-lime"
        aria-describedby={hintId}
        {...props}
      />
      {hint && (
        <span id={hintId} className="block text-xs text-muted-foreground">
          {hint}
        </span>
      )}
    </label>
  );
}
