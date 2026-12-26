// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  decryptImei,
  encryptImei,
  fromByteaHex,
  hashImei,
  loadImeiKeys,
  sealImei,
  toByteaHex,
} from "./imei";

const KEY_B64 = Buffer.alloc(32, 7).toString("base64");
const PEPPER = "test-pepper-that-is-long-enough";
const IMEI = "490154203237518";
const keys = loadImeiKeys({ IMEI_ENC_KEY: KEY_B64, IMEI_HASH_PEPPER: PEPPER })!;

describe("loadImeiKeys", () => {
  it("accepts a 32-byte base64 or hex key and a pepper of 16+ characters", () => {
    expect(keys.encKey).toHaveLength(32);
    expect(
      loadImeiKeys({ IMEI_ENC_KEY: "ab".repeat(32), IMEI_HASH_PEPPER: PEPPER })?.encKey,
    ).toHaveLength(32);
  });
  it("returns null for missing or malformed values", () => {
    expect(loadImeiKeys({})).toBeNull();
    expect(loadImeiKeys({ IMEI_ENC_KEY: KEY_B64 })).toBeNull();
    expect(loadImeiKeys({ IMEI_ENC_KEY: KEY_B64, IMEI_HASH_PEPPER: "short" })).toBeNull();
    expect(
      loadImeiKeys({
        IMEI_ENC_KEY: Buffer.alloc(16).toString("base64"),
        IMEI_HASH_PEPPER: PEPPER,
      }),
    ).toBeNull();
  });
});

describe("IMEI encryption", () => {
  it("round-trips and normalises spaces/dashes", () => {
    const sealed = encryptImei("49-015420 3237518", keys);
    expect(decryptImei(sealed, keys)).toBe(IMEI);
  });
  it("uses a fresh IV, so the same IMEI never encrypts the same way twice", () => {
    expect(encryptImei(IMEI, keys).equals(encryptImei(IMEI, keys))).toBe(false);
  });
  it("never contains the plain digits and rejects tampering or a wrong key", () => {
    const sealed = encryptImei(IMEI, keys);
    expect(sealed.toString("latin1")).not.toContain(IMEI);
    expect(toByteaHex(sealed)).not.toContain(Buffer.from(IMEI).toString("hex"));
    const tampered = Buffer.from(sealed);
    tampered[tampered.length - 1]! ^= 1;
    expect(() => decryptImei(tampered, keys)).toThrow();
    const other = loadImeiKeys({
      IMEI_ENC_KEY: Buffer.alloc(32, 9).toString("base64"),
      IMEI_HASH_PEPPER: PEPPER,
    })!;
    expect(() => decryptImei(sealed, other)).toThrow();
  });
  it("refuses invalid IMEIs", () => {
    expect(() => encryptImei("490154203237519", keys)).toThrow(RangeError);
    expect(() => hashImei("123", keys)).toThrow(RangeError);
  });
});

describe("IMEI hash", () => {
  it("is deterministic per pepper and hides the digits", () => {
    const hash = hashImei(IMEI, keys);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hashImei("4901 5420 3237 518", keys)).toBe(hash);
    expect(hashImei(IMEI, { pepper: Buffer.from("another-pepper-value") })).not.toBe(hash);
  });
});

describe("sealImei / bytea", () => {
  it("returns bytea hex, hash and last 4 only", () => {
    const sealed = sealImei(IMEI, keys);
    expect(sealed.enc.startsWith("\\x")).toBe(true);
    expect(decryptImei(fromByteaHex(sealed.enc), keys)).toBe(IMEI);
    expect(sealed.last4).toBe("7518");
    expect(JSON.stringify(sealed)).not.toContain(IMEI);
  });
});
