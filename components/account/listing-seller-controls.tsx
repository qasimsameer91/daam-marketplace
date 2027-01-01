"use client";

import { CheckCircle2, Loader2, RefreshCw, Tag, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useRouter } from "@/lib/i18n/navigation";
import { sellerControl } from "@/lib/listings/actions";
import {
  controlsFor,
  MAX_PRICE_PKR,
  MIN_PRICE_PKR,
  type SellerControlError,
  type SellerControlInput,
} from "@/lib/listings/seller-control-rules";
import type { Database } from "@/lib/supabase/database.types";

type ListingStatus = Database["public"]["Enums"]["listing_status"];
type Dialogs = "price" | "sold" | "delete" | null;

/**
 * The seller's own buttons under a real listing in "My listings": change price, mark sold,
 * renew, delete. Each one goes through the `sellerControl` server action (ownership checked on
 * the server) and then refreshes the page. Sold and delete ask first.
 */
export function ListingSellerControls({
  listingId,
  status,
  pricePkr,
}: {
  listingId: string;
  status: ListingStatus;
  pricePkr: number;
}) {
  const t = useTranslations("Dashboard.listings.real.controls");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState<Dialogs>(null);
  const [price, setPrice] = useState(String(pricePkr));
  const [error, setError] = useState<SellerControlError | null>(null);
  const [done, setDone] = useState<SellerControlInput["action"] | null>(null);
  const actions = controlsFor(status);
  if (actions.length === 0) return null;

  const run = (input: SellerControlInput) => {
    setError(null);
    setDone(null);
    startTransition(async () => {
      const result = await sellerControl(input).catch(() => null);
      if (!result || !result.ok) {
        setError(result?.error ?? "save_failed");
        return;
      }
      setOpen(null);
      setDone(input.action);
      router.refresh();
    });
  };

  const priceNumber = Number(price.replace(/[^\d]/g, ""));
  const priceValid =
    Number.isInteger(priceNumber) && priceNumber >= MIN_PRICE_PKR && priceNumber <= MAX_PRICE_PKR;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {actions.includes("price") ? (
          <Button
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => {
              setPrice(String(pricePkr));
              setError(null);
              setOpen("price");
            }}
          >
            <Tag aria-hidden className="size-4" />
            {t("price")}
          </Button>
        ) : null}
        {actions.includes("sold") ? (
          <Button variant="outline" size="sm" disabled={pending} onClick={() => setOpen("sold")}>
            <CheckCircle2 aria-hidden className="size-4" />
            {t("sold")}
          </Button>
        ) : null}
        {actions.includes("renew") ? (
          <Button
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => run({ action: "renew", listingId })}
          >
            {pending ? (
              <Loader2 aria-hidden className="size-4 animate-spin" />
            ) : (
              <RefreshCw aria-hidden className="size-4" />
            )}
            {t("renew")}
          </Button>
        ) : null}
        {actions.includes("delete") ? (
          <Button variant="ghost" size="sm" disabled={pending} onClick={() => setOpen("delete")}>
            <Trash2 aria-hidden className="size-4" />
            {t("delete")}
          </Button>
        ) : null}
      </div>
      {error && open === null ? (
        <p role="alert" className="text-sm text-destructive">
          {t(`errors.${error}`)}
        </p>
      ) : null}
      {done ? (
        <p role="status" className="text-sm text-muted-foreground">
          {t(`done.${done}`)}
        </p>
      ) : null}

      <Dialog open={open === "price"} onOpenChange={(o) => setOpen(o ? "price" : null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("priceTitle")}</DialogTitle>
            <DialogDescription>{t("priceBody")}</DialogDescription>
          </DialogHeader>
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (priceValid) run({ action: "price", listingId, pricePkr: priceNumber });
            }}
          >
            <label className="flex flex-col gap-1 text-sm font-medium">
              {t("priceLabel")}
              <Input
                inputMode="numeric"
                autoFocus
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                aria-invalid={!priceValid}
              />
            </label>
            {!priceValid ? (
              <p className="text-sm text-destructive">{t("priceRange")}</p>
            ) : null}
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {t(`errors.${error}`)}
              </p>
            ) : null}
            <DialogFooter>
              <Button type="submit" disabled={!priceValid || pending}>
                {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : null}
                {t("priceSave")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={open === "sold"} onOpenChange={(o) => setOpen(o ? "sold" : null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("soldTitle")}</DialogTitle>
            <DialogDescription>{t("soldBody")}</DialogDescription>
          </DialogHeader>
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {t(`errors.${error}`)}
            </p>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(null)}>
              {t("cancel")}
            </Button>
            <Button disabled={pending} onClick={() => run({ action: "sold", listingId })}>
              {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : null}
              {t("soldConfirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={open === "delete"} onOpenChange={(o) => setOpen(o ? "delete" : null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("deleteTitle")}</DialogTitle>
            <DialogDescription>{t("deleteBody")}</DialogDescription>
          </DialogHeader>
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {t(`errors.${error}`)}
            </p>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(null)}>
              {t("cancel")}
            </Button>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={() => run({ action: "delete", listingId })}
            >
              {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : null}
              {t("deleteConfirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
