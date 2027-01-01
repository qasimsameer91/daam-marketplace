"use client";

import { BellPlus, Check, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { isRealAuthMode } from "@/lib/auth/auth-mode";
import type { BrowseFilters } from "@/lib/domain/browse";
import { useRouter } from "@/lib/i18n/navigation";
import { saveSearch } from "@/lib/saved-searches/actions";
import { compactQuery, isEmptyQuery, queryKey } from "@/lib/saved-searches/rules";

/**
 * "Save search" on the browse pages: keeps the current filters in the member's account and
 * tells them when a new phone matches (Notifications). Real sign-in only; hidden with no filter.
 */
export function SaveSearchButton({ filters }: { filters: Partial<BrowseFilters> }) {
  const t = useTranslations("SavedSearches");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const query = compactQuery(filters);
  const key = queryKey(query);
  if (!isRealAuthMode() || isEmptyQuery(query)) return null;
  const saved = savedKey === key;

  const save = () =>
    startTransition(async () => {
      const result = await saveSearch(query).catch(() => null);
      if (result?.ok) {
        setSavedKey(key);
        toast(result.data.existed ? t("toastExisting") : t("toastSaved"), {
          action: { label: t("toastOpen"), onClick: () => router.push("/dashboard/searches") },
        });
        return;
      }
      if (result?.error === "not_signed_in") {
        toast(t("signIn"), {
          action: { label: t("signInCta"), onClick: () => router.push("/login") },
        });
      } else if (result?.error === "limit") {
        toast.error(t("limit"));
      } else {
        toast.error(t("failed"));
      }
    });

  return (
    <Button variant="outline" size="sm" disabled={pending || saved} onClick={save}>
      {pending ? (
        <Loader2 aria-hidden className="size-4 animate-spin" />
      ) : saved ? (
        <Check aria-hidden className="size-4" />
      ) : (
        <BellPlus aria-hidden className="size-4" />
      )}
      {saved ? t("saved") : t("save")}
    </Button>
  );
}
