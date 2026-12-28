import "@/components/landing/landing.css";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";

// Apple-like type system. Apple devices draw the page in their own system font (SF Pro), named
// only as local fonts, never downloaded. Everyone else gets Inter, the closest free match.
const inter = Inter({
  variable: "--font-lp-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/** The landing page brings its own full-screen chrome: no marketplace header, footer or bottom bar. */
export default function LandingLayout({ children }: { children: ReactNode }) {
  return <div className={`${inter.variable} flex flex-1 flex-col`}>{children}</div>;
}
