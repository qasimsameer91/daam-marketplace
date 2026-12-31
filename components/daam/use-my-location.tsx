"use client";

import { CircleAlert, CircleCheck, LoaderCircle, LocateFixed } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { type LocArea, type LocCity, matchLocation } from "@/lib/domain/location";
import { locatePlace } from "@/lib/location/actions";

type Failure = "denied" | "unsupported" | "not_pakistan" | "no_match" | "failed";

export type UseMyLocationProps = {
  /** Id for the button, so a form can focus it when the city is missing. */
  id?: string;
  cities: readonly LocCity[];
  areas: readonly LocArea[];
  /** The place chosen now, e.g. "Lahore · Gulberg" in the page's language, or null. */
  selectedLabel: string | null;
  invalid?: boolean;
  describedBy?: string;
  onLocated: (citySlug: string, areaSlug: string | null) => void;
  /** Called when location can't be used, so the page can show its city list instead. */
  onFailed?: (reason: Failure) => void;
};

function browserPosition(): Promise<{ lat: number; lon: number }> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("unsupported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      (err) => reject(new Error(err.code === err.PERMISSION_DENIED ? "denied" : "failed")),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  });
}

/** One button: asks the browser for the user's position and fills city (and area if known). */
export function UseMyLocation({
  id,
  cities,
  areas,
  selectedLabel,
  invalid,
  describedBy,
  onLocated,
  onFailed,
}: UseMyLocationProps) {
  const t = useTranslations("Location");
  const [pending, startTransition] = useTransition();
  const [failure, setFailure] = useState<Failure | null>(null);

  const fail = (reason: Failure) => {
    setFailure(reason);
    onFailed?.(reason);
  };

  const locate = () => {
    setFailure(null);
    startTransition(async () => {
      let coords: { lat: number; lon: number };
      try {
        coords = await browserPosition();
      } catch (error) {
        const reason = error instanceof Error ? error.message : "failed";
        fail(reason === "denied" || reason === "unsupported" ? reason : "failed");
        return;
      }
      const result = await locatePlace(coords);
      if (!result.ok) {
        fail(result.error === "not_pakistan" ? "not_pakistan" : "failed");
        return;
      }
      const match = matchLocation(result.data, cities, areas);
      if (!match.ok) {
        fail(match.error);
        return;
      }
      onLocated(match.citySlug, match.areaSlug);
    });
  };

  return (
    <div className="space-y-2">
      <Button
        id={id}
        type="button"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        variant={selectedLabel ? "secondary" : "default"}
        className="min-h-11 w-full sm:w-fit"
        onClick={locate}
        disabled={pending}
      >
        {pending ? (
          <LoaderCircle aria-hidden className="size-4 motion-safe:animate-spin" />
        ) : (
          <LocateFixed aria-hidden className="size-4" />
        )}
        {pending ? t("locating") : selectedLabel ? t("again") : t("use")}
      </Button>
      <p aria-live="polite" className="text-sm">
        {failure ? (
          <span className="flex items-start gap-2 text-muted-foreground">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" />
            {t(`fail.${failure}`)}
          </span>
        ) : selectedLabel ? (
          <span className="flex items-center gap-2 font-semibold">
            <CircleCheck aria-hidden className="size-4 shrink-0 text-success" />
            {t("found", { place: selectedLabel })}
          </span>
        ) : (
          <span className="text-muted-foreground">{t("hint")}</span>
        )}
      </p>
    </div>
  );
}
