"use client";

import { ArrowLeft, Check, Clock, Plus, ShoppingCart, X } from "lucide-react";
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
  compareHref,
  readCompare,
  shortIdFromHref,
  writeCompare,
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
}

export interface CompareGroup {
  key: string;
  label: string;
  rows: CompareRow[];
}

const NO_BRANDS: { slug: string; name: string }[] = [];

/**
 * Daam Store compare: up to three phones side by side. The URL (`?ids=`) is what is shown; the
 * browser's compare list follows it. On phones the table scrolls sideways and the spec names
 * stay put.
 */
export function StoreCompareView({
  requested,
  columns,
  groups,
  priceBest,
  intro,
}: {
  /** Keys asked for in the URL (before resolving). Empty: open the browser's own list. */
  requested: string[];
  columns: CompareColumn[];
  groups: CompareGroup[];
  priceBest: number[];
  intro: ReactNode;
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

  // Keep the URL and this browser's compare list in step.
  useEffect(() => {
    const shown = keyList ? keyList.split(",") : [];
    if (requested.length === 0) {
      const saved = readCompare();
      if (saved.length > 0) router.replace(compareHref(saved), { scroll: false });
      return;
    }
    if (readCompare().join(",") !== keyList) writeCompare(shown);
  }, [keyList, requested.length, router]);

  function show(next: string[]) {
    writeCompare(next);
    startTransition(() => router.replace(compareHref(next), { scroll: false }));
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

  return (
    <div className="ap-cmp">
      <Link href="/store" className="ap-cmp-back">
        <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" />
        {t("backToStore")}
      </Link>
      <h1 className="ap-cmp-h1">{t("title")}</h1>
      <p className="ap-cmp-intro">{intro}</p>

      {columns.length === 0 ? (
        <section className="ap-cmp-panel ap-cmp-empty" aria-labelledby="cmp-empty">
          <h2 id="cmp-empty" className="text-[22px] font-semibold">
            {t("emptyTitle")}
          </h2>
          <p className="text-[15px] text-[#6e6e73]">{t("emptyBody")}</p>
          <div className="w-full max-w-[520px]">{search}</div>
        </section>
      ) : (
        <>
          {canAdd ? (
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
            <p className="ap-cmp-note">{t("fullHint")}</p>
          )}

          <p className="ap-cmp-swipe md:hidden">{t("scrollHint")}</p>
          <div
            role="region"
            aria-label={t("tableLabel")}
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
                      <button type="button" onClick={focusSearch} className="ap-cmp-slot">
                        <Plus aria-hidden className="size-6" />
                        {t("addPhone")}
                      </button>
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
                      <tr key={r.key}>
                        <th scope="row" className="ap-cmp-sticky">
                          {r.label}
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
