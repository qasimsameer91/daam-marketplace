"use client";

import { useEffect, useState } from "react";
import { COMPARE_EVENT, COMPARE_KEY, readCompare } from "@/lib/store/compare";

/** Phones picked to compare (store short ids), live across components and tabs. */
export function useStoreCompare(): string[] {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setIds(readCompare());
    sync();
    const onStorage = (e: StorageEvent) => {
      if (e.key === COMPARE_KEY) sync();
    };
    window.addEventListener(COMPARE_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(COMPARE_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return ids;
}
