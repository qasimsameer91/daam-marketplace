"use client";

import { ShoppingCart, Check, CreditCard, Truck, Video, AlertTriangle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const CART_KEY = "daam-cart";

function readCart(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function writeCart(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(ids));
  } catch {
    /* quota or disabled storage — silently ignore */
  }
}

interface DaamBuyActionsProps {
  id: string;
  className?: string;
  size?: "md" | "lg";
}

/**
 * Buy-now + Add-to-cart actions for Daam-sold (box-packed) listings.
 * Buy opens a terms dialog (payment first, 14-20 days delivery, unboxing video).
 * Shares the same localStorage key as DaamStore so the cart stays in sync.
 */
export function DaamBuyActions({ id, className, size = "md" }: DaamBuyActionsProps) {
  const t = useTranslations("DaamStore");
  const tb = useTranslations("DaamBuyTerms");
  const [cart, setCart] = useState<string[]>(() => readCart());
  const [termsOpen, setTermsOpen] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const inCart = cart.includes(id);

  function addToCart() {
    setCart((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      writeCart(next);
      return next;
    });
    toast.success(t("addedToCart"));
  }

  function openBuyTerms() {
    setAccepted(false);
    setTermsOpen(true);
  }

  function confirmBuy() {
    setCart((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      writeCart(next);
      return next;
    });
    setTermsOpen(false);
    toast.success(tb("orderConfirmed"));
  }

  const btnBase =
    size === "lg"
      ? "flex min-h-12 items-center justify-center gap-2 border-2 border-ink font-display font-bold text-[15px]"
      : "flex min-h-11 items-center justify-center gap-2 border-2 border-ink font-display font-bold text-[13px]";

  return (
    <>
      <div className={cn("grid grid-cols-2 gap-2", className)}>
        <button
          type="button"
          onClick={addToCart}
          disabled={inCart}
          className={cn(btnBase, "bg-white text-ink disabled:opacity-60")}
        >
          {inCart ? (
            <Check aria-hidden className="size-4" />
          ) : (
            <ShoppingCart aria-hidden className="size-4" />
          )}
          <span>{inCart ? t("inCart") : t("addToCart")}</span>
        </button>
        <button type="button" onClick={openBuyTerms} className={cn(btnBase, "bg-lime text-ink")}>
          <span>{t("buyNow")}</span>
        </button>
      </div>

      <Dialog open={termsOpen} onOpenChange={setTermsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-extrabold">{tb("title")}</DialogTitle>
            <DialogDescription>{tb("subtitle")}</DialogDescription>
          </DialogHeader>

          <ul className="flex flex-col gap-3 py-2">
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center border-2 border-ink bg-lime">
                <CreditCard aria-hidden className="size-4 text-ink" />
              </span>
              <div>
                <div className="font-semibold text-ink">{tb("payment.title")}</div>
                <p className="text-sm text-muted-foreground">{tb("payment.body")}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center border-2 border-ink bg-white">
                <Truck aria-hidden className="size-4 text-ink" />
              </span>
              <div>
                <div className="font-semibold text-ink">{tb("delivery.title")}</div>
                <p className="text-sm text-muted-foreground">{tb("delivery.body")}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center border-2 border-ink bg-white">
                <Video aria-hidden className="size-4 text-ink" />
              </span>
              <div>
                <div className="font-semibold text-ink">{tb("video.title")}</div>
                <p className="text-sm text-muted-foreground">{tb("video.body")}</p>
              </div>
            </li>
          </ul>

          <div className="flex items-start gap-2 border-s-4 border-warning bg-warning/10 p-3 text-xs">
            <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0 text-warning-ink" />
            <p>{tb("note")}</p>
          </div>

          <label className="flex items-start gap-2 pt-1 text-sm">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-1 size-4 accent-lime"
            />
            <span>{tb("accept")}</span>
          </label>

          <DialogFooter>
            <Button variant="outline" onClick={() => setTermsOpen(false)}>
              {tb("cancel")}
            </Button>
            <Button
              disabled={!accepted}
              onClick={confirmBuy}
              className="bg-lime text-ink hover:bg-lime/90"
            >
              {tb("payAndOrder")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
