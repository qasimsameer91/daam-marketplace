import { useInfiniteQuery } from "@tanstack/react-query";
import type { Page } from "@/lib/api/types";

export const PAGE_SIZE = 20;

/** Infinite paging over an API list endpoint (`page` is 1-based). */
export function usePaged<T>(
  key: readonly unknown[],
  fetchPage: (page: number) => Promise<Page<T>>,
  enabled = true,
) {
  return useInfiniteQuery({
    queryKey: key,
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    enabled,
  });
}
