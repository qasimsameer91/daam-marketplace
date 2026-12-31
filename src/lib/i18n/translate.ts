/**
 * Tiny translator for the app's en/ur JSON strings. Keys are dot paths ("pta.status.non_pta");
 * `{name}` placeholders are replaced from `vars`. Pure: no React, unit-tested.
 */
import en from "./en.json";
import ur from "./ur.json";
import webEn from "./web.en.json";
import webUr from "./web.ur.json";

export const LOCALES = ["en", "ur"] as const;
export type Locale = (typeof LOCALES)[number];
export type Messages = typeof en;
/** App strings, plus the website's own copy under `w.<Namespace>` (scripts/sync-web-messages.py). */
export const MESSAGES: Record<Locale, unknown> = { en: { ...en, w: webEn }, ur: { ...ur, w: webUr } };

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

const grouping = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** Index of the brace that closes the one opened at `open`. */
function closing(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === "{") depth++;
    else if (s[i] === "}" && --depth === 0) return i;
  }
  return -1;
}

/** ICU `{count, plural, =0 {…} one {# x} other {# xs}}` (the website's next-intl messages). */
function plurals(template: string, vars: Vars): string {
  const re = /\{(\w+),\s*plural,/g;
  let out = "";
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(template))) {
    const end = closing(template, m.index);
    if (end < 0) break;
    const n = Number(vars[m[1]!] ?? 0);
    const body = template.slice(m.index + m[0].length, end);
    const cases = new Map<string, string>();
    const caseRe = /\s*(=\d+|zero|one|two|few|many|other)\s*\{/g;
    let c: RegExpExecArray | null;
    while ((c = caseRe.exec(body))) {
      const open = c.index + c[0].length - 1;
      const close = closing(body, open);
      if (close < 0) break;
      cases.set(c[1]!, body.slice(open + 1, close));
      caseRe.lastIndex = close + 1;
    }
    const pick = cases.get(`=${n}`) ?? (n === 1 ? cases.get("one") : undefined) ?? cases.get("other") ?? "";
    out += template.slice(last, m.index) + pick.replace(/#/g, grouping.format(n));
    last = end + 1;
    re.lastIndex = end + 1;
  }
  return out + template.slice(last);
}

export function interpolate(template: string, vars?: Vars): string {
  if (!vars) return template;
  const t = template.includes("plural,") ? plurals(template, vars) : template;
  return t.replace(/\{(\w+)\}/g, (m, name: string) =>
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
