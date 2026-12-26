import "server-only";
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";
import { imeiLast4, isValidImei, normalizeImei } from "@/lib/domain/imei";

/**
 * IMEI crypto (plan §11, CLAUDE.md). Full IMEIs are never stored in plain text, logged or sent
 * back to the client:
 * - `imei*_enc`: AES-256-GCM with `IMEI_ENC_KEY` (32 bytes, base64 or hex), stored as bytea
 *   `[version 0x01][iv 12][tag 16][ciphertext]`, bound to the purpose by AAD.
 * - `imei*_hash`: HMAC-SHA256 (hex) of the 15 digits with `IMEI_HASH_PEPPER` (its UTF-8 bytes),
 *   so duplicate / stolen checks compare hashes without decrypting.
 * - Only `imei_last4` is public.
 */

const VERSION = 0x01;
const AAD = Buffer.from("daam:listing-imei:v1", "utf8");
const IV_BYTES = 12;
const TAG_BYTES = 16;
const MIN_PEPPER_CHARS = 16;

export interface ImeiKeys {
  encKey: Buffer;
  pepper: Buffer;
}

function decodeKey(raw: string): Buffer | null {
  const value = raw.trim();
  if (/^[0-9a-f]{64}$/i.test(value)) return Buffer.from(value, "hex");
  if (/^[A-Za-z0-9+/_-]+={0,2}$/.test(value)) {
    const buf = Buffer.from(value.replace(/-/g, "+").replace(/_/g, "/"), "base64");
    if (buf.length === 32) return buf;
  }
  return null;
}

/** Keys from the environment, or null when either is missing or malformed (never throws). */
export function loadImeiKeys(
  env: Record<string, string | undefined> = process.env,
): ImeiKeys | null {
  const rawKey = env.IMEI_ENC_KEY;
  const rawPepper = env.IMEI_HASH_PEPPER?.trim();
  if (!rawKey || !rawPepper || rawPepper.length < MIN_PEPPER_CHARS) return null;
  const encKey = decodeKey(rawKey);
  if (!encKey) return null;
  return { encKey, pepper: Buffer.from(rawPepper, "utf8") };
}

function digitsOf(imei: string): string {
  if (!isValidImei(imei)) throw new RangeError("Invalid IMEI");
  return normalizeImei(imei);
}

export function encryptImei(imei: string, keys: ImeiKeys, iv: Buffer = randomBytes(IV_BYTES)) {
  const cipher = createCipheriv("aes-256-gcm", keys.encKey, iv);
  cipher.setAAD(AAD);
  const ciphertext = Buffer.concat([cipher.update(digitsOf(imei), "utf8"), cipher.final()]);
  return Buffer.concat([Buffer.from([VERSION]), iv, cipher.getAuthTag(), ciphertext]);
}

/** Server-side only (moderation tooling). Throws when the data was tampered with. */
export function decryptImei(sealed: Buffer, keys: ImeiKeys): string {
  if (sealed.length < 1 + IV_BYTES + TAG_BYTES + 1 || sealed[0] !== VERSION) {
    throw new Error("Unsupported IMEI ciphertext");
  }
  const iv = sealed.subarray(1, 1 + IV_BYTES);
  const tag = sealed.subarray(1 + IV_BYTES, 1 + IV_BYTES + TAG_BYTES);
  const decipher = createDecipheriv("aes-256-gcm", keys.encKey, iv);
  decipher.setAAD(AAD);
  decipher.setAuthTag(tag);
  return Buffer.concat([
    decipher.update(sealed.subarray(1 + IV_BYTES + TAG_BYTES)),
    decipher.final(),
  ]).toString("utf8");
}

/** Deterministic HMAC-SHA256 (hex) of the normalised digits. */
export function hashImei(imei: string, keys: Pick<ImeiKeys, "pepper">): string {
  return createHmac("sha256", keys.pepper).update(digitsOf(imei), "utf8").digest("hex");
}

/** Postgres bytea input (hex format) for PostgREST. */
export function toByteaHex(buf: Buffer): string {
  return `\\x${buf.toString("hex")}`;
}

/** Parse a bytea value as PostgREST returns it (`\x…`). */
export function fromByteaHex(value: string): Buffer {
  if (!value.startsWith("\\x")) throw new Error("Not a hex bytea value");
  return Buffer.from(value.slice(2), "hex");
}

export interface SealedImei {
  /** bytea hex for `listing_private.imei*_enc` */
  enc: string;
  /** hex HMAC for `listing_private.imei*_hash` */
  hash: string;
  last4: string;
}

export function sealImei(imei: string, keys: ImeiKeys): SealedImei {
  return {
    enc: toByteaHex(encryptImei(imei, keys)),
    hash: hashImei(imei, keys),
    last4: imeiLast4(imei),
  };
}
