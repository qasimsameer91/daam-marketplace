import type { ReactNode } from "react";
import { CatalogImage } from "@/components/daam/catalog-image";

/**
 * The landing's black scene as a page opener: Three.js beam (inside an ApShell), a lit floating
 * phone that rises on scroll, an eyebrow, a big headline and an optional line or children.
 */
export function ApDarkHero({
  eyebrow,
  title,
  sub,
  image,
  children,
}: {
  eyebrow?: string;
  title: string;
  sub?: string;
  image: string;
  children?: ReactNode;
}) {
  return (
    <section className="ap-dark ap-dark-hero">
      <canvas className="ap-beam" aria-hidden />
      <div className="ap-beam-css" aria-hidden />
      <div className="ap-dark-phone" aria-hidden>
        <CatalogImage
          src={image}
          alt=""
          fill
          priority
          sizes="(max-width: 760px) 80vw, 40vw"
          className="object-contain"
        />
      </div>
      <div className="ap-wrap ap-dark-copy">
        {eyebrow ? <p className="ap-dark-name">{eyebrow}</p> : null}
        <h1 className="ap-dark-h">{title}</h1>
        {sub ? <p className="ap-dark-sub">{sub}</p> : null}
        {children}
      </div>
    </section>
  );
}
