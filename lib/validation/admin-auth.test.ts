import { describe, expect, it } from "vitest";
import {
  adminNewPasswordSchema,
  adminSignInSchema,
  adminSignUpSchema,
  formFields,
} from "./admin-auth";

describe("admin auth schemas", () => {
  it("normalises email and checks locale", () => {
    const parsed = adminSignInSchema.parse({
      locale: "ur",
      email: " Me@Example.COM ",
      password: "x",
    });
    expect(parsed.email).toBe("me@example.com");
    expect(
      adminSignInSchema.safeParse({ locale: "fr", email: "a@b.co", password: "x" }).success,
    ).toBe(false);
  });

  it("requires 8+ characters for a new admin password", () => {
    expect(
      adminSignUpSchema.safeParse({ locale: "en", email: "a@b.co", password: "short" }).success,
    ).toBe(false);
    expect(
      adminSignUpSchema.safeParse({ locale: "en", email: "a@b.co", password: "long enough" })
        .success,
    ).toBe(true);
  });

  it("requires the confirmation to match", () => {
    expect(
      adminNewPasswordSchema.safeParse({ locale: "en", password: "abcdefgh", confirm: "abcdefgX" })
        .success,
    ).toBe(false);
    expect(
      adminNewPasswordSchema.safeParse({ locale: "en", password: "abcdefgh", confirm: "abcdefgh" })
        .success,
    ).toBe(true);
  });

  it("formFields keeps only named string fields", () => {
    const form = new FormData();
    form.set("email", "a@b.co");
    form.set("file", new Blob(["x"]));
    form.set("extra", "nope");
    expect(formFields(form, ["email", "file", "missing"])).toEqual({ email: "a@b.co" });
  });
});
