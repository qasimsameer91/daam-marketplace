import { NextResponse } from "next/server";
import { alfalahConfig, handshake, ssoFields } from "@/lib/payments/alfalah";
import { normalizePkMobile, validateCheckout, type CheckoutDetails } from "@/lib/store/checkout";
import { newOrderRef, priceOrder, type OrderLineInput } from "@/lib/store/order";
import { ordersTable } from "@/lib/store/orders-db";

/**
 * Start a card payment: price the cart on the server, save the order as pending, shake hands
 * with Bank Alfalah and hand the browser the fields it POSTs to Bank Alfalah's card page.
 * Off (503) until every ALFALAH_* setting exists.
 */
export async function POST(req: Request) {
  const cfg = alfalahConfig();
  if (!cfg) return NextResponse.json({ error: "not_ready" }, { status: 503 });

  let body: { lines?: OrderLineInput[]; details?: CheckoutDetails; locale?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const details = body.details;
  if (!details || Object.keys(validateCheckout(details)).length > 0) {
    return NextResponse.json({ error: "details" }, { status: 400 });
  }
  const priced = priceOrder(body.lines ?? []);
  if (!priced.ok) return NextResponse.json({ error: priced.reason }, { status: 400 });

  const locale = body.locale === "ur" ? "ur" : "en";
  const orderRef = newOrderRef();
  const returnUrl =
    process.env.ALFALAH_RETURN_URL?.trim() ||
    `${new URL(req.url).origin}/api/store/checkout/alfalah/return`;

  const { error } = await ordersTable().insert({
    order_ref: orderRef,
    total_pkr: priced.totalPkr,
    lines: priced.lines,
    full_name: details.fullName.trim(),
    phone: normalizePkMobile(details.phone),
    email: details.email.trim(),
    city: details.city.trim(),
    address: details.address.trim(),
    notes: details.notes.trim() || null,
    locale,
  });
  if (error) return NextResponse.json({ error: "save_failed" }, { status: 500 });

  try {
    const token = await handshake(cfg, orderRef, returnUrl);
    return NextResponse.json({
      orderRef,
      action: `${cfg.host}/SSO/SSO/SSO`,
      fields: ssoFields(cfg, token, orderRef, priced.totalPkr, returnUrl),
    });
  } catch {
    await ordersTable()
      .update({ status: "failed", updated_at: new Date().toISOString() })
      .eq("order_ref", orderRef);
    return NextResponse.json({ error: "gateway" }, { status: 502 });
  }
}
