import { createDecipheriv } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { alfalahConfig, handshake, handshakeFields, orderStatus, requestHash, ssoFields } =
  await import("./alfalah");

const env = {
  ALFALAH_MERCHANT_ID: "1234",
  ALFALAH_STORE_ID: "000111",
  ALFALAH_MERCHANT_HASH: "hash==",
  ALFALAH_MERCHANT_USERNAME: "user",
  ALFALAH_MERCHANT_PASSWORD: "pass",
  ALFALAH_KEY1: "abcdefghijklmnop",
  ALFALAH_KEY2: "1234567890123456",
} as unknown as NodeJS.ProcessEnv;

describe("alfalahConfig", () => {
  it("stays off until every value is set, and defaults to sandbox", () => {
    expect(alfalahConfig({} as NodeJS.ProcessEnv)).toBeNull();
    expect(alfalahConfig({ ...env, ALFALAH_KEY1: "short" })).toBeNull();
    expect(alfalahConfig(env)?.host).toBe("https://sandbox.bankalfalah.com");
    expect(alfalahConfig({ ...env, ALFALAH_ENV: "live" })?.host).toBe(
      "https://payments.bankalfalah.com",
    );
  });
});

describe("requestHash", () => {
  it("is AES-128-CBC of k=v&k=v with key1/key2, base64", () => {
    const h = requestHash(
      [
        ["A", "1"],
        ["B", "two"],
      ],
      env.ALFALAH_KEY1!,
      env.ALFALAH_KEY2!,
    );
    const d = createDecipheriv(
      "aes-128-cbc",
      Buffer.from(env.ALFALAH_KEY1!),
      Buffer.from(env.ALFALAH_KEY2!),
    );
    expect(Buffer.concat([d.update(Buffer.from(h, "base64")), d.final()]).toString()).toBe(
      "A=1&B=two",
    );
  });
});

describe("handshake + sso fields", () => {
  const cfg = alfalahConfig(env)!;
  it("signs the handshake and puts the hash last", () => {
    const f = handshakeFields(cfg, "DAAM-1", "https://x/return");
    expect(f.map(([k]) => k)).toEqual([
      "HS_ChannelId",
      "HS_IsRedirectionRequest",
      "HS_MerchantId",
      "HS_StoreId",
      "HS_ReturnURL",
      "HS_MerchantHash",
      "HS_MerchantUsername",
      "HS_MerchantPassword",
      "HS_TransactionReferenceNumber",
      "HS_RequestHash",
    ]);
  });
  it("asks for a card payment in PKR with a whole amount", () => {
    const f = Object.fromEntries(ssoFields(cfg, "tok", "DAAM-1", 398495, "https://x/return"));
    expect(f).toMatchObject({
      TransactionTypeId: "3",
      Currency: "PKR",
      TransactionAmount: "398495",
      AuthToken: "tok",
    });
    expect(f.RequestHash).toBeTruthy();
  });
  it("reads the AuthToken and refuses a failed handshake", async () => {
    const ok = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ success: "true", AuthToken: "tok" })));
    await expect(handshake(cfg, "DAAM-1", "https://x/r", ok)).resolves.toBe("tok");
    expect(ok.mock.calls[0]![0]).toBe("https://sandbox.bankalfalah.com/HS/HS/HS");
    const bad = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: "false" })));
    await expect(handshake(cfg, "DAAM-1", "https://x/r", bad)).rejects.toThrow();
  });
});

describe("orderStatus", () => {
  const cfg = alfalahConfig(env)!;
  const reply = (body: unknown) => vi.fn().mockResolvedValue(new Response(JSON.stringify(body)));
  it("is paid only when the bank says Paid for the same amount", async () => {
    await expect(
      orderStatus(
        cfg,
        "DAAM-1",
        100,
        reply(JSON.stringify({ TransactionStatus: "Paid", TransactionAmount: "100" })),
      ),
    ).resolves.toBe("paid");
    await expect(
      orderStatus(
        cfg,
        "DAAM-1",
        100,
        reply({ TransactionStatus: "Paid", TransactionAmount: "90" }),
      ),
    ).resolves.toBe("failed");
    await expect(
      orderStatus(cfg, "DAAM-1", 100, reply({ TransactionStatus: "Failed" })),
    ).resolves.toBe("failed");
    await expect(
      orderStatus(cfg, "DAAM-1", 100, reply({ TransactionStatus: "Initiated" })),
    ).resolves.toBe("pending");
  });
});
