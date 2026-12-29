import { CircuitBoard, Cpu, Gpu, HardDrive, MemoryStick, Monitor, PlugZap } from "lucide-react";
import type { PartCategory } from "@/lib/mock/daam-pc-parts";

const ICONS = {
  gpu: Gpu,
  cpu: Cpu,
  ram: MemoryStick,
  ssd: HardDrive,
  motherboard: CircuitBoard,
  psu: PlugZap,
  monitor: Monitor,
} as const;

export function PartIcon({ category, className }: { category: PartCategory; className?: string }) {
  const Icon = ICONS[category];
  return <Icon aria-hidden className={className} strokeWidth={1.2} />;
}
