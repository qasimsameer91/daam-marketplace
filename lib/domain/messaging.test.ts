import { describe, expect, it } from "vitest";
import {
  hasPaymentKeyword,
  messagingErrorFromDb,
  otherPartyId,
  safeInternalHref,
  unreadFor,
  viewerRole,
} from "./messaging";

const c = { buyer_id: "b", seller_id: "s", buyer_unread: 2, seller_unread: 5 };

describe("participants", () => {
  it("finds the viewer's role and the other party", () => {
    expect(viewerRole(c, "b")).toBe("buyer");
    expect(viewerRole(c, "s")).toBe("seller");
    expect(viewerRole(c, "x")).toBeNull();
    expect(otherPartyId(c, "b")).toBe("s");
    expect(otherPartyId(c, "s")).toBe("b");
  });
  it("reads the viewer's own unread count only", () => {
    expect(unreadFor(c, "b")).toBe(2);
    expect(unreadFor(c, "s")).toBe(5);
    expect(unreadFor(c, "x")).toBe(0);
    expect(unreadFor({ ...c, buyer_unread: null }, "b")).toBe(0);
  });
});

describe("hasPaymentKeyword", () => {
  it("catches advance/token payment requests in English and Urdu", () => {
    expect(hasPaymentKeyword("Send token money on Easypaisa")).toBe(true);
    expect(hasPaymentKeyword("JazzCash advance please")).toBe(true);
    expect(hasPaymentKeyword("پیشگی رقم بھیجیں")).toBe(true);
    expect(hasPaymentKeyword("Can we meet at Hafeez Centre?")).toBe(false);
  });
});

describe("safeInternalHref", () => {
  it("allows relative app paths only", () => {
    expect(safeInternalHref("/messages/abc")).toBe("/messages/abc");
    expect(safeInternalHref("//evil.example")).toBe("/notifications");
    expect(safeInternalHref("https://evil.example")).toBe("/notifications");
    expect(safeInternalHref("javascript:alert(1)")).toBe("/notifications");
    expect(safeInternalHref("/\\evil.example")).toBe("/notifications");
    expect(safeInternalHref(null)).toBe("/notifications");
  });
});

describe("messagingErrorFromDb", () => {
  it("maps database errors to stable codes", () => {
    expect(messagingErrorFromDb("rate_limited")).toBe("rate_limited");
    expect(messagingErrorFromDb("own_listing")).toBe("own_listing");
    expect(messagingErrorFromDb("not_signed_in")).toBe("signed_out");
    expect(messagingErrorFromDb("new row violates row-level security policy")).toBe("not_allowed");
    expect(messagingErrorFromDb("boom")).toBe("failed");
  });
});
