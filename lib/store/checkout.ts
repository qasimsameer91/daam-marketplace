/**
 * Daam Store checkout: card payment only (no cash on delivery). The buyer fills in their own
 * name, phone, email and delivery address, then pays on the card gateway's secure page.
 * No gateway is connected yet, so `cardGatewayReady()` is false and nothing is charged.
 */

export interface CheckoutDetails {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  notes: string;
}

export type CheckoutField = keyof CheckoutDetails;
export type CheckoutErrors = Partial<Record<CheckoutField, "required" | "invalid">>;

export const EMPTY_CHECKOUT: CheckoutDetails = {
  fullName: "",
  phone: "",
  email: "",
  city: "",
  address: "",
  notes: "",
};

/** Pakistani mobile number: 03XXXXXXXXX, 923XXXXXXXXX or +92 3XX XXXXXXX (spaces/dashes ok). */
export function normalizePkMobile(raw: string): string | null {
  const digits = raw.replace(/[\s()-]/g, "").replace(/^\+/, "");
  if (/^03\d{9}$/.test(digits)) return `+92${digits.slice(1)}`;
  if (/^923\d{9}$/.test(digits)) return `+${digits}`;
  return null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateCheckout(d: CheckoutDetails): CheckoutErrors {
  const e: CheckoutErrors = {};
  const name = d.fullName.trim();
  if (!name) e.fullName = "required";
  else if (name.length < 3 || name.length > 80) e.fullName = "invalid";
  if (!d.phone.trim()) e.phone = "required";
  else if (!normalizePkMobile(d.phone)) e.phone = "invalid";
  if (!d.email.trim()) e.email = "required";
  else if (!EMAIL_RE.test(d.email.trim()) || d.email.length > 120) e.email = "invalid";
  if (!d.city.trim()) e.city = "required";
  else if (d.city.trim().length > 60) e.city = "invalid";
  const address = d.address.trim();
  if (!address) e.address = "required";
  else if (address.length < 10 || address.length > 300) e.address = "invalid";
  if (d.notes.length > 300) e.notes = "invalid";
  return e;
}

/** Card gateway picked by the owner (e.g. "safepay", "payfast"). Unset = card payment not open. */
export function cardGateway(): string | null {
  const g = process.env.NEXT_PUBLIC_CARD_GATEWAY?.trim().toLowerCase();
  return g ? g : null;
}

export function cardGatewayReady(): boolean {
  return cardGateway() !== null;
}

/**
 * Offer state for a Pakfon Store product's structured data. Until card payment is connected no
 * order can be completed, so no Offer is claimed; after that, in stock or out of stock.
 */
export function storeOfferState(
  available: boolean,
  gatewayReady: boolean = cardGatewayReady(),
): "in_stock" | "out_of_stock" | "not_orderable" {
  if (!gatewayReady) return "not_orderable";
  return available ? "in_stock" : "out_of_stock";
}
