"use client";

import { useCallback, useSyncExternalStore } from "react";
import { resolveSoundEnabled, SOUND_EVENT, SOUND_KEY } from "@/lib/signature/sound";

function read(): boolean {
  let stored: string | null = null;
  let reduced = false;
  try {
    stored = window.localStorage.getItem(SOUND_KEY);
  } catch {
    /* blocked storage: fall back to the default */
  }
  try {
    reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    /* old browser */
  }
  return resolveSoundEnabled(stored, reduced);
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === SOUND_KEY) onChange();
  };
  window.addEventListener(SOUND_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(SOUND_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Add-to-cart tick on/off, remembered in this browser (localStorage). Server render: on. */
export function useSignatureSound(): [boolean, (on: boolean) => void] {
  const enabled = useSyncExternalStore(subscribe, read, () => true);
  const set = useCallback((on: boolean) => {
    try {
      window.localStorage.setItem(SOUND_KEY, on ? "on" : "off");
    } catch {
      /* private mode */
    }
    window.dispatchEvent(new Event(SOUND_EVENT));
  }, []);
  return [enabled, set];
}
