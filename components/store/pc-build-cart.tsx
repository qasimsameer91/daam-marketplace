"use client";

import { ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Link, useRouter } from "@/lib/i18n/navigation";
import { addToCart } from "@/lib/store/cart";

export interface PcBuildCartLine {
  /** Cart id `pc-<slug>`, the same id the PC parts grid uses. */
  id: string;
  name: string;
  price: number;
  href: string;
}

/** "Add whole build to cart": every part goes in as its own cart line. */
export function PcBuildCart({ lines }: { lines: PcBuildCartLine[] }) {
  const t = useTranslations("PcBuild");
  const router = useRouter();
  const [added, setAdded] = useState(false);

  function addAll() {
    for (const l of lines)
      addToCart({ id: l.id, name: l.name, price: l.price, href: l.href, image: null });
    setAdded(true);
    toast.success(t("added"), {
      action: { label: t("goCart"), onClick: () => router.push("/store/cart") },
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={addAll}
        disabled={lines.length === 0}
        className="store-press inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-plum px-6 font-semibold text-paper disabled:opacity-50"
      >
        <ShoppingBag aria-hidden className="size-4" />
        {t("addAll")}
      </button>
      {added ? (
        <Link
          href="/store/cart"
          prefetch={false}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-lime px-6 font-semibold text-ink"
        >
          {t("goCart")}
        </Link>
      ) : null}
    </div>
  );
}
