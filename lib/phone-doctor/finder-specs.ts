/**
 * Phone finder: reads the numbers the buyer finder needs out of the Daam Store spec text
 * (copied as listed from product pages, so the wording varies a lot). Every reader returns
 * `null` when it can't read a value; the finder then scores that part neutral and never
 * guesses. Pure functions, no catalogue data here.
 */

export interface FinderSpecs {
  /** Biggest rear camera in megapixels. */
  mainMp: number | null;
  /** Rear cameras of 5 MP or more ("50 MP + 8 MP + 2 MP" → 2). */
  rearCameras: number | null;
  frontMp: number | null;
  batteryMah: number | null;
  /** Real RAM in GB (extended / virtual RAM is not counted). */
  ramGb: number | null;
  /** Screen size in inches. */
  displayInches: number | null;
  refreshHz: number | null;
  panel: "oled" | "lcd" | null;
  weightG: number | null;
  /** 1 (entry) … 5 (flagship), from the chipset name. Null when the chipset is unknown. */
  chipTier: number | null;
  chipset: string | null;
}

const num = (s: string) => Number(s.replace(/,/g, ""));

/**
 * "108 MP + 2 MP" → { main: 108, count: 1 }. `count` is the number of rear cameras of 5 MP or more
 * (tiny 2 MP / 0.08 MP helper lenses don't count). Text without "MP" ("QVGA", "Yes") → null.
 */
export function parseRearCamera(text: string | undefined): { main: number; count: number } | null {
  if (!text || !/mp/i.test(text)) return null;
  const values: number[] = [];
  // Only the first number of each "+" part is a camera ("Wide angle: 50MP; f/1.8" → 50).
  for (const part of text.split("+")) {
    const m = part.match(/(\d+(?:\.\d+)?)/);
    if (!m) continue;
    const value = Number(m[1]);
    if (value > 0 && value <= 400) values.push(value);
  }
  if (values.length === 0) return null;
  return { main: Math.max(...values), count: values.filter((v) => v >= 5).length };
}

/** "18 MP" → 18. */
export function parseFrontCamera(text: string | undefined): number | null {
  if (!text) return null;
  const m = text.match(/(\d+(?:\.\d+)?)\s*mp/i);
  if (!m) return null;
  const value = Number(m[1]);
  return value > 0 && value <= 200 ? value : null;
}

/** "Lithium-ion 5850mAh (rated), 6,000 mAh (typical)" → 6000. */
export function parseBattery(text: string | undefined): number | null {
  if (!text) return null;
  const values = [...text.matchAll(/(\d[\d,]*(?:\.\d+)?)\s*mah/gi)]
    .map((m) => num(m[1]!))
    .filter((v) => v >= 300 && v <= 20000);
  return values.length ? Math.max(...values) : null;
}

/**
 * Real RAM: "16GB (8GB + 8GB Extended)" → 8, "6GB+12GB Extendable" → 6, "8/12 GB" → 8 (the smaller
 * version, so we never promise more than the cheapest one has), "4 MB" → 0 (basic phone).
 */
export function parseRam(text: string | undefined): number | null {
  if (!text) return null;
  const t = text.toLowerCase();
  if (/^\s*\d+(?:\.\d+)?\s*mb\b/.test(t)) return 0;
  const inParens = t.match(/\(\s*(\d+(?:\.\d+)?)\s*(?:gb)?\s*\+/);
  const extended = /extend|expand|dynamic|virtual|fusion|upto|up to/.test(t);
  let value: number | null = null;
  if (inParens && extended) value = Number(inParens[1]);
  else {
    const first = t.match(/(\d+(?:\.\d+)?)/);
    value = first ? Number(first[1]) : null;
  }
  if (value === null || !Number.isFinite(value) || value <= 0 || value > 24) return null;
  return value;
}

/** Screen size, refresh rate and panel type from the display text. */
export function parseDisplay(text: string | undefined): {
  inches: number | null;
  refreshHz: number | null;
  panel: "oled" | "lcd" | null;
} {
  if (!text) return { inches: null, refreshHz: null, panel: null };
  const t = text.toLowerCase();
  // The size is the first number ("6.67, AMOLED", "4.96-inch"); "6.1cm(2.4)" means 2.4 inches.
  const cm = t.match(/cm\s*\(\s*(\d+(?:\.\d+)?)/);
  const first = t.match(/\d+(?:\.\d+)?/);
  let inches: number | null = cm ? Number(cm[1]) : first ? Number(first[0]) : null;
  if (inches !== null && (inches < 1 || inches > 10)) inches = null;
  const hz = t.match(/(\d{2,3})\s*hz/);
  const refreshHz = hz ? Number(hz[1]) : null;
  const panel = /amoled|oled|pled|ltpo|retina xdr|super retina/.test(t)
    ? "oled"
    : /lcd|ips|tft|pls/.test(t)
      ? "lcd"
      : null;
  return {
    inches,
    refreshHz: refreshHz && refreshHz >= 30 && refreshHz <= 240 ? refreshHz : null,
    panel,
  };
}

/** "205 g (7.23 oz)" → 205. */
export function parseWeight(text: string | undefined): number | null {
  if (!text) return null;
  const m = text.match(/(\d+(?:\.\d+)?)\s*g\b/i);
  if (!m) return null;
  const value = Number(m[1]);
  return value >= 40 && value <= 400 ? value : null;
}

/**
 * Chipset tier from the chipset name: a fixed, readable rule table (no guessing from price).
 * 5 flagship, 4 upper mid, 3 mid, 2 lower mid, 1 entry. Unknown or generic ("Octa Core") → null.
 */
export function chipTier(text: string | undefined): number | null {
  if (!text) return null;
  const t = text.toLowerCase().replace(/®|™/g, "").replace(/\s+/g, " ");
  const rules: [RegExp, number][] = [
    [/apple a(1[5-9]|2\d)\b/, 5],
    [/snapdragon ?8 ?(\+|s)? ?(gen|elite)|snapdragon 8\d\d\b|sm8\d{3}/, 5],
    [/dimensity 9\d{3}|\bd9\d{3}\b/, 5],
    [/exynos 2\d{3}|tensor/, 5],
    [/apple a1[2-4]\b/, 4],
    [/snapdragon ?7 ?(\+|s)? ?gen|snapdragon 7[7-8]\d/, 4],
    [/dimensity 8\d{3}|\bd8\d{3}\b/, 4],
    [/dimensity 7\d{3}|\bd7\d{3}\b/, 3],
    [/snapdragon ?6 ?s?( 4g)? ?gen|snapdragon ?6[89]\d|snapdragon ?7[0-6]\d/, 3],
    [/exynos 1[0-9]80/, 3],
    [/helio g?(99|100|200)\b|\bg(99|100) ?ult/, 3],
    [/unisoc t8\d{3}/, 3],
    [/dimensity 6\d{3}|\bd6\d{3}\b/, 2],
    [/helio g(8\d|9[0-6])|\bg8\d ?ult/, 2],
    [/snapdragon ?4 ?s? ?gen|snapdragon ?6[0-8]\d/, 2],
    [/(unisoc )?t7\d{3}|tiger t6\d\d|unisoc t6\d\d|t760|t7\d\d\b/, 2],
    [/exynos (8|9)\d{2,3}|exynos 1[0-9][0-7]0/, 2],
    [
      /helio (g[1-7]\d|a\d\d|p\d\d)|unisoc sc\d|unisoc 98\d\d|\bsc98\d\d|snapdragon 4\d\d|mt67\d\d/,
      1,
    ],
  ];
  for (const [re, tier] of rules) if (re.test(t)) return tier;
  return null;
}

/**
 * Basic (feature) phones are left out of the finder: a small screen, a small battery, RAM in MB or
 * a non-smartphone OS.
 */
export function isBasicPhone(
  specs: { os?: string } | undefined,
  read: Pick<FinderSpecs, "displayInches" | "batteryMah" | "ramGb">,
): boolean {
  if (read.displayInches !== null && read.displayInches < 4) return true;
  if (read.batteryMah !== null && read.batteryMah < 2500) return true;
  if (read.ramGb === 0) return true;
  return /proprietary|kai ?os|\bs30\b|series 30|mocor/i.test(specs?.os ?? "");
}

/** "Infinix Note 60 Pro (8GB-256GB)" → "Infinix Note 60 Pro"; "Nokia 125 (2024)" stays. */
export function baseModelName(name: string): string {
  return name.replace(/\s*\([^)]*\d\s*(gb|tb)[^)]*\)\s*$/i, "").trim();
}

export function readFinderSpecs(
  specs:
    | {
        os?: string;
        chipset?: string;
        ram?: string;
        display?: string;
        main_camera?: string;
        front_camera?: string;
        battery?: string;
        weight?: string;
      }
    | undefined,
): FinderSpecs {
  const rear = parseRearCamera(specs?.main_camera);
  const display = parseDisplay(specs?.display);
  return {
    mainMp: rear?.main ?? null,
    rearCameras: rear?.count ?? null,
    frontMp: parseFrontCamera(specs?.front_camera),
    batteryMah: parseBattery(specs?.battery),
    ramGb: parseRam(specs?.ram),
    displayInches: display.inches,
    refreshHz: display.refreshHz,
    panel: display.panel,
    weightG: parseWeight(specs?.weight),
    chipTier: chipTier(specs?.chipset),
    chipset: specs?.chipset?.trim() || null,
  };
}
