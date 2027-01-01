"use client";

import { Bell, BellOff, BellRing, CircleAlert, LogIn, Search, Trash2 } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/daam/empty-state";
import { Button } from "@/components/ui/button";
import { PHONE_CONDITIONS } from "@/lib/domain/condition";
import { PTA_STATUSES } from "@/lib/domain/pta";
import type { MySavedSearchesResult } from "@/lib/data/my-saved-searches";
import { Link, useRouter } from "@/lib/i18n/navigation";
import type { SavedSearch } from "@/lib/saved-searches/core";
import { deleteSavedSearch, setSavedSearchNotify } from "@/lib/saved-searches/actions";
import { queryHref, type SavedQuery } from "@/lib/saved-searches/rules";

const titleCase = (slug: string) =>
  slug
    .split("-")
    .map((w) =>
      w.length <= 2 && /\d/.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1),
    )
    .join(" ");

function useSummary() {
  const market = useTranslations("Market");
  const pta = useTranslations("Pta");
  const condition = useTranslations("Condition");
  const t = useTranslations("SavedSearches");
  const format = useFormatter();
  const rs = (n: number) => `Rs ${format.number(n)}`;
  return (q: SavedQuery) => {
    const parts: string[] = [];
    if (q.model) parts.push(titleCase(q.model));
    else if (q.brand) parts.push(titleCase(q.brand));
    if (q.q) parts.push(`"${q.q}"`);
    if (q.min && q.max) parts.push(t("between", { min: rs(q.min), max: rs(q.max) }));
    else if (q.max) parts.push(t("under", { max: rs(q.max) }));
    else if (q.min) parts.push(t("over", { min: rs(q.min) }));
    if (q.city) parts.push(titleCase(q.city));
    if (q.area) parts.push(titleCase(q.area));
    const ptaValue = PTA_STATUSES.find((v) => v === q.pta);
    if (ptaValue) parts.push(pta(`status.${ptaValue}`));
    const conditionValue = PHONE_CONDITIONS.find((v) => v === q.condition);
    if (conditionValue) parts.push(condition(conditionValue));
    if (q.storage) parts.push(`${q.storage} GB`);
    if (q.ram) parts.push(`${q.ram} GB RAM`);
    if (q.battery) parts.push(`${market("battery")}: ${q.battery}%`);
    for (const k of ["warranty", "box", "imei", "checked", "exchange"] as const)
      if (q[k]) parts.push(market(k));
    if (q.seller) parts.push(`${market("seller")}: ${q.seller}`);
    return parts.length ? parts.join(" · ") : t("allPhones");
  };
}

function Row({ search }: { search: SavedSearch }) {
  const t = useTranslations("SavedSearches");
  const summary = useSummary();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [notify, setNotify] = useState(search.notify);

  const toggle = () =>
    startTransition(async () => {
      const next = !notify;
      setNotify(next);
      const r = await setSavedSearchNotify({ id: search.id, notify: next }).catch(() => null);
      if (!r?.ok) {
        setNotify(!next);
        toast.error(t("failed"));
      }
    });
  const remove = () =>
    startTransition(async () => {
      const r = await deleteSavedSearch({ id: search.id }).catch(() => null);
      if (r?.ok) router.refresh();
      else toast.error(t("failed"));
    });

  return (
    <li className="flex flex-col gap-3 rounded-card border border-border bg-card p-4 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <p className="font-semibold break-words">{summary(search.query)}</p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          {notify ? (
            <Bell aria-hidden className="size-4" />
          ) : (
            <BellOff aria-hidden className="size-4" />
          )}
          {notify ? t("alertsOn") : t("alertsOff")}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm">
          <Link href={queryHref(search.query)}>
            <Search aria-hidden className="size-4" />
            {t("open")}
          </Link>
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          aria-pressed={notify}
          onClick={toggle}
        >
          {notify ? t("turnOff") : t("turnOn")}
        </Button>
        <Button variant="ghost" size="sm" disabled={pending} onClick={remove}>
          <Trash2 aria-hidden className="size-4" />
          {t("delete")}
        </Button>
      </div>
    </li>
  );
}

/** The member's saved searches with alert switches (real sign-in). */
export function SavedSearchesList({ result }: { result: MySavedSearchesResult }) {
  const t = useTranslations("SavedSearches");
  let body;
  if (result.kind === "signed_out") {
    body = (
      <EmptyState
        icon={LogIn}
        title={t("signedOutTitle")}
        description={t("signedOutBody")}
        action={
          <Button asChild>
            <Link href="/login?next=/dashboard/searches">{t("signInCta")}</Link>
          </Button>
        }
      />
    );
  } else if (result.kind === "error") {
    body = (
      <EmptyState
        variant="error"
        icon={CircleAlert}
        title={t("errorTitle")}
        description={t("errorBody")}
      />
    );
  } else if (result.searches.length === 0) {
    body = (
      <EmptyState
        icon={BellRing}
        title={t("emptyTitle")}
        description={t("emptyBody")}
        action={
          <Button asChild>
            <Link href="/phones">{t("browse")}</Link>
          </Button>
        }
      />
    );
  } else {
    body = (
      <ul className="space-y-3">
        {result.searches.map((s) => (
          <Row key={s.id} search={s} />
        ))}
      </ul>
    );
  }
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("intro")}</p>
      </div>
      {body}
    </div>
  );
}
