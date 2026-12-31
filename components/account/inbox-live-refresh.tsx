"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useRealtimeRows } from "@/hooks/use-realtime-rows";

/** Re-renders the server inbox when any of the user's conversations change (RLS-filtered). */
export function InboxLiveRefresh({ userId }: { userId: string }) {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const onRow = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => router.refresh(), 400);
  }, [router]);
  useRealtimeRows({ channel: `inbox:${userId}`, table: "conversations", onRow });
  return null;
}
