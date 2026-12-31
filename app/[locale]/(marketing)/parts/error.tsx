"use client";
import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/daam/empty-state";
import { Button } from "@/components/ui/button";

export default function PartsError({ reset }: { reset: () => void }) {
  const t = useTranslations("PartSell.browse");
  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-12">
      <EmptyState
        icon={TriangleAlert}
        title={t("errorTitle")}
        description={t("errorBody")}
        variant="error"
        action={<Button onClick={reset}>{t("retry")}</Button>}
      />
    </main>
  );
}
