import type { ReactNode } from "react";

/**
 * Store page transition: each store page fades + rises 6px in on navigation (CSS only, no fill,
 * so nothing keeps a transform afterwards). The store header, notice and bottom bar live in the
 * layout and stay put. Off under reduced motion.
 */
export default function StoreTemplate({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 animate-[page-enter_200ms_ease-out] flex-col reduced-motion:animate-none">
      {children}
    </div>
  );
}
