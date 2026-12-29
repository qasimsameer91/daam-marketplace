import { NextResponse } from "next/server";
import { alfalahConfig, orderStatus } from "@/lib/payments/alfalah";
import { findOrder, ordersTable } from "@/lib/store/orders-db";

/**
 * Bank Alfalah sends the buyer back here (and may call it as its listener) with ?O=<order ref>.
 * The redirect itself proves nothing: we ask Bank Alfalah for the order's status, check the
 * amount, save it, then send the buyer to the result page.
 */
async function handle(req: Request) {
  const url = new URL(req.url);
  let ref = url.searchParams.get("O") ?? url.searchParams.get("o") ?? "";
  if (!ref && req.method === "POST") {
    const form = await req.formData().catch(() => null);
    ref = String(form?.get("O") ?? form?.get("TransactionReferenceNumber") ?? "");
  }
  const order = await findOrder(ref);
  const cfg = alfalahConfig();
  const done = (locale: string, status: string) =>
    NextResponse.redirect(
      new URL(
        `/${locale}/store/checkout/done?order=${encodeURIComponent(ref)}&status=${status}`,
        url.origin,
      ),
      303,
    );
  if (!order || !cfg) return done(order?.locale ?? "en", "failed");
  if (order.status !== "pending") return done(order.locale, order.status);

  const status = await orderStatus(cfg, order.order_ref, order.total_pkr).catch(
    () => "pending" as const,
  );
  if (status !== "pending") {
    await ordersTable()
      .update({
        status,
        paid_at: status === "paid" ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq("order_ref", order.order_ref)
      .eq("status", "pending");
  }
  return done(order.locale, status);
}

export const GET = handle;
export const POST = handle;
