"use client";

import { useCallback, useRef, useState } from "react";
import type {
  CreateListingRequest,
  CreateListingResult,
  CreatedListing,
  SellActionFailure,
  UploadPhotoResult,
} from "@/lib/listings/create-listing-result";
import type { ListingInput } from "@/lib/validation/listing";

export type PublishProgress =
  { phase: "idle" } | { phase: "uploading"; n: number; total: number } | { phase: "saving" };

export interface PublishActions {
  uploadListingPhoto: (form: FormData) => Promise<UploadPhotoResult>;
  createListing: (input: CreateListingRequest) => Promise<CreateListingResult>;
}

export type PublishOutcome = { ok: true; data: CreatedListing } | SellActionFailure;

/**
 * Real publishing (NEXT_PUBLIC_AUTH_MODE=real): upload each photo (already compressed to WebP in
 * the browser) with its own request, then create the listing. The submission key stays the same
 * across retries so the server can make the whole thing idempotent; `reset` starts a new one.
 */
export function usePublishListing(actions: PublishActions) {
  const [progress, setProgress] = useState<PublishProgress>({ phase: "idle" });
  const keyRef = useRef<string | null>(null);
  const busyRef = useRef(false);

  const reset = useCallback(() => {
    keyRef.current = null;
    setProgress({ phase: "idle" });
  }, []);

  const publish = useCallback(
    async (values: ListingInput): Promise<PublishOutcome> => {
      if (busyRef.current) return { ok: false, error: "save_failed" };
      busyRef.current = true;
      keyRef.current ??= crypto.randomUUID();
      const submissionKey = keyRef.current;
      const photos = values.photos ?? [];
      try {
        const sizes: CreateListingRequest["photos"] = [];
        for (const [index, photo] of photos.entries()) {
          setProgress({ phase: "uploading", n: index + 1, total: photos.length });
          let blob: Blob;
          try {
            blob = await (await fetch(photo.url)).blob();
          } catch {
            return { ok: false, error: "photo_missing" };
          }
          const form = new FormData();
          form.set("submissionKey", submissionKey);
          form.set("photoId", photo.id);
          form.set("file", blob, `${photo.id}.webp`);
          const uploaded = await actions.uploadListingPhoto(form);
          if (!uploaded.ok) return uploaded;
          sizes.push({ id: photo.id, ...uploaded.data });
        }
        setProgress({ phase: "saving" });
        const { photos: _photos, ...rest } = values;
        void _photos;
        const result = await actions.createListing({
          submissionKey,
          values: rest as Record<string, unknown>,
          photos: sizes,
        });
        if (result.ok) keyRef.current = null;
        return result;
      } catch {
        return { ok: false, error: "save_failed" };
      } finally {
        busyRef.current = false;
        setProgress({ phase: "idle" });
      }
    },
    [actions],
  );

  return { publish, progress, reset };
}
