/**
 * Spec rows for the laptop and PC part compare pages: which specs, in what order, which column
 * has the best value and whether the row differs. Pure functions over the store catalogues;
 * labels are added by the page (next-intl). Phones build their rows in the phone compare page.
 */
import type { StoreLaptop } from "@/lib/mock/daam-laptops";
import type { PartCategory, StorePart } from "@/lib/mock/daam-pc-parts";
import { bestIndexes, capacityGb, firstNumber, rowDiffers, unionSpecKeys } from "./compare";

export interface SpecRowData {
  key: string;
  /** One value per item; null when that item doesn't list it. */
  values: (string | null)[];
  /** Columns with the best value; empty when there is no clear best. */
  best: number[];
  /** The listed values aren't all the same. */
  diff: boolean;
}

export interface SpecGroupData {
  key: string;
  rows: SpecRowData[];
}

type Score = { score: (v: string | undefined) => number | null; prefer: "max" | "min" };

const MORE_GB: Score = { score: capacityGb, prefer: "max" };
const MORE: Score = { score: firstNumber, prefer: "max" };
const LESS: Score = { score: firstNumber, prefer: "min" };

function row(key: string, values: (string | null)[], score?: Score): SpecRowData {
  const best = score
    ? bestIndexes(
        values.map((v) => score.score(v ?? undefined)),
        score.prefer,
      )
    : [];
  return { key, values, best, diff: rowDiffers(values) };
}

const clean = (v: string | null | undefined) => (v && v.trim() ? v.trim() : null);

type LaptopKey = "processor" | "ram" | "storage" | "display" | "gpu" | "os" | "weight" | "colours";

/** Laptop rows in three groups; rows nobody lists are left out, and empty groups too. */
export const LAPTOP_COMPARE_GROUPS: { key: string; rows: LaptopKey[] }[] = [
  { key: "performance", rows: ["processor", "ram", "storage", "gpu"] },
  { key: "screen", rows: ["display"] },
  { key: "design", rows: ["os", "weight", "colours"] },
];

const LAPTOP_SCORES: Partial<Record<LaptopKey, Score>> = { ram: MORE_GB, storage: MORE_GB };

export function laptopCompareGroups(laptops: StoreLaptop[]): SpecGroupData[] {
  return LAPTOP_COMPARE_GROUPS.map((g) => ({
    key: g.key,
    rows: g.rows.flatMap((key) => {
      const values = laptops.map((l) =>
        key === "colours" ? clean(l.colours.join(", ")) : clean(l[key]),
      );
      return values.some((v) => v !== null) ? [row(key, values, LAPTOP_SCORES[key])] : [];
    }),
  })).filter((g) => g.rows.length > 0);
}

/** Most useful specs first for each part type; anything else a part lists follows. */
export const PART_ROW_ORDER: Record<PartCategory, string[]> = {
  gpu: ["gpu", "vram", "boost_clock", "power", "psu", "length", "outputs"],
  cpu: ["cores", "threads", "boost_clock", "socket", "cache", "packaging"],
  ram: ["type", "capacity", "speed", "latency", "form_factor", "profile", "lighting"],
  ssd: ["capacity", "interface", "read", "form_factor", "heatsink"],
  motherboard: ["socket", "chipset", "form_factor", "memory", "wifi"],
  psu: ["wattage", "efficiency", "modularity", "standard", "gpu_connector"],
  monitor: ["size", "resolution", "refresh", "panel", "response", "curved"],
};

/** Only where "more" (or "less") is plainly better for a buyer. */
const PART_SCORES: Record<string, Score> = {
  vram: MORE_GB,
  capacity: MORE_GB,
  cores: MORE,
  threads: MORE,
  read: MORE,
  refresh: MORE,
  response: LESS,
};

/** Spec rows for parts of one category, in PART_ROW_ORDER then first-seen order. */
export function partCompareRows(parts: StorePart[], category: PartCategory): SpecRowData[] {
  const listed = unionSpecKeys(parts.map((p) => p.specs));
  const order = [
    ...PART_ROW_ORDER[category].filter((k) => listed.includes(k)),
    ...listed.filter((k) => !PART_ROW_ORDER[category].includes(k)),
  ];
  return order.map((key) =>
    row(
      key,
      parts.map((p) => clean(p.specs.find(([k]) => k === key)?.[1])),
      PART_SCORES[key],
    ),
  );
}

/**
 * PC parts asked for in a compare link, kept to one category: the first part's. The rest are
 * returned as `left` so the page can say why they aren't shown.
 */
export function sameCategoryParts(parts: StorePart[]): {
  category: PartCategory | null;
  kept: StorePart[];
  left: StorePart[];
} {
  const category = parts[0]?.category ?? null;
  return {
    category,
    kept: parts.filter((p) => p.category === category),
    left: parts.filter((p) => p.category !== category),
  };
}
