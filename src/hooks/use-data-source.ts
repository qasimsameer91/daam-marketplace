import { useSyncExternalStore } from "react";
import { getDataSourceInUse, subscribeDataSource } from "@/lib/api/client";

/** "fixture" when screens are showing the bundled sample snapshot instead of the live API. */
export function useDataSource() {
  return useSyncExternalStore(subscribeDataSource, getDataSourceInUse, getDataSourceInUse);
}
