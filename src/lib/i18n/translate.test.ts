import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import en from "./en.json";
import ur from "./ur.json";
import { interpolate, leafKeys, placeholders, translate } from "./translate";

function lookup(dict: unknown, key: string): unknown {
  return key
    .split(".")
    .reduce<unknown>(
      (n, p) => (n && typeof n === "object" ? (n as Record<string, unknown>)[p] : undefined),
      dict,
    );
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f: string) => {
    const p = path.join(dir, f);
    if (statSync(p).isDirectory()) return sourceFiles(p);
    return /\.tsx?$/.test(p) && !p.endsWith(".test.ts") ? [p] : [];
  });
}

describe("en/ur parity", () => {
  const enKeys = leafKeys(en).sort();
  const urKeys = leafKeys(ur).sort();

  it("both languages have exactly the same keys", () => {
    expect(urKeys).toEqual(enKeys);
  });

  it("no empty strings and the same {placeholders}", () => {
    for (const k of enKeys) {
      const a = lookup(en, k);
      const b = lookup(ur, k);
      expect(typeof a === "string" && a.trim().length > 0, `en ${k}`).toBe(true);
      expect(typeof b === "string" && b.trim().length > 0, `ur ${k}`).toBe(true);
      expect(placeholders(b as string), k).toEqual(placeholders(a as string));
    }
  });

  it('every literal t("…") key used in the app exists', () => {
    const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
    const missing: string[] = [];
    for (const file of sourceFiles(root)) {
      const text = readFileSync(file, "utf8");
      for (const m of text.matchAll(/\bt\(\s*"([a-zA-Z0-9_.]+)"/g)) {
        if (typeof lookup(en, m[1]!) !== "string")
          missing.push(`${path.relative(root, file)}: ${m[1]}`);
      }
    }
    expect(missing).toEqual([]);
  });
});

describe("translate", () => {
  it("interpolates and falls back to English, then the key", () => {
    expect(translate("en", "store.results", { count: 12 })).toBe("12 items");
    expect(translate("ur", "store.results", { count: 12 })).toContain("12");
    expect(translate("ur", "no.such.key")).toBe("no.such.key");
    expect(interpolate("{a} and {b}", { a: 1 })).toBe("1 and {b}");
  });
});
