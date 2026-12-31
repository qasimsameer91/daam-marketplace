import { describe, expect, it } from "vitest";
import { MESSAGE_MAX_LENGTH, sendMessageSchema, startConversationSchema } from "./messaging";

const id = "40000000-0000-4000-8000-000000000001";

describe("sendMessageSchema", () => {
  it("trims and accepts a normal message", () => {
    const parsed = sendMessageSchema.safeParse({ conversationId: id, body: "  Salam!  " });
    expect(parsed.success && parsed.data.body).toBe("Salam!");
  });
  it("rejects empty or whitespace-only messages", () => {
    expect(sendMessageSchema.safeParse({ conversationId: id, body: "   " }).success).toBe(false);
  });
  it("rejects messages over the limit", () => {
    const body = "a".repeat(MESSAGE_MAX_LENGTH + 1);
    expect(sendMessageSchema.safeParse({ conversationId: id, body }).success).toBe(false);
  });
  it("rejects a non-uuid conversation id", () => {
    expect(sendMessageSchema.safeParse({ conversationId: "hafeez", body: "hi" }).success).toBe(
      false,
    );
  });
});

describe("startConversationSchema", () => {
  it("rejects sample listing ids", () => {
    expect(startConversationSchema.safeParse({ listingId: "mock-5" }).success).toBe(false);
    expect(startConversationSchema.safeParse({ listingId: id }).success).toBe(true);
  });
});
