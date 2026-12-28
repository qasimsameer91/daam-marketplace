"use client";

import { useEffect, type RefObject } from "react";

function prefersReduced(): boolean {
  if (typeof window === "undefined") return false;
  return (
    document.documentElement.dataset.reducedMotion === "true" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * The landing page's motion system, shared by every Apple-style page: headings rise (.ap-rise),
 * groups stagger in (.ap-stagger), floating phones settle and lean with the mouse (.ap-float,
 * .ap-fl), and a dark scene (.ap-dark) opens its Three.js beam and lifts its phone on scroll.
 */
export function useApMotion(
  root: RefObject<HTMLElement | null>,
  beam: RefObject<HTMLCanvasElement | null>,
  setWebgl: (ok: boolean) => void,
) {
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
  }, [root, beam, setWebgl]);
}
