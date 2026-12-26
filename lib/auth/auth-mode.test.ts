import { afterEach, describe, expect, it, vi } from "vitest";
import { getAuthMode, isRealAuth, isRealAuthMode, resolveAuthMode } from "./auth-mode";

const URL = "https://example.supabase.co";
const KEY = "anon-key";

describe("resolveAuthMode", () => {
  it("is demo by default", () => {
    expect(resolveAuthMode({})).toBe("demo");
    expect(resolveAuthMode({ url: URL, anonKey: KEY })).toBe("demo");
  });

  it("is real only for exactly 'real' with Supabase configured", () => {
    expect(resolveAuthMode({ mode: "real", url: URL, anonKey: KEY })).toBe("real");
    expect(resolveAuthMode({ mode: "real", url: URL })).toBe("demo");
    expect(resolveAuthMode({ mode: "real", anonKey: KEY })).toBe("demo");
    expect(resolveAuthMode({ mode: "real", url: "", anonKey: "" })).toBe("demo");
  });

  it("ignores near-misses", () => {
    for (const mode of ["REAL", "Real", " real", "real ", "on", "true", "1", "demo"]) {
      expect(resolveAuthMode({ mode, url: URL, anonKey: KEY })).toBe("demo");
    }
  });
});

describe("getAuthMode (env)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("reads NEXT_PUBLIC_AUTH_MODE and the public Supabase settings", () => {
    vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", URL);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", KEY);
    expect(getAuthMode()).toBe("demo");
    expect(isRealAuth()).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_AUTH_MODE", "real");
    expect(getAuthMode()).toBe("real");
    expect(isRealAuth()).toBe(true);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    expect(getAuthMode()).toBe("demo");
  });
});

describe("isRealAuthMode", () => {
  it("is on only for exactly NEXT_PUBLIC_AUTH_MODE=real", () => {
    expect(isRealAuthMode("real")).toBe(true);
    expect(isRealAuthMode(" Real ")).toBe(false);
    expect(isRealAuthMode("")).toBe(false);
    expect(isRealAuthMode("preview")).toBe(false);
  });
});
