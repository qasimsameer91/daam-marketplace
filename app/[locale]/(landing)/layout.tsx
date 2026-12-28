import "@/components/landing/landing.css";
import { Instrument_Serif, Inter_Tight } from "next/font/google";
import type { ReactNode } from "react";

// Landing type: Inter Tight for headlines and text (the closest free face to the SF Pro look of the
// big phone makers' sites) with Instrument Serif italic for the accent words.
const interTight = Inter_Tight({
  variable: "--font-lp",
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700"],
});
const instrumentSerif = Instrument_Serif({
  variable: "--font-lp-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

/** The landing page brings its own full-screen chrome: no marketplace header, footer or bottom bar. */
export default function LandingLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${interTight.variable} ${instrumentSerif.variable} flex flex-1 flex-col`}>
      {children}
    </div>
  );
}
