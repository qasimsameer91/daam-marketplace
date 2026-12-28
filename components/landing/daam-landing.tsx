"use client";

import { ArrowRight, ChevronRight, Grid2x2, Stethoscope } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { CatalogImage } from "@/components/daam/catalog-image";
import { Link } from "@/lib/i18n/navigation";

export interface LandingPhone {
  id: string;
  name: string;
  /** Model name without the brand in front, for small labels. */
  short: string;
  brand: string;
  price: string;
  href: string;
  /** Studio photos as they are: hero, camera, profile, pedestal. */
  photos: string[];
  /** Muse's photoreal cut-out renders (transparent PNG), when they exist. */
  renders?: { front?: string; back?: string; side?: string; lineup?: string; pair?: string };
}

interface Props {
  phones: LandingPhone[];
  stats: { inStock: number; brands: number };
  brands: { slug: string; name: string }[];
  /** Muse's full-bleed scenes for the four "why Daam" tabs, in tab order. */
  highlightImages?: string[];
}

function prefersReduced(): boolean {
  if (typeof window === "undefined") return false;
  return (
    document.documentElement.dataset.reducedMotion === "true" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Best cut-out picture of a phone: Muse's render, or its studio photo. */
function pic(
  p: LandingPhone,
  view: "front" | "back" | "side" | "lineup" | "pair" = "front",
): string {
  return p.renders?.[view] ?? p.photos[view === "back" ? 1 : 0] ?? p.photos[0] ?? "";
}

/**
 * Daam landing page in Apple's flow: a quiet nav and ribbon, a big title with the row of models,
 * a hero card with floating 3D phones, the lineup cards, a dark flagship scene lit by a Three.js
 * beam, the "why Daam" highlights, brands and a closing call. Buttons stay in Daam's own colours.
 */
export function DaamLanding({ phones, stats, brands, highlightImages }: Props) {
  const t = useTranslations("Landing");
  const root = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLCanvasElement>(null);
  const [webgl, setWebgl] = useState(true);
  const [tab, setTab] = useState(0);

  const hero = phones.filter((p) => p.renders?.front && p.renders.back).slice(0, 3);
  const heroPhones = hero.length === 3 ? hero : phones.slice(0, 1);
  const flagship = phones[0];
  const highlights = [
    {
      k: t("ch1k"),
      h: t("ch1h"),
      p: t("ch1p"),
      img: highlightImages?.[0] ?? (phones[0] ? pic(phones[0], "front") : ""),
    },
    {
      k: t("ch2k"),
      h: t("ch2h"),
      p: t("ch2p"),
      img: highlightImages?.[1] ?? (phones[2] ? pic(phones[2], "front") : ""),
    },
    {
      k: t("ch3k"),
      h: t("ch3h"),
      p: t("ch3p"),
      img: highlightImages?.[2] ?? (phones[1] ? pic(phones[1], "back") : ""),
    },
    {
      k: t("ch4k"),
      h: t("ch4h"),
      p: t("ch4p"),
      img: highlightImages?.[3] ?? (phones[0] ? pic(phones[0], "side") : ""),
    },
  ];

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = prefersReduced();
    let disposed = false;
    const cleanups: (() => void)[] = [];

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const q = gsap.utils.selector(el);

      // Three.js beam for the dark scene; the CSS glow stays if WebGL can't start.
      let scene: import("./beam-scene").BeamScene | null = null;
      if (beam.current) {
        try {
          const { createBeamScene } = await import("./beam-scene");
          if (disposed) return;
          scene = createBeamScene(beam.current, reduced);
          cleanups.push(() => scene?.dispose());
        } catch {
          setWebgl(false);
        }
      }

      // Floating hero phones lean with the mouse, by depth.
      const fl = el.querySelector<HTMLElement>(".ap-float");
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

      if (reduced) {
        scene?.setProgress(1);
        return;
      }

      // Headings rise and darken into place, as on Apple's pages.
      q(".ap-rise").forEach((node: Element) => {
        gsap.fromTo(
          node,
          { y: 36, opacity: 0.15 },
          {
            y: 0,
            opacity: 1,
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: { trigger: node, start: "top 88%" },
          },
        );
      });
      // Cards come in one after another.
      q(".ap-stagger").forEach((group: Element) => {
        gsap.from(group.children, {
          y: 48,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: group, start: "top 85%" },
        });
      });
      // Hero phones settle in from below.
      gsap.from(q(".ap-fl"), {
        yPercent: 24,
        opacity: 0,
        duration: 1.6,
        ease: "expo.out",
        stagger: 0.12,
        delay: 0.15,
      });
      // Dark scene: the light opens, the phone rises and turns toward you.
      const dark = q(".ap-dark")[0];
      if (dark) {
        const st = ScrollTrigger.create({
          trigger: dark,
          start: "top 75%",
          end: "center center",
          scrub: true,
          onUpdate: (self) => scene?.setProgress(self.progress),
        });
        cleanups.push(() => st.kill());
        gsap.fromTo(
          q(".ap-dark-phone"),
          { yPercent: 18, scale: 0.86, rotate: -6 },
          {
            yPercent: 0,
            scale: 1,
            rotate: 0,
            ease: "none",
            scrollTrigger: { trigger: dark, start: "top bottom", end: "center center", scrub: 1 },
          },
        );
      }
    })();

    return () => {
      disposed = true;
      cleanups.forEach((fn) => fn());
      import("gsap/ScrollTrigger").then(({ ScrollTrigger }) =>
        ScrollTrigger.getAll().forEach((s) => s.kill()),
      );
    };
  }, []);

  return (
    <div ref={root} className="ap">
      {/* NAV */}
      <nav className="ap-nav" aria-label={t("navLabel")}>
        <div className="ap-wrap ap-nav-in">
          <Link href="/" prefetch={false} className="ap-logo">
            [ DAAM ]
          </Link>
          <div className="ap-nav-links">
            <Link href="/store" prefetch={false}>
              {t("navStore")}
            </Link>
            <Link href="/phone-doctor" prefetch={false}>
              {t("navDoctor")}
            </Link>
            <Link href="/sell" prefetch={false}>
              {t("navSell")}
            </Link>
            <Link href="/" prefetch={false}>
              {t("navMarket")}
            </Link>
          </div>
        </div>
      </nav>

      {/* RIBBON */}
      <p className="ap-ribbon">
        {t("ribbon")}{" "}
        <Link href="/store" prefetch={false}>
          {t("ribbonLink")}
          <ChevronRight aria-hidden className="ap-chev rtl:rotate-180" />
        </Link>
      </p>

      <main>
        {/* TITLE + MODEL ROW */}
        <header className="ap-wrap ap-head">
          <h1 className="ap-title">{t("title")}</h1>
          <ul className="ap-models" aria-label={t("modelsLabel")}>
            {phones.map((p) => (
              <li key={p.id}>
                <Link href={p.href} prefetch={false} className="ap-model">
                  <span className="ap-model-img">
                    <CatalogImage
                      src={pic(p, "pair")}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-contain"
                    />
                  </span>
                  <span>{p.short}</span>
                </Link>
              </li>
            ))}
            <li>
              <Link href="/store" prefetch={false} className="ap-model">
                <span className="ap-model-img ap-model-icon">
                  <Grid2x2 aria-hidden />
                </span>
                <span>{t("allPhones")}</span>
              </Link>
            </li>
            <li>
              <Link href="/phone-doctor" prefetch={false} className="ap-model">
                <span className="ap-model-img ap-model-icon">
                  <Stethoscope aria-hidden />
                </span>
                <span>{t("finder")}</span>
              </Link>
            </li>
          </ul>
        </header>

        {/* HERO CARD */}
        <section className="ap-wrap" aria-labelledby="ap-hero-title">
          <div className="ap-hero">
            <div className="ap-hero-copy">
              <h2 id="ap-hero-title" className="ap-h2">
                {t("h1a")} <span className="ap-grey">{t("h1b")}</span>
              </h2>
              <p className="ap-lead">{t("sub")}</p>
              <div className="ap-ctas">
                <Link href="/store" prefetch={false} className="ap-btn">
                  {t("ctaShop")}
                </Link>
                <Link href="/phone-doctor" prefetch={false} className="ap-btn ap-btn-ghost">
                  {t("ctaDoctor")}
                </Link>
              </div>
            </div>
            <div className="ap-float" data-renders={hero.length === 3 || undefined} aria-hidden>
              {heroPhones.map((p, i) => (
                <div key={p.id} className={`ap-fl ap-fl-${i}`}>
                  <div className="ap-fl-px">
                    <div className="ap-fl-in">
                      <CatalogImage
                        src={i === 1 ? pic(p, "back") : pic(p)}
                        alt=""
                        fill
                        priority={i === 0}
                        sizes="(max-width: 760px) 70vw, 34vw"
                        className="object-contain"
                      />
                    </div>
                    <span className="ap-fl-shadow" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* LINEUP */}
        <section className="ap-band" aria-labelledby="ap-lineup-title">
          <div className="ap-wrap">
            <div className="ap-row-head">
              <h2 id="ap-lineup-title" className="ap-h2 ap-rise">
                {t("lineupTitle")}
              </h2>
              <Link href="/store" prefetch={false} className="ap-link">
                {t("lineupAll")}
                <ChevronRight aria-hidden className="ap-chev rtl:rotate-180" />
              </Link>
            </div>
          </div>
          <ul className="ap-lineup ap-stagger">
            {phones.map((p) => (
              <li key={p.id} className="ap-card">
                <Link href={p.href} prefetch={false} className="ap-card-img" tabIndex={-1}>
                  <CatalogImage
                    src={pic(p, "lineup")}
                    alt={p.name}
                    fill
                    sizes="(max-width: 760px) 78vw, 320px"
                    className="object-contain"
                  />
                </Link>
                <p className="ap-card-brand">{p.brand}</p>
                <h3 className="ap-card-name">{p.short}</h3>
                <p className="ap-card-price">{p.price}</p>
                <div className="ap-card-ctas">
                  <Link href={p.href} prefetch={false} className="ap-btn ap-btn-sm">
                    {t("learn")}
                  </Link>
                  <Link href={p.href} prefetch={false} className="ap-link">
                    {t("buy")}
                    <ChevronRight aria-hidden className="ap-chev rtl:rotate-180" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* DARK FLAGSHIP SCENE */}
        {flagship ? (
          <section className="ap-dark" aria-labelledby="ap-dark-title">
            {webgl ? <canvas ref={beam} className="ap-beam" aria-hidden /> : null}
            <div className="ap-beam-css" aria-hidden />
            <div className="ap-dark-phone" aria-hidden>
              <CatalogImage
                src={pic(flagship, "back")}
                alt=""
                fill
                sizes="(max-width: 760px) 80vw, 40vw"
                className="object-contain"
              />
            </div>
            <div className="ap-wrap ap-dark-copy">
              <p className="ap-dark-name">{flagship.name}</p>
              <h2 id="ap-dark-title" className="ap-dark-h ap-rise">
                {t("darkLine")}
              </h2>
              <dl className="ap-stats">
                <div>
                  <dt>{t("nStock")}</dt>
                  <dd>{stats.inStock.toLocaleString("en-US")}</dd>
                </div>
                <div>
                  <dt>{t("nBrands")}</dt>
                  <dd>{stats.brands}</dd>
                </div>
                <div>
                  <dt>{t("nPta")}</dt>
                  <dd>PTA</dd>
                </div>
              </dl>
            </div>
            <div className="ap-buybar">
              <p>
                <strong>{flagship.price}</strong>
                <span>{t("priceNote")}</span>
              </p>
              <Link href={flagship.href} prefetch={false} className="ap-btn ap-btn-lime">
                {t("buy")}
              </Link>
            </div>
          </section>
        ) : null}

        {/* HIGHLIGHTS */}
        <section className="ap-wrap ap-hl" aria-labelledby="ap-hl-title">
          <h2 id="ap-hl-title" className="ap-h2 ap-rise">
            {t("hlTitle")}
          </h2>
          <div className="ap-hl-card">
            <div className="ap-hl-stage" data-scenes={highlightImages?.length === 4 || undefined}>
              {highlights.map((h, i) =>
                h.img ? (
                  <div key={h.k} className="ap-hl-img" data-on={i === tab || undefined}>
                    <CatalogImage
                      src={h.img}
                      alt=""
                      fill
                      sizes="(max-width: 760px) 80vw, 46vw"
                      className="object-contain"
                    />
                  </div>
                ) : null,
              )}
            </div>
            <div className="ap-hl-text" aria-live="polite">
              <h3>{highlights[tab]?.h}</h3>
              <p>{highlights[tab]?.p}</p>
            </div>
            <div className="ap-tabs" role="tablist" aria-label={t("hlTitle")}>
              {highlights.map((h, i) => (
                <button
                  key={h.k}
                  type="button"
                  role="tab"
                  aria-selected={i === tab}
                  className="ap-tab"
                  onClick={() => setTab(i)}
                >
                  {h.k}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* BRANDS */}
        <section className="ap-band ap-brands" aria-labelledby="ap-brands-title">
          <div className="ap-wrap">
            <h2 id="ap-brands-title" className="ap-h2 ap-rise">
              {t("brandsTitle")}
            </h2>
            <ul className="ap-brand-list ap-stagger">
              {brands.map((b) => (
                <li key={b.slug}>
                  <Link href={`/store?brand=${b.slug}`} prefetch={false} className="ap-brand">
                    {b.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CLOSING */}
        <section className="ap-wrap ap-final" aria-labelledby="ap-final-title">
          <h2 id="ap-final-title" className="ap-h2 ap-rise">
            {t("fA")} <span className="ap-grey">{t("fB")}</span>
          </h2>
          <Link href="/store" prefetch={false} className="ap-btn">
            {t("ctaShop")}
            <ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
          </Link>
        </section>
      </main>

      <footer className="ap-foot">
        <div className="ap-wrap ap-foot-in">
          <span>[ DAAM ] · {t("footer")}</span>
          <Link href="/" prefetch={false}>
            {t("footerLink")}
          </Link>
        </div>
      </footer>
    </div>
  );
}
