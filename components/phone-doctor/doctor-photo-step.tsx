"use client";

import { Camera, ImagePlus, Info, Loader2, RefreshCw, Trash2 } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { PHOTO_SLOTS, type PhotoSlot } from "@/lib/phone-doctor/schema";
import { cn } from "@/lib/utils";

export interface DoctorPhoto {
  blob: Blob;
  /** Local preview (blob: URL), revoked when replaced or when the page goes away. */
  url: string;
}

/** Reject anything over 10 MB before compression (same rule as the sell wizard). */
const MAX_PICK_BYTES = 10 * 1024 * 1024;

/**
 * Compress in the browser to WebP ≤1600px (≈150–600 KB). Re-drawing on a canvas also drops
 * EXIF/GPS. Loaded on demand; no web worker so nothing is fetched from a CDN.
 */
async function compress(file: File): Promise<Blob> {
  const { default: imageCompression } = await import("browser-image-compression");
  return imageCompression(file, {
    maxWidthOrHeight: 1600,
    maxSizeMB: 1,
    fileType: "image/webp",
    initialQuality: 0.82,
    useWebWorker: false,
  });
}

interface Props {
  aiEnabled: boolean;
  photos: Record<PhotoSlot, DoctorPhoto | null>;
  onPhoto: (slot: PhotoSlot, photo: DoctorPhoto | null) => void;
  showProblems: boolean;
}

/** Step 2: three photo slots with guidance. Photos stay in the browser unless the AI check is on. */
export function DoctorPhotoStep({ aiEnabled, photos, onPhoto, showProblems }: Props) {
  const t = useTranslations("PhoneDoctor.photos");

  if (!aiEnabled) {
    return (
      <div className="flex gap-3 rounded-card border-2 border-ink bg-info p-4 text-ink">
        <Info aria-hidden className="mt-0.5 size-5 shrink-0" />
        <div className="flex flex-col gap-1">
          <p className="font-semibold">{t("aiOffTitle")}</p>
          <p className="text-sm">{t("aiOffBody")}</p>
        </div>
      </div>
    );
  }

  const missing = showProblems && PHOTO_SLOTS.some((s) => !photos[s]);
  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted-foreground">{t("intro")}</p>
      <ul className="grid gap-4 sm:grid-cols-3">
        {PHOTO_SLOTS.map((slot) => (
          <PhotoSlotCard
            key={slot}
            slot={slot}
            photo={photos[slot]}
            onPhoto={(p) => onPhoto(slot, p)}
            invalid={showProblems && !photos[slot]}
          />
        ))}
      </ul>
      {missing ? (
        <p role="alert" className="text-sm text-destructive-text">
          {t("needAll")}
        </p>
      ) : null}
    </div>
  );
}

function PhotoSlotCard({
  slot,
  photo,
  onPhoto,
  invalid,
}: {
  slot: PhotoSlot;
  photo: DoctorPhoto | null;
  onPhoto: (photo: DoctorPhoto | null) => void;
  invalid: boolean;
}) {
  const t = useTranslations("PhoneDoctor.photos");
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<"tooBig" | "notImage" | "failed" | null>(null);
  const label = t(`slots.${slot}`);
  const tipId = `doctor-tip-${slot}`;

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setProblem(null);
    if (!file.type.startsWith("image/")) return setProblem("notImage");
    if (file.size > MAX_PICK_BYTES) return setProblem("tooBig");
    setBusy(true);
    try {
      const blob = await compress(file);
      onPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setProblem("failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <li
      className={cn(
        "flex flex-col gap-3 rounded-card border-2 p-3",
        invalid ? "border-destructive-text" : "border-border",
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-display font-bold">{label}</span>
        {photo ? <Camera aria-hidden className="size-4 text-muted-foreground" /> : null}
      </div>
      <div className="relative aspect-[3/4] overflow-hidden rounded-card bg-muted">
        {photo ? (
          <Image
            src={photo.url}
            alt={label}
            fill
            unoptimized
            sizes="(min-width: 640px) 30vw, 90vw"
            className="object-cover"
          />
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            aria-describedby={tipId}
            data-doctor-invalid={invalid || undefined}
            className="flex size-full flex-col items-center justify-center gap-2 text-sm font-semibold outline-none hover:bg-sand focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          >
            {busy ? (
              <Loader2 aria-hidden className="size-6 animate-spin reduced-motion:animate-none" />
            ) : (
              <ImagePlus aria-hidden className="size-6" />
            )}
            {busy ? t("preparing") : t("add", { slot: label })}
          </button>
        )}
      </div>
      <p id={tipId} className="text-xs text-muted-foreground">
        {t(`tips.${slot}`)}
      </p>
      {photo ? (
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1 border-2"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            aria-label={t("replace", { slot: label })}
          >
            <RefreshCw aria-hidden />
          </Button>
          <Button
            type="button"
            variant="outline"
            className="flex-1 border-2"
            onClick={() => onPhoto(null)}
            disabled={busy}
            aria-label={t("remove", { slot: label })}
          >
            <Trash2 aria-hidden />
          </Button>
        </div>
      ) : null}
      {problem ? (
        <p role="alert" className="text-xs text-destructive-text">
          {t(problem)}
        </p>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={pick}
      />
    </li>
  );
}
