"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSignatureSound } from "@/hooks/use-signature-sound";
import { cn } from "@/lib/utils";
import { playTick } from "./tick-sound";

/** Small on/off switch for the add-to-cart tick. Turning it on plays one tick as a preview. */
export function SignatureSoundToggle({ className }: { className?: string }) {
  const t = useTranslations("DaamStore");
  const [on, setOn] = useSignatureSound();
  const Icon = on ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={t("soundToggle")}
      title={on ? t("soundOn") : t("soundOff")}
      onClick={() => {
        const next = !on;
        setOn(next);
        if (next) playTick();
      }}
      className={cn(
        "store-press grid size-11 place-items-center text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        !on && "text-muted-foreground",
        className,
      )}
    >
      <Icon aria-hidden className="size-[18px]" />
    </button>
  );
}
