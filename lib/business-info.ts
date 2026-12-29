/**
 * Daam's business contact details, shown on the contact page and checked by the card bank
 * during merchant review. The owner fills these in; an empty value shows as "to be added".
 * Keep this to public business details only: no personal CNIC, bank or account numbers.
 */
export const BUSINESS_INFO = {
  /** Registered business or trading name. */
  name: "Daam",
  /** Full postal address of the business. */
  address: "",
  /** Customer support phone or WhatsApp number. */
  phone: "",
  /** Customer support email. */
  email: "",
  /** Support hours, e.g. "Mon to Sat, 10 AM to 7 PM". */
  hours: "",
} as const;
