import "server-only";
import { createCipheriv } from "node:crypto";

/**
 * Bank Alfalah "Alfa Payment Gateway" (APG), page-redirection flow, per the APG Merchant
 * Integration Guide v1.1:
 *   1. Handshake (server to server): POST {host}/HS/HS/HS with the merchant credentials and a
 *      RequestHash. Bank Alfalah answers with an AuthToken.
 *   2. SSO (browser): the buyer's browser POSTs the order + AuthToken to {host}/SSO/SSO/SSO
 *      and types the card on Bank Alfalah's own page. TransactionTypeId 3 = card.
 *   3. Return: Bank Alfalah sends the buyer back to our ReturnURL with ?O=<order ref>. We never
 *      trust that redirect: we ask {host}/HS/api/IPN/OrderStatus/{merchant}/{store}/{order}.
 * RequestHash = base64(AES-128-CBC(key1, iv=key2, PKCS7) of "k1=v1&k2=v2&..." in field order).
 * Everything stays off until every ALFALAH_* value below is set (from the bank's merchant portal).
 */

export interface AlfalahConfig {
  host: string;
  merchantId: string;
  storeId: string;
  merchantHash: string;
  username: string;
  password: string;
  key1: string;
  key2: string;
  channelId: string;
}

export const ALFALAH_HOSTS = {
  sandbox: "https://sandbox.bankalfalah.com",
  live: "https://payments.bankalfalah.com",
} as const;

export const ALFALAH_CARD = "3";

export function alfalahConfig(env: NodeJS.ProcessEnv = process.env): AlfalahConfig | null {
  const v = {
    merchantId: env.ALFALAH_MERCHANT_ID,
    storeId: env.ALFALAH_STORE_ID,
    merchantHash: env.ALFALAH_MERCHANT_HASH,
    username: env.ALFALAH_MERCHANT_USERNAME,
    password: env.ALFALAH_MERCHANT_PASSWORD,
    key1: env.ALFALAH_KEY1,
    key2: env.ALFALAH_KEY2,
  };
  if (Object.values(v).some((x) => !x?.trim())) return null;
  if (v.key1!.length !== 16 || v.key2!.length !== 16) return null;
  const live = env.ALFALAH_ENV?.trim().toLowerCase() === "live";
  return {
    host: live ? ALFALAH_HOSTS.live : ALFALAH_HOSTS.sandbox,
    merchantId: v.merchantId!.trim(),
    storeId: v.storeId!.trim(),
    merchantHash: v.merchantHash!.trim(),
    username: v.username!.trim(),
    password: v.password!,
    key1: v.key1!,
    key2: v.key2!,
    channelId: env.ALFALAH_CHANNEL_ID?.trim() || "1001",
  };
}

/** "k1=v1&k2=v2..." in the given order, then AES-128-CBC (key1, iv key2), base64. */
export function requestHash(fields: [string, string][], key1: string, key2: string): string {
  const plain = fields.map(([k, v]) => `${k}=${v}`).join("&");
  const cipher = createCipheriv(
    "aes-128-cbc",
    Buffer.from(key1, "utf8"),
    Buffer.from(key2, "utf8"),
  );
  return Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]).toString("base64");
}

export function handshakeFields(
  cfg: AlfalahConfig,
  orderRef: string,
  returnUrl: string,
): [string, string][] {
  const fields: [string, string][] = [
    ["HS_ChannelId", cfg.channelId],
    ["HS_IsRedirectionRequest", "0"],
    ["HS_MerchantId", cfg.merchantId],
    ["HS_StoreId", cfg.storeId],
    ["HS_ReturnURL", returnUrl],
    ["HS_MerchantHash", cfg.merchantHash],
    ["HS_MerchantUsername", cfg.username],
    ["HS_MerchantPassword", cfg.password],
    ["HS_TransactionReferenceNumber", orderRef],
  ];
  return [...fields, ["HS_RequestHash", requestHash(fields, cfg.key1, cfg.key2)]];
}

export async function handshake(
  cfg: AlfalahConfig,
  orderRef: string,
  returnUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  const res = await fetchImpl(`${cfg.host}/HS/HS/HS`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(handshakeFields(cfg, orderRef, returnUrl)).toString(),
    cache: "no-store",
  });
  const text = await res.text();
  let data: { success?: string | boolean; AuthToken?: string } = {};
  try {
    data = JSON.parse(text);
  } catch {
    /* not JSON */
  }
  if (!res.ok || String(data.success) !== "true" || !data.AuthToken) {
    throw new Error(`Alfalah handshake failed (${res.status})`);
  }
  return data.AuthToken;
}

/** Fields the buyer's browser POSTs to {host}/SSO/SSO/SSO (card payment). */
export function ssoFields(
  cfg: AlfalahConfig,
  authToken: string,
  orderRef: string,
  amountPkr: number,
  returnUrl: string,
): [string, string][] {
  const fields: [string, string][] = [
    ["AuthToken", authToken],
    ["ChannelId", cfg.channelId],
    ["Currency", "PKR"],
    ["IsBIN", "0"],
    ["ReturnURL", returnUrl],
    ["MerchantId", cfg.merchantId],
    ["StoreId", cfg.storeId],
    ["MerchantHash", cfg.merchantHash],
    ["MerchantUsername", cfg.username],
    ["MerchantPassword", cfg.password],
    ["TransactionTypeId", ALFALAH_CARD],
    ["TransactionReferenceNumber", orderRef],
    ["TransactionAmount", String(Math.round(amountPkr))],
  ];
  return [["RequestHash", requestHash(fields, cfg.key1, cfg.key2)], ...fields];
}

export type AlfalahStatus = "paid" | "failed" | "pending";

/** Ask Bank Alfalah how an order stands. Only "Paid" counts as paid; the amount must match. */
export async function orderStatus(
  cfg: AlfalahConfig,
  orderRef: string,
  expectedPkr: number,
  fetchImpl: typeof fetch = fetch,
): Promise<AlfalahStatus> {
  const url = `${cfg.host}/HS/api/IPN/OrderStatus/${encodeURIComponent(cfg.merchantId)}/${encodeURIComponent(cfg.storeId)}/${encodeURIComponent(orderRef)}`;
  const res = await fetchImpl(url, { cache: "no-store" });
  if (!res.ok) return "pending";
  let body: unknown = await res.text();
  // The API answers with JSON, sometimes JSON inside a JSON string.
  for (let i = 0; i < 2 && typeof body === "string"; i++) {
    try {
      body = JSON.parse(body);
    } catch {
      break;
    }
  }
  if (!body || typeof body !== "object") return "pending";
  const b = body as { TransactionStatus?: string; TransactionAmount?: string | number };
  const status = String(b.TransactionStatus ?? "").toLowerCase();
  if (status === "paid") {
    const amount = Number(b.TransactionAmount);
    return Number.isFinite(amount) && Math.round(amount) === Math.round(expectedPkr)
      ? "paid"
      : "failed";
  }
  if (["failed", "declined", "cancelled", "canceled", "rejected"].includes(status)) return "failed";
  return "pending";
}
