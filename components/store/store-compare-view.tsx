"use client";

import { ArrowLeft, Check, Clock, Info, Plus, ShoppingCart, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Fragment, useEffect, useRef, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { CatalogImage } from "@/components/daam/catalog-image";
import { StoreSearch } from "@/components/store/store-search";
import { useStoreCart } from "@/hooks/use-store-cart";
import { Link, useRouter } from "@/lib/i18n/navigation";
import { addToCart } from "@/lib/store/cart";
import {
  MAX_COMPARE,
  compareStoreFor,
  shortIdFromHref,
  type CompareSection,
} from "@/lib/store/compare";
import type { StoreSuggestion } from "@/lib/store/suggest";
import { cn } from "@/lib/utils";
import "./store-compare.css";

/** One phone column (serializable; built on the server). */
export interface CompareColumn {
  /** Store short id: the compare list's key. */
  key: string;
  /** Store phone id, used as the cart line id (same as the store grid). */
  cartId: string;
  name: string;
  href: string;
  price: number;
  priceLabel: string;
  image: string | null;
  /** In stock with a store price: can go in the cart. */
  available: boolean;
  comingSoon: boolean;
}

export interface CompareRow {
  key: string;
  label: string;
  /** One value per column; null when the spec isn't listed for that phone. */
  values: (string | null)[];
  /** Columns with the best value (bigger battery, more RAM...). */
  best: number[];
  /** Laptops / PC parts: the listed values differ (marked with a dot). */
  diff?: boolean;
}

export interface CompareGroup {
  key: string;
  label: string;
  rows: CompareRow[];
}

const NO_BRANDS: { slug: string; name: string }[] = [];

/** Laptops and PC parts: their own list, copy and "pick more" links instead of phone search. */
export interface SectionCompareConfig {
  kind: CompareSection;
  /** PC part category of the columns; null for laptops. */
  group: string | null;
  /** The section list to pick items from. */
  listHref: string;
  /** Shown where a photo would be. */
  placeholder: ReactNode;
  text: {
    title: string;
    back: string;
    emptyTitle: string;
    emptyBody: string;
    browse: string;
    add: string;
    addHint: string;
    oneMore: string;
    fullHint: string;
    tableLabel: string;
    scrollHint: string;
    differs: string;
    diffHint: string;
    /** Why some asked-for items aren't shown (another PC part type). */
    notice?: string | null;
  };
}

/**
 * Pakfon Store compare: up to three phones (or laptops, or PC parts of one type) side by side.
 * The URL (`?ids=`) is what is shown; the browser's compare list follows it. On phones the
 * table scrolls sideways and the spec names stay put.
 */
export function StoreCompareView({
  requested,
  columns,
  groups,
  priceBest,
  intro,
  section,
}: {
  /** Keys asked for in the URL (before resolving). Empty: open the browser's own list. */
  requested: string[];
  columns: CompareColumn[];
  groups: CompareGroup[];
  priceBest: number[];
  intro: ReactNode;
  /** Set for laptops / PC parts; phones leave it out. */
  section?: SectionCompareConfig;
}) {
  const t = useTranslations("StoreCompare");
  const ds = useTranslations("DaamStore");
  const router = useRouter();
  const cart = useStoreCart();
  const [pending, startTransition] = useTransition();
  const searchRef = useRef<HTMLInputElement | null>(null);
  const keys = columns.map((c) => c.key);
  const keyList = keys.join(",");
  const canAdd = columns.length < MAX_COMPARE;
  const kind = section?.kind ?? "phones";
  const group = section?.group ?? null;
  const st = section?.text;

  // Keep the URL and this browser's compare list in step.
  useEffect(() => {
    const store = compareStoreFor(kind, group);
    const shown = keyList ? keyList.split(",") : [];
    if (requested.length === 0) {
      const saved = store.read();
      if (saved.length > 0) router.replace(store.href(saved), { scroll: false });
      return;
    }
    if (store.read().join(",") !== keyList) store.write(shown);
  }, [keyList, requested.length, router, kind, group]);

  function show(next: string[]) {
    const store = compareStoreFor(kind, group);
    store.write(next);
    startTransition(() => router.replace(store.href(next), { scroll: false }));
  }

  function remove(key: string) {
    show(keys.filter((k) => k !== key));
  }

  function add(phone: Pick<StoreSuggestion, "href">) {
    const id = shortIdFromHref(phone.href);
    if (!id || keys.includes(id)) return;
    if (!canAdd) {
      toast.error(t("full", { max: MAX_COMPARE }));
      return;
    }
    show([...keys, id]);
  }

  async function addFirstMatch(q: string) {
    if (!q) return;
    try {
      const res = await fetch(`/api/store/suggest?q=${encodeURIComponent(q)}`);
      const body = res.ok ? ((await res.json()) as { items: StoreSuggestion[] }) : null;
      const first = body?.items[0];
      if (first) add(first);
      else toast(t("notFound"));
    } catch {
      toast(t("notFound"));
    }
  }

  function focusSearch() {
    const input = searchRef.current;
    if (!input) return;
    input.scrollIntoView({ block: "center", behavior: "smooth" });
    input.focus({ preventScroll: true });
  }

  const search = (
    <StoreSearch
      variant="header"
      brands={NO_BRANDS}
      inputRef={searchRef}
      onSubmit={(q) => void addFirstMatch(q)}
      onPick={add}
      onBrand={() => {}}
      className="max-w-[520px]"
    />
  );

  const slot = canAdd && columns.length > 0;
  const colCount = columns.length + (slot ? 1 : 0);
  const hasDiff = groups.some((g) => g.rows.some((r) => r.diff));

  const browse = section ? (
    <Link href={section.listHref} prefetch={false} className="store-press ap-cmp-browse">
      <Plus aria-hidden className="size-4" />
      {st!.browse}
    </Link>
  ) : null;

  return (
    <div className="ap-cmp">
      <Link href={section?.listHref ?? "/store"} className="ap-cmp-back">
        <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" />
        {st ? st.back : t("backToStore")}
      </Link>
      <h1 className="ap-cmp-h1">{st ? st.title : t("title")}</h1>
      <p className="ap-cmp-intro">{intro}</p>
      {st?.notice ? (
        <p role="status" className="ap-cmp-notice">
          <Info aria-hidden className="size-4 shrink-0" />
          {st.notice}
        </p>
      ) : null}

      {columns.length === 0 && section ? (
        <section className="ap-cmp-panel ap-cmp-empty" aria-labelledby="cmp-empty">
          <h2 id="cmp-empty" className="text-[22px] font-semibold">
            {st!.emptyTitle}
          </h2>
          <p className="text-[15px] text-[#6e6e73]">{st!.emptyBody}</p>
          {browse}
        </section>
      ) : columns.length === 0 ? (
        <section className="ap-cmp-panel ap-cmp-empty" aria-labelledby="cmp-empty">
          <h2 id="cmp-empty" className="text-[22px] font-semibold">
            {t("emptyTitle")}
          </h2>
          <p className="text-[15px] text-[#6e6e73]">{t("emptyBody")}</p>
          <div className="w-full max-w-[520px]">{search}</div>
        </section>
      ) : (
        <>
          {canAdd && section ? (
            <section className="ap-cmp-panel ap-cmp-add" aria-labelledby="cmp-add">
              <div className="min-w-0">
                <h2 id="cmp-add" className="text-[17px] font-semibold">
                  {st!.add}
                </h2>
                <p className="text-[14px] text-[#6e6e73]">
                  {columns.length === 1 ? st!.oneMore : st!.addHint}
                </p>
              </div>
              <div className="md:justify-self-end">{browse}</div>
            </section>
          ) : canAdd ? (
            <section className="ap-cmp-panel ap-cmp-add" aria-labelledby="cmp-add">
              <div className="min-w-0">
                <h2 id="cmp-add" className="text-[17px] font-semibold">
                  {t("addPhone")}
                </h2>
                <p className="text-[14px] text-[#6e6e73]">
                  {columns.length === 1 ? t("oneMore") : t("addPhoneHint")}
                </p>
              </div>
              {search}
            </section>
          ) : (
            <p className="ap-cmp-note">{st ? st.fullHint : t("fullHint")}</p>
          )}

          <p className="ap-cmp-swipe md:hidden">{st ? st.scrollHint : t("scrollHint")}</p>
          {st && hasDiff ? (
            <p className="ap-cmp-note">
              <span aria-hidden className="ap-cmp-dot" /> {st.diffHint}
            </p>
          ) : null}
          <div
            role="region"
            aria-label={st ? st.tableLabel : t("tableLabel")}
            tabIndex={0}
            aria-busy={pending || undefined}
            className={cn("ap-cmp-scroll", pending && "opacity-60")}
          >
            <table className="ap-cmp-table" style={{ ["--cmp-cols" as string]: colCount }}>
              <thead>
                <tr>
                  <th scope="col" className="ap-cmp-sticky ap-cmp-corner">
                    {t("specs")}
                  </th>
                  {columns.map((c) => (
                    <th key={c.key} scope="col" className="ap-cmp-phone">
                      <div className="ap-cmp-photo">
                        {c.image ? (
                          <CatalogImage
                            src={c.image}
                            alt={c.name}
                            fill
                            sizes="(min-width: 768px) 240px, 160px"
                            className="object-contain"
                          />
                        ) : section ? (
                          <span className="ap-cmp-ph">{section.placeholder}</span>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => remove(c.key)}
                          aria-label={t("remove", { name: c.name })}
                          className="ap-cmp-x"
                        >
                          <X aria-hidden className="size-4" />
                        </button>
                      </div>
                      <Link href={c.href} prefetch={false} className="ap-cmp-name">
                        {c.name}
                      </Link>
                    </th>
                  ))}
                  {slot ? (
                    <th scope="col" className="ap-cmp-phone">
                      {section ? (
                        <Link href={section.listHref} prefetch={false} className="ap-cmp-slot">
                          <Plus aria-hidden className="size-6" />
                          {st!.add}
                        </Link>
                      ) : (
                        <button type="button" onClick={focusSearch} className="ap-cmp-slot">
                          <Plus aria-hidden className="size-6" />
                          {t("addPhone")}
                        </button>
                      )}
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className="ap-cmp-sticky">
                    {t("price")}
                  </th>
                  {columns.map((c, i) => (
                    <td key={c.key} className={cn(priceBest.includes(i) && "ap-cmp-best")}>
                      <bdi dir="ltr" className="ap-cmp-price">
                        {c.priceLabel}
                      </bdi>
                      {priceBest.includes(i) ? (
                        <span className="ap-cmp-tag">{t("lowest")}</span>
                      ) : null}
                    </td>
                  ))}
                  {slot ? <td /> : null}
                </tr>
                <tr>
                  <th scope="row" className="ap-cmp-sticky">
                    <span className="sr-only">{ds("cart")}</span>
                  </th>
                  {columns.map((c) => (
                    <td key={c.key}>
                      <CartButton
                        column={c}
                        inCart={cart.some((l) => l.id === c.cartId)}
                        labels={{
                          add: ds("addToCart"),
                          inCart: ds("inCart"),
                          added: ds("addedToCart"),
                          soon: ds("availableSoon"),
                          unavailable: ds("notAvailable"),
                        }}
                      />
                    </td>
                  ))}
                  {slot ? <td /> : null}
                </tr>
                {groups.map((g) => (
                  <Fragment key={g.key}>
                    <tr className="ap-cmp-group">
                      <th scope="colgroup" className="ap-cmp-sticky">
                        {g.label}
                      </th>
                      <td colSpan={colCount} />
                    </tr>
                    {g.rows.map((r) => (
                      <tr key={r.key} className={cn(r.diff && "ap-cmp-diff")}>
                        <th scope="row" className="ap-cmp-sticky">
                          {r.label}
                          {r.diff && st ? (
                            <>
                              <span aria-hidden className="ap-cmp-dot ms-1.5" />
                              <span className="sr-only"> ({st.differs})</span>
                            </>
                          ) : null}
                        </th>
                        {r.values.map((v, i) => (
                          <td
                            key={columns[i]?.key ?? i}
                            className={cn(r.best.includes(i) && "ap-cmp-best")}
                          >
                            {v === null ? (
                              <span className="text-[#86868b]" title={t("missing")}>
                                <span aria-hidden>—</span>
                                <span className="sr-only">{t("missing")}</span>
                              </span>
                            ) : (
                              <bdi dir="ltr">{v}</bdi>
                            )}
                            {r.best.includes(i) ? (
                              <span className="ap-cmp-tag">{t("best")}</span>
                            ) : null}
                          </td>
                        ))}
                        {slot ? <td /> : null}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function CartButton({
  column: c,
  inCart,
  labels,
}: {
  column: CompareColumn;
  inCart: boolean;
  labels: { add: string; inCart: string; added: string; soon: string; unavailable: string };
}) {
  if (!c.available) {
    return (
      <span className="ap-cmp-off">
        {c.comingSoon ? <Clock aria-hidden className="size-4" /> : null}
        {c.comingSoon ? labels.soon : labels.unavailable}
      </span>
    );
  }
  if (inCart) {
    return (
      <Link href="/store/cart" className="ap-cmp-incart">
        <Check aria-hidden className="size-4" />
        {labels.inCart}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={() => {
        addToCart({ id: c.cartId, name: c.name, price: c.price, image: c.image, href: c.href });
        toast.success(labels.added);
      }}
      className="store-press ap-cmp-buy"
    >
      <ShoppingCart aria-hidden className="size-4" />
      {labels.add}
    </button>
  );
}
