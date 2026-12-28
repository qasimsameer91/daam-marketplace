"use client";

import { ArrowRight, Stethoscope } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { CatalogImage } from "@/components/daam/catalog-image";
import { catalogPhotoUrl } from "@/lib/catalog/catalog-photo";
import { Link } from "@/lib/i18n/navigation";

export interface LandingPhone {
  id: string;
  name: string;
  brand: string;
  price: string;
  href: string;
  /** Studio photos as they are: hero, camera, profile, pedestal. */
  photos: string[];
  /** Muse's photoreal cut-out renders (transparent PNG), when they exist. */
  renders?: { front: string; back: string };
}

interface Props {
  phones: LandingPhone[];
  stats: { inStock: number; brands: number };
  brandNames: string[];
}

const EASE = "cubic-bezier(.77,0,.18,1)";

function prefersReduced(): boolean {
  if (typeof window === "undefined") return false;
  return (
    document.documentElement.dataset.reducedMotion === "true" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Splits text into masked lines/letters that GSAP raises into view. */
function Letters({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className} aria-label={text}>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="lp-mask" aria-hidden>
          <i>{ch === " " ? "\u00a0" : ch}</i>
        </span>
      ))}
    </span>
  );
}

function Line({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`lp-line ${className ?? ""}`}>
      <span>{children}</span>
    </span>
  );
}

export function DaamLanding({ phones, stats, brandNames }: Props) {
  const t = useTranslations("Landing");
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const slideRef = useRef(0);
  const goRef = useRef<(n: number) => void>(() => {});

  const chapters = [
    { k: t("ch1k"), h: t("ch1h"), p: t("ch1p") },
    { k: t("ch2k"), h: t("ch2h"), p: t("ch2p") },
    { k: t("ch3k"), h: t("ch3h"), p: t("ch3p") },
    { k: t("ch4k"), h: t("ch4h"), p: t("ch4p") },
  ];

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = prefersReduced();
    let disposed = false;
    const cleanups: (() => void)[] = [];

    (async () => {
      const [{ gsap }, { ScrollTrigger }, LenisMod] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("lenis"),
      ]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const q = gsap.utils.selector(el);

      // Smooth scroll (Lenis) driving ScrollTrigger; off with reduced motion.
      if (!reduced) {
        const lenis = new LenisMod.default({ lerp: 0.09, smoothWheel: true });
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        cleanups.push(() => {
          gsap.ticker.remove(tick);
          lenis.destroy();
        });
      }

      // Light backdrop (three.js only loads here); the CSS gradient stays if WebGL can't start.
      let scene: import("./aurora-scene").AuroraScene | null = null;
      if (canvas.current) {
        try {
          const { createAuroraScene } = await import("./aurora-scene");
          if (disposed) return;
          scene = createAuroraScene(canvas.current, reduced);
          cleanups.push(() => scene?.dispose());
        } catch {
          setWebgl(false);
        }
      }
      // Pointer: the floating phones lean by depth, the light follows.
      const fl = floatRef.current;
      const setX = fl ? gsap.quickTo(fl, "--mx", { duration: 1.2, ease: "power3.out" }) : null;
      const setY = fl ? gsap.quickTo(fl, "--my", { duration: 1.2, ease: "power3.out" }) : null;
      const onMove = (e: PointerEvent) => {
        const x = (e.clientX / innerWidth) * 2 - 1;
        const y = (e.clientY / innerHeight) * 2 - 1;
        scene?.setPointer(x, y);
        if (!reduced && e.pointerType === "mouse") {
          setX?.(x);
          setY?.(y);
        }
      };
      addEventListener("pointermove", onMove, { passive: true });
      cleanups.push(() => removeEventListener("pointermove", onMove));

      // 1. Loader: letters rise, counter runs, the curtain wipes up.
      const seen = sessionStorage.getItem("daam-landing-seen") === "1";
      const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
      if (reduced || seen) {
        gsap.set(q(".lp-loader"), { display: "none" });
      } else {
        const counter = { v: 0 };
        intro
          .to(q(".lp-loader .lp-mask i"), { yPercent: -105, duration: 1, stagger: 0.06 }, 0)
          .to(
            counter,
            {
              v: 100,
              duration: 1.4,
              ease: "power2.inOut",
              onUpdate: () => {
                const c = el.querySelector(".lp-count");
                if (c) c.textContent = String(Math.round(counter.v)).padStart(3, "0");
              },
            },
            0,
          )
          .to(q(".lp-loader"), { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "expo.inOut" })
          .set(q(".lp-loader"), { display: "none" });
        sessionStorage.setItem("daam-landing-seen", "1");
      }
      intro
        .from(q(".lp-nav .lp-line > span"), { yPercent: 110, duration: 1, stagger: 0.05 }, "-=0.45")
        .from(q(".lp-hero .lp-mask i"), { yPercent: 110, duration: 1.2, stagger: 0.035 }, "<")
        .from(
          q(".lp-hero .lp-line > span"),
          { yPercent: 110, duration: 1.1, stagger: 0.08 },
          "<0.15",
        )
        .from(q(".lp-canvas-wrap"), { opacity: 0, duration: 1.6 }, "<")
        .from(
          q(".lp-fl"),
          { yPercent: 40, opacity: 0, scale: 0.9, duration: 1.8, stagger: 0.12, ease: "expo.out" },
          "<0.1",
        )
        .call(() => setLoaded(true));
      if (reduced) intro.progress(1);

      // 2. Hero scroll: the phone turns, the big type drifts, chapters swap.
      const st = ScrollTrigger.create({
        trigger: q(".lp-story")[0],
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          scene?.setProgress(self.progress);
          // front of the hero phone turns to its back halfway through
          fl?.style.setProperty(
            "--turn",
            String(Math.min(1, Math.max(0, (self.progress - 0.2) * 4))),
          );
          const idx = Math.min(chapters.length - 1, Math.floor(self.progress * chapters.length));
          el.querySelectorAll<HTMLElement>(".lp-chapter").forEach((c, i) =>
            c.toggleAttribute("data-on", i === idx),
          );
          const bar = el.querySelector<HTMLElement>(".lp-story-bar i");
          if (bar) bar.style.transform = `scaleX(${self.progress})`;
        },
      });
      cleanups.push(() => st.kill());
      if (!reduced) {
        // the side phones drift outwards and away, the hero phone settles back
        const story = {
          trigger: q(".lp-story")[0],
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
        };
        gsap.to(q(".lp-fl-1"), {
          xPercent: -38,
          yPercent: 10,
          rotate: -10,
          opacity: 0.0,
          ease: "none",
          scrollTrigger: story,
        });
        gsap.to(q(".lp-fl-2"), {
          xPercent: 38,
          yPercent: 14,
          rotate: 10,
          opacity: 0.0,
          ease: "none",
          scrollTrigger: story,
        });
        gsap.to(q(".lp-fl-0"), { scale: 0.92, yPercent: -4, ease: "none", scrollTrigger: story });
        gsap.to(q(".lp-bgtype"), {
          xPercent: -18,
          ease: "none",
          scrollTrigger: {
            trigger: q(".lp-story")[0],
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        });
      }

      // 3. Reveals for every section below the hero.
      if (!reduced) {
        q(".lp-reveal").forEach((node: Element) => {
          gsap.from(node.querySelectorAll(".lp-line > span"), {
            yPercent: 110,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.07,
            scrollTrigger: { trigger: node, start: "top 82%" },
          });
        });
        q(".lp-wipe").forEach((node: Element) => {
          gsap.fromTo(
            node,
            { clipPath: "inset(100% 0 0 0)" },
            {
              clipPath: "inset(0% 0 0 0)",
              duration: 1.3,
              ease: "expo.inOut",
              scrollTrigger: { trigger: node, start: "top 85%" },
            },
          );
        });
      }

      // 4. Count-up numbers.
      q(".lp-num").forEach((node: Element) => {
        const target = Number((node as HTMLElement).dataset.to ?? 0);
        const o = { v: 0 };
        gsap.to(o, {
          v: target,
          duration: reduced ? 0 : 1.8,
          ease: "power3.out",
          scrollTrigger: { trigger: node, start: "top 90%" },
          onUpdate: () => (node.textContent = Math.round(o.v).toLocaleString("en-US")),
        });
      });

      // 5. Gallery slide change: clip-path wipe in, previous one out.
      goRef.current = (n: number) => {
        const total = phones.length;
        const next = ((n % total) + total) % total;
        const prev = slideRef.current;
        if (next === prev) return;
        const dir = next > prev || (prev === total - 1 && next === 0) ? 1 : -1;
        const layers = el.querySelectorAll<HTMLElement>(".lp-layer");
        const inEl = layers[next];
        const outEl = layers[prev];
        if (!inEl || !outEl) return;
        slideRef.current = next;
        setSlide(next);
        if (reduced) {
          gsap.set(outEl, { clipPath: "inset(0 0 0 100%)" });
          gsap.set(inEl, { clipPath: "inset(0 0 0 0%)" });
          return;
        }
        gsap.set(inEl, { zIndex: 2 });
        gsap.set(outEl, { zIndex: 1 });
        gsap.fromTo(
          inEl,
          { clipPath: dir > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0% 0 0%)", duration: 1.1, ease: "expo.inOut" },
        );
        gsap.fromTo(
          inEl.querySelector(".lp-layer-img"),
          { scale: 1.25, xPercent: dir * 8 },
          { scale: 1, xPercent: 0, duration: 1.6, ease: "expo.out" },
        );
        gsap.to(outEl.querySelector(".lp-layer-img"), {
          xPercent: -dir * 12,
          duration: 1.1,
          ease: "expo.inOut",
          onComplete: () => {
            gsap.set(outEl, { clipPath: "inset(0 0 0 100%)" });
            gsap.set(outEl.querySelector(".lp-layer-img"), { xPercent: 0 });
          },
        });
        gsap.fromTo(
          q(".lp-g-info .lp-line > span"),
          { yPercent: 110 },
          { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.05, delay: 0.35 },
        );
      };

      ScrollTrigger.refresh();
    })();

    return () => {
      disposed = true;
      cleanups.forEach((f) => f());
    };
    // chapters/phones are static for the page's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Custom cursor with labels (mouse only).
  useEffect(() => {
    const el = root.current;
    if (!el || !matchMedia("(pointer: fine)").matches || prefersReduced()) return;
    const cur = el.querySelector<HTMLElement>(".lp-cursor");
    const label = el.querySelector<HTMLElement>(".lp-cursor-t");
    if (!cur || !label) return;
    let x = innerWidth / 2;
    let y = innerHeight / 2;
    let cx = x;
    let cy = y;
    let raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const hit = (e.target as Element | null)?.closest<HTMLElement>("a,button,[data-c]");
      cur.classList.toggle("hov", Boolean(hit));
      const text = hit?.dataset.c ?? "";
      label.textContent = text;
      cur.classList.toggle("lab", Boolean(text));
    };
    const down = () => cur.classList.add("down");
    const up = () => cur.classList.remove("down");
    const loop = () => {
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      cur.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    addEventListener("pointermove", move);
    addEventListener("pointerdown", down);
    addEventListener("pointerup", up);
    el.classList.add("lp-has-cursor");
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
    };
  }, []);

  // Gallery: drag/swipe, keys, and a hold-to-zoom lens on desktop.
  const drag = useRef<{ x: number; t: number } | null>(null);
  const lensTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onGalleryDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, t: Date.now() };
    const stage = e.currentTarget;
    if (e.pointerType === "mouse") {
      lensTimer.current = setTimeout(() => stage.setAttribute("data-lens", ""), 260);
    }
  }, []);
  const onGalleryMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const stage = e.currentTarget;
    const lens = stage.querySelector<HTMLElement>(".lp-lens");
    const img = lens?.querySelector<HTMLImageElement>("img");
    if (!lens || !img) return;
    const r = stage.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    lens.style.transform = `translate3d(${x - 115}px,${y - 115}px,0)`;
    const zoom = 2.4;
    img.style.width = `${r.width * zoom}px`;
    img.style.transform = `translate3d(${-x * zoom + 115}px,${-y * zoom + 115}px,0)`;
  }, []);
  const onGalleryUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (lensTimer.current) clearTimeout(lensTimer.current);
    const stage = e.currentTarget;
    const wasLens = stage.hasAttribute("data-lens");
    stage.removeAttribute("data-lens");
    const d = drag.current;
    drag.current = null;
    if (!d || wasLens) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 50) goRef.current(slideRef.current + (dx < 0 ? 1 : -1));
  }, []);

  const current = phones[slide];
  // The hero floats up to three phones once Muse's cut-out renders exist, one studio photo before.
  const heroPhones = phones.every((p, i) => i > 2 || p.renders)
    ? phones.slice(0, 3)
    : phones.slice(0, 1);
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div ref={root} className="lp" data-loaded={loaded || undefined}>
      {/* LOADER */}
      <div className="lp-loader" aria-hidden>
        <Letters text="DAAM" className="lp-loader-w" />
        <span className="lp-count">000</span>
      </div>

      {/* NAV */}
      <nav className="lp-nav" aria-label={t("navLabel")}>
        <Link href="/" prefetch={false} className="lp-logo" data-c={t("cHome")}>
          <Line>[ DAAM ]</Line>
        </Link>
        <div className="lp-nav-r">
          <Link href="/store" prefetch={false} className="lp-ul">
            <Line>{t("navStore")}</Line>
          </Link>
          <Link href="/phone-doctor" prefetch={false} className="lp-ul">
            <Line>{t("navDoctor")}</Line>
          </Link>
          <Link href="/sell" prefetch={false} className="lp-ul">
            <Line>{t("navSell")}</Line>
          </Link>
        </div>
      </nav>

      {/* HERO + STORY (sticky stage, the phone turns as you scroll) */}
      <section className="lp-story" aria-labelledby="lp-title">
        <div className="lp-stage lp-hero">
          <div className="lp-grain" aria-hidden />
          <div className="lp-bgtype" aria-hidden>
            <Letters text="SAHI DAAM" />
          </div>
          <div className="lp-canvas-wrap" aria-hidden>
            {webgl ? <canvas ref={canvas} className="lp-canvas" /> : null}
          </div>
          <div
            ref={floatRef}
            className="lp-float"
            data-renders={heroPhones.every((p) => p.renders) || undefined}
            aria-hidden
          >
            {heroPhones.map((p, i) => (
              <div key={p.id} className={`lp-fl lp-fl-${i}`}>
                <div className="lp-fl-px">
                  <div className="lp-fl-in">
                    <div className="lp-fl-img lp-fl-front">
                      <CatalogImage
                        src={p.renders?.front ?? p.photos[0] ?? ""}
                        alt=""
                        fill
                        priority={i === 0}
                        unoptimized={Boolean(p.renders)}
                        sizes="(max-width: 760px) 92vw, 50vw"
                        className="object-contain"
                      />
                    </div>
                    {i === 0 && (p.renders?.back ?? p.photos[1]) ? (
                      <div className="lp-fl-img lp-fl-back">
                        <CatalogImage
                          src={p.renders?.back ?? p.photos[1] ?? ""}
                          alt=""
                          fill
                          unoptimized={Boolean(p.renders)}
                          sizes="(max-width: 760px) 92vw, 50vw"
                          className="object-contain"
                        />
                      </div>
                    ) : null}
                    <span className="lp-fl-glint" />
                  </div>
                  <span className="lp-fl-shadow" />
                </div>
              </div>
            ))}
          </div>
          <div className="lp-hero-copy">
            <p className="lp-kicker">
              <Line>{t("kicker")}</Line>
            </p>
            <h1 id="lp-title" className="lp-h1">
              <Line>{t("h1a")}</Line>
              <Line>
                <em>{t("h1b")}</em>
              </Line>
            </h1>
            <p className="lp-sub">
              <Line>{t("sub")}</Line>
            </p>
            <div className="lp-ctas">
              <Link href="/store" prefetch={false} className="lp-cta" data-c={t("cShop")}>
                <span>{t("ctaShop")}</span>
                <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
              </Link>
              <Link href="/phone-doctor" prefetch={false} className="lp-cta lp-cta-ghost">
                <Stethoscope aria-hidden className="size-4" />
                <span>{t("ctaDoctor")}</span>
              </Link>
            </div>
          </div>
          <ol className="lp-chapters" aria-label={t("chaptersLabel")}>
            {chapters.map((c, i) => (
              <li key={c.k} className="lp-chapter" data-on={i === 0 || undefined}>
                <span className="lp-ch-k">
                  {pad(i + 1)} · {c.k}
                </span>
                <strong>{c.h}</strong>
                <span>{c.p}</span>
              </li>
            ))}
          </ol>
          <div className="lp-story-bar" aria-hidden>
            <i />
          </div>
          <p className="lp-scroll-hint" aria-hidden>
            {t("scrollHint")}
          </p>
        </div>
      </section>

      {/* LOOKBOOK GALLERY */}
      <section className="lp-gallery" aria-labelledby="lp-g-title">
        <div className="lp-g-head lp-reveal">
          <h2 id="lp-g-title">
            <Line>{t("gTitle")}</Line>
          </h2>
          <p>
            <Line>{t("gSub")}</Line>
          </p>
        </div>
        <div
          className="lp-g-stage"
          onPointerDown={onGalleryDown}
          onPointerMove={onGalleryMove}
          onPointerUp={onGalleryUp}
          onPointerLeave={onGalleryUp}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") goRef.current(slideRef.current + 1);
            if (e.key === "ArrowLeft") goRef.current(slideRef.current - 1);
          }}
          tabIndex={0}
          role="region"
          aria-roledescription={t("gRole")}
          aria-label={current ? `${current.name}, ${current.price}` : undefined}
          data-c={t("cDrag")}
        >
          <div className="lp-g-bgtype" aria-hidden>
            {current?.brand}
          </div>
          {phones.map((p, i) => (
            <div
              key={p.id}
              className="lp-layer"
              style={{ clipPath: i === 0 ? "inset(0 0% 0 0%)" : "inset(0 0 0 100%)" }}
              aria-hidden={i !== slide}
            >
              <div className="lp-layer-img">
                {p.photos[0] ? (
                  <CatalogImage
                    src={p.photos[0]}
                    alt={p.name}
                    fill
                    sizes="(min-width: 1024px) 60vw, 100vw"
                    className="object-contain"
                    priority={i === 0}
                  />
                ) : null}
              </div>
              <div className="lp-spot" style={{ left: "62%", top: "38%" }}>
                <span className="lp-dot" />
                <span className="lp-leg" />
                <Link
                  href={p.href}
                  prefetch={false}
                  className="lp-tag"
                  tabIndex={i === slide ? 0 : -1}
                >
                  <span className="lp-tag-n">{p.name}</span>
                  <span className="lp-tag-p">{p.price}</span>
                  <span className="lp-tag-go">{t("see")}</span>
                </Link>
              </div>
            </div>
          ))}
          <div className="lp-lens" aria-hidden>
            {current?.photos[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={catalogPhotoUrl(current.photos[0], 1600)} alt="" />
            ) : null}
            <span>2.4×</span>
          </div>

          <div className="lp-g-counter" aria-hidden>
            <span className="lp-g-big">
              <span className="lp-roll" style={{ transform: `translateY(-${slide * 10}%)` }}>
                {phones.map((_, i) => (
                  <b key={i}>{pad(i + 1)}</b>
                ))}
              </span>
            </span>
            <span className="lp-g-of">/{pad(phones.length)}</span>
            <span className="lp-g-prog">
              <i style={{ transform: `scaleX(${(slide + 1) / Math.max(phones.length, 1)})` }} />
            </span>
          </div>
          <div className="lp-g-info">
            <Line className="lp-g-name">{current?.name}</Line>
            <Line className="lp-g-price">{current?.price}</Line>
          </div>
          <button
            type="button"
            className="lp-arrow lp-prev"
            aria-label={t("prev")}
            onClick={() => goRef.current(slideRef.current - 1)}
          >
            <svg width="7" height="10" viewBox="0 0 7 10" aria-hidden>
              <path d="M7 0v10L0 5z" fill="currentColor" />
            </svg>
          </button>
          <button
            type="button"
            className="lp-arrow lp-next"
            aria-label={t("next")}
            onClick={() => goRef.current(slideRef.current + 1)}
          >
            <svg width="7" height="10" viewBox="0 0 7 10" aria-hidden>
              <path d="M0 0v10l7-5z" fill="currentColor" />
            </svg>
          </button>
          <p className="lp-g-hint" aria-hidden>
            <b>{t("hintDrag")}</b> · <b>{t("hintHold")}</b>
          </p>
        </div>
        <div className="lp-thumbs">
          {phones.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className="lp-thumb"
              data-on={i === slide || undefined}
              onClick={() => goRef.current(i)}
              aria-label={p.name}
            >
              {(p.photos[1] ?? p.photos[0]) ? (
                <CatalogImage
                  src={(p.photos[1] ?? p.photos[0])!}
                  alt=""
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              ) : null}
            </button>
          ))}
        </div>
      </section>

      {/* BRANDS MARQUEE */}
      <section className="lp-marquee" aria-label={t("brandsLabel")}>
        <div className="lp-marquee-track">
          {[0, 1].map((k) => (
            <span key={k} aria-hidden={k === 1}>
              {brandNames.map((b) => (
                <span key={b}>
                  {b}
                  <i>✦</i>
                </span>
              ))}
            </span>
          ))}
        </div>
      </section>

      {/* NUMBERS */}
      <section className="lp-numbers lp-reveal" aria-labelledby="lp-n-title">
        <h2 id="lp-n-title" className="sr-only">
          {t("nTitle")}
        </h2>
        <div>
          <b className="lp-num" data-to={stats.inStock}>
            0
          </b>
          <Line>{t("nStock")}</Line>
        </div>
        <div>
          <b className="lp-num" data-to={stats.brands}>
            0
          </b>
          <Line>{t("nBrands")}</Line>
        </div>
        <div>
          <b>PTA</b>
          <Line>{t("nPta")}</Line>
        </div>
      </section>

      {/* FINAL CALL */}
      <section className="lp-final">
        <div className="lp-final-media lp-wipe" aria-hidden>
          {(phones[0]?.photos[3] ?? phones[0]?.photos[0]) ? (
            <CatalogImage
              src={(phones[0]?.photos[3] ?? phones[0]?.photos[0])!}
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
            />
          ) : null}
        </div>
        <div className="lp-final-copy lp-reveal">
          <h2>
            <Line>{t("fA")}</Line>
            <Line>
              <em>{t("fB")}</em>
            </Line>
          </h2>
          <Link href="/store" prefetch={false} className="lp-cta lp-cta-big" data-c={t("cShop")}>
            <span>{t("ctaShop")}</span>
            <ArrowRight aria-hidden className="size-5 rtl:rotate-180" />
          </Link>
        </div>
      </section>

      <footer className="lp-foot">
        <span>[ DAAM ] · {t("footer")}</span>
        <Link href="/" prefetch={false} className="lp-ul">
          {t("footerLink")}
        </Link>
      </footer>

      <div className="lp-cursor" aria-hidden>
        <span className="lp-cursor-d" />
        <span className="lp-cursor-t" />
      </div>
      <style>{`.lp{--lp-ease:${EASE}}`}</style>
    </div>
  );
}
