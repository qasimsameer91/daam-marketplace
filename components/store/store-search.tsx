"use client";

import { ArrowUpRight, Clock, History, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type RefObject,
} from "react";
import { CatalogImage } from "@/components/daam/catalog-image";
import { CardSpecLine } from "@/components/store/card-spec-line";
import { formatPKR } from "@/lib/domain/pricing";
import { storeStagger } from "@/lib/store/motion";
import { addRecent, clearRecent, readRecent, splitVariant, writeRecent } from "@/lib/store/search";
import { MAX_QUERY_LENGTH, suggestPhones, type StoreSuggestion } from "@/lib/store/suggest";
import { cn } from "@/lib/utils";

type Option =
  { kind: "recent"; label: string } | { kind: "phone"; phone: StoreSuggestion } | { kind: "all" };

interface StoreSearchProps {
  /**
   * `hero`: the big search on the store page. `header`: compact, in the store top bar. `sheet`:
   * inside the phone search overlay — the panel is always shown, in the flow, under a pill input.
   */
  variant: "header" | "hero" | "sheet";
  /** Popular store brands, shown as chips when the search opens. */
  brands: { slug: string; name: string }[];
  /** Store phones already on the page; without them, suggestions come from /api/store/suggest. */
  phones?: StoreSuggestion[];
  /** Controlled value (the store page filters its grid as you type). */
  value?: string;
  onValueChange?: (q: string) => void;
  /** Enter, "See all results" or a recent search. */
  onSubmit: (q: string) => void;
  /** A phone suggestion was picked. */
  onPick: (phone: StoreSuggestion) => void;
  onBrand: (slug: string) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
  className?: string;
}

/**
 * Pakfon Store search: a combobox with instant phone suggestions (photo, name, price), recent
 * searches and popular brand chips. Arrow keys move, Enter picks, Escape closes then clears.
 */
export function StoreSearch({
  variant,
  brands,
  phones,
  value,
  onValueChange,
  onSubmit,
  onPick,
  onBrand,
  inputRef,
  className,
}: StoreSearchProps) {
  const t = useTranslations("DaamStore");
  const uid = useId();
  const listId = `${uid}-list`;
  const fallbackRef = useRef<HTMLInputElement | null>(null);
  const ownInput = inputRef ?? fallbackRef;
  const [inner, setInner] = useState("");
  const query = value ?? inner;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // The sheet only renders on the client (inside the overlay), so it can read storage at once.
  const [recent, setRecent] = useState<string[]>(() => (variant === "sheet" ? readRecent() : []));
  const [remote, setRemote] = useState<{ q: string; items: StoreSuggestion[] }>({
    q: "",
    items: [],
  });
  const hero = variant === "hero";
  const sheet = variant === "sheet";
  // The sheet's panel never closes: the overlay around it opens and closes instead.
  const shown = sheet || open;
  const q = query.trim();

  // Server suggestions (header search on pages without the phone list), debounced.
  useEffect(() => {
    if (phones || !shown || q === "") return;
    const ctrl = new AbortController();
    const id = window.setTimeout(() => {
      fetch(`/api/store/suggest?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        .then((r) => (r.ok ? (r.json() as Promise<{ items: StoreSuggestion[] }>) : null))
        .then((body) => {
          if (body) setRemote({ q, items: body.items });
        })
        .catch(() => {
          /* aborted or offline: keep the last suggestions */
        });
    }, 120);
    return () => {
      window.clearTimeout(id);
      ctrl.abort();
    };
  }, [phones, shown, q]);

  const suggestions = useMemo(
    () => (phones ? suggestPhones(phones, q) : q === "" ? [] : remote.items),
    [phones, q, remote.items],
  );
  const loading = !phones && q !== "" && remote.q !== q;

  const options: Option[] =
    q === ""
      ? recent.map((label) => ({ kind: "recent", label }))
      : [...suggestions.map((phone) => ({ kind: "phone" as const, phone })), { kind: "all" }];
  const optionId = (i: number) => `${uid}-opt-${i}`;

  function setQuery(next: string) {
    const v = next.slice(0, MAX_QUERY_LENGTH);
    if (value === undefined) setInner(v);
    onValueChange?.(v);
    setActive(-1);
  }

  function remember(text: string) {
    const list = addRecent(readRecent(), text);
    writeRecent(list);
    setRecent(list);
  }

  function close() {
    setOpen(false);
    setActive(-1);
  }

  function submit(text: string) {
    const v = text.trim();
    if (v) remember(v);
    close();
    onSubmit(v);
  }

  function choose(opt: Option) {
    if (opt.kind === "recent") {
      setQuery(opt.label);
      submit(opt.label);
    } else if (opt.kind === "all") {
      submit(q);
    } else {
      if (q) remember(q);
      close();
      onPick(opt.phone);
    }
  }

  const priceLabel = (p: StoreSuggestion) => (p.price > 0 ? formatPKR(p.price) : t("priceSoon"));

  return (
    <form
      role="search"
      aria-label={t("searchLabel")}
      onSubmit={(e) => {
        e.preventDefault();
        if (shown && active >= 0 && options[active]) choose(options[active]);
        else submit(query);
      }}
      onFocus={() => {
        if (!open) {
          setRecent(readRecent());
          setOpen(true);
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close();
      }}
      className={cn("relative w-full", sheet && "flex min-h-0 flex-col", className)}
    >
      <div
        className={cn(
          "flex items-center gap-2 text-ink",
          sheet
            ? "rounded-full bg-sand ps-4 pe-1 focus-within:ring-2 focus-within:ring-plum"
            : "border border-border bg-white",
          hero ? "ps-4 pe-1.5 focus-within:shadow-lift" : !sheet && "ps-3 pe-1",
        )}
      >
        <Search
          aria-hidden
          className={cn("shrink-0 opacity-60", hero || sheet ? "size-5" : "size-4")}
        />
        <input
          ref={ownInput}
          type="text"
          role="combobox"
          aria-expanded={shown}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={shown && active >= 0 ? optionId(active) : undefined}
          aria-label={t("searchLabel")}
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          value={query}
          maxLength={MAX_QUERY_LENGTH}
          placeholder={t("searchPlaceholder")}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          onKeyDown={(e) => {
            const n = options.length;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              if (!open) setOpen(true);
              if (n > 0) setActive((a) => (a + 1) % n);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              if (!open) setOpen(true);
              if (n > 0) setActive((a) => (a <= 0 ? n - 1 : a - 1));
            } else if (e.key === "Escape") {
              // In the sheet, Escape bubbles up and closes the overlay.
              if (sheet) return;
              e.preventDefault();
              if (open) close();
              else if (query) setQuery("");
            }
          }}
          className={cn(
            "min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-slate",
            hero ? "py-[14px] text-[16px]" : sheet ? "py-3 text-[16px]" : "py-[9px] text-[14px]",
          )}
        />
        {query ? (
          <button
            type="button"
            aria-label={t("clearSearch")}
            onClick={() => {
              setQuery("");
              ownInput.current?.focus();
            }}
            className={cn(
              "grid size-11 shrink-0 place-items-center text-ink/70 hover:text-ink",
              sheet && "rounded-full",
            )}
          >
            <X aria-hidden className="size-4" />
          </button>
        ) : null}
        {hero ? (
          <button
            type="submit"
            className="store-press my-1.5 inline-flex min-h-11 shrink-0 items-center gap-1.5 border border-border bg-lime px-3 text-[13px] font-bold text-ink sm:px-4"
          >
            <Search aria-hidden className="size-4" />
            <span className="hidden sm:inline">{t("searchSubmit")}</span>
            <span className="sr-only sm:hidden">{t("searchSubmit")}</span>
          </button>
        ) : null}
      </div>

      {/* Suggestion panel: always mounted so it fades/slides both in and out; inert while closed. */}
      <div
        data-open={shown ? "true" : "false"}
        inert={!shown}
        className={cn(
          "bg-white text-ink",
          sheet
            ? "mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[max(1rem,env(safe-area-inset-bottom))]"
            : "absolute inset-x-0 top-full z-50 mt-2 max-h-[min(70vh,560px)] overflow-y-auto border border-border shadow-lift transition-[opacity,translate,visibility] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:translate-y-0 motion-reduce:transition-none",
          !sheet &&
            (open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1.5 opacity-0"),
        )}
      >
        <p className="sr-only" aria-live="polite">
          {shown && q !== "" && !loading ? t("suggestionCount", { count: suggestions.length }) : ""}
        </p>

        {q === "" && recent.length > 0 ? (
          <div className="flex items-center justify-between px-3 pt-3">
            <p className="text-[12px] font-bold tracking-[1px] uppercase">{t("recentSearches")}</p>
            <button
              type="button"
              onClick={() => {
                clearRecent();
                setRecent([]);
                ownInput.current?.focus();
              }}
              className="inline-flex min-h-11 items-center px-2 text-[12px] font-semibold underline-offset-2 hover:underline"
            >
              {t("clearRecent")}
            </button>
          </div>
        ) : null}

        <ul
          id={listId}
          role="listbox"
          aria-label={q === "" ? t("recentSearches") : t("suggestionsLabel")}
          className={cn(options.length > 0 && "p-1.5")}
        >
          {options.map((opt, i) => {
            const selected = active === i;
            const base = cn(
              "flex min-h-11 cursor-pointer items-center gap-3 px-2.5 py-1.5",
              sheet && "rounded-xl",
              selected ? (sheet ? "bg-plum text-white" : "bg-lime") : "hover:bg-sand",
            );
            const pointer = {
              onMouseDown: (e: MouseEvent) => e.preventDefault(),
              onMouseEnter: () => setActive(i),
              onClick: () => choose(opt),
            };
            if (opt.kind === "recent") {
              return (
                <li
                  key={`r-${opt.label}`}
                  id={optionId(i)}
                  role="option"
                  aria-selected={selected}
                  className={cn(base, "text-[14px] font-semibold")}
                  {...pointer}
                >
                  <History aria-hidden className="size-4 shrink-0 opacity-60" />
                  <span className="truncate">{opt.label}</span>
                </li>
              );
            }
            if (opt.kind === "all") {
              return (
                <li
                  key="all"
                  id={optionId(i)}
                  role="option"
                  aria-selected={selected}
                  className={cn(
                    base,
                    "mt-1 border-t border-border text-[13px] font-bold",
                    selected && "border-transparent",
                  )}
                  {...pointer}
                >
                  <Search aria-hidden className="size-4 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">
                    {t("seeAllResults", { query: q })}
                  </span>
                  <ArrowUpRight aria-hidden className="size-4 shrink-0 rtl:-scale-x-100" />
                </li>
              );
            }
            const { phone } = opt;
            const { model, variant: v } = splitVariant(phone.name);
            return (
              <li
                key={phone.id}
                id={optionId(i)}
                role="option"
                aria-selected={selected}
                className={base}
                {...pointer}
              >
                <span
                  className={cn(
                    "relative size-11 shrink-0 overflow-hidden bg-sand",
                    sheet ? "rounded-lg" : "border-[1.5px] border-border",
                  )}
                >
                  {phone.image ? (
                    <CatalogImage
                      src={phone.image}
                      alt=""
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  ) : null}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-display text-[14px] leading-tight font-bold">
                    {model}
                  </span>
                  <span
                    className={cn(
                      "flex items-center gap-2 truncate text-[12px]",
                      selected && sheet ? "text-white/75" : "text-slate",
                    )}
                  >
                    {v ? <span dir="ltr">{v}</span> : null}
                    <CardSpecLine
                      specs={phone.specs}
                      omitStorage={Boolean(v)}
                      className="min-w-0 text-inherit"
                    />
                    {phone.comingSoon ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 font-semibold",
                          selected && sheet ? "text-white" : "text-ink",
                        )}
                      >
                        <Clock aria-hidden className="size-3" />
                        {t("comingSoon")}
                      </span>
                    ) : !phone.available ? (
                      <span
                        className={cn(
                          "font-semibold",
                          selected && sheet ? "text-white" : "text-danger-ink",
                        )}
                      >
                        {t("notAvailable")}
                      </span>
                    ) : null}
                  </span>
                </span>
                <span
                  className={cn(
                    "shrink-0 px-1.5 py-0.5 font-mono text-[13px] font-bold",
                    !selected && !sheet && "bg-lime",
                  )}
                >
                  {priceLabel(phone)}
                </span>
              </li>
            );
          })}
        </ul>

        {q !== "" && !loading && suggestions.length === 0 ? (
          <p className="px-4 pb-1 text-[13px] text-slate">{t("noSuggestions", { query: q })}</p>
        ) : null}
        {q === "" && recent.length === 0 ? (
          <p className="px-3 pt-3 text-[13px] text-slate">{t("searchHint")}</p>
        ) : null}

        {q === "" && brands.length > 0 ? (
          <div className="p-3">
            <p className="mb-2 text-[12px] font-bold tracking-[1px] uppercase">
              {t("popularBrands")}
            </p>
            <div className="flex flex-wrap gap-2">
              {brands.map((b, i) => (
                <button
                  key={b.slug}
                  type="button"
                  onClick={() => {
                    close();
                    onBrand(b.slug);
                  }}
                  style={storeStagger(i)}
                  className={cn(
                    "store-picker-item inline-flex min-h-11 items-center px-3 text-[13px] font-bold",
                    sheet
                      ? "rounded-full bg-sand px-4 hover:bg-plum hover:text-white focus-visible:outline-2 focus-visible:outline-plum"
                      : "border border-border hover:bg-lime",
                  )}
                >
                  {b.name}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </form>
  );
}
