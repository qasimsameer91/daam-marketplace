import { BookOpen, Magnet, Smartphone } from "lucide-react";
import type { LeatherStyle } from "@/lib/store/leather-cases";

const ICONS = { flip: BookOpen, back: Smartphone, magsafe: Magnet } as const;

/** Stands in for a leather case photo until Muse's photos arrive: one icon per case style. */
export function LeatherIcon({ style, className }: { style: LeatherStyle; className?: string }) {
  const Icon = ICONS[style];
  return <Icon aria-hidden className={className} strokeWidth={1.2} />;
}
