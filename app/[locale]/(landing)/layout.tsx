import "@/components/landing/landing.css";
import type { ReactNode } from "react";

/** The landing page brings its own full-screen chrome: no marketplace header, footer or bottom bar. */
export default function LandingLayout({ children }: { children: ReactNode }) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
