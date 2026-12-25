"use client";

import { useCallback } from "react";
import { playAddToCartSignature } from "@/components/motion/daam-signature/play-add-to-cart";
import { useSignatureSound } from "@/hooks/use-signature-sound";

/**
 * Returns `run(trigger, add)` for an add-to-cart button: writes the cart via `add()` and plays
 * the Daam signature (photo flies into the cart icon, price shines, soft tick if sound is on).
 *
 *   const signature = useAddToCartSignature();
 *   <button onClick={(e) => signature(e.currentTarget, () => addToCart(item))}>
 */
export function useAddToCartSignature() {
  const [sound] = useSignatureSound();
  return useCallback(
    (trigger: HTMLElement, add: () => void) => playAddToCartSignature(trigger, add, { sound }),
    [sound],
  );
}
