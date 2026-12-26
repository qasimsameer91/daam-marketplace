import { expect, it } from "vitest";
import { isRealAuthMode } from "./auth-mode";

it("is on only for NEXT_PUBLIC_AUTH_MODE=real", () => {
  expect(isRealAuthMode("real")).toBe(true);
  expect(isRealAuthMode(" Real ")).toBe(true);
  expect(isRealAuthMode(undefined)).toBe(false);
  expect(isRealAuthMode("")).toBe(false);
  expect(isRealAuthMode("preview")).toBe(false);
});
