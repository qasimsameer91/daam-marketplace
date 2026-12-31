"use client";

import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { CatalogImage } from "@/components/daam/catalog-image";
import { Link } from "@/lib/i18n/navigation";

export interface StoreExtrasLineupItem {
  id: string;
  name: string;
  short: string;
  brand: string;
  price: string;
  href: string;
  image: string;
}

export interface StoreExtrasProps {
  lineup: StoreExtrasLineupItem[];
  /** img + alt: the tab's picture and its description (empty alt = decorative). */
  highlights: { k: string; h: string; p: string; img: string; alt?: string }[];
  /** All four highlights have Muse's full-bleed scenes. */
  scenes: boolean;
  text: {
    lineupTitle: string;
    lineupAll: string;
    learn: string;
    buy: string;
    hlTitle: string;
  };
}

/**
 * The store home's picture sections, shown under the catalogue and loaded only when the shopper
 * scrolls near them (store-extras-lazy.tsx): the five-phone lineup and the "why Pakfon" tabs.
 * No animation library: plain markup, with a CSS fade that stops for reduced motion.
 */
export default function StoreExtras({ lineup, highlights, scenes, text }: StoreExtrasProps) {
  const [tab, setTab] = useState(0);
  return (
    <div className="ap-store-extras">
      {lineup.length > 0 ? (
        <section className="ap-band" aria-labelledby="ap-lineup-title">
          <div className="ap-wrap">
            <div className="ap-row-head">
              <h2 id="ap-lineup-title" className="ap-h2">
                {text.lineupTitle}
              </h2>
              <Link href="/store#all-phones" prefetch={false} className="ap-link">
                {text.lineupAll}
                <ChevronRight aria-hidden className="ap-chev rtl:rotate-180" />
              </Link>
            </div>
          </div>
          <ul className="ap-lineup">
            {lineup.map((p) => (
              <li key={p.id} className="ap-card">
                <Link href={p.href} prefetch={false} className="ap-card-img" tabIndex={-1}>
                  <CatalogImage
                    src={p.image}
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
                    {text.learn}
                  </Link>
                  <Link href={p.href} prefetch={false} className="ap-link">
                    {text.buy}
                    <ChevronRight aria-hidden className="ap-chev rtl:rotate-180" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="ap-wrap ap-hl" aria-labelledby="ap-hl-title">
        <h2 id="ap-hl-title" className="ap-h2">
          {text.hlTitle}
        </h2>
        <div className="ap-hl-card">
          <div className="ap-hl-stage" data-scenes={scenes || undefined}>
            {highlights.map((h, i) =>
              h.img ? (
                <div
                  key={h.k}
                  className="ap-hl-img"
                  data-on={i === tab || undefined}
                  aria-hidden={i === tab ? undefined : true}
                >
                  <CatalogImage
                    src={h.img}
                    alt={h.alt ?? ""}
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
          <div className="ap-tabs" role="tablist" aria-label={text.hlTitle}>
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
    </div>
  );
}
