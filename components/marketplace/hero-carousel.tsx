"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type TouchEvent,
} from "react";
import { useTranslations } from "next-intl";

type Slide = { src: string; alt: string };

const SLIDES: Slide[] = [
  { src: "/campaigns/hero-soch.png", alt: "Soch kya rahe ho" },
  { src: "/campaigns/hero-purana.png", alt: "Purana bechna hai na" },
  { src: "/campaigns/hero-naya.png", alt: "Naya ho ya purana" },
];

const INTERVAL = 5000;
/** A horizontal swipe longer than this (px) changes the slide; shorter ones are taps. */
const SWIPE = 40;

export function HeroCarousel() {
  const t = useTranslations("DaamHome");
  const [slide, setSlide] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const count = SLIDES.length;

  const stop = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }, []);

  const start = useCallback(() => {
    stop();
    // No auto-advance when the OS asks for reduced motion; the arrows and dots still work.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timer.current = setInterval(() => setSlide((s) => (s + 1) % count), INTERVAL);
  }, [count, stop]);

  useEffect(() => {
    start();
    return stop;
  }, [start, stop]);

  const go = useCallback(
    (i: number) => {
      setSlide(((i % count) + count) % count);
      start();
    },
    [count, start],
  );

  // Swipe on touch screens (the arrows are hidden at phone width, fix-market.css).
  const touchX = useRef<number | null>(null);
  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchX.current = e.touches[0]?.clientX ?? null;
    stop();
  };
  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const from = touchX.current;
    touchX.current = null;
    const to = e.changedTouches[0]?.clientX;
    if (from === null || to === undefined) return start();
    const dx = to - from;
    if (Math.abs(dx) < SWIPE) return start();
    // A left swipe shows the next slide; in RTL the slides run the other way.
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    go(slide + (dx < 0 !== rtl ? 1 : -1));
  };

  return (
    <div
      className="mk-carousel relative overflow-hidden bg-[#e9e4f2]"
      // Pause auto-advance while the pointer or keyboard focus is on the carousel.
      onPointerEnter={stop}
      onPointerLeave={start}
      onFocus={stop}
      onBlur={start}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* The track slides by whole slides plus a gap (fix-market.css, .mk-car-track), so no
          edge of the neighbouring slide shows; in RTL it moves the other way. */}
      <div
        className="mk-car-track flex transition-transform duration-[550ms] ease-[cubic-bezier(.4,0,.1,1)] reduced-motion:transition-none"
        style={{ "--slide": slide } as CSSProperties}
      >
        {SLIDES.map((s, i) => (
          <div
            key={s.src}
            data-active={slide === i ? "true" : undefined}
            aria-hidden={slide === i ? undefined : true}
            className="browse-slide aspect-[16/8] shrink-0 grow-0 basis-full overflow-hidden"
          >
            <Image
              src={s.src}
              alt={s.alt}
              width={1440}
              height={720}
              priority={i === 0}
              sizes="(min-width:1440px) 1440px, 100vw"
              className="browse-slide-photo block h-full w-full object-cover object-center"
            />
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => go(slide - 1)}
        aria-label={t("carouselPrev")}
        className="mk-car-arrow mk-car-prev browse-press"
      >
        <ChevronLeft aria-hidden className="size-5 rtl:rotate-180" strokeWidth={2} />
      </button>
      <button
        type="button"
        onClick={() => go(slide + 1)}
        aria-label={t("carouselNext")}
        className="mk-car-arrow mk-car-next browse-press"
      >
        <ChevronRight aria-hidden className="size-5 rtl:rotate-180" strokeWidth={2} />
      </button>
      <div className="mk-car-dots">
        {SLIDES.map((s, i) => (
          <button
            key={s.src}
            type="button"
            onClick={() => go(i)}
            aria-label={`${t("goToSlide")} ${i + 1}`}
            aria-current={slide === i ? "true" : undefined}
            className="mk-car-dot"
          />
        ))}
      </div>
    </div>
  );
}
