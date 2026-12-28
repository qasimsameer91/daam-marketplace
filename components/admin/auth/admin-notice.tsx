import { CircleAlert, Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Boxed notice with icon + text (status never by colour alone). */
export function AdminNotice({
  tone = "info",
  title,
  children,
}: {
  tone?: "info" | "warning";
  title?: string;
  children?: ReactNode;
}) {
  const Icon = tone === "warning" ? CircleAlert : Info;
  return (
    <div
      role={tone === "warning" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 border border-border p-4 text-sm",
        tone === "warning" ? "bg-warning text-warning-ink" : "bg-surface text-foreground",
      )}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="space-y-1">
        {title && <p className="font-display text-base font-bold">{title}</p>}
        {children && <div className="font-medium">{children}</div>}
      </div>
    </div>
  );
}
