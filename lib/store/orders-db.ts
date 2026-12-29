import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

/** store_orders isn't in the generated types yet (migration 20261229130000). */
export function ordersTable() {
  return (createAdminSupabaseClient() as unknown as SupabaseClient).from("store_orders");
}

export interface StoredOrder {
  order_ref: string;
  status: "pending" | "paid" | "failed";
  total_pkr: number;
  locale: string;
}

export async function findOrder(ref: string): Promise<StoredOrder | null> {
  if (!/^DAAM-\d{6}-[0-9A-F]{6}$/.test(ref)) return null;
  const { data } = await ordersTable()
    .select("order_ref,status,total_pkr,locale")
    .eq("order_ref", ref)
    .maybeSingle();
  return (data as StoredOrder | null) ?? null;
}
