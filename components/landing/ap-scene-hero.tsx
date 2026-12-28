import type { ReactNode } from "react";
import { CatalogImage } from "@/components/daam/catalog-image";

/** A light, full-bleed scene card that opens a page, as on the landing and marketplace home. */
export function ApSceneHero({
  title,
  grey,
  sub,
  image,
  children,
}: {
  title: string;
  grey?: string;
  sub?: string;
  image: string;
  children?: ReactNode;
}) {
  return (
    <section className="ap-wrap">
      <div className="ap-scene ap-scene-short">
        <CatalogImage
          src={image}
          alt=""
          fill
          priority
          sizes="(max-width: 760px) 100vw, 1260px"
          className="ap-scene-img object-cover"
        />
        <div className="ap-scene-copy">
          <h1 className="ap-h2">
            {title}
            {grey ? (
              <>
                {" "}
                <span className="ap-grey">{grey}</span>
              </>
            ) : null}
          </h1>
          {sub ? <p className="ap-lead">{sub}</p> : null}
          {children}
        </div>
      </div>
    </section>
  );
}
