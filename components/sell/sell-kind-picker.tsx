"use client";

import { ArrowRight, Ban, Cpu, Smartphone } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { ListingKind } from "@/lib/listings/listing-kind";
import { ChoiceCards } from "./choice-cards";

/** First step of selling (behind NEXT_PUBLIC_PART_LISTINGS): "What are you selling?" */
export function SellKindPicker({
  initial,
  onPick,
}: {
  initial: ListingKind | null;
  onPick: (kind: ListingKind) => void;
}) {
  const t = useTranslations("PartSell.kind");
  const [kind, setKind] = useState<ListingKind | null>(initial);
  const [missing, setMissing] = useState(false);

  return (
    <form
      noValidate
      className="mx-auto flex w-full max-w-2xl flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (kind) onPick(kind);
        else setMissing(true);
      }}
    >
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-[clamp(2.2rem,4vw,3.5rem)] leading-tight font-semibold tracking-[-0.05em] rtl:leading-[1.8]">
          {t("title")}
        </h1>
        <p className="text-muted-foreground">{t("sub")}</p>
      </header>
      <ChoiceCards
        name="kind"
        legend={t("legend")}
        columns={2}
        value={kind}
        invalid={missing}
        describedBy={missing ? "kind-missing" : undefined}
        onChange={(k) => {
          setKind(k);
          setMissing(false);
        }}
        options={[
          {
            value: "phone",
            title: t("phone"),
            description: t("phoneBody"),
            icon: <Smartphone aria-hidden className="size-5" />,
          },
          {
            value: "pc_part",
            title: t("part"),
            description: t("partBody"),
            icon: <Cpu aria-hidden className="size-5" />,
          },
        ]}
      />
      {missing ? (
        <p id="kind-missing" role="alert" className="text-sm text-destructive-text">
          {t("required")}
        </p>
      ) : null}
      <div className="flex gap-3 rounded-card bg-sand p-4 text-sm">
        <Ban aria-hidden className="mt-0.5 size-5 shrink-0" />
        <div className="flex flex-col gap-1">
          <p className="font-semibold">{t("notAllowedTitle")}</p>
          <p className="text-muted-foreground">{t("notAllowedBody")}</p>
        </div>
      </div>
      <Button type="submit" className="min-h-11 self-stretch sm:self-end">
        {t("continue")}
        <ArrowRight aria-hidden className="rtl:rotate-180" />
      </Button>
    </form>
  );
}
