"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { createPortal, flushSync } from "react-dom";
import { useRouter } from "@/lib/i18n/navigation";
import { StoreSearch } from "./store-search";

/** Marker on the history entry the overlay pushes, so Android/iOS "back" closes it. */
export const SEARCH_OVERLAY_STATE = "daamStoreSearch";

function overlayOnTop(): boolean {
  const state: unknown = window.history.state;
  return typeof state === "object" && state !== null && SEARCH_OVERLAY_STATE in state;
}

// One overlay per page (mounted by the store header); triggers anywhere open it through this.
let opener: (() => void) | null = null;

/** Opens the phone search overlay. False when no overlay is mounted (the caller falls back). */
export function openStoreSearch(): boolean {
  if (!opener) return false;
  opener();
  return true;
}

/**
 * onClick for the phone search links (header icon, bottom bar). They keep
 * href="/store?focus=search" so they still work before hydration or in a new tab; a plain tap
 * opens the overlay over the current page instead of jumping to the store.
 */
export function onSearchLinkClick(e: MouseEvent<HTMLAnchorElement>) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
    return;
  }
  if (openStoreSearch()) e.preventDefault();
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Phone search overlay: a full-screen white sheet over the current page with the store search
 * focused — live suggestions, recent searches and popular brands (the same StoreSearch as the
 * desktop header). Enter → /store?q=…, a suggestion → its phone page. Closes with X, Escape or
 * the back gesture. Scroll locked, focus trapped, focus returned to the opener.
 */
export function StoreSearchOverlay({ brands }: { brands: { slug: string; name: string }[] }) {
  const t = useTranslations("DaamStore");
  const router = useRouter();
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const show = useCallback(() => {
    returnFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    // Render now and focus inside the same tap, so phones raise the keyboard.
    flushSync(() => setOpen(true));
    inputRef.current?.focus();
    if (!overlayOnTop()) {
      try {
        // Same URL; Next's patched pushState copies its own router state into the entry.
        window.history.pushState({ [SEARCH_OVERLAY_STATE]: true }, "");
      } catch {
        /* history unavailable: X and Escape still close it */
      }
    }
  }, []);

  useEffect(() => {
    opener = show;
    return () => {
      if (opener === show) opener = null;
    };
  }, [show]);

  // While open: lock page scroll, and let "back" (popstate off our entry) close the sheet.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const body = document.body;
    const prev = { html: html.style.overflow, body: body.style.overflow };
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    const onPop = () => {
      if (!overlayOnTop()) setOpen(false);
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      html.style.overflow = prev.html;
      body.style.overflow = prev.body;
      returnFocus.current?.focus({ preventScroll: true });
    };
  }, [open]);

  function dismiss() {
    setOpen(false);
    if (overlayOnTop()) window.history.back();
  }

  /** Leave for another page; replaces the overlay's history entry so "back" skips it. */
  function go(href: string) {
    const replace = overlayOnTop();
    setOpen(false);
    returnFocus.current = null;
    if (replace) router.replace(href);
    else router.push(href);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      dismiss();
      return;
    }
    if (e.key !== "Tab" || !dialogRef.current) return;
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => !el.closest("[inert]"),
    );
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;
    const current = document.activeElement;
    if (e.shiftKey && (current === first || !dialogRef.current.contains(current))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (current === last || !dialogRef.current.contains(current))) {
      e.preventDefault();
      first.focus();
    }
  }

  if (!open) return null;

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-[70] flex animate-in flex-col bg-white text-ink duration-200 fade-in slide-in-from-bottom-4 motion-reduce:animate-none"
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-1">
        <h2 id={titleId} className="font-display text-[22px] font-bold tracking-[-0.02em]">
          {t("navSearch")}
        </h2>
        <button
          type="button"
          aria-label={t("closeSearch")}
          onClick={dismiss}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-sand text-ink hover:bg-mist focus-visible:outline-2 focus-visible:outline-plum"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>
      <StoreSearch
        variant="sheet"
        brands={popularFirst(brands)}
        inputRef={inputRef}
        className="min-h-0 flex-1 px-4 pt-2"
        onSubmit={(q) => go(q ? `/store?q=${encodeURIComponent(q)}` : "/store")}
        onPick={(p) => go(p.href)}
        onBrand={(slug) => go(`/store?brand=${slug}`)}
      />
    </div>,
    document.body,
  );
}

/** Best-known brands first; drop the catch-all "Other". */
const POPULAR = [
  "apple",
  "samsung",
  "xiaomi",
  "redmi",
  "oppo",
  "vivo",
  "infinix",
  "tecno",
  "realme",
  "honor",
];
function popularFirst(brands: { slug: string; name: string }[]) {
  const rank = (slug: string) => {
    const i = POPULAR.indexOf(slug);
    return i < 0 ? POPULAR.length : i;
  };
  return brands
    .filter((b) => b.slug !== "other")
    .sort((a, b) => rank(a.slug) - rank(b.slug))
    .slice(0, 12);
}
