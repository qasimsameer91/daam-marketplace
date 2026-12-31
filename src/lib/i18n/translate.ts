/**
 * Tiny translator for the app's en/ur JSON strings. Keys are dot paths ("pta.status.non_pta");
 * `{name}` placeholders are replaced from `vars`. Pure: no React, unit-tested.
 */
import en from "./en.json";
import ur from "./ur.json";

export const LOCALES = ["en", "ur"] as const;
export type Locale = (typeof LOCALES)[number];
export type Messages = typeof en;
export const MESSAGES: Record<Locale, unknown> = { en, ur };

export function isLocale(v: unknown): v is Locale {
  return v === "en" || v === "ur";
}

export function isRtl(locale: Locale): boolean {
  return locale === "ur";
}

function lookup(dict: unknown, key: string): string | undefined {
  let node: unknown = dict;
  for (const part of key.split(".")) {
    if (node === null || typeof node !== "object") return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : undefined;
}

export type Vars = Record<string, string | number>;

export function interpolate(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (m, name: string) =>
    Object.hasOwn(vars, name) ? String(vars[name]) : m,
  );
}

/** Translate `key`; falls back to English, then to the key itself (never crashes the UI). */
export function translate(locale: Locale, key: string, vars?: Vars): string {
  const value = lookup(MESSAGES[locale], key) ?? lookup(MESSAGES.en, key);
  return interpolate(value ?? key, vars);
}

/** True when the key exists in the locale (used for optional labels such as spec keys). */
export function hasKey(locale: Locale, key: string): boolean {
  return lookup(MESSAGES[locale], key) !== undefined;
}

/** All leaf keys of a message tree, for parity tests. */
export function leafKeys(dict: unknown, prefix = ""): string[] {
  if (dict === null || typeof dict !== "object") return [prefix];
  return Object.entries(dict as Record<string, unknown>).flatMap(([k, v]) =>
    leafKeys(v, prefix ? `${prefix}.${k}` : k),
  );
}

export function placeholders(s: string): string[] {
  return [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!).sort();
}
