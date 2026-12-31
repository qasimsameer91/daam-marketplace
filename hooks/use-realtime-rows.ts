"use client";

import { useEffect, useRef } from "react";
import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/database.types";

type Tables = Database["public"]["Tables"];
type RealtimeTable = "messages" | "conversations" | "notifications";

interface Options<T extends RealtimeTable> {
  /** Unique per subscriber, e.g. `chat:<id>`. */
  channel: string;
  table: T;
  /** PostgREST-style filter, e.g. `conversation_id=eq.<uuid>`. RLS still applies on the server. */
  filter?: string;
  enabled?: boolean;
  onRow: (row: Partial<Tables[T]["Row"]>, event: "INSERT" | "UPDATE" | "DELETE") => void;
}

/**
 * Subscribes to Supabase Realtime row changes (insert + update + delete) for one table.
 * Realtime only delivers rows the signed-in user may select under RLS.
 */
export function useRealtimeRows<T extends RealtimeTable>({
  channel,
  table,
  filter,
  enabled = true,
  onRow,
}: Options<T>) {
  const callback = useRef(onRow);
  useEffect(() => {
    callback.current = onRow;
  }, [onRow]);

  useEffect(() => {
    if (!enabled) return;
    let client: ReturnType<typeof createBrowserSupabaseClient>;
    try {
      client = createBrowserSupabaseClient();
    } catch {
      return; // Supabase not configured: nothing to subscribe to.
    }
    let cancelled = false;
    const sub = client.channel(channel);
    void client.realtime.setAuth().then(() => {
      if (cancelled) return;
      sub
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table, ...(filter ? { filter } : {}) },
          (payload: RealtimePostgresChangesPayload<Tables[T]["Row"]>) => {
            const row = payload.eventType === "DELETE" ? payload.old : payload.new;
            callback.current(row, payload.eventType);
          },
        )
        .subscribe();
    });
    return () => {
      cancelled = true;
      void client.removeChannel(sub);
    };
  }, [channel, table, filter, enabled]);
}
