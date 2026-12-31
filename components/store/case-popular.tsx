"use client";

import type { MouseEvent } from "react";
import { CardPhoto } from "@/components/store/card-photo";
import { CASE_MODEL_EVENT } from "./case-studio";

export interface CasePopularPhone {
  slug: string;
  name: string;
  image: string | null;
}

/**
 * Popular in-stock phones to start a case quickly. Each is a real link (?model=…) that also
 * works without JavaScript; with it, the studio switches model in place and keeps the design.
 */
export function CasePopular({ phones, label }: { phones: CasePopularPhone[]; label: string }) {
  function onClick(e: MouseEvent<HTMLAnchorElement>, slug: string) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    window.dispatchEvent(new CustomEvent(CASE_MODEL_EVENT, { detail: slug }));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById("case-studio")
      ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  return (
    <ul className="ap-models" aria-label={label}>
      {phones.map((p) => (
        <li key={p.slug}>
          <a
            href={`?model=${encodeURIComponent(p.slug)}#case-studio`}
            onClick={(e) => onClick(e, p.slug)}
            className="ap-model min-h-11"
          >
            <span className="ap-model-img overflow-hidden rounded-[14px]">
              {p.image ? (
                <CardPhoto src={p.image} alt="" sizes="64px" className="object-contain" />
              ) : null}
            </span>
            <span className="line-clamp-2 max-w-[96px]">{p.name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
