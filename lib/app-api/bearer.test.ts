import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { NextRequest } from "next/server";
import { bearerToken } from "./bearer";

const req = (auth?: string) =>
  new NextRequest("https://pakfon.com/api/app/v1/me/listings", {
    method: "POST",
    headers: auth ? { authorization: auth } : {},
  });

describe("bearerToken", () => {
  it("reads a JWT from the Authorization header", () => {
    expect(bearerToken(req("Bearer aaa.bbb.ccc"))).toBe("aaa.bbb.ccc");
  });
  it("rejects a missing, malformed or non-bearer header", () => {
    expect(bearerToken(req())).toBeNull();
    expect(bearerToken(req("Basic aaa.bbb.ccc"))).toBeNull();
    expect(bearerToken(req("Bearer not-a-jwt"))).toBeNull();
    expect(bearerToken(req("Bearer aaa.bbb.ccc extra"))).toBeNull();
  });
});
