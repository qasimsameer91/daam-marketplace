"use client";

import { useEffect, useState } from "react";
import type { CaseTemplate } from "@/components/store/case-render";
import { holeBounds, type Rect } from "@/lib/store/case-couple";
import { alphaBounds } from "@/lib/store/case-images";

export interface LoadedCaseTemplate extends CaseTemplate {
  url: string;
  /** The picture's own camera hole, as fractions of the case box; null when none was found. */
  camera: Rect | null;
}

/** Read a small copy of the picture: the case box and its camera hole, or null when unreadable. */
function measure(img: HTMLImageElement): Omit<LoadedCaseTemplate, "url" | "img"> | null {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) return null;
  const scale = Math.min(1, 400 / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * scale));
  c.height = Math.max(1, Math.round(h * scale));
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, c.width, c.height);
  try {
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    const box = alphaBounds(data, c.width, c.height);
    if (!box) return null;
    const hole = holeBounds(data, c.width, c.height);
    const camera = hole
      ? {
          x: (hole.x - box.x) / box.w,
          y: (hole.y - box.y) / box.h,
          w: hole.w / box.w,
          h: hole.h / box.h,
        }
      : null;
    return {
      box: { x: box.x / scale, y: box.y / scale, w: box.w / scale, h: box.h / scale },
      camera,
    };
  } catch {
    // No CORS on the picture: keep the drawn case.
    return null;
  } finally {
    c.width = c.height = 0;
  }
}

/** A model's blank-case picture (null until loaded, or when it has none / it fails). */
export function useCaseTemplate(url: string | null): LoadedCaseTemplate | null {
  const [loaded, setLoaded] = useState<LoadedCaseTemplate | null>(null);

  useEffect(() => {
    if (!url) return;
    let live = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!live) return;
      const m = measure(img);
      if (m) setLoaded({ url, img, ...m });
    };
    img.src = url;
    return () => {
      live = false;
    };
  }, [url]);

  return loaded && loaded.url === url ? loaded : null;
}
