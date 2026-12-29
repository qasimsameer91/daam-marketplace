"use client";

import { useEffect, useState } from "react";
import {
  readSectionCompare,
  SECTION_COMPARE_EVENT,
  SECTION_COMPARE_KEYS,
  type CompareSection,
  type SectionCompareList,
} from "@/lib/store/compare";

const EMPTY: SectionCompareList = { group: null, ids: [] };

/** A section's compare list (laptops or PC parts), live across components and tabs. */
export function useSectionCompare(section: CompareSection): SectionCompareList {
  const [list, setList] = useState<SectionCompareList>(EMPTY);
  useEffect(() => {
    const sync = () => setList(readSectionCompare(section));
    sync();
    const onStorage = (e: StorageEvent) => {
      if (e.key === SECTION_COMPARE_KEYS[section]) sync();
    };
    window.addEventListener(SECTION_COMPARE_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(SECTION_COMPARE_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, [section]);
  return list;
}
